/* Speech engine settings card (Progress tab) + background preload when Studio opens */
(function(){
"use strict";
if(!window.STT)return;
const q=s=>document.querySelector(s),A=()=>LANG==="ar",T=(e,a)=>A()?a:e;
function card(){
  const v=q("#v-progress");if(!v)return;let c=q("#sttCard");if(!c){c=document.createElement("div");c.id="sttCard";c.className="card pad eng";c.style.marginTop="16px";v.appendChild(c)}
  const m=STT.model(),ready=STT.isReady(),mode=localStorage.getItem("shd_srmode")||"auto";
  const engine=useLocal()?T("On-device speech model (works without Google)","موديل الكلام على جهازك (من غير جوجل)"):T("Browser speech recognition (Chrome)","التعرف على الكلام بتاع المتصفح (كروم)");
  c.innerHTML=`<div class="lbl">${T("Speech check","فحص الكلام")}</div>
  <div><b>${engine}</b><div style="color:var(--tx3);font-size:13px;margin-top:4px">${ready?T("Model loaded in this session.","الموديل متحمل في الجلسة دي."):T("The model downloads once (about "+STT.models[m].mb+" MB) and is then saved in this browser.","الموديل بينزل مرة واحدة (حوالي "+STT.models[m].mb+" ميجا) وبعدها بيتحفظ في المتصفح.")}</div></div>
  <div class="row"><select id="sttM">${Object.keys(STT.models).map(k=>`<option value="${k}" ${k===m?"selected":""}>${STT.models[k].name} · ${STT.models[k].mb} MB</option>`).join("")}</select>
  <select id="sttMode"><option value="auto" ${mode==="auto"?"selected":""}>${T("Auto (browser, then on-device)","تلقائي")}</option><option value="local" ${mode==="local"?"selected":""}>${T("Always on-device","دايما على الجهاز")}</option></select>
  <button class="btn sm" id="sttDl">${T("Download now","نزّل دلوقتي")}</button></div>
  <div class="sttbar" id="sttBar2"><i></i></div><div id="sttMsg" style="color:var(--tx3);font-size:13px"></div>`;
  q("#sttM").onchange=e=>{STT.setModel(e.target.value);card()};
  q("#sttMode").onchange=e=>{localStorage.setItem("shd_srmode",e.target.value);card()};
  q("#sttDl").onclick=async()=>{const b=q("#sttBar2"),msg=q("#sttMsg");b.classList.add("on");const un=STT.onProgress(p=>{if(p.total){b.firstElementChild.style.width=Math.round(p.loaded/p.total*100)+"%";msg.textContent=Math.round(p.loaded/1e6)+" / ~"+Math.round(p.total/1e6)+" MB"}});
    try{await STT.load();msg.textContent=T("Ready. Speech checking now works offline from this browser.","جاهز. فحص الكلام دلوقتي شغال من المتصفح.");try{localStorage.setItem("shd_srpref","local")}catch{}}catch(e){msg.textContent=T("Download failed. Check your internet and try again.","التنزيل فشل. اتأكد من الإنترنت وجرّب تاني.")}un();setTimeout(()=>b.classList.remove("on"),600)}}
const _rp=window.renderProgress;window.renderProgress=function(){_rp();card()};try{renderProgress=window.renderProgress}catch(e){}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.v==="studio"&&useLocal()&&!STT.isReady()){try{STT.load().catch(()=>{})}catch{}}}));
const lb=q("#langBtn");if(lb)lb.addEventListener("click",()=>{if(q("#v-progress.on"))card()});
})();
