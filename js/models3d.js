/* ---------- מציג תלת-ממדי: מודלים סכמטיים של תצורות המכונה ---------- */
const M3 = (function(){
 const PAL={cast:0x6b7884,base:0x4b5762,cover:0xcfd8df,steel:0xbdc6ce,dark:0x2a333b,X:0xd8483e,Y:0x2a9a5d,Z:0x2a77cb,R:0xe0951a,R2:0x8656d6,work:0xf2b21f,tool:0x12b0c4,glass:0x9fcbe8,panel:0x38424b,screen:0x79d5e5,pal:0x94a1ad};
 const HEX={X:`#d8483e`,Y:`#2a9a5d`,Z:`#2a77cb`,R:`#e0951a`,R2:`#8656d6`,N:`#7b8791`};
 const A=40*Math.PI/180,SA=Math.sin(A),CA=Math.cos(A),TIP=.63,TIPM=.76;
 const SY=2.0+.75*CA-1.05*SA,SZ=-.7+.75*SA+1.05*CA; /* ציר הספינדל במחרטה */
 let T,renderer,scene,camera,controls,host,root,cur=null,raf=0,dirty=true,ro=null,auto=false,anim=null,reg=[],shell=[],glass=[],shellMode=0,selId=null,onPick=null,down=null,realN=null,pickN=null,hyb=null,hid=null,realG=null,realTok=0,gridH=null,baseViews=null;

 const mat=(c,op)=>{const m=new T.MeshLambertMaterial({color:c});if(op!=null){m.transparent=true;m.opacity=op;m.depthWrite=false}return m};
 const box=(w,h,d,c,op)=>new T.Mesh(new T.BoxGeometry(w,h,d),mat(c,op));
 function cyl(r,len,c,ax,r2){const m=new T.Mesh(new T.CylinderGeometry(r2==null?r:r2,r,len,28),mat(c));
  if(ax===`x`)m.rotation.z=-Math.PI/2;else if(ax===`-x`)m.rotation.z=Math.PI/2;else if(ax===`z`)m.rotation.x=Math.PI/2;else if(ax===`-z`)m.rotation.x=-Math.PI/2;else if(ax===`-y`)m.rotation.x=Math.PI;return m}
 const put=(p,o,x,y,z)=>{o.position.set(x||0,y||0,z||0);p.add(o);return o};
 const grp=(p,x,y,z)=>put(p,new T.Group(),x,y,z);
 function prismX(pts,len,c){const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(-p[0],p[1]):s.moveTo(-p[0],p[1]));
  const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:len,bevelEnabled:false}),mat(c));m.material.side=T.DoubleSide;m.rotation.y=Math.PI/2;return m}
 const P=(o,id,name,desc,col)=>{o.userData.part=id;reg.push({id,name,desc,obj:o,col:col||HEX.N});return o};
 const S=(o,g)=>{o.userData.shell=1;(g?glass:shell).push(o);return o};
 function clear(g){while(g.children.length){const c=g.children[0];g.remove(c);c.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}}
 function sprite(txt,col){const c=document.createElement(`canvas`);c.width=c.height=96;const x=c.getContext(`2d`);x.font=`bold 64px monospace`;x.textAlign=`center`;x.textBaseline=`middle`;x.fillStyle=col;x.fillText(txt,48,52);
  const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true}));s.scale.set(.3,.3,.3);s.renderOrder=9;return s}
 function triad(p,o,dirs){const g=grp(p,o[0],o[1],o[2]);g.userData.shell=1;
  Object.keys(dirs).forEach(k=>{const d=new T.Vector3(...dirs[k]).normalize(),c=PAL[k];const a=new T.ArrowHelper(d,new T.Vector3(),.7,c,.16,.09);a.line.material.depthTest=false;a.cone.material.depthTest=false;a.renderOrder=8;g.add(a);
   const s=sprite(k+`+`,HEX[k]);s.position.copy(d.multiplyScalar(.92));g.add(s)});return g}

 /* ----- חלקים משותפים ----- */
 function chuck(p,dir){const g=new T.Group(),s=dir||1;put(g,cyl(.3,.12,PAL.steel,`x`),s*.06);put(g,cyl(.46,.3,PAL.steel,`x`),s*.27);
  for(let k=0;k<3;k++){const j=grp(g,s*.5);j.rotation.x=k*2*Math.PI/3+.5;put(j,box(.16,.2,.14,PAL.dark),0,.31,0)}p.add(g);return g}
 function turret(driven,sx){sx=sx||1;const g=new T.Group();put(g,cyl(.42,.2,PAL.steel,`x`));put(g,cyl(.2,.3,PAL.dark,`x`),sx*.04);
  for(let k=0;k<12;k++){const st=grp(g);st.rotation.x=k*Math.PI/6;const t=k%3;
   if(t===0){put(st,box(.1,.1,.2,PAL.dark),-sx*.02,0,.5);put(st,box(.05,.035,.06,PAL.tool),-sx*.06,0,.6)}
   else if(t===1){put(st,box(.1,.1,.12,PAL.dark),0,0,.46);put(st,cyl(.03,.34,PAL.tool,`x`),-sx*.24,0,.46)}
   else if(driven){put(st,box(.13,.13,.15,PAL.R),0,0,.47);put(st,cyl(.035,.14,PAL.tool,`z`),0,0,.6)}
   else{put(st,box(.1,.1,.12,PAL.dark),0,0,.46);put(st,cyl(.04,.3,PAL.tool,`x`),-sx*.22,0,.46)}}
  return g}
 function magazine(p,r,n,ax){const g=new T.Group();put(g,cyl(r,.16,PAL.cover,ax));put(g,cyl(r*.35,.22,PAL.dark,ax));
  for(let k=0;k<n;k++){const a=k*2*Math.PI/n,u=Math.cos(a)*r*.82,v=Math.sin(a)*r*.82,t=cyl(.055,.26,k%4?PAL.dark:PAL.tool,ax);
   if(ax===`x`)t.position.set(.1,u,v);else if(ax===`z`)t.position.set(u,v,.1);else t.position.set(u,-.1,v);g.add(t)}p.add(g);return g}
 function panel(p,x,y,z,ry){const g=grp(p,x,y,z);g.rotation.y=ry||0;put(g,box(.62,.86,.1,PAL.panel));put(g,box(.5,.36,.02,PAL.screen),0,.17,.06);put(g,box(.5,.26,.02,PAL.dark),0,-.2,.06);
  put(g,cyl(.035,.03,PAL.X,`z`),.2,-.36,.07);return g}
 function vise(p,x,z,pw){const g=grp(p,x,0,z);put(g,box(.5,.12,.3,PAL.cast),0,.06,0);put(g,box(.5,.2,.07,PAL.dark),0,.22,-.115);put(g,box(.5,.2,.07,PAL.dark),0,.22,.115);
  put(g,box(pw||.4,.24,.16,PAL.work),0,.27,0);return g}
 function clamp(p,x,y,z){put(p,box(.06,.05,.22,PAL.dark),x,y,z);put(p,cyl(.025,.12,PAL.steel),x,y+.03,z)}
 function head(p,len,tool){/* ספינדל אנכי שפונה מטה; קצה הכלי ב-y=-(len+.48) */
  const g=new T.Group();put(g,cyl(.17,len,PAL.steel),0,-len/2,0);put(g,cyl(.09,.16,PAL.dark,null,.13),0,-len-.08,0);put(g,cyl(tool||.05,.32,PAL.tool),0,-len-.32,0);p.add(g);return g}
 function tslots(p,w,y,z0,n,gap){for(let k=0;k<n;k++)put(p,box(w,.012,.05,PAL.dark),0,y,z0+k*gap)}
 function enclosure(x0,x1,y1,z0,z1,d0,d1,slide){/* מעטפת עם דלת הזזה */
  const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,g=grp(root);
  S(put(g,box(w,y1,.04,PAL.cover,.13),cx,y1/2,z0));S(put(g,box(w,.04,d,PAL.cover,.13),cx,y1,cz));
  S(put(g,box(.04,y1,d,PAL.cover,.13),x0,y1/2,cz));S(put(g,box(.04,y1,d,PAL.cover,.13),x1,y1/2,cz));
  S(put(g,box(w,.95,.04,PAL.cover,.13),cx,.475,z1));
  if(d0>x0)S(put(g,box(d0-x0,y1-.95,.04,PAL.cover,.13),(x0+d0)/2,(y1+.95)/2,z1));
  if(d1<x1)S(put(g,box(x1-d1,y1-.95,.04,PAL.cover,.13),(x1+d1)/2,(y1+.95)/2,z1));
  const dg=grp(g,0,0,0),dw=d1-d0,dh=y1-.95;
  S(put(dg,box(dw,.16,.05,PAL.cover,.13),(d0+d1)/2,.95+.08,z1+.03));S(put(dg,box(dw,.16,.05,PAL.cover,.13),(d0+d1)/2,y1-.08,z1+.03));
  S(put(dg,box(.14,dh,.05,PAL.cover,.13),d0+.07,.95+dh/2,z1+.03));S(put(dg,box(.14,dh,.05,PAL.cover,.13),d1-.07,.95+dh/2,z1+.03));
  S(put(dg,box(dw-.28,dh-.32,.02,PAL.glass,.2),(d0+d1)/2,.95+dh/2,z1+.03),1);
  put(dg,box(.05,.4,.06,PAL.dark),d0+.2,.95+dh/2,z1+.09);
  P(dg,`door`,`דלת המפעיל`,`נעולה בזמן ריצה אוטומטית. כשהיא פתוחה המכונה מגבילה מהירויות ואינה מאפשרת הברגה. אין לעקוף את הנעילה.`);
  return {set:t=>{dg.position.x=t*(slide||dw*.92)},g}}

 /* ===================== מחרטות ===================== */
 function lathe(o){
  const big=!!o.mill,bf=o.lower?1.8:1.2,zb=big?-1.55:-.95,ytop=big?2.507:2.0,zt=big?-1.315:-.7;
  const bed=put(root,prismX([[zb,0],[bf,0],[bf,.9],[.6,.9],[zt,ytop],[zb,ytop]],5.3,PAL.base),-2.65,0,0);
  P(bed,`bed`,`מיטה משופעת`,`גוף היציקה שנושא את כל המכונה. השיפוע מפיל את השבבים ואת נוזל הקירור למטה, אל המסוע, ומרחיק אותם מהמובילים.`);
  P(put(root,box(1.15,1.55,1.5,PAL.cast),-2.02,1.68,.45),`head`,`ראש הספינדל`,`מכיל את הספינדל הראשי, המיסבים והמנוע. כאן נוצר רוב החום, ולכן חימום בבוקר משפיע ישירות על המידה.`);
  const sp=grp(root,-1.445,SY,SZ),ch=chuck(sp,1);
  P(ch,`chuck`,`תפסנית ולסתות`,`אוחזת את החלק. מספר הלסת וקוטר האחיזה מוזנים במסך הסטאפ, והבקר בונה מהם את אזור ההגנה סביב התפסנית. לחץ האחיזה מותאם לחלק: חלק דק נמעך בלחץ גבוה.`,HEX.R);
  const wk=grp(sp);P(wk,`work`,`חלק העבודה`,`אפס התוכנית נמצא במפגש ציר הסיבוב עם הפנים הימניים של החלק הגמור. קובעים אותו ב-Z-OFFSET.`,`#f2b21f`);
  const te=grp(root,-1.25,SY+.62,SZ+.2);put(te,box(.07,.07,.6,PAL.dark),0,0,.1);put(te,box(.1,.1,.1,PAL.tool),0,-.02,.42);
  P(te,`eye`,`זרוע מדידת כלים (TOOL EYE)`,`יורדת אל מול התפסנית למדידת אורך הכלים ב-X וב-Z. לפני הורדה מוודאים שאין שבבים באזור ושהכלי רחוק.`);
  const ax=[],car=[];
  function carriage(n,x0,low,side){
   const zG=grp(root,x0),SG=grp(zG,0,2.0,-.7);SG.rotation.x=A;
   P(put(SG,box(.95,.16,low?.9:.95,PAL.Z),0,.08,low?1.75:.45),`sad`+n,low?`סדן הצריח התחתון (ציר Z)`:`סדן (ציר Z)`,`נע לאורך המיטה, במקביל לציר הספינדל. זה ציר Z של המחרטה.`,HEX.Z);
   const xG=grp(SG),yG=grp(xG),sx=side||1;
   P(put(xG,box(.7,.2,.55,PAL.X),0,.27,0),`xs`+n,`מגלשת רוחב (ציר X)`,`מקרבת ומרחיקה את הכלי מציר הסיבוב. ערכי X בתוכנית הם בקוטר.`,HEX.X);
   put(yG,box(.45,.55,.5,o.y?PAL.Y:PAL.cast),sx*.08,.62,0);
   const tu=turret(o.driven,sx);tu.position.set(-sx*.3,.75,0);yG.add(tu);
   P(yG,`tur`+n,low?`צריח תחתון`:(o.driven?`צריח עם כלים מונעים`:`צריח כלים`),o.driven?`12 עמדות. חלק מהעמדות מסובבות כלי כרסום או מקדח, לעיבוד בלי להעביר את החלק למכונה אחרת. כל כלי מוגדר ונמדד ב-TOOL DATA לפי מספר העמדה.`:`12 עמדות לכלי חריטה, קידוח ובורינג. כל כלי מוגדר ונמדד ב-TOOL DATA לפי מספר העמדה.`);
   const base=low?Math.PI:0;tu.rotation.x=base;
   return {zG,xG,yG,tu,low,base}}
  function addCar(n,c,z0,z1,zv,lab){
   ax.push({id:`X`+lab,obj:c.xG,name:c.low?`צריח תחתון, קרוב ורחוק מהמרכז`:`קרוב ורחוק מציר הסיבוב`,col:HEX.X,min:0,max:100,val:55,unit:`%`,set:v=>{const s=v/100*.42;c.xG.position.z=c.low?1.05+TIP+s:1.05-TIP-s}});
   ax.push({id:`Z`+lab,obj:c.zG,name:`לאורך ציר הספינדל`,col:HEX.Z,min:0,max:100,val:zv,unit:`%`,set:v=>{c.zG.position.x=z0+v/100*(z1-z0)}})}
  let c1,c2,mh;
  if(o.mill){
   const zG=grp(root,.4),SG=grp(zG,0,2.0,-.7);SG.rotation.x=A;
   P(put(SG,box(1.0,.16,1.9,PAL.Z),0,.08,.1),`sad1`,`סדן ראש הכרסום (ציר Z)`,`נושא את עמוד ראש הכרסום לאורך המיטה.`,HEX.Z);
   const xG=grp(SG),yG=grp(xG),bG=grp(yG,0,.75,0);
   P(put(xG,box(.62,1.5,.5,PAL.X),.1,.82,-.55),`xs1`,`עמוד הראש (ציר X)`,`מקרב את ראש הכרסום אל ציר הסיבוב ומעבר לו. המהלך שמעבר למרכז מאפשר קידוח צירי בדיוק על המרכז.`,HEX.X);
   put(yG,box(.5,.5,.4,PAL.Y),.1,.75,-.2);
   put(bG,cyl(.27,.5,PAL.R));put(bG,cyl(.15,.7,PAL.cast,`z`),0,0,.1);put(bG,cyl(.08,.14,PAL.dark,`z`),0,0,.52);put(bG,cyl(.045,.2,PAL.tool,`z`),0,0,.66);
   P(bG,`bhead`,`ראש כרסום בציר B`,`ספינדל כרסום שמסתובב סביב ציר Y. ב-0 מעלות הכלי פונה אל הספינדל הראשי, ב-90 הוא ניצב לחלק, וב-180 הוא פונה אל הספינדל המשני. מחזיק גם כלי חריטה.`,HEX.R);
   P(yG,`ys`,`מגלשת Y`,`מזיזה את הראש מעל ומתחת לציר הסיבוב, לכרסום משטחים ולקידוח מחוץ למרכז.`,HEX.Y);
   mh={zG,xG,yG,bG};
   if(hyb){put(bG,cyl(.1,.035,PAL.steel,`z`),0,0,.46);put(bG,cyl(.075,.1,PAL.steel,`z`,.05),0,0,.6);
    const nz=put(bG,cyl(.012,.22,PAL.steel,`z`),.13,.06,.55);nz.rotation.y=-.35;const nz2=put(bG,cyl(.012,.22,PAL.steel,`z`),-.13,.06,.55);nz2.rotation.y=.35}
   ax.push({id:`X`,obj:xG,name:`ראש הכרסום, קרוב ורחוק מהמרכז`,col:HEX.X,min:0,max:100,val:88,unit:`%`,set:v=>{xG.position.z=1.05-(v/100*1.25-.05)}});
   ax.push({id:`Y`,obj:yG,name:`מעל ומתחת למרכז`,col:HEX.Y,min:-50,max:50,val:0,unit:`%`,set:v=>{yG.position.y=v/100*.5}});
   ax.push({id:`Z`,obj:zG,name:`לאורך ציר הספינדל`,col:HEX.Z,min:0,max:100,val:40,unit:`%`,set:v=>{zG.position.x=-.45+v/100*2.0}});
   ax.push({id:`B`,obj:bG,name:`הטיית ראש הכרסום`,col:HEX.R,min:-30,max:210,val:90,unit:`°`,set:v=>{bG.rotation.y=(v-90)*Math.PI/180}});
   const mg=magazine(root,.55,16,`x`);mg.position.set(-2.0,3.02,.25);
   P(mg,`mag`,`מחסנית כלים ומחליף (ATC)`,`מחזיקה את כלי הכרסום והחריטה של הראש. סידור הכלים נעשה ב-TOOL LAYOUT, וכל כלי חדש נמדד לפני שימוש.`);
  }else{
   c1=carriage(1,.4,false,1);
   if(o.twin){addCar(1,c1,-.38,.05,60,`1`);c2=carriage(2,1.3,false,-1);addCar(2,c2,1.0,1.35,40,`2`)}
   else{addCar(1,c1,-.38,1.5,45,o.lower?`1`:``);
    if(o.y)ax.splice(1,0,{id:`Y`,name:`מעל ומתחת למרכז`,col:HEX.Y,min:-50,max:50,val:0,unit:`%`,set:v=>{c1.yG.position.y=v/100*.3}})}
  }
  if(o.lower){const cl=carriage(3,.3,true,1);addCar(3,cl,-.38,1.4,35,`2`)}
  if(c1&&!o.twin)ax.push({id:`T`,name:`אינדקס הצריח`,col:HEX.N,min:1,max:12,val:1,unit:``,step:1,set:v=>{c1.tu.rotation.x=c1.base-(v-1)*Math.PI/6}});
  if(o.c)ax.push({id:`C`,obj:sp,name:`סיבוב ומיקום זוויתי של הספינדל`,col:HEX.R2,min:0,max:360,val:0,unit:`°`,set:v=>{sp.rotation.x=v*Math.PI/180}});
  let ts,ss,swk;
  if(o.sub){ss=grp(root,1.95);P(put(ss,box(.7,1.1,1.1,PAL.cast),.4,1.6,.5),`sub`,`ספינדל משני`,`נע אל החלק, אוחז בו בזמן סיבוב מסונכרן ולוקח אותו מהספינדל הראשי. כך מעבדים גם את הצד האחורי בלי מגע יד.`,HEX.R2);
   const sc=grp(ss,0,SY,SZ);chuck(sc,-1);swk=grp(sc);
   ax.push({id:`W`,obj:ss,name:`הספינדל המשני, לאורך המיטה`,col:HEX.R2,min:0,max:100,val:90,unit:`%`,set:v=>{ss.position.x=o.twin?1.6+v/100*.25:.75+v/100*1.1}})}
  else{ts=grp(root,2.2);put(ts,box(.7,1.3,.6,PAL.cast),0,1.57,SZ);put(ts,cyl(.1,.4,PAL.steel,`x`),-.5,SY,SZ);put(ts,cyl(.09,.16,PAL.dark,`-x`,0),-.78,SY,SZ);
   P(ts,`tail`,`קונוס נגדי`,`תומך בקצה של חלק ארוך כדי שלא יתכופף ולא ירעד. מיקומו מוזן במסך הסטאפ, והבקר מגן עליו מפני התנגשות עם הכלי.`,HEX.R2);
   ax.push({id:`W`,name:`הקונוס הנגדי, לאורך המיטה`,col:HEX.R2,min:0,max:100,val:100,unit:`%`,set:v=>{ts.position.x=.7+v/100*1.5}})}
  if(hyb&&big){const wc=grp(root,0,2.0,-.7);wc.rotation.x=A;
   for(let k=0;k<7;k++){const x=-1.3+k*.56+.28;put(wc,box(.56,.018,3.05,PAL.steel),x,.006+(k%2)*.008,.68);put(wc,box(.012,.03,3.05,PAL.dark),x-.28,.01,.68)}
   put(root,cyl(.5,.06,PAL.steel,`x`),-1.42,SY,SZ);put(ss,cyl(.36,.1,PAL.steel,`x`),.02,SY,SZ)}
  const zf=o.lower?2.05:1.5,yt=big?3.75:3.05,en=enclosure(-2.75,2.75,yt,big?-1.7:-1.1,zf,-1.35,.75,1.95);
  P(panel(root,2.2,2.05,zf+.1),`cnc`,`לוח הבקרה MAZATROL`,`המסך והמקשים של הבקר. כאן כותבים תוכנית, מודדים כלים, קובעים אפס חלק ומריצים. מפתח ההגנה על תוכניות נמצא בלוח הזה.`);
  const cv=grp(root);put(cv,box(3.2,.2,.42,PAL.dark),-.2,.99,zf-.4);const inc=put(cv,box(1.5,.2,.42,PAL.dark),3.3,1.35,zf-.4);inc.rotation.z=.5;
  P(cv,`chip`,`מסוע שבבים`,`מוציא את השבבים מהמכונה אל מיכל. שבבים ארוכים שמתלפפים עוצרים אותו, ולכן שבירת שבבים היא גם עניין של תחזוקה.`);
  const tri=triad(root,[-.05,SY,SZ],o.y||o.mill?{X:[0,SA,-CA],Y:[0,CA,SA],Z:[1,0,0]}:{X:[0,SA,-CA],Z:[1,0,0]});
  const shortW=()=>{put(wk,cyl(.2,.55,PAL.work,`x`),.705);put(wk,cyl(.14,.37,PAL.work,`x`),1.165);put(wk,box(.2,.05,.12,PAL.dark),1.165,.13,0)};
  const fx=[{id:`short`,name:`חלק קצר בתפסנית`,note:[`בליטת החלק מהלסתות עד פי 3 מהקוטר, בערך. מעבר לזה תומכים בקונוס נגדי.`,`עדכן את מספר הלסת ואת קוטר האחיזה במסך הסטאפ. מהם נבנית הגנת התפסנית.`,`לסתות רכות חורטים לקוטר האחיזה כדי לקבל מגע מלא וריכוז טוב.`,`קבע Z-OFFSET בנגיעה בפני החלק עם כלי מדוד.`],
    apply(){clear(wk);if(swk)clear(swk);shortW();tri.position.x=-.05}}];
  if(ts)fx.push({id:`long`,name:`חלק ארוך עם קונוס נגדי`,note:[`קודחים קדח מרכוז בקצה החלק לפני שמביאים את הקונוס.`,`במסך הסטאפ מסמנים שהקונוס בשימוש ולומדים את מיקומו. הבקר מגן עליו מפני הכלי.`,`לחץ הקונוס מותאם לחלק: לחץ גבוה מכופף חלק דק.`,`בהרצה ראשונה בודקים שהצריח לא פוגש את גוף הקונוס בקצה המהלך.`],
    apply(){clear(wk);put(wk,cyl(.12,2.2,PAL.work,`x`),1.53);put(wk,cyl(.17,.3,PAL.work,`x`),1.2);tri.position.x=1.24;api.setAxis(`W`,(2.045-.7)/1.5*100);api.setAxis(`Z`,30)}});
  fx.push({id:`bar`,name:`מוט דרך הספינדל`,note:[`המוט עובר דרך הספינדל ומוזן קדימה אחרי כל חלק, ידנית או במזין מוטות.`,`קוטר המוט מוגבל לקוטר המעבר בספינדל.`,`מוט שבולט מאחורי הספינדל בלי תמיכה מתנדנד במהירות גבוהה. מגבילים את הסל"ד ביחידה המשותפת.`,`הניתוק נעשה ביחידת GRV, ובמכונה עם ספינדל משני החלק נתפס לפני הניתוק.`],
    apply(){clear(wk);if(swk)clear(swk);put(wk,cyl(.13,2.6,PAL.work,`x`),-.3);tri.position.x=-.4}});
  if(ss)fx.push({id:`xfer`,name:`העברה לספינדל המשני`,note:[`שני הספינדלים מסתובבים באותה מהירות ובאותה זווית בזמן ההעברה.`,`הספינדל המשני נדחף אל החלק עד מגע מבוקר, סוגר לסתות, והראשי משחרר.`,`בתוכנית MAZATROL זו יחידת ההעברה (TRS).`,`אחרי ההעברה אפס החלק של הצד השני נקבע בנפרד.`],
    apply(){clear(wk);clear(swk);put(swk,cyl(.2,.55,PAL.work,`x`),-.705);put(swk,cyl(.14,.37,PAL.work,`x`),-1.165);tri.position.x=-.5;api.setAxis(`W`,5);if(o.mill){api.setAxis(`Z`,75);api.setAxis(`X`,100)}else{api.setAxis(`X`+(o.lower?`1`:``),100);api.setAxis(`Z`+(o.lower?`1`:``),0)}if(o.lower){api.setAxis(`X2`,100);api.setAxis(`Z2`,0)}}});
  if(o.twin)fx[0].apply=function(){clear(wk);clear(swk);shortW();put(swk,cyl(.2,.5,PAL.work,`x`),-.68);tri.position.x=-.05};
  return {ax,fx,door:en,views:{out:[[5.2,4.6,8.2],[0,1.5,.3]],in:[[.9,2.9,3.6],[-.5,1.75,.5]],op:[[.2,2.2,5.6],[0,1.8,.4]],top:[[0,10.5,1.2],[0,1.4,.4]]}};
 }

 /* ===================== מרכזי עיבוד ===================== */
 function vmc(){
  P(put(root,box(2.7,.7,3.25,PAL.base),0,.35,-.15),`bed`,`בסיס`,`יציקה כבדה שסופגת רעידות. הפילוס שלה קובע את הדיוק הגאומטרי של כל המכונה.`);
  P(put(root,box(1.1,2.8,.9,PAL.cast),0,2.1,-1.3),`col`,`עמוד`,`קבוע במקומו ונושא את ראש הספינדל. במבנה C העמוד עומד מאחורי השולחן.`);
  const yG=grp(root);P(put(yG,box(1.6,.22,1.35,PAL.Y),0,.81,.3),`ys`,`סדן (ציר Y)`,`מזיז את השולחן קדימה ואחורה מול המפעיל.`,HEX.Y);
  const xG=grp(yG);const tb=grp(xG,0,1.02,.3);put(tb,box(2.4,.2,.95,PAL.X));tslots(tb,2.4,.105,-.3,4,.2);
  P(tb,`tab`,`שולחן (ציר X)`,`נע ימינה ושמאלה. חריצי ה-T משמשים לקיבוע מלחציים ומהדקים. לפני קיבוע מנקים את השולחן ואת תחתית המלחציים משבבים.`,HEX.X);
  const fxg=grp(tb,0,.1,0);P(fxg,`work`,`חלק העבודה והקיבוע`,`אפס החלק נקבע ב-WPC או ב-G54, בנגיעה עם כלי מדוד או עם חיישן מגע.`,`#f2b21f`);
  const zG=grp(root);const hb=put(zG,box(.75,.95,1.25,PAL.Z),0,2.9,-.35);
  P(hb,`hd`,`ראש הספינדל (ציר Z)`,`נע למעלה ולמטה על העמוד. מתחמם בעבודה ומתארך מעט, ולכן אורכי הכלים והאפס נבדקים אחרי חימום.`,HEX.Z);
  const sph=head(zG,.4);sph.position.set(0,2.43,0);P(sph,`sp`,`ספינדל וכלי`,`הקונוס חייב להיות נקי לפני הרכבת מחזיק. שבב קטן בקונוס גורם לנדנוד של הכלי ולנזק לספינדל.`);
  const mg=magazine(root,.6,20,`x`);mg.position.set(-.95,2.75,-.75);P(mg,`mag`,`מחסנית כלים`,`כל תא ממוספר. ב-TOOL DATA מספר הכלי תואם למספר התא, חוץ ממחסנית אקראית.`);
  const arm=grp(root,-.42,2.02,-.1);put(arm,box(.75,.05,.12,PAL.dark));put(arm,cyl(.07,.2,PAL.dark));P(arm,`atc`,`זרוע החלפת כלים (ATC)`,`מחליפה בין הכלי שבספינדל לכלי שבמחסנית. אם ההחלפה נתקעת, אין להזיז את הזרוע בכוח. פועלים לפי נוהל השחזור שבספר המכונה.`);
  const en=enclosure(-1.9,1.9,3.7,-1.9,1.75,-1.1,1.1,1.0);
  P(panel(root,2.3,2.0,1.5,-.5),`cnc`,`לוח הבקרה MAZATROL`,`כתיבת תוכנית, מדידת כלים, קביעת אפס והרצה. המסך מציג את מספר התוכנית ואת הכלי שבספינדל: בודקים אותם לפני כל הפעלה.`);
  P(put(root,box(3.4,.3,.55,PAL.dark),0,.15,1.55),`cool`,`מיכל נוזל קירור`,`ריכוז נכון מגן על הכלים ועל המכונה מפני חלודה. מסננים סתומים מורידים את הלחץ ואת איכות החיתוך.`);
  const tri=triad(tb,[-.2,.5,.08],{X:[1,0,0],Y:[0,0,-1],Z:[0,1,0]});
  const ax=[{id:`X`,name:`השולחן, ימינה ושמאלה`,col:HEX.X,min:-50,max:50,val:0,unit:`%`,set:v=>{xG.position.x=v/100*1.3}},
   {id:`Y`,name:`השולחן, קדימה ואחורה`,col:HEX.Y,min:-50,max:50,val:0,unit:`%`,set:v=>{yG.position.z=-.3+v/100*.7}},
   {id:`Z`,name:`הראש, למעלה ולמטה`,col:HEX.Z,min:0,max:100,val:55,unit:`%`,set:v=>{zG.position.y=-.3+v/100*.9}}];
  const fx=[{id:`vise`,name:`מלחציים`,note:[`מנקים את השולחן ואת בסיס המלחציים, ומיישרים את הלסת הקבועה במד שעון.`,`החלק יושב על פלטות מקבילות ונדפק קלות כלפי מטה בזמן ההידוק.`,`גובה האחיזה מספיק לכוח החיתוך. חלק שאחוז רק בקצה נשלף.`,`אפס החלק: בדרך כלל פינה של הלסת הקבועה או מרכז החלק.`],apply(){clear(fxg);vise(fxg,0,0)}},
   {id:`plate`,name:`פלטת קיבוע ומהדקים`,note:[`המהדק לוחץ מעל נקודת תמיכה. לחיצה באוויר מעקמת את החלק.`,`ראש הבורג קרוב לחלק ולא למשענת.`,`בודקים בסימולציה שמסלול הכלי אינו עובר דרך מהדק.`,`בכמה חלקים זהים משתמשים ב-MULTI MODE ביחידה המשותפת.`],
    apply(){clear(fxg);put(fxg,box(1.5,.06,.7,PAL.pal),0,.03,0);[-.45,.45].forEach(x=>{put(fxg,box(.5,.16,.4,PAL.work),x,.14,0);clamp(fxg,x-.2,.24,-.26);clamp(fxg,x+.2,.24,.26)})}},
   {id:`rot`,name:`ציר רביעי (מחלק)`,note:[`מרכז הסיבוב של המחלק נמדד ומוזן כאפס החלק בציר הסיבובי.`,`חלק ארוך נתמך בקונוס נגדי קטן שעל השולחן.`,`בתוכנית MAZATROL הפאות מוגדרות ביחידת INDEX.`,`בודקים מרווח בין ראש הספינדל לגוף המחלק בכל הזוויות.`],
    apply(){clear(fxg);put(fxg,box(.34,.5,.42,PAL.cast),.8,.25,0);put(fxg,cyl(.2,.1,PAL.steel,`x`),.6,.3,0);put(fxg,cyl(.09,1.0,PAL.work,`x`),.05,.3,0);put(fxg,box(.2,.36,.22,PAL.cast),-.6,.18,0);put(fxg,cyl(.04,.14,PAL.dark,`x`,0),-.47,.3,0)}}];
  return {ax,fx,door:en,views:{out:[[5.4,4.6,7.2],[0,1.7,0]],in:[[1.7,2.5,3.1],[0,1.45,.1]],op:[[0,2.2,5.4],[0,1.7,0]],top:[[0,10,.9],[0,1.2,.1]]}};
 }
 function vtc(){
  P(put(root,box(4.6,.7,2.5,PAL.base),0,.35,-.05),`bed`,`בסיס`,`נושא את השולחן הקבוע מלפנים ואת מסילת העמוד מאחור.`);
  const tb=grp(root,0,.95,.55);put(tb,box(4.1,.25,.9,PAL.cast));tslots(tb,4.1,.13,-.3,4,.2);
  P(tb,`tab`,`שולחן קבוע`,`השולחן אינו זז, ולכן משקל החלק אינו משפיע על הדינמיקה של הצירים. מתאים לחלקים ארוכים וכבדים.`);
  const fxg=grp(tb,0,.125,0);P(fxg,`work`,`חלק העבודה והקיבוע`,`בעבודה בשני אזורים לכל אזור אפס חלק משלו, בדרך כלל G54 ו-G55.`,`#f2b21f`);
  const xG=grp(root);P(put(xG,box(1.0,.3,1.0,PAL.X),0,.85,-.75),`xs`,`בסיס העמוד (ציר X)`,`העמוד כולו נע לאורך השולחן.`,HEX.X);
  put(xG,box(.8,2.3,.7,PAL.cast),0,2.15,-.85);
  const yG=grp(xG);P(put(yG,box(.6,.6,1.6,PAL.Y),0,2.95,-.2),`ys`,`זרוע (ציר Y)`,`מזיזה את הראש קדימה ואחורה מעל השולחן.`,HEX.Y);
  const zG=grp(yG);P(put(zG,box(.5,.8,.5,PAL.Z),0,2.6,.55),`hd`,`ראש הספינדל (ציר Z)`,`נע למעלה ולמטה בקצה הזרוע.`,HEX.Z);
  const sph=head(zG,.3);sph.position.set(0,2.2,.55);P(sph,`sp`,`ספינדל וכלי`,`קונוס נקי ומחזיק מהודק. בעמוד נוסע המחסנית נוסעת עם העמוד, כך שהחלפת כלי אפשרית בכל מקום לאורך השולחן.`);
  const mg=magazine(xG,.5,16,`x`);mg.position.set(-.55,2.5,-.9);P(mg,`mag`,`מחסנית כלים`,`נוסעת עם העמוד.`);
  const part=put(root,box(.05,.9,.95,PAL.cover),0,1.55,.55);part.visible=false;P(part,`wall`,`מחיצה בין אזורי העבודה`,`מפרידה את השולחן לשני אזורים. המכונה מעבדת באחד בזמן שהמפעיל טוען את השני.`);
  const en=enclosure(-2.5,2.5,3.7,-1.5,1.3,-2.0,2.0,1.9);
  P(panel(root,2.85,2.0,1.0,-.6),`cnc`,`לוח הבקרה MAZATROL`,`כתיבת תוכנית, מדידת כלים, קביעת אפס והרצה.`);
  const tri=triad(tb,[-1.3,.5,.1],{X:[1,0,0],Y:[0,0,-1],Z:[0,1,0]});
  const ax=[{id:`X`,name:`העמוד, לאורך השולחן`,col:HEX.X,min:-50,max:50,val:-18,unit:`%`,set:v=>{xG.position.x=v/100*3.2}},
   {id:`Y`,name:`הראש, קדימה ואחורה`,col:HEX.Y,min:-50,max:50,val:0,unit:`%`,set:v=>{yG.position.z=v/100*.7}},
   {id:`Z`,name:`הראש, למעלה ולמטה`,col:HEX.Z,min:0,max:100,val:62,unit:`%`,set:v=>{zG.position.y=-.35+v/100*.8}}];
  const fx=[{id:`long`,name:`חלק ארוך אחד`,note:[`תומכים בחלק לכל אורכו, על פלטות מקבילות בגובה אחיד.`,`מהדקים במרווחים קבועים, כל מהדק מעל נקודת תמיכה.`,`מיישרים את החלק לציר X במד שעון או בחיישן מגע.`,`בחלק ארוך מתחשבים בהתארכות תרמית: מודדים אחרי שהחלק והמכונה מתייצבים.`],
    apply(){clear(fxg);part.visible=false;put(fxg,box(3.4,.18,.42,PAL.work),0,.17,0);[-1.4,-.5,.5,1.4].forEach(x=>{put(fxg,box(.1,.08,.5,PAL.dark),x,.04,0);clamp(fxg,x,.28,-.28);clamp(fxg,x,.28,.28)})}},
   {id:`pend`,name:`שני אזורי עבודה (פנדל)`,note:[`מחיצה באמצע השולחן. מעבדים בצד אחד וטוענים בצד השני.`,`לכל אזור אפס חלק משלו ותוכנית או תת-תוכנית משלו.`,`דלת האזור שבו טוענים פתוחה רק כשהעמוד נמצא בצד השני.`,`בודקים שהעמוד אינו חוצה את המחיצה בתנועה מהירה.`],
    apply(){clear(fxg);part.visible=true;vise(fxg,-1.1,0);vise(fxg,1.1,0)}}];
  return {ax,fx,door:en,views:{out:[[6.2,4.8,7.6],[0,1.6,0]],in:[[1.9,2.5,3.2],[-.2,1.4,.3]],op:[[0,2.2,5.6],[0,1.6,.2]],top:[[0,11,.9],[0,1.2,.1]]}};
 }
 function bridge(o){
  P(put(root,box(2.3,.6,5.4,PAL.base),0,.3,0),`bed`,`מיטה`,`ארוכה כדי שהשולחן יעבור כולו מתחת לגשר.`);
  [-1.45,1.45].forEach((x,i)=>P(put(root,box(.5,3.1,.9,PAL.cast),x,1.55,-.6),`col`+i,`עמוד`,`שני העמודים והקורה יוצרים מסגרת סגורה. המסגרת הזו היא מקור הקשיחות של מכונת גשר.`));
  P(put(root,box(3.5,.7,.8,PAL.cast),0,3.2,-.6),`beam`,`קורת הגשר`,`נושאת את הסדן ואת הראש לרוחב המכונה.`);
  const xG=grp(root);const tb=grp(xG,0,.73,0);let cG=null;
  if(o.round){put(tb,box(2.0,.25,2.0,PAL.X));cG=grp(tb,0,.2,0);put(cG,cyl(.92,.16,PAL.R2));put(cG,box(1.84,.02,.06,PAL.dark),0,.085,0);put(cG,box(.06,.02,1.84,PAL.dark),0,.085,0);
   P(cG,`ctab`,`שולחן עגול (ציר C)`,`משמש גם כספינדל חריטה אנכי וגם כציר מיקום לכרסום. החלק נאחז בלסתות או במהדקים, ומאזנים אותו לפני חריטה במהירות.`,HEX.R2)}
  else{put(tb,box(1.8,.25,2.7,PAL.X));for(let k=0;k<5;k++)put(tb,box(.05,.012,2.7,PAL.dark),-.6+k*.3,.13,0)}
  P(tb,`tab`,o.round?`בסיס השולחן (ציר X)`:`שולחן (ציר X)`,`נע קדימה ואחורה מתחת לגשר. זה הציר הארוך של המכונה.`,HEX.X);
  const fxg=grp(cG||tb,0,cG?.08:.125,0);P(fxg,`work`,`חלק העבודה והקיבוע`,`חלקים גדולים מקובעים ישירות לשולחן. האפס נקבע בחיישן מגע, כי קשה למקם חלק כבד בדיוק.`,`#f2b21f`);
  const yG=grp(root);P(put(yG,box(.85,.95,.5,PAL.Y),0,3.15,-.02),`ys`,`סדן הראש (ציר Y)`,`נע לרוחב, לאורך קורת הגשר.`,HEX.Y);
  const zG=grp(yG);P(put(zG,box(.46,1.7,.46,PAL.Z),0,2.75,.42),`hd`,`ראם (ציר Z)`,`עמוד הספינדל שיורד אל החלק. ככל שהוא יוצא יותר, הקשיחות קטנה, ולכן מעדיפים כלי קצר ושולחן גבוה.`,HEX.Z);
  const hC=grp(zG,0,1.9,.42),hB=grp(hC);
  if(o.tilt){put(hC,box(.56,.2,.5,PAL.R2),0,.02,0);put(hB,cyl(.2,.5,PAL.R,`x`));const h=head(hB,.28);h.position.y=-.05;
   P(hB,`bhead`,`ראש נוטה (ציר B)`,`מטה את הספינדל מאנכי לאופקי ולכל זווית ביניהם, כדי להגיע לצדי החלק בלי להפוך אותו.`,HEX.R)}
  else{const h=head(hC,.3);h.position.y=.05;P(h,`sp`,`ספינדל וכלי`,`ספינדל אנכי קבוע. לעיבוד צדדים משתמשים בראשי זווית שמוחלפים מהמחסנית.`)}
  const mg=grp(root,-2.15,1.7,-.6);put(mg,box(.5,1.9,1.3,PAL.cover));for(let k=0;k<10;k++)put(mg,cyl(.055,.24,k%3?PAL.dark:PAL.tool,`x`),.3,-.75+Math.floor(k/2)*.37,-.3+(k%2)*.6);
  P(mg,`mag`,`מחסנית כלים`,`מחסנית גדולה לכלים ארוכים וכבדים, ובמכונות 5 פאות גם לראשי זווית.`);
  P(panel(root,2.6,1.9,1.5,-.6),`cnc`,`לוח הבקרה MAZATROL`,`במכונות 5 צירים המסך מציג גם את סימולציית ההתנגשות. מריצים אותה לפני כל תוכנית חדשה.`);
  const en=enclosure(-1.95,1.95,2.2,-2.75,2.75,-1.3,1.3,1.2);
  const tri=triad(tb,[-.75,.6,.9],{X:[0,0,1],Y:[1,0,0],Z:[0,1,0]});
  const ax=[{id:`X`,name:`השולחן, קדימה ואחורה`,col:HEX.X,min:-50,max:50,val:10,unit:`%`,set:v=>{xG.position.z=v/100*2.4}},
   {id:`Y`,name:`הראש, לרוחב הגשר`,col:HEX.Y,min:-50,max:50,val:0,unit:`%`,set:v=>{yG.position.x=v/100*1.9}},
   {id:`Z`,name:`הראם, למעלה ולמטה`,col:HEX.Z,min:0,max:100,val:72,unit:`%`,set:v=>{zG.position.y=-.2+v/100*.9}}];
  if(o.tilt){ax.push({id:`B`,name:`הטיית הספינדל`,col:HEX.R,min:-30,max:120,val:0,unit:`°`,set:v=>{hB.rotation.x=-v*Math.PI/180}});
   if(!o.round)ax.push({id:`C`,name:`סיבוב הראש`,col:HEX.R2,min:-180,max:180,val:0,unit:`°`,set:v=>{hC.rotation.y=v*Math.PI/180}})}
  if(o.round)ax.push({id:`C`,name:`סיבוב השולחן`,col:HEX.R2,min:0,max:360,val:0,unit:`°`,set:v=>{cG.rotation.y=v*Math.PI/180}});
  const fx=o.round?[
   {id:`ring`,name:`טבעת בלסתות`,note:[`מרכזים את החלק במד שעון תוך סיבוב איטי של השולחן.`,`לסתות מהודקות באופן שווה. טבעת דקה מתעוותת בלחץ.`,`חלק לא סימטרי מאזנים במשקולות לפני חריטה במהירות.`,`מגבילים את הסל"ד ביחידה המשותפת לפי קוטר החלק והאחיזה.`],
    apply(){clear(fxg);put(fxg,cyl(.62,.3,PAL.work),0,.2,0);put(fxg,cyl(.4,.32,PAL.dark),0,.2,0);for(let k=0;k<4;k++){const j=grp(fxg);j.rotation.y=k*Math.PI/2;put(j,box(.18,.2,.2,PAL.dark),.74,.12,0)}}},
   {id:`house`,name:`בית מרובע במהדקים`,note:[`חלק מרובע מקובע במהדקים על השולחן העגול, כשהמרכז שלו על מרכז הסיבוב.`,`חורטים את הקדחים ומכרסמים את הפאות באותה העמדה.`,`בודקים שהמהדקים אינם בולטים למסלול כלי החריטה.`,`חלק לא מאוזן: מהירות חריטה נמוכה, או משקולות נגד.`],
    apply(){clear(fxg);put(fxg,box(.9,.45,.9,PAL.work),0,.27,0);put(fxg,cyl(.26,.47,PAL.dark),0,.27,0);[[.55,.55],[-.55,.55],[.55,-.55],[-.55,-.55]].forEach(p=>clamp(fxg,p[0],.1,p[1]))}}]:[
   {id:`big`,name:`חלק גדול על השולחן`,note:[`מניחים את החלק על תמיכות מפולסות. חלק גדול שנלחץ על שולחן לא ישר מתעקם וחוזר אחרי השחרור.`,`מהדקים מעל התמיכות, בסדר מהמרכז החוצה.`,`מודדים את מיקום החלק בחיישן מגע ומעדכנים את האפס.`,`מחלקים את העיבוד לקדם, שחרור והידוק מחדש, ואז גימור.`],
    apply(){clear(fxg);put(fxg,box(1.3,.45,1.9,PAL.work),0,.3,0);[-.8,0,.8].forEach(z=>{clamp(fxg,-.72,.1,z);clamp(fxg,.72,.1,z);put(fxg,box(1.5,.07,.1,PAL.dark),0,.035,z)})}},
   {id:`mold`,name:`גוש תבנית`,note:[`הגוש מקובע מהצדדים או מלמטה, כדי שהפנים העליונים יהיו פנויים לגמרי.`,`עיבוד קדם משאיר תוספת אחידה לגימור.`,`בגימור תלת-ממדי עובדים במצב דיוק גבוה ובתצורת SMC שמתאימה לחלקות.`,`כלי קצר ככל האפשר. במכונה עם ראש נוטה מטים את הכלי כדי לקצר אותו.`],
    apply(){clear(fxg);put(fxg,box(1.1,.6,1.4,PAL.work),0,.3,0);put(fxg,box(.7,.02,.9,PAL.dark),0,.605,0);[-.5,.5].forEach(z=>{put(fxg,box(.16,.16,.2,PAL.dark),-.65,.08,z);put(fxg,box(.16,.16,.2,PAL.dark),.65,.08,z)})}}];
  return {ax,fx,door:en,views:{out:[[6.4,5.2,7.6],[0,1.6,0]],in:[[2.2,2.6,3.2],[0,1.4,.2]],op:[[.3,2.4,6.4],[0,1.6,0]],top:[[0,12,1],[0,1,0]]}};
 }
 function hmc(){
  P(put(root,box(3.2,.6,1.5,PAL.base),0,.3,-1.25),`bed`,`מיטה`,`בצורת T: העמוד נע לרוחב בחלק האחורי, והשולחן נע אל הספינדל בחלק הקדמי.`);
  put(root,box(1.7,.6,2.8,PAL.base),0,.3,.9);
  const xG=grp(root);P(put(xG,box(1.2,2.9,.9,PAL.X),0,2.05,-1.35),`col`,`עמוד (ציר X)`,`נע ימינה ושמאלה ונושא את ראש הספינדל.`,HEX.X);
  const yG=grp(xG);P(put(yG,box(.7,.7,.95,PAL.Y),0,1.9,-.82),`hd`,`ראש הספינדל (ציר Y)`,`נע למעלה ולמטה על העמוד.`,HEX.Y);
  const sg=grp(yG,0,1.9,-.34);put(sg,cyl(.17,.4,PAL.steel,`z`),0,0,.2);put(sg,cyl(.13,.16,PAL.dark,`z`,.09),0,0,.48);put(sg,cyl(.05,.3,PAL.tool,`z`),0,0,.7);
  P(sg,`sp`,`ספינדל אופקי וכלי`,`השבבים נופלים מהחלק בכוח הכובד ואינם נערמים בכיסים. זה היתרון הגדול של עיבוד אופקי.`);
  const zG=grp(root);P(put(zG,box(1.35,.2,1.35,PAL.Z),0,.7,.95),`zs`,`סדן השולחן (ציר Z)`,`מקרב את החלק אל הספינדל ומרחיק אותו.`,HEX.Z);
  const bG=grp(zG,0,.8,.95);put(bG,cyl(.6,.1,PAL.R));put(bG,box(1.0,.12,1.0,PAL.pal),0,.11,0);
  P(bG,`btab`,`שולחן סיבובי ופלטה (ציר B)`,`מסובב את המגדל כדי להביא פאה אחרת אל הספינדל. הפלטה ננעלת על קונוסים, ומנקים אותם מאוויר ושבבים בכל החלפה.`,HEX.R);
  const fxg=grp(bG,0,.17,0);P(fxg,`work`,`חלקי העבודה והקיבוע`,`לכל פאה של המגדל אפס חלק משלה. מקובל להגדיר את מרכז הסיבוב של השולחן ולחשב ממנו.`,`#f2b21f`);
  const st=grp(root,0,0,3.05);put(st,box(1.3,.7,1.2,PAL.base),0,.35,0);put(st,box(1.0,.12,1.0,PAL.pal),0,.76,0);const fx2=grp(st,0,.82,0);
  P(st,`apc`,`עמדת טעינה ומחליף פלטות`,`המפעיל פורק וטוען חלקים על הפלטה שבחוץ בזמן שהמכונה עובדת על השנייה. ההחלפה מתבצעת רק כשדלת עמדת הטעינה סגורה והמפעיל אישר.`);
  const mg=magazine(root,.85,24,`x`);mg.position.set(-1.75,2.3,-1.3);P(mg,`mag`,`מחסנית כלים`,`במכונות אופקיות המחסנית גדולה, כי כל חלק עובר הרבה פעולות בהעמדה אחת. משתמשים בכלים רזרביים ובמגבלת חיי כלי לעבודה ללא השגחה.`);
  P(panel(root,2.7,1.95,1.2,-.7),`cnc`,`לוח הבקרה MAZATROL`,`כולל את ניהול הפלטות: איזו תוכנית שייכת לאיזו פלטה ובאיזה סדר הן רצות.`);
  const en=enclosure(-2.3,2.3,3.7,-2.0,2.25,-.8,.8,.9);
  const tri=triad(fxg,[0,1.25,0],{X:[-1,0,0],Y:[0,1,0],Z:[0,0,-1]});
  const ax=[{id:`X`,name:`העמוד, ימינה ושמאלה`,col:HEX.X,min:-50,max:50,val:0,unit:`%`,set:v=>{xG.position.x=v/100*1.4}},
   {id:`Y`,name:`הראש, למעלה ולמטה`,col:HEX.Y,min:0,max:100,val:35,unit:`%`,set:v=>{yG.position.y=-.55+v/100*1.5}},
   {id:`Z`,name:`השולחן, אל הספינדל וממנו`,col:HEX.Z,min:0,max:100,val:45,unit:`%`,set:v=>{zG.position.z=-.2+v/100*.75}},
   {id:`B`,name:`סיבוב השולחן`,col:HEX.R,min:0,max:360,val:0,unit:`°`,step:15,set:v=>{bG.rotation.y=v*Math.PI/180}}];
  function tomb(g){put(g,box(.5,1.1,.5,PAL.cast),0,.55,0);for(let k=0;k<4;k++){const f=grp(g);f.rotation.y=k*Math.PI/2;[.32,.8].forEach(y=>{put(f,box(.32,.3,.1,PAL.work),0,y,.3);put(f,box(.36,.04,.06,PAL.dark),0,y+.17,.33)})}}
  const fx=[{id:`tomb`,name:`מגדל עם חלקים ב-4 פאות`,note:[`מגדל ריבועי נושא כמה חלקים בכל פאה. מחזור אחד מעבד את כולם.`,`לכל פאה אפס משלה. מזינים את מיקום המגדל פעם אחת ומשתמשים בתת-תוכניות.`,`מאזנים את העומס: כלי אחד עובר על כל החלקים לפני החלפת כלי, כדי לחסוך החלפות.`,`בודקים מרווח בין הכלי הארוך ביותר למגדל בזמן סיבוב ציר B.`],apply(){clear(fxg);clear(fx2);tomb(fxg);tomb(fx2)}},
   {id:`angle`,name:`זווית קיבוע עם חלק גדול`,note:[`חלק גדול מקובע על זווית, כשהפנים לעיבוד פונים אל הספינדל.`,`מעבדים שלוש פאות בסיבוב השולחן, בלי לפרק.`,`תומכים באזורים דקים כדי למנוע רעידות.`,`מודדים את החלק בחיישן מגע אחרי ההידוק.`],
    apply(){clear(fxg);clear(fx2);[fxg,fx2].forEach(g=>{put(g,box(.9,.1,.5,PAL.cast),0,.05,.2);put(g,box(.9,1.0,.1,PAL.cast),0,.5,.4);put(g,box(.7,.75,.3,PAL.work),0,.5,.2);clamp(g,-.3,.92,.2);clamp(g,.3,.92,.2)})}},
   {id:`cube`,name:`חלק קובייתי ישירות על הפלטה`,note:[`החלק מקובע מלמטה, וארבע הפאות הצדדיות פנויות לעיבוד.`,`מתאים לבתי משאבות, בתי תמסורת וגופי שסתומים.`,`מרכז החלק קרוב למרכז הסיבוב, כדי לקצר תנועות ולשמור על דיוק בין הפאות.`,`קדחים נגדיים מעבדים משני הצדדים בסיבוב של 180 מעלות.`],
    apply(){clear(fxg);clear(fx2);[fxg,fx2].forEach(g=>{put(g,box(.62,.7,.62,PAL.work),0,.35,0);put(g,cyl(.16,.64,PAL.dark,`z`),0,.4,0);put(g,cyl(.16,.64,PAL.dark,`x`),0,.4,0)})}}];
  return {ax,fx,door:en,views:{out:[[6.2,5,7],[0,1.5,.4]],in:[[2.3,2.5,1.6],[0,1.5,.3]],op:[[2.6,2.4,5.6],[0,1.5,.8]],top:[[0,11.5,1.4],[0,1,.5]]}};
 }
 function variaxis(){
  P(put(root,box(2.8,.7,2.7,PAL.base),0,.35,0),`bed`,`בסיס`,`נושא את יחידת השולחן הנוטה מלפנים ואת המסגרת של הראש מאחור.`);
  [-1.25,1.25].forEach((x,i)=>P(put(root,box(.4,2.5,1.5,PAL.cast),x,1.95,-.55),`col`+i,`עמוד צד`,`יחד עם הקורה העליונה יוצר מסגרת קשיחה סביב אזור העבודה.`));
  P(put(root,box(2.9,.5,1.0,PAL.cast),0,3.3,-.6),`beam`,`קורה עליונה`,`נושאת את הסדן של הראש.`);
  const xG=grp(root);P(put(xG,box(.8,.62,.5,PAL.X),0,3.22,.1),`xs`,`סדן הראש (ציר X)`,`נע ימינה ושמאלה על הקורה.`,HEX.X);
  const zG=grp(xG);P(put(zG,box(.46,1.3,.46,PAL.Z),0,2.85,.3),`hd`,`ראש הספינדל (ציר Z)`,`נע למעלה ולמטה.`,HEX.Z);
  const sph=head(zG,.3);sph.position.set(0,2.2,.3);P(sph,`sp`,`ספינדל וכלי`,`ב-5 צירים אורך הכלי והמחזיק נכנסים לחישוב המיקום. אורך שגוי ב-TOOL DATA הופך לשגיאת מיקום שגדלה עם הזווית.`);
  const yG=grp(root);P(put(yG,box(1.9,.15,1.4,PAL.Y),0,.78,.3),`ys`,`סדן השולחן (ציר Y)`,`מזיז את כל יחידת השולחן הנוטה קדימה ואחורה.`,HEX.Y);
  [-.92,.92].forEach(x=>put(yG,box(.22,.75,.5,PAL.cast),x,1.22,.3));
  const aG=grp(yG,0,1.38,.3);put(aG,box(1.5,.16,.9,PAL.R),0,-.36,0);[-.76,.76].forEach(x=>put(aG,box(.1,.5,.5,PAL.R),x,-.14,0));put(aG,cyl(.12,1.72,PAL.dark,`x`));
  P(aG,`atab`,`עריסה נוטה (ציר A)`,`מטה את השולחן סביב ציר X. ההטיה מאפשרת להגיע לצדי החלק ולזוויות, ובעיבוד סימולטני היא נעה תוך כדי חיתוך.`,HEX.R);
  const cG=grp(aG,0,-.26,0);put(cG,cyl(.44,.1,PAL.R2));put(cG,box(.86,.012,.05,PAL.dark),0,.052,0);put(cG,box(.05,.012,.86,PAL.dark),0,.052,0);
  P(cG,`ctab`,`שולחן עגול (ציר C)`,`מסתובב 360 מעלות. מרכז הסיבוב שלו הוא נקודת הייחוס של כל החישובים ב-5 צירים, ולכן אפס החלק נקבע קרוב אליו.`,HEX.R2);
  const fxg=grp(cG,0,.05,0);P(fxg,`work`,`חלק העבודה והקיבוע`,`מגביהים את החלק מעל השולחן כדי שהראש יגיע לצדדים בלי לפגוש את השולחן.`,`#f2b21f`);
  const mg=magazine(root,.6,20,`x`);mg.position.set(-1.6,2.5,-.6);P(mg,`mag`,`מחסנית כלים`,`כלים קצרים וקשיחים נותנים את התוצאה הטובה ביותר ב-5 צירים, כי אפשר להטות את החלק במקום להאריך את הכלי.`);
  P(panel(root,2.4,2.0,1.2,-.6),`cnc`,`לוח הבקרה MAZATROL`,`ב-5 צירים בודקים כל תוכנית בסימולציית המכונה המלאה לפני הרצה.`);
  const en=enclosure(-2.0,2.0,4.25,-1.5,1.45,-1.0,1.0,.95);
  const tri=triad(fxg,[0,.75,0],{X:[1,0,0],Y:[0,0,-1],Z:[0,1,0]});
  const ax=[{id:`X`,name:`הראש, ימינה ושמאלה`,col:HEX.X,min:-50,max:50,val:0,unit:`%`,set:v=>{xG.position.x=v/100*1.3}},
   {id:`Y`,name:`השולחן, קדימה ואחורה`,col:HEX.Y,min:-50,max:50,val:0,unit:`%`,set:v=>{yG.position.z=v/100*.8}},
   {id:`Z`,name:`הראש, למעלה ולמטה`,col:HEX.Z,min:0,max:100,val:85,unit:`%`,set:v=>{zG.position.y=-.2+v/100*.9}},
   {id:`A`,name:`הטיית השולחן`,col:HEX.R,min:-120,max:30,val:0,unit:`°`,set:v=>{aG.rotation.x=v*Math.PI/180}},
   {id:`C`,name:`סיבוב השולחן`,col:HEX.R2,min:0,max:360,val:0,unit:`°`,set:v=>{cG.rotation.y=v*Math.PI/180}}];
  const fx=[{id:`vise5`,name:`מלחציים מוגבהים`,note:[`מלחציים צרים על מגביה נותנים לראש גישה לחמש פאות.`,`אוחזים ב-3 עד 5 מ"מ מהחומר, בדרך כלל על מדרגה שהוכנה מראש.`,`קובעים את אפס החלק קרוב למרכז הסיבוב של השולחן. סטייה של יותר מ-3 מ"מ בפיצוי הדינמי מפעילה אזעקה 137.`,`בודקים בסימולציה את הזוויות הקיצוניות של ציר A.`],
    apply(){clear(fxg);put(fxg,cyl(.2,.22,PAL.cast),0,.11,0);put(fxg,box(.36,.1,.22,PAL.dark),0,.27,0);put(fxg,box(.09,.12,.22,PAL.dark),-.135,.38,0);put(fxg,box(.09,.12,.22,PAL.dark),.135,.38,0);put(fxg,box(.26,.24,.26,PAL.work),0,.5,0)}},
   {id:`dove`,name:`קיבוע זנב יונה`,note:[`חורצים זנב יונה בתחתית הגלם בפעולה מקדימה.`,`אחיזה קטנה מאוד שמשאירה את כל החלק חשוף, כולל חלקים גבוהים.`,`מתאים לחלקי תעופה ורפואה שמעובדים מכל הכיוונים.`,`בסוף מנתקים את החלק מהבסיס בפעולה נפרדת.`],
    apply(){clear(fxg);put(fxg,cyl(.18,.25,PAL.cast),0,.125,0);put(fxg,box(.2,.06,.14,PAL.dark),0,.28,0);put(fxg,box(.22,.5,.22,PAL.work),0,.56,0)}},
   {id:`chk`,name:`תפסנית על השולחן`,note:[`לחלקים עגולים. התפסנית ממורכזת על מרכז הסיבוב של ציר C.`,`בודקים ריכוז במד שעון תוך סיבוב ציר C.`,`גובה הלסתות מגביל את הגישה לחלק התחתון. משתמשים בלסתות גבוהות או במגביה.`,`במכונות עם אפשרות חריטה מאזנים את החלק.`],
    apply(){clear(fxg);put(fxg,cyl(.3,.16,PAL.steel),0,.08,0);for(let k=0;k<3;k++){const j=grp(fxg);j.rotation.y=k*2*Math.PI/3;put(j,box(.12,.12,.1,PAL.dark),.2,.22,0)}put(fxg,cyl(.14,.42,PAL.work),0,.37,0)}}];
  return {ax,fx,door:en,views:{out:[[5.6,4.8,6.8],[0,1.7,0]],in:[[1.7,2.4,2.9],[0,1.4,.3]],op:[[0,2.2,5.2],[0,1.6,.2]],top:[[0,10.5,1],[0,1.2,.2]]}};
 }
 const BUILD={
  qt:()=>lathe({}), qtmsy:()=>lathe({driven:1,y:1,c:1,sub:1}), multiplex:()=>lathe({driven:1,twin:1,sub:1,c:1}),
  hqr:()=>lathe({driven:1,lower:1,sub:1,c:1}), integrex:()=>lathe({mill:1,lower:1,sub:1,c:1,driven:1}),
  integrexv:()=>bridge({round:1,tilt:1}), vmc, vtc, fjv:()=>bridge({}), bridge5:()=>bridge({tilt:1}), hmc, variaxis};

 /* ----- מנוע ----- */
 function cssCol(v,fb){const s=getComputedStyle(document.documentElement).getPropertyValue(v).trim();return s||fb}
 /* מצב משולב: מעטפת אמיתית מקובץ glb, והחלקים הנעים מהמודל הסכמטי בפנים */
 function applyShell(){
  if(hyb){shell.forEach(o=>o.visible=false);glass.forEach(o=>o.visible=false);
   if(realG){realG.visible=shellMode!==2;const tr=shellMode===0;realG.traverse(o=>{if(o.material&&!o.userData.solid){const m=o.material;m.transparent=tr;m.opacity=tr?.22:1;m.depthWrite=!tr;m.needsUpdate=true}})}
   dirty=true;return}
  shell.forEach(o=>{o.visible=shellMode!==2;o.material.opacity=shellMode===1?.93:.13;o.material.depthWrite=shellMode===1});glass.forEach(o=>{o.visible=shellMode!==2;o.material.opacity=shellMode===1?.28:.16});dirty=true}
 function hl(){if(pickN)pickN.forEach(n=>n.traverse(o=>{if(o.material&&o.material.emissive)o.material.emissive.setHex(n.userData.pid===selId&&selId?0x3a3206:0)}));reg.forEach(r=>r.obj.traverse(o=>{if(o.material&&o.material.emissive&&!o.userData.shell){let p=o,id=null;while(p&&!id){id=p.userData.part;p=p.parent}o.material.emissive.setHex(id===selId&&selId?0x3a3206:0)}}));dirty=true}
 function frame(){raf=0;let again=false;
  if(anim){const k=Math.min(1,(performance.now()-anim.t0)/anim.ms),e=k*k*(3-2*k);camera.position.lerpVectors(anim.p0,anim.p1,e);controls.target.lerpVectors(anim.q0,anim.q1,e);if(k>=1)anim=null;else again=true;dirty=true}
  if(auto&&!anim){root.rotation.y+=.0025;dirty=true;again=true}
  if(dirty){controls.update();renderer.render(scene,camera);dirty=false}
  if(again)kick()}
 function kick(){if(!raf)raf=requestAnimationFrame(frame)}
 function size(){if(!host)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true;kick()}
 function pickAt(ev){const r=renderer.domElement.getBoundingClientRect(),m=new T.Vector2((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1),rc=new T.Raycaster();rc.setFromCamera(m,camera);
  const hits=rc.intersectObjects(realN?root.children.filter(c=>c!==realG).concat(pickN):root.children,true);hits.sort((a,b)=>a.distance-b.distance);for(const h of hits){let o=h.object,sk=false,id=null;if(!o.visible)continue;
   if(o.userData.real){let q=o;while(q&&!q.userData.pid)q=q.parent;if(q)return q.userData.pid;if(shellMode===1&&!realN)return null;continue}let p=o;while(p){if(p.userData.shell&&!p.userData.part)sk=true;if(!id&&p.userData.part)id=p.userData.part;if(p.visible===false)sk=true;p=p.parent}
   if(sk&&id!==`door`)continue;if(id===`door`&&shellMode!==1)continue;if(id)return id}return null}
 /* גימור אמיתי לחלקים: [צבע, מתכתיות, חספוס] */
 const REAL={};[[PAL.X,0x7d868e,.15,.55],[PAL.Y,0x6c747c,.2,.5],[PAL.Z,0x9ea7af,.85,.32],[PAL.R,0x4a5158,.25,.45],[PAL.R2,0x6f7880,.15,.55],[PAL.cast,0x8a939b,.15,.6],[PAL.base,0x5d656c,.1,.75],
  [PAL.steel,0xa3abb2,.9,.34],[PAL.dark,0x23272b,.5,.45],[PAL.tool,0x8f979e,1,.22],[PAL.work,0xcfd4d9,.95,.18],[PAL.cover,0xc9cfd4,.1,.5],[PAL.pal,0x7f8891,.5,.4]].forEach(r=>REAL[r[0]]=r.slice(1));
 function realMats(){root.traverse(o=>{if(!o.isMesh||o.userData.real||!o.material||!o.material.isMeshLambertMaterial||o.material.transparent)return;
   const m=o.material,r=REAL[m.color.getHex()];if(!r)return;o.material=new T.MeshStandardMaterial({color:r[0],metalness:r[1],roughness:r[2],side:m.side,envMapIntensity:.4});m.dispose()})}
 /* חלקים אמיתיים שזזים עם המחוונים: real.move בנתוני המכונה, ביחידות של קובץ ה-glb */
 function applyReal(){if(!realN)return;realN.forEach(rn=>{const tr=new T.Vector3(),rot=new T.Matrix4();
   rn.mv.forEach(([id,kind,vec,v0,piv])=>{const a=cur.ax.find(x=>x.id===id);if(!a)return;const d=a.val-v0;
    if(kind===`t`)tr.add(new T.Vector3(...vec).multiplyScalar(d));
    else{const P=new T.Vector3(...piv);rot.premultiply(new T.Matrix4().makeTranslation(P.x,P.y,P.z).multiply(new T.Matrix4().makeRotationAxis(new T.Vector3(...vec).normalize(),d*Math.PI/180)).multiply(new T.Matrix4().makeTranslation(-P.x,-P.y,-P.z)))}});
   rn.node.matrix.makeTranslation(tr.x,tr.y,tr.z).multiply(rot).multiply(rn.base);rn.node.matrixWorldNeedsUpdate=true});dirty=true}
 /* כשיש חלקים אמיתיים: מסתירים את החלקים הסכמטיים, חוץ מחלק העבודה וחיצי הצירים */
 function hideSchem(){if(!hyb||!hyb.move)return;const hs=new Set(reg.filter(r=>(hyb.hide||[]).includes(r.id)).map(r=>r.obj));root.traverse(o=>{if(!o.isMesh||o.userData.real)return;let p=o,off=false;while(p){if(p.userData.shell)return;if(hs.has(p))off=true;p=p.parent}o.visible=!!o.userData.work&&!off})}
 function markWork(){root.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&o.material.color.getHex()===PAL.work)o.userData.work=1})}
 let flashL=[],flashT=0;
 function flash(obj,col,id){if(realN&&id){const rn=realN.find(r=>r.mv.some(m=>m[0]===id));if(rn)obj=rn.node}flashL.forEach(m=>m.emissive.setHex(0));flashL=[];const c=new T.Color(col).multiplyScalar(.85);
  obj.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissive&&(!o.userData.shell||o.userData.solid)){o.material.emissive.copy(c);flashL.push(o.material)}});
  clearTimeout(flashT);flashT=setTimeout(()=>{flashL.forEach(m=>m.emissive.setHex(0));flashL=[];hl();kick()},900);dirty=true;kick()}
 function hybrid(on,opt){
  if(!on){hyb=null;hid=null;realN=null;pickN=null;root.traverse(o=>{if(o.isMesh&&!o.userData.real)o.visible=true});cur.views=baseViews;if(cur.door&&cur.door.g)cur.door.g.visible=true;reg.forEach(r=>r.obj.visible=true);if(gridH)gridH.position.y=0;shellMode=0;applyShell();return}
  hid=new Set(hyb.parts?reg.map(r=>r.id).filter(id=>!hyb.parts.includes(id)):hyb.hide.concat([`door`]));
  if(hyb.light)root.add(new T.AmbientLight(0xffffff,hyb.light));
  if(hyb.move){cur.ax.forEach(a=>{if(hyb.names&&hyb.names[a.id])a.name=hyb.names[a.id];if(hyb.lims&&hyb.lims[a.id]){a.min=hyb.lims[a.id][0];a.max=hyb.lims[a.id][1];a.val=Math.min(a.max,Math.max(a.min,a.val));a.set(a.val)}if(hyb.vals&&hyb.vals[a.id]!=null){a.val=hyb.vals[a.id];a.set(a.val)}});markWork();hideSchem()}
  realMats();
  if(T.RoomEnvironment&&T.PMREMGenerator){const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;pm.dispose()}if(!hyb.move)reg.forEach(r=>{if(hid.has(r.id)&&r.id!==`door`)r.obj.visible=false});
  if(cur.door&&cur.door.g)cur.door.g.visible=false;cur.views=hyb.views;
  const v=cur.views.out;camera.position.set(...v[0]);controls.target.set(...v[1]);
  const my=++realTok,st=opt.onState||(()=>{}),L=new T.GLTFLoader();if(window.MeshoptDecoder)L.setMeshoptDecoder(window.MeshoptDecoder);st(`loading`,null);
  L.load(opt.glb,g=>{if(my!==realTok||!root)return;realG=g.scene;realG.scale.setScalar(hyb.k);realG.position.set(...hyb.o);
    realG.traverse(o=>{o.userData.shell=1;o.userData.real=1;if(o.material){if(o.material.map)o.material.map.encoding=T.LinearEncoding;o.material.side=T.DoubleSide;o.material.envMapIntensity=0}});
    if(hyb.move){realN=[];pickN=[];const nodes={};realG.traverse(o=>{if(o.name)nodes[o.name]=o});
     Object.keys(hyb.move).forEach(n=>{const node=nodes[n];if(!node)return;node.updateMatrix();node.matrixAutoUpdate=false;realN.push({node,mv:hyb.move[n],base:node.matrix.clone()})});
     Object.keys(Object.assign({},hyb.move,hyb.pick||{})).forEach(n=>{const node=nodes[n];if(!node)return;node.userData.solid=1;if(hyb.pick&&hyb.pick[n]){node.userData.pid=hyb.pick[n];pickN.push(node)}
      node.traverse(o=>{if(o.material){o.material=o.material.clone();o.userData.solid=1}})});applyReal()}
    root.add(realG);if(gridH)gridH.position.y=hyb.floor;applyShell();hl();kick();st(`ready`)},
   e=>{if(my===realTok&&e&&e.total)st(`loading`,e.loaded/e.total)},
   ()=>{if(my!==realTok||!root)return;hybrid(false);const w=cur.views.out;camera.position.set(...w[0]);controls.target.set(...w[1]);kick();st(`error`)})}
 const api={
  ok:()=>!!(window.THREE&&window.THREE.OrbitControls),
  mount(el,id,opt){api.unmount();opt=opt||{};T=window.THREE;host=el;onPick=opt.onPick||null;auto=!!opt.auto&&!matchMedia(`(prefers-reduced-motion: reduce)`).matches;
   renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setClearColor(0,0);el.appendChild(renderer.domElement);
   scene=new T.Scene();camera=new T.PerspectiveCamera(34,1,.1,100);
   scene.add(new T.HemisphereLight(0xffffff,0x56626e,.95));const dl=new T.DirectionalLight(0xffffff,.55);dl.position.set(4,9,6);scene.add(dl);const d2=new T.DirectionalLight(0xffffff,.22);d2.position.set(-6,4,-3);scene.add(d2);
   const gc=new T.Color(cssCol(`--line`,`#cfd8e0`));const gr=new T.GridHelper(14,28,gc,gc);gr.material.transparent=true;gr.material.opacity=.7;scene.add(gr);
   gridH=gr;root=new T.Group();scene.add(root);reg=[];shell=[];glass=[];selId=null;hyb=opt.real&&opt.glb&&T.GLTFLoader?opt.real:null;hid=null;shellMode=opt.shell!=null?opt.shell:(hyb?1:0);
   controls=new T.OrbitControls(camera,renderer.domElement);controls.enablePan=!opt.auto;controls.enableZoom=!opt.auto;controls.minDistance=2;controls.maxDistance=22;controls.maxPolarAngle=Math.PI*.52;
   controls.addEventListener(`change`,()=>{dirty=true;kick()});controls.addEventListener(`start`,()=>{if(auto){auto=false}});
   cur=BUILD[id]();cur.id=id;cur.ax.forEach(a=>a.set(a.val));cur.fx[0].apply();cur.fxId=cur.fx[0].id;baseViews=cur.views;
   if(hyb)hybrid(true,opt);applyShell();
   const v=cur.views.out;camera.position.set(...v[0]);controls.target.set(...v[1]);
   const cv=renderer.domElement;cv.addEventListener(`pointerdown`,e=>{down=[e.clientX,e.clientY]});
   cv.addEventListener(`pointerup`,e=>{if(!down)return;const d=Math.hypot(e.clientX-down[0],e.clientY-down[1]);down=null;if(d<7){const id=pickAt(e);if(id){api.select(id);if(onPick)onPick(id)}}});
   if(window.ResizeObserver){ro=new ResizeObserver(size);ro.observe(el)}size();kick();return api},
  unmount(){realTok++;if(realG){realG.traverse(o=>{if(o.material)for(const k in o.material){const v=o.material[k];if(v&&v.isTexture)v.dispose()}});realG=null}realN=null;pickN=null;hyb=null;hid=null;clearTimeout(flashT);flashL=[];if(scene&&scene.environment){scene.environment.dispose();scene.environment=null}if(raf)cancelAnimationFrame(raf);raf=0;if(ro){ro.disconnect();ro=null}if(controls){controls.dispose();controls=null}
   if(root){clear(root);root=null}if(renderer){renderer.dispose();if(renderer.forceContextLoss)renderer.forceContextLoss();if(renderer.domElement.parentNode)renderer.domElement.parentNode.removeChild(renderer.domElement);renderer=null}host=null;cur=null;anim=null},
  axes:()=>cur?(hyb&&hyb.axes?cur.ax.filter(a=>hyb.axes.includes(a.id)):cur.ax):[], parts:()=>hid?reg.filter(r=>!hid.has(r.id)):reg, real:()=>!!hyb, fixtures:()=>cur?(hyb&&hyb.fx?cur.fx.filter(f=>hyb.fx.includes(f.id)):cur.fx):[], fixtureId:()=>cur?cur.fxId:null,
  setAxis(id,v){if(!cur)return;const a=cur.ax.find(x=>x.id===id);if(!a)return;a.val=Math.max(a.min,Math.min(a.max,v));a.set(a.val);if(hyb){applyReal();if(a.obj)flash(a.obj,a.col,a.id)}dirty=true;kick();const el=document.getElementById(`ax-`+id);if(el){el.value=a.val;const o=document.getElementById(`axo-`+id);if(o)o.textContent=Math.round(a.val)+a.unit}},
  setFixture(id){const f=cur.fx.find(x=>x.id===id);if(!f)return;f.apply();if(hyb){markWork();realMats();hideSchem();applyReal()}cur.fxId=id;hl();dirty=true;kick()},
  select(id){selId=id===selId?null:id;hl();kick();return selId},
  selected:()=>selId,
  view(k){const v=cur.views[k];if(!v)return;auto=false;if(v[2]!=null){shellMode=v[2];applyShell()}else if(k===`in`&&shellMode===1&&!hyb){shellMode=0;applyShell()}
   anim={t0:performance.now(),ms:matchMedia(`(prefers-reduced-motion: reduce)`).matches?1:520,p0:camera.position.clone(),p1:new T.Vector3(...v[0]),q0:controls.target.clone(),q1:new T.Vector3(...v[1])};root.rotation.y=0;kick()},
  shell(m){shellMode=m;applyShell();kick()}, shellMode:()=>shellMode,
  door(t){if(cur&&cur.door){cur.door.set(t?1:0);dirty=true;kick()}},
  redraw(){dirty=true;kick()}
 };
 return api;
})();
