/* Shadowly · Learn hub (phrases, words, grammar, speaking, interview, resources) + unified streak */
(function(){
"use strict";
const LR=window.LRN||{},RS=window.RES||[];
if(!window.LRN)try{window.shdMark&&shdMark("data/learn.js",false)}catch(e){}
if(!window.RES)try{window.shdMark&&shdMark("data/resources.js",false)}catch(e){}
const A=()=>LANG==="ar";
const T=(en,ar)=>A()?ar:en;
const q=s=>document.querySelector(s);
function h(tag,at,...kids){const n=document.createElement(tag);for(const k in(at||{})){const v=at[k];if(k==="class")n.className=v;else if(k==="text")n.textContent=v;else if(k.startsWith("on"))n.addEventListener(k.slice(2),v);else if(v===true)n.setAttribute(k,"");else if(v!==false&&v!=null)n.setAttribute(k,v)}kids.flat().forEach(c=>{if(c==null||c===false)return;n.append(c.nodeType?c:document.createTextNode(c))});return n}
function slots(t){const f=document.createDocumentFragment();String(t).split(/(\[[^\]]+\])/).forEach(p=>{if(!p)return;if(p[0]==="["&&p.endsWith("]"))f.append(h("span",{class:"l-slot",text:p.slice(1,-1)}));else f.append(document.createTextNode(p))});return f}
const plain=t=>String(t).replace(/\[([^\]]+)\]/g,"$1");
const pad=n=>String(n).padStart(2,"0");
const dkey=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const tk=()=>dkey(new Date());
const uniq=a=>[...new Set(a)];
const low=s=>String(s).toLowerCase();

/* ---------- state + migration of the old Talk Daily progress ---------- */
let L=store.get("learn",null);
if(!L)L={learned:{},days:{},intro:{},mig:0};
if(!L.mig){
  try{const o=JSON.parse(localStorage.getItem("talkdaily.v1")||"null");
    if(o){Object.assign(L.learned,o.learned||{});Object.assign(L.intro,o.intro||{});for(const k in(o.days||{})){const x=L.days[k],y=o.days[k];if(!x||(y.ts||0)>=(x.ts||0))L.days[k]=y}}
  }catch(e){}
  L.mig=1;store.set("learn",L);
}
const save=()=>store.set("learn",L);
function mark(){if(!L.days[tk()]){L.days[tk()]={min:0,note:"",ts:Date.now(),auto:1};save()}try{updateTop()}catch{}}
/* one streak for everything: a shadowed line, a check-in, a learned item or a finished timer */
window.streak=function(){const d=new Date();d.setHours(12,0,0,0);const on=k=>(stats.days[k]&&stats.days[k].lines>0)||L.days[k];let n=0;if(!on(dkey(d)))d.setDate(d.getDate()-1);while(on(dkey(d))){n++;d.setDate(d.getDate()-1)}return n};
try{streak=window.streak}catch(e){}

/* ---------- speech ---------- */
let voices=[],gen=0,spd=+(store.get("lspd",.9));
function loadV(){voices=(speechSynthesis.getVoices()||[]).filter(v=>/^en/i.test(v.lang))}
if("speechSynthesis" in window){loadV();speechSynthesis.onvoiceschanged=loadV}
function pickV(){return voices.find(v=>/natural|neural|google us|samantha|aria|jenny/i.test(v.name)&&/en-US/i.test(v.lang))||voices.find(v=>/en-US/i.test(v.lang))||voices[0]||null}
function say(text,done,rate){
  if(!("speechSynthesis" in window)){toast(T("Your browser has no speech voice","المتصفح مفيهوش صوت"));return}
  speechSynthesis.cancel();const my=++gen;
  const u=new SpeechSynthesisUtterance(plain(text));u.lang="en-US";u.rate=rate||spd;const v=pickV();if(v)u.voice=v;
  u.onend=()=>{if(my===gen&&done)done()};u.onerror=()=>{};speechSynthesis.speak(u)}
function stopSay(){gen++;try{speechSynthesis.cancel()}catch{}}
function chunks(text){const out=[];String(text).replace(/\s+/g," ").split(/(?<=[.!?])\s+/).forEach(s=>{if(s.trim())out.push(s.trim())});return out}
function sayAll(text,done){const parts=chunks(text);speechSynthesis.cancel();const my=++gen;let i=0;(function nx(){if(my!==gen)return;if(i>=parts.length){if(done)done();return}const u=new SpeechSynthesisUtterance(parts[i++]);u.lang="en-US";u.rate=spd;const v=pickV();if(v)u.voice=v;u.onend=nx;u.onerror=nx;speechSynthesis.speak(u)})()}
const listen=(t,lbl)=>h("button",{class:"l-ib",type:"button","aria-label":T("Listen","اسمع"),title:T("Listen","اسمع"),onclick:()=>say(t)},"▶");
function ib(label,fn,cls){return h("button",{class:"l-ib "+(cls||""),type:"button",onclick:fn},label)}

/* ---------- shared UI ---------- */
const root=q("#lrnRoot");
const SUBS=[["today","Today","النهارده"],["phrases","Phrases","جمل"],["words","Words","كلمات"],["grammar","Grammar","قواعد"],["speak","Speaking","كلام"],["interview","Interview","انترفيو"],["res","Resources","مصادر"]];
let sub=store.get("lsub","today");
const st={ph:{kind:"All",cat:"All",q:"",n:60},wd:{t:"verbs",cat:"All",q:"",n:60},sp:{t:"shadow",set:null,cat:"All",q:"",n:40,loop:false,i:0,hide:false},iv:{t:"q",cat:"All"},rs:{cat:"All",q:""}};
function chips(host,labels,cur,pick,fmt){const w=h("div",{class:"l-chips"});labels.forEach(l=>w.append(h("button",{class:"l-chip"+(l===cur?" on":""),type:"button",onclick:()=>pick(l)},fmt?fmt(l):l)));host.append(w);return w}
function segs(host,items,cur,pick){const w=h("div",{class:"seg l-seg"});items.forEach(([k,en,ar])=>w.append(h("button",{class:k===cur?"on":"",type:"button",onclick:()=>pick(k)},T(en,ar))));host.append(w)}
function search(host,val,ph,on){const i=h("input",{type:"text",class:"l-search",placeholder:ph,value:val,autocomplete:"off"});i.addEventListener("input",()=>on(i.value));host.append(i);return i}
function more(host,shown,total,fn){if(shown<total)host.append(h("button",{class:"btn l-more",type:"button",onclick:fn},T("Show more","اعرض أكتر")+" ("+(total-shown)+")"))}
function ar(t){return t?h("div",{class:"l-ar",text:t}):null}
function learnBtn(id){const b=h("button",{class:"l-ib"+(L.learned[id]?" ok":""),type:"button","aria-pressed":!!L.learned[id],onclick:()=>{if(L.learned[id])delete L.learned[id];else{L.learned[id]=1;mark()}save();b.classList.toggle("ok",!!L.learned[id]);b.setAttribute("aria-pressed",!!L.learned[id]);b.textContent=L.learned[id]?"✓ "+T("Got it","تمام"):T("Got it","تمام");try{refreshCount()}catch{}}},(L.learned[id]?"✓ ":"")+T("Got it","تمام"));return b}
function toStudio(title,lines){const ls=lines.filter(Boolean).map(t=>({text:plain(t)}));if(!ls.length)return;stopSay();startSession({title,sub:T("From Learn","من Learn"),lines:ls})}
function acc(title,sub,body,open){const d=h("details",{class:"l-acc"});if(open)d.open=true;d.append(h("summary",{},h("span",{class:"l-st"},h("b",{text:title}),sub?h("small",{text:sub}):null)),h("div",{class:"l-ab"},body));return d}
const hd=(en,arx,lead,lar)=>h("div",{class:"l-head"},h("h1",{text:T(en,arx)}),h("p",{text:lead}),lar?null:null);

/* ---------- Today ---------- */
const dayOfYear=()=>{const n=new Date();return Math.floor((n-new Date(n.getFullYear(),0,0))/864e5)};
let promptIdx=dayOfYear()%((LR.prompts||[1]).length||1),timer=null,tleft=60;
const lid=p=>p[5]||p[1];
function todayView(w){
  const phr=(LR.phrases||[]).filter(p=>p[4]==="p"&&p[5]&&p[1].length<70);const pick=[];
  for(let i=0;i<phr.length&&pick.length<3;i++){const p=phr[(dayOfYear()*3+i)%phr.length];if(!pick.includes(p))pick.push(p)}
  const s=window.streak();
  w.append(h("div",{class:"l-grid2"},
    h("div",{class:"card pad l-stat"},h("span",{class:"lbl",text:T("Current streak","السلسلة الحالية")}),h("div",{class:"l-big",text:s}),h("p",{class:"l-note",text:s?T("days in a row. Any practice counts: a shadowed line, a phrase, a check-in.","أيام ورا بعض. أي تدريب بيتحسب."):T("Do one thing today to start your streak.","اعمل حاجة واحدة النهارده وابدأ السلسلة.")})),
    h("div",{class:"card pad"},h("span",{class:"lbl",text:T("This week","الأسبوع ده")}),weekRow())));
  const m=h("div",{class:"card pad l-stack"});
  m.append(h("span",{class:"lbl",text:T("Today's mission","مهمة النهارده")}),h("h3",{text:T("1. Say these three phrases out loud, five times each","١. قول الجمل دي بصوت عالي خمس مرات كل واحدة")}));
  const g=h("div",{class:"l-cards"});pick.forEach(p=>g.append(phraseCard(p)));m.append(g);
  m.append(h("h3",{text:T("2. Talk for one minute about this","٢. اتكلم دقيقة عن الموضوع ده")}),h("p",{class:"l-prompt",id:"lPrompt",text:LR.prompts[promptIdx]}));
  const out=h("span",{class:"l-timer",id:"lTimer",text:"01:00"});
  const tb=h("button",{class:"btn pri",type:"button",id:"lTB",onclick:()=>runTimer(tb,out)},T("Start timer","ابدأ التايمر"));
  m.append(h("div",{class:"l-row"},out,tb,h("button",{class:"btn",type:"button",onclick:()=>{promptIdx=(promptIdx+1)%LR.prompts.length;q("#lPrompt").textContent=LR.prompts[promptIdx]}},T("Another topic","موضوع تاني")),h("button",{class:"btn",type:"button",onclick:()=>toStudio("Daily topic",[LR.prompts[promptIdx]])},T("Open in Studio","افتح في الاستوديو"))),
    h("p",{class:"l-note",text:T("Speak in full sentences and keep going even if you make a mistake.","اتكلم جُمل كاملة وكمّل حتى لو غلطت.")}));
  w.append(m);
  const t=L.days[tk()]||{};
  const mi=h("input",{type:"number",min:0,max:600,placeholder:"15",value:t.min||"",id:"ciMin"}),no=h("input",{type:"text",placeholder:T("e.g. 'I ended up...' sounds natural","مثلا 'I ended up...' طبيعية"),value:t.note||"",id:"ciNote"});
  const stt=h("span",{class:"l-note",text:t.ts&&!t.auto?T("Checked in today.","سجلت النهارده."):""});
  w.append(h("div",{class:"card pad l-stack"},h("span",{class:"lbl",text:T("Check in (optional)","سجّل حضورك (اختياري)")}),h("div",{class:"l-grid2"},h("div",{class:"l-stack"},h("label",{text:T("Minutes practiced","دقايق التدريب")}),mi),h("div",{class:"l-stack"},h("label",{text:T("What did I learn today?","اتعلمت إيه النهارده؟")}),no)),
    h("div",{class:"l-row"},h("button",{class:"btn pri",type:"button",onclick:()=>{L.days[tk()]={min:Math.max(0,+mi.value||0),note:no.value.trim(),ts:Date.now()};save();try{updateTop()}catch{};stt.textContent=T("Checked in. Streak updated.","اتسجل. السلسلة اتحدثت.");toast(T("Checked in","اتسجل"))}},T("Check in for today","سجّل النهارده")),stt)));
  w.append(h("div",{class:"card pad l-stack"},h("h3",{text:T("A simple weekly routine","روتين أسبوعي بسيط")}),...LR.routine.map(r=>h("div",{class:"l-row l-rt"},h("span",{class:"l-pill",text:r[0]}),h("span",{text:r[1]})))));
}
function runTimer(btn,out){if(timer){clearInterval(timer);timer=null;tleft=60;out.textContent="01:00";btn.textContent=T("Start timer","ابدأ التايمر");return}
  tleft=60;btn.textContent=T("Stop","وقّف");timer=setInterval(()=>{tleft--;out.textContent=pad(Math.floor(tleft/60))+":"+pad(tleft%60);if(tleft<=0){clearInterval(timer);timer=null;out.textContent="00:00";btn.textContent=T("Start timer","ابدأ التايمر");mark();toast(T("Time. Nice work.","خلص الوقت. برافو."))}},1000)}
function weekRow(){const w=h("div",{class:"l-week"});const d=new Date();const day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);for(let i=0;i<7;i++){const k=dkey(d);const on=(stats.days[k]&&stats.days[k].lines>0)||L.days[k];w.append(h("div",{class:"l-day"+(on?" on":"")+(k===tk()?" today":"")},h("small",{text:d.toLocaleDateString(A()?"ar-EG":"en-US",{weekday:"short"})}),h("b",{text:d.getDate()})));d.setDate(d.getDate()+1)}return w}

/* ---------- Phrases ---------- */
function phraseCard(p){const id=lid(p);const c=h("div",{class:"l-card"+(L.learned[id]?" done":"")},
  p[4]==="i"?h("span",{class:"l-tag",text:T("Idiom","تعبير")}):null,h("div",{class:"l-en"},slots(p[1])),ar(p[2]),p[3]?h("div",{class:"l-eg",text:p[3]}):null,
  h("div",{class:"l-bar"},listen(p[1]),learnBtn(id),ib(T("Studio","استوديو"),()=>toStudio(plain(p[1]).slice(0,40),[p[3]&&p[4]==="i"?p[3]:p[1]]))));return c}
let refreshCount=()=>{};
function phrasesView(w){
  const s=st.ph,all=LR.phrases;const rr=()=>render();
  w.append(h("div",{class:"l-lead",text:T("Learn whole phrases and idioms, not single words. Listen, repeat out loud, then tap Got it.","اتعلم جُمل وتعبيرات كاملة مش كلمات لوحدها. اسمع وكرر بصوت عالي وبعدين علّم تمام.")}));
  const bar=h("div",{class:"l-tools"});segs(bar,[["All","All","الكل"],["p","Phrases","جمل"],["i","Idioms","تعبيرات"]],s.kind,k=>{s.kind=k;s.cat="All";s.n=60;rr()});
  search(bar,s.q,T("Search English or Arabic","دور بالإنجليزي أو العربي"),v=>{s.q=v;s.n=60;list()});w.append(bar);
  const kinds=all.filter(p=>s.kind==="All"||p[4]===s.kind);const cats=["All",...uniq(kinds.map(p=>p[0]))];
  chips(w,cats,s.cat,c=>{s.cat=c;s.n=60;rr()},c=>c==="All"?T("All","الكل"):c);
  const cnt=h("div",{class:"l-note"}),g=h("div",{class:"l-cards"}),mw=h("div",{class:"l-mw"});w.append(cnt,g,mw);
  function list(){const qq=low(s.q.trim());const f=kinds.filter(p=>(s.cat==="All"||p[0]===s.cat)&&(!qq||low(p[1]+" "+p[2]+" "+p[3]).includes(qq)));
    const done=f.filter(p=>L.learned[lid(p)]).length;cnt.textContent=T(`${done} of ${f.length} learned`,`${done} من ${f.length} اتعلموا`);
    g.textContent="";mw.textContent="";f.slice(0,s.n).forEach(p=>g.append(phraseCard(p)));more(mw,Math.min(s.n,f.length),f.length,()=>{s.n+=60;list()});if(!f.length)g.append(h("p",{class:"l-note",text:T("Nothing found.","مفيش نتايج.")}))}
  refreshCount=list;list();
}

/* ---------- Words ---------- */
function wordsView(w){
  const s=st.wd;const rr=()=>render();
  w.append(h("div",{class:"l-lead",text:T("Verbs, adjectives and pronunciation words. Pick a word, then use it in your own full sentence.","أفعال وصفات وكلمات بنطقها. اختار كلمة واستخدمها في جملة كاملة من عندك.")}));
  const bar=h("div",{class:"l-tools"});segs(bar,[["verbs","Verbs","أفعال"],["adjs","Adjectives","صفات"],["vocab","Pronunciation","نطق"]],s.t,k=>{s.t=k;s.cat="All";s.q="";s.n=60;rr()});
  search(bar,s.q,T("Search a word, past form or Arabic","دور على كلمة أو الماضي أو العربي"),v=>{s.q=v;s.n=60;list()});w.append(bar);
  const data=LR[s.t];const gi=s.t==="vocab"?null:0;
  if(gi!==null)chips(w,["All",...uniq(data.map(x=>x[0]))],s.cat,c=>{s.cat=c;s.n=60;rr()},c=>c==="All"?T("All","الكل"):c);
  const cnt=h("div",{class:"l-note"}),g=h("div",{class:"l-cards"}),mw=h("div",{class:"l-mw"});w.append(cnt,g,mw);
  function list(){const qq=low(s.q.trim());const f=data.filter(x=>(s.cat==="All"||gi===null||x[0]===s.cat)&&(!qq||low(x.join(" ")).includes(qq)));
    cnt.textContent=T(`${f.length} words`,`${f.length} كلمة`);g.textContent="";mw.textContent="";
    f.slice(0,s.n).forEach(x=>{let c;
      if(s.t==="verbs")c=h("div",{class:"l-card"},h("div",{class:"l-en"},h("b",{text:x[1]}),h("span",{class:"l-arrow",text:" → "}),h("b",{class:x[3]?"l-irr":"",text:x[2]}),x[3]?h("span",{class:"l-tag",text:T("irregular","شاذ")}):null),h("div",{class:"l-eg",text:x[4]}),ar(x[5]),h("div",{class:"l-bar"},listen(x[1]+". "+x[2]+". "+x[4]),learnBtn("v:"+x[1]+"|"+x[2])));
      else if(s.t==="adjs")c=h("div",{class:"l-card"},h("div",{class:"l-en"},h("b",{text:x[1]})),h("div",{class:"l-eg",text:x[2]}),ar(x[3]),h("div",{class:"l-bar"},listen(x[1]+". "+x[2]),learnBtn("a:"+x[1])));
      else c=h("div",{class:"l-card"},h("div",{class:"l-en"},h("b",{text:x[0]}),h("span",{class:"l-ipa",text:" "+x[1]})),ar(x[2]),h("div",{class:"l-bar"},listen(x[0]),learnBtn("w:"+x[0])));
      g.append(c)});
    more(mw,Math.min(s.n,f.length),f.length,()=>{s.n+=60;list()})}
  list();
}

/* ---------- Grammar ---------- */
function exRow(t){return h("div",{class:"l-exrow"},h("span",{text:t}),listen(t))}
function grammarView(w){
  w.append(h("div",{class:"l-lead",text:T("The core rules in one place: tenses, conditionals, modals, small words and linking words. Every example can be played.","القواعد الأساسية في مكان واحد: الأزمنة والشروط والموديلز والكلمات الصغيرة وكلمات الربط. كل مثال تقدر تسمعه.")}));
  w.append(h("h2",{class:"l-h2",text:T("Tenses","الأزمنة")}));
  LR.tenses.forEach((t,i)=>w.append(acc(t[0]+"  "+t[1],t[2],[h("div",{class:"l-formula",text:t[3]}),...t[4].map(exRow)],i===0)));
  w.append(h("h2",{class:"l-h2",text:T("Other rules","قواعد تانية")}));
  LR.other.forEach(o=>w.append(acc(o[0],o[1],o[2].map(it=>h("div",{class:"l-rule"},h("b",{text:it[0]}),exRow(it[1]))))));
  const list=(title,arr,cols)=>{w.append(h("h2",{class:"l-h2",text:title}));const g=h("div",{class:"l-cards"});arr.forEach(x=>g.append(h("div",{class:"l-card"},h("div",{class:"l-en"},h("b",{text:x[0]})),ar(x[1]),h("div",{class:"l-eg",text:x[2]}),h("div",{class:"l-bar"},listen(x[2])))));w.append(g)};
  list(T("Small words","كلمات صغيرة"),LR.small);list(T("Linking words","كلمات الربط"),LR.links);
  w.append(h("h2",{class:"l-h2",text:T("Practice sentences","جمل للتدريب")}));const bx=h("div",{class:"card pad l-stack"});LR.gsents.forEach(t=>bx.append(exRow(t)));w.append(bx);
}

/* ---------- Speaking ---------- */
function turns(arr,hide){const w=h("div",{class:"l-turns"+(hide?" hide":"")});arr.forEach(t=>{const me=/^you$/i.test(t[0]);w.append(h("div",{class:"l-turn"+(me?" me":"")},h("span",{class:"l-who",text:t[0]}),h("span",{class:"l-tx",onclick:e=>e.currentTarget.classList.toggle("shown")},t[1]),listen(t[1])))});return w}
function convBody(title,arr){const hid=st.sp.hide;const wrap=h("div",{class:"l-stack"});const tg=h("button",{class:"btn sm",type:"button"},T("Hide my lines","اخفي جملي"));const tw=turns(arr,hid);tg.onclick=()=>{tw.classList.toggle("hide");tg.classList.toggle("on")};
  wrap.append(h("div",{class:"l-row"},tg,h("button",{class:"btn sm",type:"button",onclick:()=>{let i=0;const nx=()=>{if(i>=arr.length)return;const t=arr[i++][1];say(t,nx)};nx()}},"▶ "+T("Play all","شغّل الكل")),h("button",{class:"btn sm",type:"button",onclick:()=>toStudio(title,arr.map(t=>t[1]))},T("Practice in Studio","اتمرن في الاستوديو"))),tw);return wrap}
function speakView(w){
  const s=st.sp;const rr=()=>render();
  w.append(h("div",{class:"l-lead",text:T("Everything you say out loud: shadowing lines, conversations, stories and tongue twisters. For real videos, use Home and Studio.","كل اللي بتقوله بصوت عالي: جمل شادوينج ومحادثات وقصص ومحرفات لسان. للفيديوهات الحقيقية استخدم Home و Studio.")}));
  const bar=h("div",{class:"l-tools"});segs(bar,[["shadow","Shadow lines","شادوينج"],["conv","Conversations","محادثات"],["story","Stories","قصص"],["tw","Twisters","محرفات"]],s.t,k=>{s.t=k;s.cat="All";s.q="";s.n=40;stopSay();rr()});w.append(bar);
  if(s.t==="shadow"){
    const sets=uniq(LR.shadow.map(x=>x[0]));sets.push("Daily sentences");if(!s.set)s.set=sets[0];
    chips(w,sets,s.set,c=>{s.set=c;s.i=0;stopSay();rr()});
    const lines=s.set==="Daily sentences"?LR.sents.map(t=>[s.set,t,""]):LR.shadow.filter(x=>x[0]===s.set);if(s.i>=lines.length)s.i=0;const cur=lines[s.i];
    const card=h("div",{class:"card pad l-stack"});
    card.append(h("div",{class:"l-note",text:`${s.i+1} / ${lines.length}`}),h("div",{class:"l-bigline",text:cur[1]}),ar(cur[2]));
    const loopB=h("button",{class:"btn"+(s.loop?" on":""),type:"button",onclick:()=>{s.loop=!s.loop;loopB.classList.toggle("on",s.loop);loopB.textContent=T("Loop: ","تكرار: ")+(s.loop?T("on","شغال"):T("off","مقفول"))}},T("Loop: ","تكرار: ")+(s.loop?T("on","شغال"):T("off","مقفول")));
    const play=()=>say(cur[1],()=>{if(s.loop&&root.isConnected)setTimeout(()=>{if(s.loop&&q("#v-learn.on"))play()},700)});
    card.append(h("div",{class:"l-row"},h("button",{class:"btn pri",type:"button",onclick:play},"▶ "+T("Listen","اسمع")),h("button",{class:"btn",type:"button",onclick:()=>{s.i=(s.i+1)%lines.length;stopSay();rr()}},T("Next line","الجملة اللي بعدها")),loopB,h("button",{class:"btn",type:"button",onclick:()=>toStudio(s.set,lines.map(x=>x[1]))},T("Shadow this set in Studio","اتمرن عليها في الاستوديو"))),
      h("p",{class:"l-note",text:T("Speak together with the voice, same speed and rhythm. Use Studio to record and get a score.","اتكلم مع الصوت بنفس السرعة والإيقاع. استخدم الاستوديو للتسجيل والتقييم.")}));w.append(card);
  }else if(s.t==="conv"){
    const cats=["All",...uniq(LR.convs.map(c=>c[1]))];chips(w,cats,s.cat,c=>{s.cat=c;rr()},c=>c==="All"?T("All","الكل"):c);
    const g=h("div",{class:"l-stack"});LR.convs.filter(c=>s.cat==="All"||c[1]===s.cat).forEach(c=>{const d=acc(c[0],c[1]+" · "+c[2].length+" "+T("lines","جمل"),[]);const b=d.querySelector(".l-ab");let ok=0;d.addEventListener("toggle",()=>{if(d.open&&!ok){ok=1;b.append(convBody(c[0],c[2]))}else if(!d.open)stopSay()});g.append(d)});w.append(g);
  }else if(s.t==="story"){
    const tb=h("div",{class:"l-tools"});search(tb,s.q,T("Search stories","دور في القصص"),v=>{s.q=v;list()});w.append(tb);const g=h("div",{class:"l-stack"});w.append(g);
    function list(){const qq=low(s.q.trim());g.textContent="";LR.stories.filter(x=>!qq||low(x[0]+" "+x[1].join(" ")).includes(qq)).slice(0,60).forEach(x=>{const d=acc(x[0],x[1].join(" ").split(/\s+/).length+" "+T("words","كلمة"),[]);let ok=0;const b=d.querySelector(".l-ab");d.addEventListener("toggle",()=>{if(d.open&&!ok){ok=1;const full=x[1].join(" ");b.append(...x[1].map(p=>h("p",{class:"l-para",text:p})),h("div",{class:"l-row"},h("button",{class:"btn sm",type:"button",onclick:()=>sayAll(full)},"▶ "+T("Listen","اسمع")),h("button",{class:"btn sm",type:"button",onclick:stopSay},T("Stop","وقّف")),h("button",{class:"btn sm",type:"button",onclick:()=>toStudio(x[0],chunks(full))},T("Shadow in Studio","اتمرن في الاستوديو"))))}else if(!d.open)stopSay()});g.append(d)})}list();
  }else{
    const lv=["All",...uniq(LR.tw.map(x=>x[0]))];chips(w,lv,s.cat,c=>{s.cat=c;s.n=40;rr()},c=>c==="All"?T("All","الكل"):c);
    w.append(h("div",{class:"card pad l-stack"},h("b",{text:T("Sound tips","نصايح للنطق")}),...LR.tips.map(t=>h("div",{class:"l-note",text:t}))));
    const f=LR.tw.filter(x=>s.cat==="All"||x[0]===s.cat);const g=h("div",{class:"l-stack"}),mw=h("div",{class:"l-mw"});w.append(g,mw);
    (function list(){g.textContent="";mw.textContent="";f.slice(0,s.n).forEach(x=>g.append(h("div",{class:"card l-line"},h("span",{class:"l-tag",text:x[0].split(" ")[0]}),h("span",{class:"l-tx",text:x[1]}),listen(x[1],0),ib(T("Slow","بطيء"),()=>say(x[1],null,.6)))));more(mw,Math.min(s.n,f.length),f.length,()=>{s.n+=40;list()})})();
  }
}

/* ---------- Interview ---------- */
function interviewView(w){
  const s=st.iv;const rr=()=>render();
  w.append(h("div",{class:"l-lead",text:T("Prepare for any English interview: the common questions with starters you can fill in, ready-made answer lines, key words and full mock interviews.","جهّز لأي انترفيو إنجليزي: الأسئلة الشائعة ببدايات تكملها، وجمل جاهزة، وكلمات مهمة، وانترفيوهات تجريبية كاملة.")}));
  const bar=h("div",{class:"l-tools"});segs(bar,[["q","Questions","أسئلة"],["lines","Answer lines","جمل جاهزة"],["kw","Key words","كلمات"],["mock","Mock interviews","انترفيو تجريبي"]],s.t,k=>{s.t=k;s.cat="All";stopSay();rr()});w.append(bar);
  if(s.t==="q"){const g=h("div",{class:"l-cards one"});LR.iv.forEach(x=>{const id=x[3];const ta=h("textarea",{placeholder:T("Write your own answer here. It is saved in this browser.","اكتب إجابتك هنا. بتتحفظ في المتصفح ده."),rows:3});ta.value=L.intro[id]||"";ta.addEventListener("input",()=>{L.intro[id]=ta.value;save()});
    g.append(h("div",{class:"l-card"},h("div",{class:"l-bigline sm",text:x[0]}),h("div",{class:"l-eg"},T("Starter: ","بداية: "),slots(x[1])),ar(x[2]),ta,h("div",{class:"l-bar"},listen(x[0]),ib("▶ "+T("My answer","إجابتي"),()=>{if(ta.value.trim())sayAll(ta.value);else toast(T("Write an answer first","اكتب إجابة الأول"))}),ib(T("Studio","استوديو"),()=>{if(ta.value.trim())toStudio(x[0],chunks(ta.value));else toast(T("Write an answer first","اكتب إجابة الأول"))}),h("button",{class:"l-ib",type:"button",onclick:stopSay},"■"))))});w.append(g)}
  else if(s.t==="lines"){chips(w,["All",...uniq(LR.about.map(x=>x[0]))],s.cat,c=>{s.cat=c;rr()},c=>c==="All"?T("All","الكل"):c);const g=h("div",{class:"l-stack"});LR.about.filter(x=>s.cat==="All"||x[0]===s.cat).forEach(x=>g.append(h("div",{class:"card l-line"},h("span",{class:"l-tx"},h("span",{text:x[1]}),ar(x[2])),listen(x[1]),ib(T("Studio","استوديو"),()=>toStudio(x[0],[x[1]])))));w.append(g)}
  else if(s.t==="kw"){const g=h("div",{class:"l-cards"});LR.iw.forEach(x=>g.append(h("div",{class:"l-card"},h("div",{class:"l-en"},h("b",{text:x[0]})),ar(x[1]),h("div",{class:"l-eg",text:x[2]}),h("div",{class:"l-bar"},listen(x[2])))));w.append(g)}
  else{const g=h("div",{class:"l-stack"});LR.mock.forEach(c=>{const d=acc(c[0],c[1].length+" "+T("lines","جمل"),[]);const b=d.querySelector(".l-ab");let ok=0;d.addEventListener("toggle",()=>{if(d.open&&!ok){ok=1;b.append(convBody(c[0],c[1]))}else if(!d.open)stopSay()});g.append(d)});w.append(g)}
}

/* ---------- Resources ---------- */
function host(u){try{return new URL(u).hostname.replace(/^www\./,"")}catch{return u}}
function resView(w){
  const s=st.rs;const rr=()=>render();
  w.append(h("div",{class:"l-lead",text:T("Hand-picked sites, podcasts, tests and courses, grouped by folder. Links open in a new tab.","مواقع وبودكاست واختبارات وكورسات مختارة، مقسمة في فولدرات. الروابط بتفتح في تاب جديد.")}));
  const tb=h("div",{class:"l-tools"});search(tb,s.q,T("Search links","دور في الروابط"),v=>{s.q=v;list()});w.append(tb);
  chips(w,["All",...RS.map(g=>g[0])],s.cat,c=>{s.cat=c;rr()},c=>c==="All"?T("All","الكل"):c);
  const box=h("div");w.append(box);
  function list(){const qq=low(s.q.trim());box.textContent="";let any=0;RS.filter(g=>s.cat==="All"||g[0]===s.cat).forEach(g=>{const it=g[2].filter(r=>!qq||low(r[0]+" "+r[1]+" "+r[2]+" "+g[0]).includes(qq));if(!it.length)return;any=1;
    box.append(h("div",{class:"l-rh"},h("h2",{class:"l-h2",text:g[0]}),h("span",{class:"l-ar",text:g[1]})));const gr=h("div",{class:"l-cards"});
    it.forEach(r=>gr.append(h("a",{class:"l-link",href:r[1],target:"_blank",rel:"noopener noreferrer"},h("b",{text:r[0]}),h("small",{text:host(r[1])}),r[2]?h("span",{class:"l-ar",text:r[2]}):null)));box.append(gr)});
    if(!any)box.append(h("p",{class:"l-note",text:T("Nothing found.","مفيش نتايج.")}))}
  list();
}

/* ---------- Journal (inside Progress) ---------- */
function journal(){
  const v=q("#v-progress");if(!v)return;let j=q("#lJournal");if(!j){j=h("div",{id:"lJournal"});v.append(j)}j.textContent="";
  const mins=k=>(L.days[k]?+L.days[k].min||0:0)+Math.round(((stats.days[k]||{}).secs||0)/60);
  const heat=h("div",{class:"l-heat"});const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7)-28);
  for(let i=0;i<35;i++){const k=dkey(d),m=mins(k),on=(stats.days[k]&&stats.days[k].lines>0)||L.days[k];heat.append(h("div",{class:"l-cell"+(m>=20?" l3":m>=8?" l2":on?" l1":""),title:k+" · "+m+" min"}));d.setDate(d.getDate()+1)}
  const keys=Object.keys(L.days).filter(k=>true).sort();const tot=keys.reduce((a,k)=>a+mins(k),0);
  let best=0,run=0,prev=null;const all=uniq([...keys,...Object.keys(stats.days).filter(k=>stats.days[k].lines>0)]).sort();all.forEach(k=>{const dt=new Date(k+"T12:00:00");if(prev&&Math.round((dt-prev)/864e5)===1)run++;else run=1;prev=dt;if(run>best)best=run});
  j.append(h("h2",{class:"l-h2",style:"margin-top:26px",text:T("Journal","اليوميات")}),
    h("div",{class:"l-grid2"},h("div",{class:"card pad l-stack"},h("span",{class:"lbl",text:T("Last 5 weeks","آخر ٥ أسابيع")}),heat,h("p",{class:"l-note",text:T("Darker means more minutes. Studio time and check-ins both count.","الأغمق يعني دقايق أكتر. وقت الاستوديو وتسجيل الحضور بيتحسبوا.")})),
      h("div",{class:"card pad l-stack"},h("span",{class:"lbl",text:T("Totals","الإجماليات")}),h("div",{class:"l-tot"},h("div",{},h("b",{text:window.streak()}),h("span",{text:T("Streak","السلسلة")})),h("div",{},h("b",{text:best}),h("span",{text:T("Best streak","أفضل سلسلة")})),h("div",{},h("b",{text:all.length}),h("span",{text:T("Days","أيام")})),h("div",{},h("b",{text:tot}),h("span",{text:T("Minutes","دقايق")})),h("div",{},h("b",{text:Object.keys(L.learned).length}),h("span",{text:T("Items learned","حاجات اتعلمتها")}))))),
    h("div",{class:"card pad l-stack",style:"margin-top:16px"},h("span",{class:"lbl",text:T("Notes","ملاحظات")}),...(keys.filter(k=>L.days[k].note).reverse().slice(0,20).map(k=>h("div",{class:"l-entry"},h("small",{text:k+(L.days[k].min?" · "+L.days[k].min+" min":"")}),h("div",{text:L.days[k].note})))).concat(keys.some(k=>L.days[k].note)?[]:[h("p",{class:"l-note",text:T("Notes from your check-ins show up here.","ملاحظات تسجيل الحضور بتظهر هنا.")})])));
}

/* ---------- router ---------- */
function render(){
  if(!root)return;root.textContent="";
  const nav=h("div",{class:"l-sub"});SUBS.forEach(([k,en,arx])=>nav.append(h("button",{class:"l-tabbtn"+(k===sub?" on":""),type:"button",onclick:()=>{if(k===sub)return;sub=k;store.set("lsub",k);stopSay();st.sp.loop=false;if(timer){clearInterval(timer);timer=null}render();scrollTo({top:0})}},T(en,arx))));
  root.append(h("div",{class:"l-top"},h("div",{},h("h1",{text:T("Learn English","تعلّم إنجليزي")}),h("p",{class:"l-sublead",text:T("Phrases, words, grammar, speaking, interview prep and links, all in one place.","جمل وكلمات وقواعد وكلام وتحضير انترفيو وروابط، كلها في مكان واحد."),})),
    h("div",{class:"seg l-speed",title:T("Voice speed","سرعة الصوت")},...[[.75,"0.75×"],[.9,"0.9×"],[1.05,"1.05×"]].map(([v,l])=>h("button",{class:Math.abs(spd-v)<.01?"on":"",type:"button",onclick:()=>{spd=v;store.set("lspd",v);render()}},l)))),nav);
  const w=h("div",{class:"l-body"});root.append(w);
  const needLrn=sub!=="res",bad=needLrn?(!window.LRN||!LR.phrases||!LR.prompts||!LR.tenses||!LR.iv?["data/learn.js"]:[]):(!window.RES?["data/resources.js"]:[]);
  if(bad.length){w.append(h("div",{class:"card pad l-stack"},h("h3",{text:T("This section needs a file that is missing or outdated","القسم ده محتاج ملف ناقص أو قديم")}),h("p",{class:"l-note",text:bad.join(", ")+" "+T("must be in the data folder next to index.html. Upload it, then hard-refresh (Ctrl+Shift+R).","لازم يكون في فولدر data جنب index.html. ارفعه وبعدين حدّث الصفحة (Ctrl+Shift+R).")})));return}
  try{({today:todayView,phrases:phrasesView,words:wordsView,grammar:grammarView,speak:speakView,interview:interviewView,res:resView}[sub]||todayView)(w)}catch(e){console.error(e);w.append(h("div",{class:"card pad l-stack"},h("h3",{text:T("This section hit an error","القسم ده فيه مشكلة")}),h("p",{class:"l-note",text:String(e&&e.message||e)+" · "+T("Try a hard refresh. If it stays, the data file may be a different version.","جرّب تحديث كامل. لو فضل، ممكن ملف الداتا نسخة مختلفة.")})))}
}
window.lrnRender=render;
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.v==="learn")render();else{stopSay();st.sp.loop=false;if(timer){clearInterval(timer);timer=null}}}));
const lb=q("#langBtn");if(lb)lb.addEventListener("click",()=>{render();if(q("#v-progress.on"))journal()});
const _rp=window.renderProgress;window.renderProgress=function(){_rp();journal()};try{renderProgress=window.renderProgress}catch(e){}
const hb=q("#heroLearn");if(hb)hb.onclick=()=>{sub="today";store.set("lsub","today");goTab("learn")};
window.lrnGo=(s)=>{sub=s;goTab("learn")};
try{updateTop()}catch{}
})();
