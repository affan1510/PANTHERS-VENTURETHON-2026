import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {fileURLToPath,pathToFileURL} from "node:url";
import {resolve,sep,extname} from "node:path";
import assist from "./api/assist.mjs";
import health from "./api/health.mjs";

const root=resolve(fileURLToPath(new URL("./public",import.meta.url)));
const types={".html":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".jpg":"image/jpeg",".webp":"image/webp"};
export function makeServer(){
 return createServer(async (req,res)=>{
  try{
   const path=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
   res.status=code=>{res.statusCode=code;return res};
   res.json=value=>{res.setHeader("Content-Type","application/json");res.end(JSON.stringify(value))};
   if(path==="/api/health")return health(req,res);
   if(path==="/api/assist"){
    const parts=[];let size=0;
    for await(const chunk of req){size+=chunk.length;if(size>3_700_000)return res.status(413).json({error:"Upload is too large."});parts.push(chunk)}
    req.body=Buffer.concat(parts).toString();
    return assist(req,res);
   }
   const file=resolve(root,"."+ (path==="/" ? "/index.html" : path));
   if(!file.startsWith(root+sep)||!types[extname(file)])return res.status(404).end();
   const data=await readFile(file);
   res.setHeader("Content-Type",types[extname(file)]);res.end(data);
  }catch(err){res.statusCode=err.code==="ENOENT"?404:400;res.end("Request unavailable.")}
 });
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 try{process.loadEnvFile()}catch(err){if(err.code!=="ENOENT")throw err}
 const port=Number(process.env.PORT)||3000;
 makeServer().listen(port,"127.0.0.1",()=>console.log("Resham AI at http://127.0.0.1:"+port));
}
