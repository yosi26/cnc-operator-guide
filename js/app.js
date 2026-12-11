/* ---------- האפליקציה ---------- */
(function(){
 const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>Array.from((r||document).querySelectorAll(s));
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':`&amp;`,'<':`&lt;`,'>':`&gt;`,'"':`&quot;`}[c]));
 const F=s=>esc(s).replace(/\[\[(.+?)\]\]/g,`<kbd class="k">$1</kbd>`).replace(/\*\*(.+?)\*\*/g,`<strong>$1</strong>`);
 const KEY=`opguide.v1`;
 let st={m:`lathe`,c:`smooth`,chk:{},calc:`speed`,model:`integrex`,mi:`day`,pt:`units`,mt:`ax`};
 try{const s=JSON.parse(localStorage.getItem(KEY)||`null`);if(s&&typeof s===`object`)st=Object.assign(st,s)}catch(e){}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
 const MN={lathe:`מחרטה`,mc:`מרכז עיבוד`},CN={smooth:`Smooth`,matrix:`Matrix`,'640':`Fusion 640`};
 const SEV={crit:`לעצור ולקרוא לטכנאי`,warn:`לבדוק לפני שממשיכים`,info:`לתקן ולהמשיך`};
 const main=$(`#main`);let pending=null;
 const ROUTES=[[`home`,`בית`],[`operate`,`הפעלה`],[`models`,`תלת-ממד`],[`alarms`,`אזעקות`],[`calc`,`מחשבונים`],[`program`,`תכנות`],[`maint`,`תחזוקה`],[`trouble`,`תקלות`],[`machines`,`מכונות`],[`safety`,`בטיחות`],[`cam`,`SolidCAM`],[`more`,`עוד`]];
 const ICON={home:`<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>`,operate:`<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>`,models:`<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 12l9-5M12 12v10M12 12L3 7"/>`,alarms:`<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>`,more:`<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>`};

 function sheet(t,p,no){return `<section class="sheet"><div class="sheet-t"><h1>${t}</h1><p>${p}</p></div><div class="sheet-b"><div><small>SHEET</small><b>${no} / 11</b></div><div><small>UNIT</small><b>${st.m===`lathe`?`LATHE`:`M/C`}</b></div><div><small>CNC</small><b>${st.c===`640`?`F-640`:st.c.toUpperCase()}</b></div></div></section>`}
 function ctxChips(withCtrl){return `<div class="stack" style="gap:8px"><div class="chips" role="group" aria-label="סוג מכונה">${Object.keys(MN).map(k=>`<button class="chip" data-m="${k}" aria-pressed="${st.m===k}">${MN[k]}</button>`).join(``)}</div>${withCtrl?`<div class="chips" role="group" aria-label="סוג בקר">${Object.keys(CN).map(k=>`<button class="chip" data-c="${k}" aria-pressed="${st.c===k}"><span class="ltr">${CN[k]}</span></button>`).join(``)}</div>`:``}</div>`}
 function bindCtx(re){$$(`[data-m]`,main).forEach(b=>b.onclick=()=>{st.m=b.dataset.m;save();re();topCtx()});$$(`[data-c]`,main).forEach(b=>b.onclick=()=>{st.c=b.dataset.c;save();re();topCtx()})}
 function topCtx(){$(`#ctx`).innerHTML=`<button id="cm" aria-label="החלפת סוג מכונה">${MN[st.m]}</button><button id="cc" aria-label="החלפת בקר"><span class="ltr">${CN[st.c]}</span></button>`;
  $(`#cm`).onclick=()=>{st.m=st.m===`lathe`?`mc`:`lathe`;save();route()};$(`#cc`).onclick=()=>{const k=Object.keys(CN);st.c=k[(k.indexOf(st.c)+1)%k.length];save();route()}}
 function go(r,id,extra){pending=id||null;if(extra)Object.assign(st,extra);if(location.hash===`#`+r)route();else location.hash=r}
 function afterRender(){if(!pending)return;const el=main.querySelector(`[data-id="${pending}"]`);pending=null;if(el){if(el.tagName===`DETAILS`)el.open=true;el.scrollIntoView({block:`start`});el.classList.add(`hl`);setTimeout(()=>el.classList.remove(`hl`),1600)}}

 /* ----- חיפוש ----- */
 let IDX=null;
 function index(){if(IDX)return IDX;const I=[];
  D.proc.forEach(p=>I.push({k:`הפעלה · ${MN[p.m]}`,t:p.t,s:(p.t+` `+p.s.join(` `)+` `+(p.w||[]).join(` `)).toLowerCase(),r:`operate`,id:p.id,x:{m:p.m,c:p.c.indexOf(st.c)<0?p.c[0]:st.c}}));
  D.alarms.forEach(a=>I.push({k:`אזעקה ${a.n}`,t:a.nm,s:(a.n+` `+a.nm+` `+a.he+` `+a.act).toLowerCase(),r:`alarms`,id:`al-`+a.n,q:String(a.n)}));
  D.plc.forEach(a=>I.push({k:`אזעקת PLC ${a.n}`,t:a.nm,s:(a.n+` `+a.nm+` `+a.act).toLowerCase(),r:`alarms`,id:`plc-`+a.n,q:String(a.n)}));
  D.trouble.forEach(t=>I.push({k:`פתרון תקלות`,t:t.t,s:(t.t+` `+t.tags+` `+t.c.join(` `)+` `+t.f.join(` `)).toLowerCase(),r:`trouble`,id:t.id}));
  [`mc`,`lathe`].forEach(m=>D.units[m].forEach(g=>g.items.forEach(u=>I.push({k:`יחידת MAZATROL · ${MN[m]}`,t:u.n,s:(u.n+` `+u.d).toLowerCase(),r:`program`,id:`u-`+m+`-`+u.n,x:{m,pt:`units`}}))));
  D.gM.forEach(g=>I.push({k:`קוד G · מרכז עיבוד`,t:g[0]+` · `+g[1],s:(g[0]+` `+g[1]).toLowerCase(),r:`program`,id:`g-`+g[0],x:{m:`mc`,pt:`g`}}));
  D.gT.forEach(g=>I.push({k:`קוד G · מחרטה`,t:g[0]+` · `+g[1],s:(g[0]+` `+g[1]).toLowerCase(),r:`program`,id:`g-`+g[0],x:{m:`lathe`,pt:`g`}}));
  D.models.forEach(m=>I.push({k:`מודל תלת-ממדי`,t:m.n+` · `+m.sub,s:(m.n+` `+m.sub+` `+m.series+` `+m.about).toLowerCase(),r:`models`,x:{model:m.id}}));
  D.catalog.forEach(f=>f.series.forEach(s=>I.push({k:f.name,t:s.n,s:(s.n+` `+s.d).toLowerCase(),r:`machines`,id:`s-`+s.n})));
  D.lineup.forEach(g=>g.items.forEach(s=>I.push({k:`סדרה · `+g.g,t:s[0],s:(s[0]+` `+s[1]).toLowerCase(),r:`machines`,id:`ln-`+g.g})));
  D.calcs.forEach(c=>I.push({k:`מחשבון`,t:c.t,s:(c.t+` `+c.d).toLowerCase(),r:`calc`,x:{calc:c.id}}));
  D.functions.forEach(f=>I.push({k:`פונקציית בקר`,t:f.n,s:(f.n+` `+f.d).toLowerCase(),r:`machines`,id:`fn`}));
  D.maint.forEach(g=>g.items.forEach(i=>I.push({k:`תחזוקה · `+g.t,t:i[1],s:i[1].toLowerCase(),r:`maint`,x:{mi:g.id}})));
  D.cam.pc.concat(D.cam.mach).forEach(x=>I.push({k:`SolidWorks ו-SolidCAM`,t:x.replace(/\*\*|\[\[|\]\]/g,``).slice(0,70),s:x.toLowerCase(),r:`cam`}));D.cam.pit.forEach(x=>I.push({k:`SolidCAM · טעות נפוצה`,t:x[0],s:(x[0]+` `+x[1]).toLowerCase(),r:`cam`}));
  return IDX=I}
 function search(q){q=q.trim().toLowerCase();if(q.length<2&&!/^\d+$/.test(q))return [];const tk=q.split(/\s+/);
  const res=index().filter(i=>tk.every(t=>i.s.indexOf(t)>=0));
  if(/^\d+$/.test(q))res.sort((a,b)=>(b.q===q)-(a.q===q));return res.slice(0,40)}

 /* ----- בית ----- */
 function home(){
  const tiles=[[`operate`,`01`,`הפעלה שלב אחר שלב`,`תוכנית חדשה, מדידת כלים, אפס חלק, הרצה וגיבוי`],[`models`,`02`,`המכונה בתלת-ממד`,`כניסה לכל תצורה, הזזת צירים והצבת חלק`],[`alarms`,`03`,`אזעקות`,`הקלד מספר וקבל פירוש ומה לעשות`],[`calc`,`04`,`מחשבונים`,`סל"ד, קידמה, הספק, טיב שטח והברגות`],
   [`trouble`,`05`,`פתרון תקלות`,`לפי מה שרואים ליד המכונה`],[`program`,`06`,`תכנות`,`יחידות MAZATROL וקודי G`],[`maint`,`07`,`תחזוקה`,`רשימות בדיקה למשמרת, לשבוע, לחודש ולחצי שנה`],[`safety`,`08`,`בטיחות והרצה ראשונה`,`מה בודקים לפני שלוחצים CYCLE START`],[`machines`,`09`,`מכונות וסדרות`,`משפחות, דורות קודמים ובקרים`],[`cam`,`10`,`SolidWorks ו-SolidCAM`,`מהמודל ועד שהתוכנית רצה במכונה`]];
  main.innerHTML=`<section class="sheet"><div class="sheet-t"><h1>מדריך המפעיל</h1><p>כל מה שצריך ליד המכונה, בעברית: נהלי הפעלה, אזעקות, חישובי חיתוך, תחזוקה ומודל תלת-ממדי של המכונה. למחרטות, למרכזי עיבוד ולמכונות רב-תהליכיות עם בקר MAZATROL.</p></div><div class="sheet-b"><div><small>SHEET</small><b>00 / 11</b></div><div><small>UNIT</small><b>${st.m===`lathe`?`LATHE`:`M/C`}</b></div><div><small>CNC</small><b>${st.c===`640`?`F-640`:st.c.toUpperCase()}</b></div></div></section>
  <div class="stage hero"><div class="vp" id="vp"></div><span class="tag">SCHEMATIC MODEL</span><div class="tools"><button id="enter">כנס למכונה</button></div><span class="hint">רב-תהליכית אופקית, ראש כרסום בציר B</span></div>
  <div class="field"><label for="q">חיפוש בכל המדריך</label><input type="search" id="q" placeholder="מספר אזעקה, מקש, קוד G או מילה" autocomplete="off" enterkeyhint="search"></div>
  <div id="res"></div>
  <div id="rest" class="stack" style="gap:18px">
   <div class="card pad stack"><h3>המכונה והבקר שלי</h3><p class="muted small">הבחירה מסננת את נהלי ההפעלה, יחידות התכנות ורשימות התחזוקה.</p>${ctxChips(true)}</div>
   <div class="grid">${tiles.map(t=>`<a class="tile" href="#${t[0]}"><i>${t[1]}</i><b>${t[2]}</b><span>${t[3]}</span></a>`).join(``)}</div>
   ${window.APK_URL?`<a class="btn" href="${window.APK_URL}" download>הורדת האפליקציה לאנדרואיד (APK)</a>`:``}
   ${window.WIN_URL?`<a class="btn" href="${window.WIN_URL}" download>הורדת התוכנה למחשב Windows (zip)</a>`:``}
   <div class="box warn"><b>לפני הרצה ראשונה של תוכנית</b><ul class="list">${D.safety.first.slice(0,3).map(x=>`<li>${F(x)}</li>`).join(``)}</ul><p style="margin-top:6px"><a href="#safety">הרשימה המלאה</a></p></div>
   ${foot()}
  </div>`;
  bindCtx(home);mountHero();
  $(`#enter`).onclick=()=>go(`models`,null,{model:`integrex`});
  const q=$(`#q`);q.oninput=()=>{const r=search(q.value),box=$(`#res`);$(`#rest`).style.display=q.value.trim()?`none`:``;
   if(!q.value.trim()){box.innerHTML=``;return}
   box.innerHTML=r.length?`<div class="card">${r.map((x,i)=>`<button class="al" data-i="${i}" style="width:100%;text-align:start;background:none;border:0;border-bottom:1px solid var(--line);cursor:pointer;grid-template-columns:1fr"><span class="src">${esc(x.k)}</span><span><b>${esc(x.t)}</b></span></button>`).join(``)}</div>`:`<div class="card empty">לא נמצאה התאמה. נסה מילה אחרת, או מספר אזעקה בלבד.</div>`;
   $$(`[data-i]`,box).forEach(b=>b.onclick=()=>{const x=r[+b.dataset.i];if(x.q)st.aq=x.q;go(x.r,x.id,x.x)})}}
 function foot(){return `<footer class="ft">כלי עזר עצמאי למפעילים. אינו מסמך רשמי של יצרן המכונה. בכל סתירה, ספר ההפעלה וספר התחזוקה של המכונה שלך קובעים. המודלים התלת-ממדיים סכמטיים ואינם בקנה מידה.</footer>`}
 function mountHero(){const vp=$(`#vp`);if(!vp)return;if(!M3.ok()){vp.innerHTML=`<div class="fail">התצוגה התלת-ממדית לא נטענה. שאר המדריך פועל כרגיל.</div>`;return}
  try{M3.mount(vp,`integrex`,{auto:true})}catch(e){vp.innerHTML=`<div class="fail">התצוגה התלת-ממדית אינה נתמכת במכשיר הזה.</div>`}}

 /* ----- הפעלה ----- */
 function operate(){
  const list=D.proc.filter(p=>p.m===st.m&&p.c.indexOf(st.c)>=0);
  main.innerHTML=sheet(`הפעלה שלב אחר שלב`,`כרטיסי עזר מקוצרים לפעולות היומיומיות. בחר מכונה ובקר, ופתח את הפעולה.`,`01`)+ctxChips(true)+
   D.procCats.map(cat=>{const ps=list.filter(p=>p.cat===cat);if(!ps.length)return ``;
    return `<div class="stack"><div class="sec-h"><h2>${cat}</h2><span>${ps.length}</span></div>${ps.map((p,i)=>`<details class="acc" data-id="${p.id}"><summary><span class="n">${String(i+1).padStart(2,`0`)}</span><span>${esc(p.t)}</span></summary><div class="body">
     ${p.pre?`<div class="box note">${F(p.pre)}</div>`:``}
     ${p.w?`<div class="box crit"><b>זהירות</b><ul class="list">${p.w.map(x=>`<li>${F(x)}</li>`).join(``)}</ul></div>`:``}
     <ol class="steps">${p.s.map(x=>`<li><span>${F(x)}</span></li>`).join(``)}</ol>
     ${p.n?`<div class="box ok"><b>טוב לדעת</b><ul class="list">${p.n.map(x=>`<li>${F(x)}</li>`).join(``)}</ul></div>`:``}
     ${p.c.length<3?`<p class="src">תקף לבקרים: ${p.c.map(c=>CN[c]).join(`, `)}</p>`:``}</div></details>`).join(``)}</div>`}).join(``)+
   `<div class="box note">${D.procNote}</div>`;
  bindCtx(operate)}

 /* ----- תלת-ממד ----- */
 function models(){
  const m=D.models.find(x=>x.id===st.model)||D.models[0];st.model=m.id;
  M3.unmount();
  const looks=m.looks||[],lk=looks.find(l=>l.id===st.look)||looks[looks.length-1];
  const real=!!(lk&&st.real!==false&&window.THREE&&THREE.GLTFLoader);
  main.innerHTML=sheet(`המכונה בתלת-ממד`,`בחר תצורה, סובב אותה באצבע, היכנס פנימה, הזז את הצירים והקש על רכיב כדי לדעת מה הוא עושה.`,`02`)+
  `<div class="chips scroll" id="mpick">${D.models.map(x=>`<button class="chip" data-mod="${x.id}" aria-pressed="${x.id===m.id}">${esc(x.n)}</button>`).join(``)}</div>
  <div><h2>${esc(m.n)}</h2><p class="muted">${esc(m.sub)}</p></div>
  ${looks.length?`<div class="chips" id="vmode" role="group" aria-label="סוג תצוגה"><button class="chip" data-vm="0" aria-pressed="${!real}">סכמטי עם צירים</button>${looks.map(l=>`<button class="chip" data-vl="${l.id}" aria-pressed="${real&&l===lk}">${esc(l.label)}</button>`).join(``)}</div>`:``}
  <div class="stage"><div class="vp" id="vp"></div><span class="tag">${real?(lk.real.move?`AI MODEL · NOT TO SCALE`:`AI SHELL · SCHEMATIC PARTS`):`SCHEMATIC · NOT TO SCALE`}</span>
   <span class="hint">גרור לסיבוב · צבוט לזום · הקש על רכיב</span>${real?`<span class="load" id="rvl">טוען מעטפת…</span>`:``}</div>
  <div class="chips scroll" id="vtools" aria-label="מבטים ותצוגה"><button class="chip" data-v="in">כנס פנימה</button><button class="chip" data-v="out">מבחוץ</button><button class="chip" data-v="op">עמדת מפעיל</button><button class="chip" data-v="top">מלמעלה</button><button class="chip" id="shl">מעטפת: שקופה</button>${real?``:`<button class="chip" id="dor" aria-pressed="false">פתח דלת</button>`}</div>
  <div id="pinfo"></div>
  <div class="card"><div class="tabs" role="tablist">${[[`ax`,`צירים`],[`parts`,`רכיבים`],[`fx`,`הצבת חלק`],[`ser`,`סדרות`]].map(t=>`<button role="tab" data-mt="${t[0]}" aria-selected="${st.mt===t[0]}">${t[1]}</button>`).join(``)}</div><div class="pad" id="mtab"></div></div>
  ${real?(lk.real.move?`<div class="box note">המכונה היא דגם להמחשה שנוצר בכלי בינה מלאכותית, לא שרטוט יצרן. ${esc(lk.real.moving||`ראש הכרסום, התפסנית והיחידה הימנית`)} זזים עם המחוונים, וחלק העבודה מצויר בנפרד. הדגם אינו בקנה מידה, ומהלכי הצירים באחוזים ולא במילימטרים. בטלפון חלש הטעינה יכולה לקחת זמן.</div>`:`<div class="box note">המעטפת החיצונית היא דגם להמחשה שנוצר בכלי בינה מלאכותית, לא שרטוט יצרן. החלקים שבפנים הם מהמודל הסכמטי: הם מראים אילו רכיבים קיימים ואיך כל ציר נע, לא בקנה מידה, ומהלכי הצירים באחוזים ולא במילימטרים.</div>`):`<div class="box note">מודל סכמטי של תצורת המכונה, שנבנה להדרכה. הוא מראה אילו רכיבים קיימים, איך כל ציר נע ואיפה יושב החלק. הוא אינו שרטוט יצרן, אינו בקנה מידה, ומהלכי הצירים בו באחוזים ולא במילימטרים.</div>`}`;
  $$(`[data-mod]`,main).forEach(b=>b.onclick=()=>{st.model=b.dataset.mod;save();models()});
  $$(`[data-vm]`,main).forEach(b=>b.onclick=()=>{st.real=false;save();models()});
  $$(`[data-vl]`,main).forEach(b=>b.onclick=()=>{st.real=true;st.look=b.dataset.vl;save();models()});
  $$(`[data-mt]`,main).forEach(b=>b.onclick=()=>{st.mt=b.dataset.mt;save();$$(`[data-mt]`,main).forEach(x=>x.setAttribute(`aria-selected`,x===b));mtab()});
  const vp=$(`#vp`);let ok=false;
  const ld=$(`#rvl`),onState=(k,v)=>{if(!ld)return;if(k===`loading`)ld.textContent=v==null?`טוען מעטפת…`:`טוען מעטפת… ${Math.round(v*100)}%`;else{ld.remove();if(k===`error`){const n=document.createElement(`div`);n.className=`box warn`;n.textContent=`המעטפת האמיתית לא נטענה, מוצג המודל הסכמטי. בדוק חיבור לאינטרנט ונסה שוב.`;$(`.stage`,main).after(n)}}};
  if(M3.ok()){try{M3.mount(vp,m.id,real?{onPick:id=>{pinfo();if(st.mt===`parts`)mtab()},glb:lk.glb,real:lk.real,onState}:{onPick:id=>{pinfo();if(st.mt===`parts`)mtab()}});ok=true}catch(e){}}
  if(!ok){vp.innerHTML=`<div class="fail">התצוגה התלת-ממדית לא נטענה במכשיר הזה. רשימת הרכיבים וההנחיות להצבת חלק זמינות למטה.</div>`;$(`#vtools`).style.display=`none`}
  const SH=[`שקופה`,`מלאה`,`מוסתרת`],shl=$(`#shl`),shLab=()=>{if(ok)shl.textContent=`מעטפת: `+SH[M3.shellMode()]};shLab();
  $$(`[data-v]`,main).forEach(b=>b.onclick=()=>{M3.view(b.dataset.v);shLab()});
  shl.onclick=function(){const n=(M3.shellMode()+1)%3;M3.shell(n);shLab()};
  if($(`#dor`))$(`#dor`).onclick=function(){const on=this.getAttribute(`aria-pressed`)!==`true`;this.setAttribute(`aria-pressed`,on);this.textContent=on?`סגור דלת`:`פתח דלת`;M3.door(on)};
  function pinfo(){const id=M3.selected(),p=ok&&id?M3.parts().find(x=>x.id===id):null;$(`#pinfo`).innerHTML=p?`<div class="card pad stack" style="gap:6px;border-color:var(--accent)"><div class="row"><span class="dot" style="background:${p.col}"></span><h3>${esc(p.name)}</h3></div><p>${esc(p.desc)}</p></div>`:``}
  function mtab(){const el=$(`#mtab`);
   if(!ok&&(st.mt===`ax`||st.mt===`parts`||st.mt===`fx`)){st.mt=`ser`}
   if(st.mt===`ax`){el.innerHTML=`<div class="stack">${M3.axes().map(a=>`<div class="sl"><b style="color:${a.col}">${a.id}</b><input type="range" id="ax-${a.id}" min="${a.min}" max="${a.max}" step="${a.step||1}" value="${a.val}" aria-label="ציר ${a.id}"><output id="axo-${a.id}">${Math.round(a.val)}${a.unit}</output><small>${esc(a.name)}</small></div>`).join(``)}</div><p class="src" style="margin-top:10px">צבע האות תואם לצבע הרכיב שנע במודל. החצים ליד החלק מראים את הכיוון החיובי של כל ציר.</p>`;
    $$(`input[type=range]`,el).forEach(r=>r.oninput=()=>M3.setAxis(r.id.slice(3),+r.value))}
   else if(st.mt===`parts`){const sel=M3.selected();el.innerHTML=`<div class="stack" style="gap:6px">${M3.parts().map(p=>`<button class="part" data-p="${p.id}" aria-pressed="${p.id===sel}"><span class="dot" style="background:${p.col}"></span><span>${esc(p.name)}</span></button>`).join(``)}</div>`;
    $$(`[data-p]`,el).forEach(b=>b.onclick=()=>{M3.select(b.dataset.p);pinfo();mtab();$(`#pinfo`).scrollIntoView({block:`nearest`})})}
   else if(st.mt===`fx`){const fid=M3.fixtureId(),f=M3.fixtures().find(x=>x.id===fid);el.innerHTML=`<div class="stack"><div class="chips">${M3.fixtures().map(x=>`<button class="chip" data-f="${x.id}" aria-pressed="${x.id===fid}">${esc(x.name)}</button>`).join(``)}</div><ol class="steps">${f.note.map(n=>`<li><span>${F(n)}</span></li>`).join(``)}</ol></div>`;
    $$(`[data-f]`,el).forEach(b=>b.onclick=()=>{M3.setFixture(b.dataset.f);mtab()})}
   else{el.innerHTML=`<div class="stack"><p>${esc(m.about)}</p><div><h3>סדרות שבנויות בתצורה הזו</h3><p class="ltr" style="text-align:left;display:block;margin-top:4px">${esc(m.series)}</p></div><p class="src">הרשימה כוללת דורות קודמים ואינה ממצה. בתוך כל סדרה יש הבדלים בין דגמים: מספר הצירים, גודל המכונה והאביזרים.</p><a class="btn ghost sm" href="#machines">לכל המשפחות והסדרות</a></div>`}}
  mtab();pinfo()}

 /* ----- אזעקות ----- */
 function alRow(a,plc){return `<div class="al sev ${a.sev||`warn`}" data-id="${plc?`plc-`:`al-`}${a.n}"><span class="no">${a.n}</span><span class="nm">${esc(a.nm)}</span>${a.he?`<p>${esc(a.he)}</p>`:``}<p><strong>מה עושים:</strong> ${esc(a.act)}</p>${plc?`<p class="src">אזעקת PLC. המספר והשם שונים מדגם לדגם.</p>`:`<span><span class="pill ${a.sev}">${SEV[a.sev]}</span></span>`}</div>`}
 function alarms(){
  main.innerHTML=sheet(`אזעקות`,`הקלד את מספר האזעקה שעל המסך. המספר מגלה מאיזו משפחה היא, ולנפוצות יש גם פירוש ופעולה.`,`03`)+
  `<div class="field"><label for="aq">מספר אזעקה או מילה</label><input type="search" id="aq" inputmode="search" placeholder="למשל 148 או BARRIER" autocomplete="off" value="${esc(st.aq||``)}"></div><div id="ares" class="stack" style="gap:14px"></div>
  <div class="card pad stack"><h3>לפני שמתקשרים לטכנאי</h3><ol class="steps">${D.service.prep.map(x=>`<li><span>${esc(x)}</span></li>`).join(``)}</ol></div>
  <div class="box note">הרשימה מקוצרת ומבוססת על רשימות האזעקות של בקרי MAZATROL מדור Matrix. בבקרים ישנים יותר (M-32, M-Plus, T-Plus) המספור שונה. הרשימה המלאה נמצאת בספר ALARM LIST של המכונה.</div>`;
  const inp=$(`#aq`);function run(){const q=inp.value.trim(),box=$(`#ares`);st.aq=q;
   const rangeCard=r=>`<div class="card pad stack sev ${r.sev}" style="gap:4px"><div class="row"><b class="mono ltr">${r.a}–${r.b}${r.a2?` · ${r.a2}–${r.b2}`:``}</b><span class="pill ${r.sev===`crit`?`crit`:r.sev===`warn`?`warn`:`info`}">${esc(r.n)}</span></div><p class="small">${esc(r.d)}</p></div>`;
   if(!q){box.innerHTML=`<div class="sec-h"><h2>משפחות האזעקות</h2><span>BY NUMBER</span></div>`+D.alarmRanges.map(rangeCard).join(``)+
     D.alarmRanges.filter(r=>D.alarms.some(a=>a.n>=r.a&&a.n<=r.b)).map((r,i)=>{const as=D.alarms.filter(a=>a.n>=r.a&&a.n<=r.b);return `<details class="acc"><summary><span class="n">${r.a}+</span><span>${esc(r.n)}</span><span class="pill plain">${as.length}</span></summary><div class="card" style="border:0;box-shadow:none">${as.map(a=>alRow(a)).join(``)}</div></details>`}).join(``)+
     `<details class="acc"><summary><span class="n">200+</span><span>דוגמאות לאזעקות PLC</span><span class="pill plain">${D.plc.length}</span></summary><div class="card" style="border:0;box-shadow:none">${D.plc.map(a=>alRow(a,1)).join(``)}</div></details>`;return}
   let out=``;
   if(/^\d+$/.test(q)){const n=+q,r=D.alarmRanges.find(x=>(n>=x.a&&n<=x.b)||(x.a2&&n>=x.a2&&n<=x.b2));
    out+=r?rangeCard(r):`<div class="card empty">המספר ${n} אינו בטווחי האזעקות המוכרים של הבקר.</div>`;
    const ex=D.alarms.filter(a=>a.n===n),px=D.plc.filter(a=>a.n===n);
    if(ex.length)out+=`<div class="card">${ex.map(a=>alRow(a)).join(``)}</div>`;
    if(px.length)out+=`<div class="card">${px.map(a=>alRow(a,1)).join(``)}</div>`;
    if(r&&!ex.length&&!px.length)out+=`<div class="box note">אזעקה ${n} אינה ברשימה המקוצרת. הפירוש המדויק שלה נמצא בספר ALARM LIST של המכונה. ${r.sev===`crit`?`אזעקות מהמשפחה הזו דורשות בדרך כלל טכנאי: רשום את הטקסט המלא ואת המספרים שבסוגריים.`:``}</div>`}
   else{const t=q.toLowerCase(),as=D.alarms.filter(a=>(a.nm+` `+a.he+` `+a.act).toLowerCase().indexOf(t)>=0),ps=D.plc.filter(a=>(a.nm+` `+a.act).toLowerCase().indexOf(t)>=0);
    out=(as.length||ps.length)?`<div class="card">${as.map(a=>alRow(a)).join(``)}${ps.map(a=>alRow(a,1)).join(``)}</div>`:`<div class="card empty">לא נמצאה אזעקה שמתאימה ל"${esc(q)}".</div>`}
   box.innerHTML=out}
  inp.oninput=run;run()}

 /* ----- מחשבונים ----- */
 function calc(){
  const c=D.calcs.find(x=>x.id===st.calc)||D.calcs[0];st.calc=c.id;
  main.innerHTML=sheet(`מחשבונים`,`חישובי חיתוך לעבודה היומיומית. הערכים מתעדכנים תוך כדי הקלדה.`,`04`)+
  `<div class="chips">${D.calcs.map(x=>`<button class="chip" data-calc="${x.id}" aria-pressed="${x.id===c.id}">${esc(x.t)}</button>`).join(``)}</div>
  <div class="card pad stack"><div><h2>${esc(c.t)}</h2><p class="muted small">${esc(c.d)}</p></div>
   <div class="fields">${c.f.map(f=>`<div class="field"><label for="f-${f.id}">${esc(f.l)}${f.u?` <span class="muted">(${esc(f.u)})</span>`:``}</label><input type="number" inputmode="decimal" id="f-${f.id}" value="${f.v}" step="${f.step||`any`}" min="0">${f.mat?`<select id="matsel" aria-label="בחירת חומר"><option value="">חומר: בחירה ידנית</option>${D.mats.map(m=>`<option value="${m.kc}">${esc(m.n)}</option>`).join(``)}</select>`:``}${f.thr?`<select id="thrsel" aria-label="הברגה תקנית"><option value="">הברגה גסה תקנית</option>${D.threads.map(t=>`<option value="${t[0]}|${t[1]}">M${t[0]} × ${t[1]}</option>`).join(``)}</select>`:``}</div>`).join(``)}</div>
   <div class="out" id="cout"></div><div id="cmsg" class="stack" style="gap:8px"></div>
   <div class="stack" style="gap:6px">${c.fm.map(x=>`<div class="formula">${esc(x)}</div>`).join(``)}</div></div>
  <div class="stack"><div class="sec-h"><h2>נקודות פתיחה לפי חומר</h2><span>CARBIDE</span></div>
   <div class="tw"><table><thead><tr><th>חומר</th><th>Vc חריטה</th><th>Vc כרסום</th><th>kc</th></tr></thead><tbody>${D.mats.map(m=>`<tr><td>${esc(m.n)}</td><td class="num">${m.vt}</td><td class="num">${m.vm}</td><td class="num">${m.kc}</td></tr>`).join(``)}</tbody></table></div>
   <p class="src">Vc במטר לדקה, kc בניוטון למ"מ רבוע. ${D.matsNote}</p></div>`;
  $$(`[data-calc]`,main).forEach(b=>b.onclick=()=>{st.calc=b.dataset.calc;save();calc()});
  function run(){const i={};let bad=false;c.f.forEach(f=>{const v=parseFloat($(`#f-`+f.id).value);i[f.id]=v;if(!(v>0))bad=true});
   if(bad){$(`#cout`).innerHTML=``;$(`#cmsg`).innerHTML=`<div class="box warn">מלא את כל השדות בערכים גדולים מאפס.</div>`;return}
   const r=c.run(i);$(`#cout`).innerHTML=r.o.map(o=>`<div><small>${esc(o[0])}</small><b>${o[1]}</b><em>${esc(o[2])}</em></div>`).join(``);
   $(`#cmsg`).innerHTML=(r.w?`<div class="box warn">${esc(r.w)}</div>`:``)+(r.n?`<div class="box note">${esc(r.n)}</div>`:``)}
  $$(`input[type=number]`,main).forEach(e=>e.oninput=run);
  const ms=$(`#matsel`);if(ms)ms.onchange=()=>{if(ms.value){$(`#f-kc`).value=ms.value;run()}};
  const ts=$(`#thrsel`);if(ts)ts.onchange=()=>{if(ts.value){const p=ts.value.split(`|`);$(`#f-D`).value=p[0];$(`#f-P`).value=p[1];run()}};
  run()}

 /* ----- תכנות ----- */
 function program(){
  main.innerHTML=sheet(`תכנות`,`מפת היחידות של MAZATROL וטבלת קודי G לתוכניות EIA/ISO.`,`05`)+ctxChips(false)+
  `<div class="card"><div class="tabs" role="tablist">${[[`units`,`יחידות MAZATROL`],[`g`,`קודי G`],[`mm`,`קודי M`]].map(t=>`<button role="tab" data-pt="${t[0]}" aria-selected="${st.pt===t[0]}">${t[1]}</button>`).join(``)}</div><div class="pad stack" id="ptab"></div></div>`;
  bindCtx(program);$$(`[data-pt]`,main).forEach(b=>b.onclick=()=>{st.pt=b.dataset.pt;save();program()});
  const el=$(`#ptab`);
  if(st.pt===`units`){el.innerHTML=`<div class="box note">ב-MAZATROL לא כותבים תנועות. מתארים מה רוצים לעבד, יחידה אחרי יחידה, והבקר מציע כלים ותנאי חיתוך ובונה את המסלול. תוכנית בנויה תמיד כך: יחידה משותפת, יחידות עיבוד, יחידת END.</div>`+
   D.units[st.m].map(g=>`<div class="stack" style="gap:8px"><div class="sec-h"><h3>${esc(g.g)}</h3><span>${g.items.length}</span></div>${g.items.map(u=>`<div data-id="u-${st.m}-${esc(u.n)}" class="stack" style="gap:4px;padding:6px 0;border-bottom:1px solid var(--line)"><div><kbd class="k">${esc(u.n)}</kbd></div><p>${esc(u.d)}</p>${u.f?`<div class="tw"><table><tbody>${u.f.map(x=>`<tr><td class="num" style="text-align:left">${esc(x[0])}</td><td>${esc(x[1])}</td></tr>`).join(``)}</tbody></table></div>`:``}</div>`).join(``)}${g.note?`<p class="src">${esc(g.note)}</p>`:``}</div>`).join(``)+`<p class="src">${D.units.note}</p>`}
  else if(st.pt===`g`){const rows=st.m===`mc`?D.gM:D.gT;el.innerHTML=`<div class="field"><label for="gq">סינון</label><input type="search" id="gq" placeholder="G83 או הברגה" autocomplete="off"></div><div class="tw"><table><thead><tr><th>קוד</th><th>פעולה</th></tr></thead><tbody id="gb"></tbody></table></div><p class="src">${D.gNote}</p>`;
   const draw=()=>{const t=$(`#gq`).value.trim().toLowerCase();$(`#gb`).innerHTML=rows.filter(r=>!t||(r[0]+` `+r[1]).toLowerCase().indexOf(t)>=0).map(r=>`<tr data-id="g-${esc(r[0])}"><td class="num" style="text-align:left"><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td></tr>`).join(``)||`<tr><td colspan="2" class="empty">אין קוד מתאים.</td></tr>`};$(`#gq`).oninput=draw;draw()}
  else{el.innerHTML=`<div class="tw"><table><thead><tr><th>קוד</th><th>פעולה</th></tr></thead><tbody>${D.mCodes.map(r=>`<tr><td class="num" style="text-align:left"><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td></tr>`).join(``)}</tbody></table></div><p class="src">אלה הקודים המשותפים לכל המכונות. שאר קודי ה-M (תפסנית, קונוס, ספינדל משני, מחליף פלטות, קירור בלחץ) שונים ממכונה למכונה ומופיעים ב-M-CODE LIST של המכונה.</p>`}}

 /* ----- תחזוקה ----- */
 function maint(){
  const g=D.maint.find(x=>x.id===st.mi)||D.maint[0];st.mi=g.id;const items=g.items.map((it,i)=>({k:g.id+`-`+i,m:it[0],t:it[1]})).filter(x=>x.m===`all`||x.m===st.m);
  main.innerHTML=sheet(`תחזוקה`,`רשימות בדיקה לפי מרווח. סמן מה שבוצע.`,`06`)+ctxChips(false)+
  `<div class="chips">${D.maint.map(x=>`<button class="chip" data-mi="${x.id}" aria-pressed="${x.id===g.id}">${esc(x.t)}</button>`).join(``)}</div>
  <div class="card"><div class="pad stack" style="gap:8px"><div class="row" style="justify-content:space-between"><div><h2>${esc(g.t)}</h2><p class="muted small">${esc(g.sub)}</p></div><button class="btn ghost sm" id="rst">אפס סימונים</button></div><div class="bar"><i id="pb"></i></div><p class="src" id="pc"></p></div>
   ${items.map(x=>`<label class="chk"><input type="checkbox" id="c-${x.k}" ${st.chk[x.k]?`checked`:``}><span>${esc(x.t)}</span></label>`).join(``)}</div>
  <p class="src">הסימונים נשמרים במכשיר הזה בלבד ואינם מחליפים את יומן התחזוקה של המפעל.</p>
  <div class="card pad stack"><h3>${D.warmup.t}</h3>${D.warmup.p.map(x=>`<p>${esc(x)}</p>`).join(``)}</div>
  <div class="box crit"><b>לפני כל עבודת תחזוקה</b><ul class="list">${D.safety.maint.map(x=>`<li>${F(x)}</li>`).join(``)}</ul></div>
  <div class="box note">${D.maintNote}</div>`;
  bindCtx(maint);$$(`[data-mi]`,main).forEach(b=>b.onclick=()=>{st.mi=b.dataset.mi;save();maint()});
  const prog=()=>{const n=items.filter(x=>st.chk[x.k]).length;$(`#pb`).style.width=(items.length?n/items.length*100:0)+`%`;$(`#pc`).textContent=`${n} מתוך ${items.length} בוצעו`};
  items.forEach(x=>{$(`#c-`+x.k).onchange=e=>{if(e.target.checked)st.chk[x.k]=1;else delete st.chk[x.k];save();prog()}});
  $(`#rst`).onclick=()=>{items.forEach(x=>delete st.chk[x.k]);save();maint()};prog()}

 /* ----- תקלות ----- */
 function trouble(){
  main.innerHTML=sheet(`פתרון תקלות`,`מתחילים ממה שרואים ליד המכונה. לכל תסמין: הסיבות הנפוצות ומה לנסות, לפי הסדר.`,`07`)+
  `<div class="field"><label for="tq">סינון</label><input type="search" id="tq" placeholder="רעידות, שבבים, מידה, מברז" autocomplete="off"></div><div id="tl" class="stack"></div>`;
  const draw=()=>{const t=$(`#tq`).value.trim().toLowerCase();const ls=D.trouble.filter(x=>!t||(x.t+` `+x.tags+` `+x.c.join(` `)).toLowerCase().indexOf(t)>=0);
   $(`#tl`).innerHTML=ls.map((x,i)=>`<details class="acc" data-id="${x.id}"><summary><span class="n">${String(i+1).padStart(2,`0`)}</span><span>${esc(x.t)}</span></summary><div class="body"><div><h3>סיבות נפוצות</h3><ul class="list">${x.c.map(c=>`<li>${F(c)}</li>`).join(``)}</ul></div><div><h3>מה לנסות</h3><ol class="steps">${x.f.map(f=>`<li><span>${F(f)}</span></li>`).join(``)}</ol></div></div></details>`).join(``)||`<div class="card empty">לא נמצא תסמין מתאים.</div>`};
  $(`#tq`).oninput=draw;draw()}

 /* ----- מכונות ----- */
 function machines(){
  const mb=id=>id?`<button class="btn ghost sm" data-go="${id}">תלת-ממד</button>`:``;
  main.innerHTML=sheet(`מכונות וסדרות`,`משפחות המכונות, מבחר הסדרות הנוכחי, הדורות הקודמים והבקרים.`,`09`)+
  D.catalog.map(f=>`<div class="stack"><div class="sec-h"><h2>${esc(f.name)}</h2><span>${esc(f.en)}</span></div><p class="muted">${esc(f.intro)}</p><div class="card">${f.series.map(s=>`<div class="al" data-id="s-${esc(s.n)}" style="grid-template-columns:1fr auto;align-items:center"><div class="stack" style="gap:2px"><b class="ltr" style="text-align:right">${esc(s.n)}</b><p class="small">${esc(s.d)}</p></div>${mb(s.m3)}</div>`).join(``)}</div></div>`).join(``)+
  `<div class="stack"><div class="sec-h"><h2>מבחר הסדרות הנוכחי</h2><span>CURRENT LINE-UP</span></div>${D.lineup.map(g=>`<details class="acc" data-id="ln-${esc(g.g)}"><summary><span>${esc(g.g)}</span><span class="pill plain">${g.items.length}</span></summary><div class="body"><div class="tw"><table><tbody>${g.items.map(s=>`<tr><td class="num" style="text-align:left;white-space:normal"><b>${esc(s[0])}</b></td><td>${esc(s[1])}</td><td>${(s[2]||g.m3)?`<button class="btn ghost sm" data-go="${s[2]||g.m3}">3D</button>`:``}</td></tr>`).join(``)}</tbody></table></div>${g.note?`<p class="src">${esc(g.note)}</p>`:``}</div></details>`).join(``)}</div>
  <div class="stack"><div class="sec-h"><h2>דורות קודמים לפי תצורה</h2><span>LEGACY</span></div><div class="card">${D.models.map(m=>`<div class="al" style="grid-template-columns:1fr auto;align-items:center"><div class="stack" style="gap:2px"><b>${esc(m.n)}</b><p class="small ltr" style="text-align:left;display:block">${esc(m.series)}</p></div>${mb(m.id)}</div>`).join(``)}</div></div>
  <div class="stack"><div class="sec-h"><h2>ציר זמן</h2><span>1928 – 2025</span></div><div class="tw"><table><tbody>${D.timeline.map(t=>`<tr><td class="num"><b>${t[0]}</b></td><td>${esc(t[1])}</td></tr>`).join(``)}</tbody></table></div></div>
  <div class="stack"><div class="sec-h"><h2>דורות הבקר</h2><span>MAZATROL</span></div>${D.controls.map(c=>`<div class="card pad stack" style="gap:6px"><div class="row" style="justify-content:space-between"><h3 class="ltr">${esc(c.n)}</h3><span class="pill plain">${esc(c.era)}</span></div><p class="muted small ltr" style="text-align:right;display:block">${esc(c.sub)}</p><ul class="list">${c.d.map(x=>`<li>${esc(x)}</li>`).join(``)}</ul></div>`).join(``)}
   <p class="src">דורות מוקדמים יותר: MAZATROL T1 (1981), הבקר השיחתי הראשון למחרטות, ואחריו T-2 ו-M-2, T-32 ו-M-32, T-Plus ו-M-Plus.</p></div>
  <div class="stack" data-id="fn"><div class="sec-h"><h2>פונקציות חכמות בבקר</h2><span>${D.functions.length}</span></div><div class="card">${D.functions.map(f=>`<div class="al" style="grid-template-columns:1fr"><b class="ltr" style="text-align:right">${esc(f.n)}</b><p class="small">${esc(f.d)}</p></div>`).join(``)}</div></div>`;
  $$(`[data-go]`,main).forEach(b=>b.onclick=()=>go(`models`,null,{model:b.dataset.go}))}

 /* ----- בטיחות ----- */
 function safety(){
  const blk=(t,arr,cls)=>`<div class="stack"><div class="sec-h"><h2>${t}</h2><span>${arr.length}</span></div><div class="card">${arr.map(x=>`<label class="chk"><input type="checkbox"><span>${F(x)}</span></label>`).join(``)}</div></div>`;
  main.innerHTML=sheet(`בטיחות והרצה ראשונה`,`רוב ההתנגשויות קורות בהרצה ראשונה ובסטאפ. הרשימות האלה הן מה שבודקים לפני שהיד הולכת ל-CYCLE START.`,`08`)+
   blk(`לפני הרצה ראשונה של תוכנית`,D.safety.first)+blk(`כללים שתקפים תמיד`,D.safety.always)+blk(`בתחזוקה`,D.safety.maint)+
   `<div class="box crit"><b>אם משהו לא ברור, לא מריצים</b>עצירה ושאלה עולות דקות. התנגשות עולה ספינדל, שבועות השבתה, ולפעמים פציעה.</div>`}

 /* ----- CAM ----- */
 function cam(){const C=D.cam,ol=a=>`<ol class="steps">${a.map(x=>`<li><span>${F(x)}</span></li>`).join(``)}</ol>`;
  main.innerHTML=sheet(`SolidWorks ו-SolidCAM`,`מהמודל התלת-ממדי ועד שהתוכנית רצה במכונה, ומה חייב להתאים בין המחשב לרצפת הייצור.`,`10`)+
  `<div class="box note">${esc(C.intro)}</div>
  <div class="stack"><div class="sec-h"><h2>מתי MAZATROL ומתי CAM</h2><span>3</span></div><div class="card pad"><ul class="list">${C.when.map(x=>`<li>${F(x)}</li>`).join(``)}</ul></div></div>
  <div class="stack"><div class="sec-h"><h2>במחשב: מהמודל לקוד G</h2><span>${C.pc.length}</span></div><div class="card pad">${ol(C.pc)}</div></div>
  <div class="stack"><div class="sec-h"><h2>במכונה: מהקובץ לחלק</h2><span>${C.mach.length}</span></div><div class="card pad">${ol(C.mach)}</div></div>
  <div class="stack"><div class="sec-h"><h2>איפה זה נופל</h2><span>${C.pit.length}</span></div>${C.pit.map((x,i)=>`<details class="acc"${i?``:` open`}><summary><span class="n">${String(i+1).padStart(2,`0`)}</span><span>${esc(x[0])}</span></summary><div class="body"><p>${esc(x[1])}</p></div></details>`).join(``)}</div>
  <div class="box note">${esc(C.note)}</div>`}

 /* ----- עוד ----- */
 function more(){
  const t=[[`calc`,`04`,`מחשבונים`,`סל"ד, קידמה, הספק, טיב שטח, הברגות`],[`trouble`,`05`,`פתרון תקלות`,`לפי תסמין`],[`program`,`06`,`תכנות`,`יחידות MAZATROL וקודי G`],[`maint`,`07`,`תחזוקה`,`רשימות בדיקה`],[`safety`,`08`,`בטיחות והרצה ראשונה`,`לפני CYCLE START`],[`machines`,`09`,`מכונות וסדרות`,`משפחות, דורות ובקרים`],[`cam`,`10`,`SolidWorks ו-SolidCAM`,`מהמודל למכונה`]];
  main.innerHTML=sheet(`כל המדריך`,`שאר הפרקים.`,`11`)+`<div class="grid">${t.map(x=>`<a class="tile" href="#${x[0]}"><i>${x[1]}</i><b>${x[2]}</b><span>${x[3]}</span></a>`).join(``)}</div>`+(window.APK_URL?`<a class="btn" href="${window.APK_URL}" download>הורדת האפליקציה לאנדרואיד (APK)</a>`:``)+(window.WIN_URL?`<a class="btn" href="${window.WIN_URL}" download>הורדת התוכנה למחשב Windows (zip)</a>`:``)+foot()}

 const PAGES={home,operate,models,alarms,calc,program,maint,trouble,machines,safety,cam,more};
 function route(){let r=(location.hash||`#home`).slice(1);
  /* קישור ישיר למכונה ולדגם: #models/integrex או #models/integrex/v1 (v1 = דגם 1, v2 = דגם 2, s = סכמטי) */
  const dl=r.match(/^models\/([a-z0-9]+)(?:\/([a-z0-9]+))?$/);
  if(dl&&D.models.some(x=>x.id===dl[1])){st.model=dl[1];if(dl[2]===`s`)st.real=false;else if(dl[2]){st.real=true;st.look=dl[2]}save();history.replaceState(null,``,`#models`);r=`models`}
  if(!PAGES[r])r=`home`;
  M3.unmount();window.scrollTo(0,0);
  $$(`#bot a, #tnav a`).forEach(a=>{const on=a.getAttribute(`href`)===`#`+r||(a.dataset.grp&&a.dataset.grp.split(` `).indexOf(r)>=0);if(on)a.setAttribute(`aria-current`,`page`);else a.removeAttribute(`aria-current`)});
  topCtx();PAGES[r]();save();afterRender()}
 $(`#tnav`).innerHTML=ROUTES.slice(0,11).map(r=>`<a href="#${r[0]}">${r[1]}</a>`).join(``);
 $(`#bot`).innerHTML=[[`home`,`בית`,``],[`operate`,`הפעלה`,``],[`models`,`תלת-ממד`,``],[`alarms`,`אזעקות`,``],[`more`,`עוד`,`calc program maint trouble machines safety cam`]].map(r=>`<a href="#${r[0]}" data-grp="${r[2]}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[r[0]]}</svg>${r[1]}</a>`).join(``);
 window.addEventListener(`hashchange`,route);route();
})();
