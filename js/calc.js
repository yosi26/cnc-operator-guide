/* ---------- מחשבונים: פונקציות טהורות ---------- */
const CALC = {
  rpm:(vc,d)=>1000*vc/(Math.PI*d),
  vc:(n,d)=>Math.PI*d*n/1000,
  millFeed:(n,fz,z)=>n*fz*z,
  hex:(fz,ae,d)=>ae>=d/2?fz:fz*2*Math.sqrt((ae/d)*(1-ae/d)),
  fzForHex:(h,ae,d)=>ae>=d/2?h:h/(2*Math.sqrt((ae/d)*(1-ae/d))),
  millQ:(ap,ae,vf)=>ap*ae*vf/1000,
  millP:(ap,ae,vf,kc)=>ap*ae*vf*kc/60e6,
  turnQ:(vc,ap,f)=>vc*ap*f,
  turnP:(vc,ap,f,kc)=>vc*ap*f*kc/60e3,
  time:(L,vf)=>L/vf,
  rmax:(f,r)=>f*f/(8*r)*1000,
  ra:(f,r)=>32.1*f*f/r,
  fForRa:(ra,r)=>Math.sqrt(ra*r/32.1),
  tapDrill:(D,P)=>D-P,
  thrExt:P=>0.6134*P,
  thrInt:P=>0.5413*P,
  minorExt:(D,P)=>D-1.2269*P,
  minorInt:(D,P)=>D-1.0825*P,
  drillPoint:(D,ang)=>(D/2)/Math.tan(ang*Math.PI/360)
};
const nf=(x,d)=>(isFinite(x)?x:0).toLocaleString(`en-US`,{minimumFractionDigits:d,maximumFractionDigits:d});
const ETA=0.8; /* נצילות הינע להערכת הספק מנוע */

D.calcs = [
 {id:`speed`, t:`סל"ד ומהירות חיתוך`, d:`לכל כלי מסתובב או חלק מסתובב.`,
  f:[{id:`vc`,l:`מהירות חיתוך Vc`,u:`מ׳/דקה`,v:180},{id:`d`,l:`קוטר (כלי או חלק)`,u:`מ"מ`,v:50},{id:`nmax`,l:`מגבלת סל"ד של המכונה או התפסנית`,u:`סל"ד`,v:4000}],
  run(i){const n=CALC.rpm(i.vc,i.d),lim=n>i.nmax;
   return {o:[[`סל"ד מחושב`,nf(n,0),`rpm`],[`סל"ד לעבודה`,nf(Math.min(n,i.nmax),0),`rpm`],[`מהירות חיתוך בפועל`,nf(CALC.vc(Math.min(n,i.nmax),i.d),0),`m/min`]],
    w:lim?`הסל"ד המחושב גבוה מהמגבלה. בקוטר הזה המכונה תעבוד במהירות חיתוך נמוכה מהרצוי. בחריטה במהירות היקפית קבועה (G96) חובה להגדיר מגבלת סל"ד.`:``}},
  fm:[`n = 1000 × Vc / (π × D)`]},
 {id:`mill`, t:`כרסום: קידמה, הספק ועובי שבב`, d:`כולל תיקון קידמה לרוחב חיתוך קטן.`,
  f:[{id:`d`,l:`קוטר הכלי D`,u:`מ"מ`,v:12},{id:`z`,l:`מספר להבים z`,u:``,v:4,step:1},{id:`vc`,l:`מהירות חיתוך Vc`,u:`מ׳/דקה`,v:180},{id:`fz`,l:`קידמה ללהב fz`,u:`מ"מ`,v:0.06,step:0.01},
     {id:`ap`,l:`עומק חיתוך ap`,u:`מ"מ`,v:12},{id:`ae`,l:`רוחב חיתוך ae`,u:`מ"מ`,v:1.2,step:0.1},{id:`kc`,l:`כוח חיתוך סגולי kc`,u:`N/mm²`,v:2500,mat:1}],
  run(i){const n=CALC.rpm(i.vc,i.d),vf=CALC.millFeed(n,i.fz,i.z),h=CALC.hex(i.fz,i.ae,i.d),fz2=CALC.fzForHex(i.fz,i.ae,i.d),P=CALC.millP(i.ap,i.ae,vf,i.kc);
   return {o:[[`סל"ד`,nf(n,0),`rpm`],[`קידמת שולחן`,nf(vf,0),`mm/min`],[`עובי שבב מרבי`,nf(h,3),`mm`],[`קצב הסרת חומר`,nf(CALC.millQ(i.ap,i.ae,vf),1),`cm³/min`],[`הספק חיתוך`,nf(P,2),`kW`],[`הספק מנוע נדרש`,nf(P/ETA,2),`kW`]],
    w:i.ae>i.d?`רוחב החיתוך גדול מקוטר הכלי.`:(i.ae<i.d/2&&fz2>i.fz*1.05?`ברוחב חיתוך של פחות מחצי קוטר השבב מתדקק. כדי לשמור על עובי שבב של ${nf(i.fz,3)} מ"מ אפשר להעלות את הקידמה ללהב עד ${nf(fz2,3)} מ"מ, כלומר קידמת שולחן של ${nf(CALC.millFeed(n,fz2,i.z),0)} מ"מ בדקה.`:``)}},
  fm:[`Vf = fz × z × n`,`hex = fz × 2 × √( ae/D × (1 − ae/D) )   (ae < D/2)`,`Pc = ap × ae × Vf × kc / (60 × 10⁶)`]},
 {id:`turn`, t:`חריטה: סל"ד, זמן והספק`, d:`למעבר אחד בקוטר נתון.`,
  f:[{id:`d`,l:`קוטר החלק D`,u:`מ"מ`,v:60},{id:`vc`,l:`מהירות חיתוך Vc`,u:`מ׳/דקה`,v:200},{id:`f`,l:`קידמה לסיבוב f`,u:`מ"מ`,v:0.25,step:0.01},{id:`ap`,l:`עומק חיתוך ap`,u:`מ"מ`,v:2,step:0.1},
     {id:`L`,l:`אורך החריטה L`,u:`מ"מ`,v:120},{id:`nmax`,l:`מגבלת סל"ד`,u:`סל"ד`,v:3500},{id:`kc`,l:`כוח חיתוך סגולי kc`,u:`N/mm²`,v:2500,mat:1}],
  run(i){const n0=CALC.rpm(i.vc,i.d),n=Math.min(n0,i.nmax),vc=CALC.vc(n,i.d),vf=n*i.f,P=CALC.turnP(vc,i.ap,i.f,i.kc);
   return {o:[[`סל"ד`,nf(n,0),`rpm`],[`קידמה בדקה`,nf(vf,0),`mm/min`],[`זמן המעבר`,nf(CALC.time(i.L,vf)*60,1),`sec`],[`קצב הסרת חומר`,nf(CALC.turnQ(vc,i.ap,i.f),1),`cm³/min`],[`הספק חיתוך`,nf(P,2),`kW`],[`הספק מנוע נדרש`,nf(P/ETA,2),`kW`]],
    w:n0>i.nmax?`הסל"ד הוגבל למגבלה, ומהירות החיתוך בפועל היא ${nf(vc,0)} מ׳ בדקה.`:``}},
  fm:[`n = 1000 × Vc / (π × D)`,`T = L / (f × n)`,`Pc = Vc × ap × f × kc / (60 × 10³)`]},
 {id:`finish`, t:`טיב שטח בחריטה`, d:`הקשר בין קידמה, רדיוס חוד וחספוס.`,
  f:[{id:`f`,l:`קידמה לסיבוב f`,u:`מ"מ`,v:0.15,step:0.01},{id:`r`,l:`רדיוס חוד הפלטה`,u:`מ"מ`,v:0.8,step:0.1},{id:`ra`,l:`Ra נדרש בשרטוט`,u:`µm`,v:1.6,step:0.1}],
  run(i){const ra=CALC.ra(i.f,i.r),fm=CALC.fForRa(i.ra,i.r);
   return {o:[[`Ra תאורטי בקידמה הזו`,nf(ra,2),`µm`],[`Rz תאורטי`,nf(CALC.rmax(i.f,i.r),2),`µm`],[`קידמה מרבית ל-Ra הנדרש`,nf(fm,3),`mm/rev`]],
    w:ra>i.ra?`הקידמה גבוהה מדי לטיב השטח הנדרש. הורד אותה אל מתחת ל-${nf(fm,3)} מ"מ לסיבוב, או עבור לרדיוס חוד גדול יותר.`:``,
    n:`זה הערך הגאומטרי בלבד. רעידות, שחיקה ושבב שנדבק לחוד מעלים את החספוס בפועל, לכן השאר מרווח.`}},
  fm:[`Rz ≈ f² / (8 × rε) × 1000`,`Ra ≈ 32.1 × f² / rε`]},
 {id:`thread`, t:`הברגה מטרית`, d:`קדח מקדים, עומק הברגה וקידמה למברז.`,
  f:[{id:`D`,l:`קוטר נומינלי`,u:`מ"מ`,v:10,thr:1},{id:`P`,l:`פסיעה P`,u:`מ"מ`,v:1.5,step:0.05},{id:`n`,l:`סל"ד להברגה`,u:`סל"ד`,v:600}],
  run(i){return {o:[[`קדח מקדים למברז`,nf(CALC.tapDrill(i.D,i.P),2),`mm`],[`קידמה להברגה במברז`,nf(i.n*i.P,0),`mm/min`],[`עומק הברגה חיצונית (ברדיוס)`,nf(CALC.thrExt(i.P),3),`mm`],[`קוטר תחתי, הברגה חיצונית`,nf(CALC.minorExt(i.D,i.P),3),`mm`],[`עומק הברגה פנימית (ברדיוס)`,nf(CALC.thrInt(i.P),3),`mm`],[`קוטר קדח להברגה פנימית בחריטה`,nf(CALC.minorInt(i.D,i.P),3),`mm`]],
    n:`קדח מקדים של D פחות P נותן כ-75% גובה הברגה, וזה הערך המקובל למברז חיתוך. למברז עיצוב (roll tap) הקוטר שונה, לפי קטלוג המברז.`}},
  fm:[`קדח מקדים = D − P`,`F = n × P`,`h חיצונית = 0.6134 × P`,`h פנימית = 0.5413 × P`]},
 {id:`drill`, t:`קידוח`, d:`סל"ד, קידמה, אורך החוד וזמן.`,
  f:[{id:`d`,l:`קוטר המקדח`,u:`מ"מ`,v:10},{id:`vc`,l:`מהירות חיתוך Vc`,u:`מ׳/דקה`,v:90},{id:`f`,l:`קידמה לסיבוב`,u:`מ"מ`,v:0.2,step:0.01},{id:`dep`,l:`עומק קדח מלא`,u:`מ"מ`,v:30},{id:`ang`,l:`זווית חוד`,u:`מעלות`,v:118,step:1}],
  run(i){const n=CALC.rpm(i.vc,i.d),vf=n*i.f,pt=CALC.drillPoint(i.d,i.ang);
   return {o:[[`סל"ד`,nf(n,0),`rpm`],[`קידמה בדקה`,nf(vf,0),`mm/min`],[`אורך החוד`,nf(pt,2),`mm`],[`מהלך כולל עד קוטר מלא`,nf(i.dep+pt,2),`mm`],[`זמן קידוח`,nf((i.dep+pt)/vf*60,1),`sec`]],
    w:i.dep>3*i.d?`העומק גדול מפי 3 מהקוטר. עבוד במחזור נסיגות או בקירור דרך הכלי.`:``,
    n:`ב-MAZATROL הבקר מפצה אוטומטית על חוד המקדח לפי זווית של 120 מעלות.`}},
  fm:[`אורך החוד = (D / 2) / tan(זווית / 2)`]},
 {id:`conv`, t:`המרת יחידות`, d:`אינץ', רגל לדקה ואלפיות.`,
  f:[{id:`mm`,l:`מילימטר`,u:`מ"מ`,v:25.4,step:0.01},{id:`sfm`,l:`מהירות חיתוך`,u:`SFM`,v:600},{id:`ipr`,l:`קידמה`,u:`IPR`,v:0.008,step:0.001},{id:`tpi`,l:`כריכות לאינץ'`,u:`TPI`,v:20,step:1}],
  run(i){return {o:[[`אינץ'`,nf(i.mm/25.4,4),`in`],[`מהירות חיתוך`,nf(i.sfm*0.3048,0),`m/min`],[`קידמה`,nf(i.ipr*25.4,3),`mm/rev`],[`פסיעה`,nf(25.4/i.tpi,3),`mm`]]}},
  fm:[`1 in = 25.4 mm`,`1 SFM = 0.3048 m/min`,`P = 25.4 / TPI`]}
];
