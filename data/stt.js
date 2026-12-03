/* Shadowly local speech-to-text: Whisper in the browser (transformers.js + ONNX/WASM), no Google service needed.
   Libraries: cdn.jsdelivr.net (transformers.js, onnxruntime-web). Model files: huggingface.co (Xenova/whisper-*.en). Cached by the browser after the first download. */
(function(){
"use strict";
const VER="3.8.1",CDN="https://cdn.jsdelivr.net/npm/@huggingface/transformers@"+VER;
const MODELS={tiny:{id:"Xenova/whisper-tiny.en",mb:41,name:"Fast"},base:{id:"Xenova/whisper-base.en",mb:77,name:"More accurate"}};
const WSRC=`
import {pipeline,env} from "${CDN}";
env.allowLocalModels=false;env.useBrowserCache=true;
let pipe=null,cur=null;
const files={};
function prog(p){ if(p.file&&p.total){files[p.file]={l:p.loaded||0,t:p.total}} let l=0,t=0;for(const k in files){l+=files[k].l;t+=files[k].t} self.postMessage({type:"progress",loaded:l,total:t,status:p.status}) }
self.onmessage=async e=>{
  const m=e.data;
  try{
    if(m.type==="load"){
      if(!pipe||cur!==m.model){pipe=null;cur=m.model;for(const k in files)delete files[k];
        pipe=await pipeline("automatic-speech-recognition",m.model,{dtype:"q8",device:"wasm",progress_callback:prog});}
      self.postMessage({type:"ready",model:m.model});
    }else if(m.type==="run"){
      const out=await pipe(m.audio,{chunk_length_s:30,return_timestamps:false,max_new_tokens:200});
      self.postMessage({type:"result",id:m.id,text:(out.text||"").trim()});
    }
  }catch(err){self.postMessage({type:"error",id:m.id,message:String(err&&err.message||err)})}
};`;
let w=null,readyFor=null,loading=null,onProg=[],seq=0,waits={};
function worker(){
  if(w)return w;
  const url=URL.createObjectURL(new Blob([WSRC],{type:"text/javascript"}));
  w=new Worker(url,{type:"module"});
  w.onmessage=e=>{const m=e.data;
    if(m.type==="progress")onProg.forEach(f=>{try{f(m)}catch{}});
    else if(m.type==="ready"){readyFor=m.model;if(loading){loading.ok();loading=null}}
    else if(m.type==="result"&&waits[m.id]){waits[m.id].ok(m.text);delete waits[m.id]}
    else if(m.type==="error"){if(m.id&&waits[m.id]){waits[m.id].no(new Error(m.message));delete waits[m.id]}else if(loading){loading.no(new Error(m.message));loading=null}}};
  w.onerror=e=>{const er=new Error(e.message||"worker failed");if(loading){loading.no(er);loading=null}Object.keys(waits).forEach(k=>{waits[k].no(er);delete waits[k]});w=null;readyFor=null};
  return w;
}
const STT={
  models:MODELS,
  supported:()=>!!(window.Worker&&window.WebAssembly&&window.isSecureContext!==false),
  model:()=>{try{return JSON.parse(localStorage.getItem("shd_sttm")||'"tiny"')}catch{return"tiny"}},
  setModel:k=>{if(MODELS[k])localStorage.setItem("shd_sttm",JSON.stringify(k))},
  isReady:()=>readyFor===MODELS[STT.model()].id,
  onProgress:f=>{onProg.push(f);return()=>{onProg=onProg.filter(x=>x!==f)}},
  load(){const id=MODELS[STT.model()].id;if(readyFor===id)return Promise.resolve();if(loading&&loading.id===id)return loading.p;
    const wk=worker();const p=new Promise((ok,no)=>{loading={id,ok,no};wk.postMessage({type:"load",model:id})});loading.p=p;return p},
  async transcribe(audio){await STT.load();const id=++seq;const p=new Promise((ok,no)=>{waits[id]={ok,no}});w.postMessage({type:"run",id,audio},[audio.buffer]);return p},
  /* decode any recorded blob to 16 kHz mono Float32 */
  async toPCM(blob){
    const ab=await blob.arrayBuffer();const AC=window.AudioContext||window.webkitAudioContext;const c=new AC();const buf=await c.decodeAudioData(ab);try{c.close()}catch{}
    const len=Math.max(1,Math.ceil(buf.duration*16000));const oc=new OfflineAudioContext(1,len,16000);const s=oc.createBufferSource();s.buffer=buf;s.connect(oc.destination);s.start();
    const r=await oc.startRendering();return new Float32Array(r.getChannelData(0));
  }
};
window.STT=STT;
})();
