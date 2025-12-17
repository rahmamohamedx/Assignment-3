//////////part 1
//task 1
let fs = require("fs");
let stream= fs.createReadStream("data.html", { 
    encoding: "utf8",
    highWaterMark: 64*1024
});
stream.on("data", (chunk) => {
    console.log(chunk);
    console.log(chunk.length);
});

 stream.on("end", () => {
    console.log("Finished reading file");
})


// //task 2
let readStream = fs.createReadStream("data.html");
let writeStream = fs.createWriteStream("copied.text");
readStream.pipe(writeStream);

writeStream.on("finish", () => {
    console.log("File copied using streams");
});


// //task 3
let zlib = require("zlib");
let { pipeline } = require("stream");
function compare(){
 let readcompare = fs.createReadStream("data.html");
 let writecompare = fs.createWriteStream("data.txt.gz");
 let gzip = zlib.createGzip();
 pipeline(readcompare, gzip, writecompare, (err) => {
    if (err) {
      console.log("Error:", err);
    } else {
      console.log("File compressed successfully");
    }
  });
}
compare()


//--------------------------------------------------------------------------
///////pasrt 2
let http= require("http")
let users= JSON.parse(fs.readFileSync("data.json", "utf-8"))
console.log(users)
let server= http.createServer((req,res)=>{
  let {url, method}=req
  let useres;
  if(url=="/add-users"&& method=="POST"){
    req.on("data", (chunk)=>{
      newuser=JSON.parse(chunk)
    })
    req.on("end",()=>{
      const exists = users.some(user => user.email === newuser.email)
      if (exists) {
          res.end(JSON.stringify({ message: "Email already exists" }));
        } else {
          users.push(newuser);
          fs.writeFileSync("./data.json", JSON.stringify(users))
          res.write(JSON.stringify(users))
          res.end()
    }})
  }
if (url.startsWith("/update-user/") && method === "PATCH") {
  let id = url.split("/")[2];
  let data;
  req.on("data",(chunk)=>{
    data= JSON.parse(chunk)
  })
  req.on("end",()=>{
    let userdata=users.find(x=>x.id==id)
    console.log(userdata)
    if(userdata){
      userdata.age=data.age
      fs.writeFileSync("./data.json", JSON.stringify(users))
      res.write(JSON.stringify(userdata))
      res.end()
      return
    } else{
      res.write("usere not found ")
      res.end()
      return
    }
  })
}
if (url.startsWith("/delet-user/") && method === "DELETE") {
  let id = Number(url.split("/")[2]);
   let index = users.findIndex(user => user.id === id);

  if (index === -1) {
    res.end(JSON.stringify({ message: "User not found" }));
  } else {
    users.splice(index, 1);

    fs.writeFileSync("./data.json", JSON.stringify(users, null, 2));
    res.end(JSON.stringify({ message: "User deleted" }));
  }
}
if (url === "/all-users" && method === "GET") {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(users));
}
if (url.startsWith("/user-by-id/") && method === "GET") {
  const id = parseInt(url.split("/")[2]);
  const user = users.find(u => u.id === id);

  if (!user) {
    res.end(JSON.stringify({ message: "User not found" }));
  } else {
    res.end(JSON.stringify(user));
  }
}
})




server.listen(3000,()=>{
  console.log("server is runing")
})
