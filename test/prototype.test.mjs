import {test} from "node:test";
import assert from "node:assert/strict";
import {calculate, products} from "../public/data.js";
import {makeServer} from "../dev.mjs";
import assist from "../api/assist.mjs";

test("merchant scenario reproduces the plan and a lower offer",()=>{
 const costs=products.find(p=>p.id==="bag").costs;
 assert.deepEqual(calculate(costs,false),{local:500,contribution:3200,breakEven:6000,difference:2700,parity:6625});
 const bid=[...costs];bid[3]=6500;
 assert.equal(calculate(bid,false).difference,-100);
});
test("shipment charge is allocated across units",()=>{
 const costs=products.find(p=>p.id==="cushion").costs;
 assert.equal(calculate(costs,true).breakEven,2000);
 const small=[...costs];small[7]=3;
 assert.equal(calculate(small,true).breakEven,2200);
});
test("AI request checks access and parses a structured provider response",async t=>{
 const oldKey=process.env.GEMINI_API_KEY,oldCode=process.env.RESHAM_DEMO_CODE;
 process.env.GEMINI_API_KEY="local-test-placeholder";
 process.env.RESHAM_DEMO_CODE="fixture-code";
 t.after(()=>{
  if(oldKey===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=oldKey;
  if(oldCode===undefined)delete process.env.RESHAM_DEMO_CODE;else process.env.RESHAM_DEMO_CODE=oldCode;
 });
 t.mock.method(globalThis,"fetch",async (url,options)=>{
  assert.match(url,/generativelanguage\.googleapis\.com/);
  const input=JSON.parse(options.body);
  assert.equal(input.generationConfig.responseMimeType,"application/json");
  assert.equal(input.generationConfig.responseJsonSchema.type,"object");
  assert.match(input.contents[0].parts[0].text,/lining/);
  return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({translation:"ایا دا کڅوړه دننه استر لري؟"})}]}}]});
 });
 const request={method:"POST",headers:{},body:{task:"question",text:"Does this bag have a lining?",media:[]}};
 const res={code:200,body:null,setHeader(){},status(value){this.code=value;return this},json(value){this.body=value}};
 await assist(request,res);
 assert.equal(res.code,403);
 request.headers["x-demo-code"]="fixture-code";
 res.code=200;
 await assist(request,res);
 assert.equal(res.code,200);
 assert.match(res.body.translation,/استر/);
});
test("local server serves the same entry points",async t=>{
 const server=makeServer();
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const origin="http://127.0.0.1:"+server.address().port;
 const page=await fetch(origin);
 assert.equal(page.status,200);
 assert.match(await page.text(),/Maker workspace/);
 const health=await (await fetch(origin+"/api/health")).json();
 assert.equal(typeof health.configured,"boolean");
 const invalid=await fetch(origin+"/api/assist");
 assert.equal(invalid.status,405);
 if(!health.configured){
  const missing=await fetch(origin+"/api/assist",{method:"POST",body:"{}"});
  assert.equal(missing.status,503);
 }
 for(const p of products){
  const image=await fetch(origin+"/assets/"+p.id+".jpg");
  assert.equal(image.status,200);
  assert.equal(image.headers.get("content-type"),"image/jpeg");
 }
});
