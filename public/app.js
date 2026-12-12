import {products,calculate,photoUrl} from "./data.js";

const $=id=>document.getElementById(id);
const storageKey="resham-arena-v1";
const cash=new Intl.NumberFormat("en-PK",{maximumFractionDigits:2});
const money=value=>"PKR "+cash.format(value);
const safe=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const activeProduct=()=>products.find(product=>product.id===selected);
const activeState=()=>state[selected];
const fieldNames=["Materials per unit","Artisan labour per unit","Local price per unit","Export offer per unit","Export packaging per unit","International delivery","Export sales fees (%)","Quantity"];
const resultNames={local:"Local contribution",contribution:"Export contribution",breakEven:"Export break-even price",difference:"Export advantage per unit",parity:"Price to match local contribution"};
const fresh=()=>Object.fromEntries(products.map(p=>[p.id,{costs:[...p.costs],shipment:p.id==="cushion",notes:p.notes,photo:null,approved:null,draft:null,question:null,quote:null}]));

let state=fresh(),selected="bag",view="buyer",onlineAI=false,requestEpoch=0,timer;
try{
 const incoming=JSON.parse(localStorage.getItem(storageKey)||"null");
 if(incoming && products.every(p=>incoming[p.id]?.costs?.length===8))state=incoming;
}catch{/* session defaults are usable */}
const audio={};
const recordings={};
const getAudio=(id,kind)=>audio[id]?.[kind];

function announce(text){
 $("globalStatus").textContent=text;$("globalStatus").hidden=false;
 clearTimeout(timer);timer=setTimeout(()=>$("globalStatus").hidden=true,4300);
}
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify(state))}
 catch{announce("Device storage is full or unavailable. This session still works.")}
}
function resultOf(entry){
 if(entry.costs.some(n=>n===null||!Number.isFinite(n)||n<0)||entry.costs[6]>=100||!Number.isInteger(entry.costs[7])||entry.costs[7]<1)return null;
 return calculate(entry.costs,entry.shipment);
}
function imageFor(p,entry){return /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(entry.photo||"")?entry.photo:photoUrl(p)}
function switchView(value){
 view=value;
 $("buyerView").hidden=view!=="buyer";$("makerView").hidden=view!=="maker";
 $("buyerTab").setAttribute("aria-pressed",String(view==="buyer"));
 $("makerTab").setAttribute("aria-pressed",String(view==="maker"));
 if(view==="buyer")renderBuyer();else renderMaker();
}
function pick(id){
 if(!state[id])return;
 selected=id;
 if(view==="buyer")renderBuyer();else renderMaker();
}
$("buyerTab").onclick=()=>switchView("buyer");
$("makerTab").onclick=()=>switchView("maker");
$("reset").onclick=()=>{
 if(!window.confirm("Reset the sample listings, enquiries and prices on this device?"))return;
 requestEpoch++;
 state=fresh();selected="bag";
 for(const key of Object.keys(audio))delete audio[key];
 save();switchView("buyer");announce("Demo reset.")
};

function renderBuyer(){
 const p=activeProduct(),entry=activeState();
 $("products").innerHTML=products.map(item=>{
  const approved=state[item.id].approved;
  return '<button class="product" data-product="'+item.id+'" aria-pressed="'+(item.id===selected)+'"><img src="'+safe(approved?.image||photoUrl(item))+'" alt=""><div><strong>'+safe(item.category)+'</strong><small>'+safe(approved?.title||item.name)+'</small></div></button>';
 }).join("");
 document.querySelectorAll("[data-product]").forEach(button=>button.onclick=()=>{
  pick(button.dataset.product);$("productDesk").scrollIntoView({block:"start"});$("buyerProductTitle").focus({preventScroll:true});
 });
 const catalog=entry.approved;
 const thread=entry.question;
 const quote=entry.quote;
 $("productDesk").innerHTML='<div class="desk-body"><div><img class="desk-photo" src="'+safe(catalog?.image||photoUrl(p))+'" alt="'+safe(p.category)+'"></div><div><span class="tag">'+(catalog?safe(catalog.source):"Saved fictional catalogue sample")+'</span><h3 id="buyerProductTitle" tabindex="-1">'+safe(catalog?.title||p.name)+'</h3><p>'+safe(catalog?.listing||p.detail)+'</p>'+
 (quote?'<div class="buyer-quote"><strong>Maker-approved sample quote</strong><p>'+quote.qty+(quote.qty===1?' unit':' units')+' · '+money(quote.unit)+' each · '+money(quote.total)+' total</p><p>Seller-paid delivery included in this illustrative quote.</p></div>':"")+
 (thread?'<div class="thread"><strong>'+ (thread.answer?"Maker replied":"Awaiting maker confirmation") +'</strong><p>'+safe(thread.text)+'</p>'+(thread.answer?'<p>'+safe(thread.answer)+'</p><small>'+safe(thread.answerSource)+'</small>':"")+'</div>':
 '<div class="actions"><button id="sampleQuestion" class="secondary">Use sample question</button></div><label for="question">Ask the maker in English</label><textarea id="question" rows="2" maxlength="400" placeholder="Ask about the product or delivery"></textarea><div class="actions"><button id="sendQuestion" class="btn">Leave enquiry</button></div><p class="muted">On this device · use fictional details only.</p>')+
 '</div></div>';
 if(!thread){
  $("sampleQuestion").onclick=()=>{$("question").value=p.question;$("question").focus()};
  $("sendQuestion").onclick=()=>{
   const text=$("question").value.trim();if(!text){$("question").focus();return}
   const sample=text===p.question;
   entry.question={text,pashto:sample?p.questionPs:"",source:sample?"Saved sample translation":"",answer:"",answerSource:"",reply:"",replyPs:""};
   save();renderBuyer();announce("Enquiry is pending in the maker workspace.")
  };
 }
}

function renderMaker(){
 const p=activeProduct(),entry=activeState();
 $("makerProduct").textContent=p.category;
 $("makerPick").innerHTML=products.map(product=>'<option value="'+product.id+'">'+safe(product.category+" · "+product.ps)+'</option>').join("");
 $("makerPick").value=p.id;
 $("makerPhoto").src=imageFor(p,entry);$("photo").value="";
 $("notes").value=entry.notes;
 $("recordNotesStatus").textContent=getAudio(p.id,"notes")?"Pashto recording ready in this session.":"";
 $("draftStatus").textContent="";
 renderDraft();renderInbox();renderFields();
}
$("makerPick").onchange=event=>pick(event.target.value);
$("notes").oninput=event=>{activeState().notes=event.target.value;save()};
$("photo").onchange=async event=>{
 const file=event.target.files[0],id=selected,epoch=requestEpoch;
 if(!file)return;
 try{
  if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>12_000_000)throw Error("Choose a JPEG, PNG or WebP photo under 12 MB.");
  const bitmap=await createImageBitmap(file);
  const resolution=Math.min(1,900/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(bitmap.width*resolution));canvas.height=Math.max(1,Math.round(bitmap.height*resolution));
  canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
  if(epoch!==requestEpoch)return;
  state[id].photo=canvas.toDataURL("image/jpeg",.8);save();
  if(id===selected)$("makerPhoto").src=state[id].photo;
 }catch(err){announce(err.message||"This photo could not be opened.")}
};
$("samplePhoto").onclick=()=>{activeState().photo=null;$("photo").value="";$("makerPhoto").src=photoUrl(activeProduct());save()};
function renderDraft(){
 const draft=activeState().draft;$("review").hidden=!draft;
 if(!draft)return;
 $("title").value=draft.title;$("listing").value=draft.listing;$("pashtoReview").value=draft.review;
 $("guidance").textContent=draft.guidance;$("draftSource").textContent=draft.source;
}
for(const [id,key] of [["title","title"],["listing","listing"],["pashtoReview","review"]]){
 $(id).oninput=event=>{if(activeState().draft)activeState().draft[key]=event.target.value;save()};
}
$("publish").onclick=()=>{
 const entry=activeState(),draft=entry.draft;
 if(!draft?.title.trim()||!draft.listing.trim())return announce("Add a title and description before approval.");
 entry.approved={title:draft.title.trim().slice(0,160),listing:draft.listing.trim().slice(0,2500),image:imageFor(activeProduct(),entry),source:draft.source};
 save();announce("Approved catalogue entry is visible to the buyer.")
};

async function bytesAsData(blob){
 const fileReader=new FileReader();
 return new Promise((resolve,reject)=>{
  fileReader.onload=()=>resolve(String(fileReader.result).split(",")[1]);fileReader.onerror=reject;fileReader.readAsDataURL(blob)
 });
}
async function ai(task,text,product,media=[]){
 const response=await fetch("/api/assist",{method:"POST",headers:{"Content-Type":"application/json","x-demo-code":$("accessCode").value},body:JSON.stringify({task,text,category:product.category,media})});
 const payload=await response.json();
 if(!response.ok)throw Error(payload.error||"Live AI is unavailable.");
 return payload;
}
async function busy(button,target,fn){
 const epoch=requestEpoch,id=selected;
 button.disabled=true;if(target)target.textContent="Working…";
 try{
  const message=await fn(()=>epoch===requestEpoch);
  if(epoch===requestEpoch&&id===selected&&view==="maker"&&target?.isConnected)target.textContent=message||"";
 }catch(err){
  if(epoch!==requestEpoch)return;
  if(target?.isConnected&&id===selected)target.textContent=err.message;else announce(err.message);
 }finally{button.disabled=false}
}
$("draft").onclick=()=>{
 const p=activeProduct(),entry=activeState(),button=$("draft");
 if(!onlineAI&&(entry.notes.trim()!==p.notes||entry.photo||getAudio(p.id,"notes")))return announce("Configuration required for new input. Restore the sample photo and Pashto notes to use the saved example.");
 if(!entry.notes.trim()&&!getAudio(p.id,"notes"))return announce("Add Pashto notes or a short recording first.");
 busy(button,$("draftStatus"),async valid=>{
  let draft;
  if(onlineAI){
   const recording=getAudio(p.id,"notes");
   const media=[];
   if(entry.photo)media.push({mimeType:"image/jpeg",data:entry.photo.split(",")[1]});
   else {
    const response=await fetch(photoUrl(p));if(response.ok)media.push({mimeType:"image/jpeg",data:await bytesAsData(await response.blob())});
   }
   if(recording)media.push(recording);
   const result=await ai("draft",recording?"":entry.notes,p,media);
   draft={...result,source:"Live AI · "+result.model};
  }else{
   draft={title:p.name,listing:p.detail,review:p.notes,guidance:"له پېرودونکي سره ناڅرګند معلومات لومړی روښانه کړئ.",source:"Saved sample · no live AI"};
  }
  if(!valid())return;
  entry.draft=draft;save();if(p.id===selected)renderDraft();
  return "Check the facts and edit the draft before approving.";
 });
};

let speechRequest=0;
async function hear(text){
 if(!text?.trim())return announce("There is no Pashto text to play yet.");
 const synth=window.speechSynthesis;
 const voice=synth?.getVoices().find(v=>/^ps(?:-|_|$)/i.test(v.lang)&&v.localService);
 const request=++speechRequest;
 const player=$("audioPlayer");
 player.pause();player.removeAttribute("src");player.hidden=true;$("audioPanel").hidden=true;
 if(!voice){
  if(!onlineAI)return announce("Use a device with a Pashto voice or enable live AI for playback.");
  $("audioPanel").hidden=false;$("audioStatus").textContent="Preparing Pashto audio…";
  try{
   const result=await ai("speak",text,activeProduct());
   if(request!==speechRequest)return;
   player.src="data:audio/wav;base64,"+result.audio;player.hidden=false;
   $("audioStatus").textContent="Pashto audio · "+result.model;
   player.play().catch(()=>$("audioPanel").scrollIntoView({block:"center"}));
  }catch(err){if(request===speechRequest)$("audioStatus").textContent=err.message}
  return;
 }
 const utterance=new SpeechSynthesisUtterance(text);utterance.lang=voice.lang;utterance.voice=voice;
 utterance.onerror=()=>announce("Pashto playback is unavailable on this device.");
 synth.cancel();synth.speak(utterance);
}
$("hearNotes").onclick=()=>hear($("notes").value);
$("hearReview").onclick=()=>hear($("pashtoReview").value);
$("hearGuidance").onclick=()=>hear($("guidance").textContent);

async function record(button,status,kind){
 const id=selected,key=id+kind,epoch=requestEpoch;
 if(recordings[key]){recordings[key].stop();return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){status.textContent="Microphone recording requires HTTPS or localhost and browser support.";return}
 let stream;
 button.disabled=true;
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(epoch!==requestEpoch||selected!==id){stream.getTracks().forEach(track=>track.stop());return}
  const recorder=new MediaRecorder(stream),chunks=[];
  recordings[key]=recorder;button.textContent="Stop recording";status.textContent="Recording Pashto · up to 20 seconds.";
  recorder.ondataavailable=event=>chunks.push(event.data);
  const stop=setTimeout(()=>{if(recorder.state!=="inactive")recorder.stop()},20000);
  recorder.onstop=async()=>{
   clearTimeout(stop);delete recordings[key];stream.getTracks().forEach(track=>track.stop());
   button.textContent="Record Pashto";
   if(epoch!==requestEpoch)return;
   const blob=new Blob(chunks,{type:recorder.mimeType.split(";")[0]});
   if(!blob.size||blob.size>1_800_000){status.textContent="Record a shorter clip.";return}
   audio[id]??={};audio[id][kind]={mimeType:blob.type,data:await bytesAsData(blob)};
   status.textContent="Pashto recording ready in this session.";
  };
  recorder.start();
 }catch{stream?.getTracks().forEach(track=>track.stop());status.textContent="Microphone unavailable. You can enter Pashto text."}
 finally{button.disabled=false}
}
$("recordNotes").onclick=()=>record($("recordNotes"),$("recordNotesStatus"),"notes");

function renderInbox(){
 const p=activeProduct(),entry=activeState(),q=entry.question;
 if(!q){$("inbox").innerHTML='<p class="muted">A new buyer question will appear here.</p>';return}
 $("inbox").innerHTML='<div class="thread"><strong>'+(q.answer?"Reply published":"Awaiting maker confirmation")+'</strong><p>'+safe(q.text)+'</p>'+(q.pashto?'<p lang="ps" dir="rtl">'+safe(q.pashto)+'</p><small>'+safe(q.source)+'</small>':"")+'</div>'+
 '<div class="actions"><button id="translateQuestion" class="secondary">Translate to Pashto</button><button id="hearQuestion" class="secondary">Hear question</button></div>'+
 '<label for="replyPs">Maker’s reply in Pashto</label><textarea id="replyPs" rows="2" lang="ps" dir="auto" maxlength="1500">'+safe(q.replyPs)+'</textarea>'+
 '<div class="actions"><button id="recordReply" class="secondary">Record Pashto</button>'+(q.text===p.question?'<button id="sampleReply" class="secondary">Use sample reply</button>':"")+'<button id="translateReply" class="btn">Prepare English reply</button></div><p id="replyAudioStatus" class="muted"></p>'+
 '<div id="answerReview" '+(q.reply?"":"hidden")+'><label for="englishReply">Review English reply</label><textarea id="englishReply" rows="2" maxlength="2000">'+safe(q.reply)+'</textarea><div class="actions"><button id="approveReply" class="btn">Approve reply</button></div></div><p id="replyStatus" class="feedback" role="status"></p>';
 $("replyAudioStatus").textContent=getAudio(p.id,"reply")?"Pashto recording ready in this session.":"";
 $("replyPs").oninput=event=>{q.replyPs=event.target.value;save()};
 $("englishReply").oninput=event=>{q.reply=event.target.value;save()};
 $("recordReply").onclick=()=>record($("recordReply"),$("replyAudioStatus"),"reply");
 if($("sampleReply"))$("sampleReply").onclick=()=>{q.replyPs=p.answerPs;$("replyPs").value=q.replyPs;save()};
 $("hearQuestion").onclick=()=>hear(q.pashto);
 $("translateQuestion").onclick=()=>busy($("translateQuestion"),$("replyStatus"),async valid=>{
  if(!onlineAI){if(q.pashto)return "The labelled sample translation is ready.";throw Error("A new question needs live AI configured.")}
  const result=await ai("question",q.text,p);if(!valid())return;
  q.pashto=result.translation;q.source="Live AI · "+result.model;save();if(selected===p.id&&view==="maker")renderInbox();
 });
 $("translateReply").onclick=()=>busy($("translateReply"),$("replyStatus"),async valid=>{
  const recording=getAudio(p.id,"reply");
  if(!q.replyPs.trim()&&!recording)throw Error("Add a Pashto reply first.");
  if(!onlineAI){
   if(recording||q.text!==p.question||q.replyPs.trim()!==p.answerPs)throw Error("This reply needs live AI. Use the labelled sample to demonstrate offline.");
   q.reply=p.answer;q.draftSource="Saved sample translation";
  }else{
   const result=await ai("reply",recording?"":q.replyPs,p,recording?[recording]:[]);if(!valid())return;
   if(recording&&result.transcript)q.replyPs=result.transcript;
   q.reply=result.translation;q.draftSource="Live AI · "+result.model;
  }
  save();if(selected===p.id&&view==="maker")renderInbox();
 });
 $("approveReply").onclick=()=>{
  if(!q.reply.trim())return announce("Review an English reply first.");
  q.answer=q.reply.trim();q.answerSource=q.draftSource||"Maker-entered reply";save();renderInbox();announce("Approved reply is visible to the buyer.")
 };
}

function renderFields(){
 const entry=activeState();
 $("fields").innerHTML=fieldNames.map((label,i)=>'<label>'+label+'<input type="number" min="'+(i===7?1:0)+'" '+(i===6?'max="99.99" ':"")+'step="'+(i===7?1:.01)+'" inputmode="'+(i===7?"numeric":"decimal")+'" data-field="'+i+'" value="'+safe(entry.costs[i])+'"></label>').join("");
 $("shipment").checked=entry.shipment;
 $("lowerOffer").hidden=selected!=="bag";
 document.querySelectorAll("[data-field]").forEach(input=>input.oninput=()=>{
  entry.costs[Number(input.dataset.field)]=input.value===""||!input.validity.valid?null:input.valueAsNumber;save();renderResults();
 });
 renderResults();
}
function renderResults(){
 const result=resultOf(activeState());$("approveQuote").disabled=!result;
 $("results").innerHTML=Object.entries(resultNames).map(([key,label])=>'<div><dt>'+label+'</dt><dd class="'+(result?.[key]<0?"negative":"")+'">'+(result?money(result[key]):"—")+'</dd></div>').join("");
 $("calcStatus").textContent=!result?"Enter nonnegative amounts, whole units and fees below 100%.":result.difference<0?"This offer leaves less than the illustrative local sale.":"";
}
$("shipment").onchange=event=>{activeState().shipment=event.target.checked;save();renderResults()};
$("lowerOffer").onclick=()=>{activeState().costs[3]=6500;save();renderFields()};
$("resetCalc").onclick=()=>{activeState().costs=[...activeProduct().costs];activeState().shipment=selected==="cushion";save();renderFields()};
$("approveQuote").onclick=()=>{
 const entry=activeState();if(!resultOf(entry))return;
 const unit=entry.costs[3],qty=entry.costs[7];
 entry.quote={unit,qty,total:Math.round(unit*qty*100)/100};save();announce("Illustrative quote approved for the buyer view.")
};

try{
 const response=await fetch("/api/health",{cache:"no-store"});
 if(!response.ok)throw Error();
 const status=await response.json();
 onlineAI=Boolean(status.configured);
 const showMode=()=>{
  $("gate").hidden=!onlineAI||!status.protected;
  $("connection").textContent=onlineAI?"Live AI configured · "+status.model:status.configured?"Saved sample mode":"Saved sample mode · live AI setup required";
  $("aiMode").textContent=onlineAI?"Use saved samples":"Use live AI";
 };
 $("aiMode").hidden=!status.configured;
 $("aiMode").onclick=()=>{onlineAI=!onlineAI;showMode()};
 showMode();
}catch{$("connection").textContent="Saved sample mode · live AI unavailable"}
switchView("buyer");
