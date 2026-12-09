"use strict";
/* ============ التواريخ والعدّ التنازلي ============ */
const EV=[["2026-10-06","فتح التسجيل وبدء الاختبار التجريبي","Registration & pilot test open","6 أكتوبر 2026","Oct 6, 2026"],
["2026-11-29","نهاية الاختبار التجريبي (آخر يوم للتدريب بالنموذج الجديد)","Pilot test ends (last day to practice on the new model)","29 نوفمبر 2026","Nov 29, 2026",1],
["2026-12-05","الاختبار الرسمي · الدخول 2:00–2:15 م · 60 دقيقة من الدخول · عن بُعد","Official exam · entry 2:00–2:15 PM · 60 min from entry · online","5 ديسمبر 2026 · الدخول 2:00–2:15 م","Sat, Dec 5, 2026 · entry 2:00–2:15 PM",1],
["2027-01-05","إعلان النتائج","Results announced","5 يناير 2027","Jan 5, 2027"],
["2027-02-05","تسليم الميداليات","Medals handover","5 فبراير 2027","Feb 5, 2027"]];
const today=new Date();today.setHours(0,0,0,0);
const left=s=>{const[y,m,d]=s.split('-').map(Number);return Math.round((new Date(y,m-1,d)-today)/864e5)};
const cd=n=>{if(n<0)return'';
  const ar=n===0?'اليوم':n===1?'غداً':n===2?'بعد يومين':`بعد ${n} ${n<=10?'أيام':'يوماً'}`;
  const en=n===0?'today':n===1?'tomorrow':`in ${n} days`;
  return `<span class="cd">${ST(ar,en)}</span>`};

/* ============ حالة المتتبّع ============ */
const KEY="bebras26_state_v2";
let st={};try{st=JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const base=(p,i)=>p.lv[i]==="s"?"solved":"todo";
const cur=(p,i)=>(st[p.id]&&st[p.id][i])||base(p,i);
const nextS={todo:"solved",solved:"review",review:"todo"};
/* النقاط: 10 لكل مستوى، وحلّ المستوى الرابع يمنح الـ40 كاملة للمسألة */
const ptsP=(p,get)=>get(p,3)==="solved"?40:10*[0,1,2,3].filter(i=>get(p,i)==="solved").length;
const BADGE={s:[["موثّق ✓","Documented ✓"],'solved'],sn:[["محلول — التفاصيل غير مسجّلة","Solved — details not recorded"],'solved'],a:[["حاولتُ ولم أحلّ","Attempted, not solved"],'todo'],u:[["لم يُحلّ — لا حل موثّق","Unsolved — no documented solution"],'todo']};
const sel={},revealed=new Set();
let view="home";

/* ============ القوالب ============ */
const GAL=[["flowers","جزر الزهور","Flower islands"],["pool","تفريغ المسبح","Pool drain"],["grid","تسوية الشبكة","Grid leveling"],["cams","كاميرات المراقبة","Surveillance cameras"],["hazelnut","فرز البندق","Hazelnut sorting"],["emoji","الرموز التعبيرية","Emoji"],["cater","اليرقات","Caterpillars"],["rumors","الشائعات","Rumors"],["rules","قواعد اللعبة","Game rules"],["build","البناء بشكل مختلف","Build differently"]];
const navHTML=()=>`<button class="tab" data-v="home" aria-current="${view==='home'}">${S("الرئيسية","Home")}</button><button class="tab" data-v="tracker" aria-current="${view==='tracker'}">${S("المتتبّع","Tracker")}</button><button class="tab" data-v="patterns" aria-current="${view==='patterns'}">${S("أنماط التفكير","Thinking patterns")}</button>
<div class="lang" role="group" aria-label="Language / اللغة">${[["ar","عربي"],["en","English"],["both","AR+EN"]].map(([m,t])=>`<button data-lang="${m}" aria-pressed="${mode===m}">${t}</button>`).join('')}</div>`;

const KSA=()=>{const k=new Date(Date.now()+3*36e5);return{d:k.getUTCFullYear()*10000+(k.getUTCMonth()+1)*100+k.getUTCDate(),m:k.getUTCHours()*60+k.getUTCMinutes()}};
function exStatus(){const k=KSA(),D=20261205;
  if(k.d<D)return B("الدخول يوم السبت 5 ديسمبر من 2:00 إلى 2:15 م (بتوقيت المملكة)","Entry on Saturday Dec 5, 2:00–2:15 PM (KSA time)");
  if(k.d>D)return"";
  if(k.m<840)return B("اليوم: يفتح الدخول الساعة 2:00 م","Today: entry opens at 2:00 PM");
  if(k.m<=855){const r=855-k.m;return B(`🟢 الدخول مفتوح الآن · متبقٍّ ${r===1?'دقيقة واحدة':r===2?'دقيقتان':r<=10?r+' دقائق':r+' دقيقة'} لإغلاقه (2:15 م)`,`🟢 Entry is open now · ${r} min until it closes (2:15 PM)`)}
  return B("🔴 أُغلق الدخول (بعد 2:15 م). تواصل مع الدعم: 920014025","🔴 Entry has closed (after 2:15 PM). Contact support: 920014025")}
function exOut(v){if(!v)return"";const[h,m]=v.split(':').map(Number),t=h*60+m,f=x=>{const H=Math.floor(x/60)%24,M=x%60,p=H>=12;return`${(H%12)||12}:${String(M).padStart(2,'0')} ${mode==='en'?(p?'PM':'AM'):(p?'م':'ص')}`};
  if(t<840)return B("الدخول يبدأ 2:00 م","Entry opens at 2:00 PM");
  if(t>855)return B(`⚠️ ${f(t)} بعد 2:15 م، والدخول غير مقبول`,`⚠️ ${f(t)} is after 2:15 PM; entry isn't accepted`);
  return B(`ينتهي وقتك ${f(t+60)}`,`Your time ends at ${f(t+60)}`)}

/* ============ بعد انتهاء المشاركة: لوحة شكر وتكريم بشريط البطاقات ============ */
function thanksHTML(){
  if(typeof STU==="undefined"||!STU.length)return "";
  const n=STU.length,x=STU.filter(m=>m.x).length,rl=left("2027-01-05");
  const nm=m=>mode==="en"?m.en:m.ar;
  const strip=STU.map((m,i)=>`<button type="button" class="tkc" data-card="${i}" aria-label="${ST("بطاقة ","Card of ")}${nm(m)}"><img src="${m.t||m.f}" alt="" loading="lazy" draggable="false">${m.x?'<i aria-hidden="true">⭐</i>':""}</button>`).join("");
  return `<section class="card thx" id="thx" aria-labelledby="thx-h">
  <h2 id="thx-h">${S("🌟 شكراً لمشاركتكم الفاعلة","🌟 Thank you for your active participation")}</h2>
  <p class="thx-p">${B("اكتملت المشاركة في بيبراس موهبة 2026. نفخر بكم!","Bebras Mawhiba 2026 participation is complete. We are proud of you!")}</p>
  <div class="thx-st"><span><b>${n}</b> ${S("مشاركاً","participants")}</span><span><b>${x}</b> ⭐ ${S("خبيراً","experts")}</span><span>${S("إعلان النتائج 5 يناير 2027","Results: Jan 5, 2027")}${rl>0?" · "+S(`متبقٍّ ${rl} يوماً`,`${rl} days left`):""}</span></div>
  <div class="tkv" tabindex="0" aria-label="${ST("شريط بطاقات المشاركين","Participant cards strip")}"><div class="tkr" id="tkr">${strip}${strip}</div></div>
  <button type="button" class="btn thx-b" id="thx-go">${S("ابحث عن بطاقتك","Find your card")}</button></section>`;
}
function thanksInit(){
  const tr=document.getElementById("tkr");if(!tr)return;
  tr.addEventListener("click",e=>{const b=e.target.closest("[data-card]");if(!b)return;const s=document.getElementById("sc-sel");if(!s)return;s.value=b.dataset.card;s.dispatchEvent(new Event("change"));document.getElementById("sc").scrollIntoView({behavior:"smooth",block:"start"})});
  const g=document.getElementById("thx-go");if(g)g.onclick=()=>document.getElementById("sc").scrollIntoView({behavior:"smooth",block:"start"});
  const vp=tr.parentElement;if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  let hold=0,last=performance.now();const pause=()=>{hold=Date.now()+4000};
  ["pointerdown","wheel","touchstart","focusin"].forEach(ev=>vp.addEventListener(ev,pause,{passive:true}));
  vp.addEventListener("mouseenter",()=>{hold=Infinity});vp.addEventListener("mouseleave",()=>{hold=Date.now()+800});
  const iv=setInterval(()=>{if(!document.body.contains(vp)){clearInterval(iv);return}
    const now=performance.now(),dt=Math.min((now-last)/1000,.2);last=now;if(document.hidden||Date.now()<hold)return;
    const half=tr.scrollWidth/2;vp.scrollLeft+=45*dt;if(vp.scrollLeft>=half)vp.scrollLeft-=half},33);
}
function homeHTML(){
  const tot=P.reduce((a,p)=>a+p.lv.length,0),sv=P.reduce((a,p)=>a+p.lv.filter(x=>x==='s').length,0),dc=P.reduce((a,p)=>a+p.levels.filter(l=>l.st==='s').length,0);
  const pts=P.reduce((x,p)=>x+ptsP(p,(q,i)=>q.lv[i]==='s'?'solved':'todo'),0);
  const pl0=left("2026-11-29"),el0=left("2026-12-05");
  const reg=pl0>=0?`${S("قيد التدريب · اختبار تجريبي حتى 29 نوفمبر 2026","In training · pilot test until Nov 29, 2026")} ${cd(pl0)}`:el0>=0?`${S("الاختبار الرسمي: السبت 5 ديسمبر 2026 · الدخول 2:00–2:15 م","Official exam: Sat, Dec 5, 2026 · entry 2:00–2:15 PM")} ${cd(el0)}`:S("إعلان النتائج: 5 يناير 2027","Results: Jan 5, 2027");
  const steps=[["سجّل في المسابقة عبر رابط التسجيل.","Register for the contest via the registration link."],["استلم رمز الطالب (<bdi>Student Code</bdi>) عبر الرسائل النصية أو البريد.","Receive your Student Code by SMS or email."],["عبّئ نموذج بيانات المدرسة.","Fill in the school data form."],["تدرّب، ثم الاختبار التجريبي، ثم الاختبار الرسمي.","Practice, then the pilot test, then the official exam."]];
  const why=[["🧩","التفكير الحاسوبي","Computational thinking","مسائل قصيرة تنمّي التفكيك والتجريد والخوارزميات.","Short tasks that build decomposition, abstraction and algorithmic thinking."],["🧠","حل المسائل","Problem solving","تتبّع، بحث منظّم، وعمل عكسي بدل التخمين.","Tracing, systematic search and working backwards instead of guessing."],["💻","دون برمجة مسبقة","No prior programming","تعتمد المسائل على المنطق لا على لغة برمجة بعينها.","Tasks rely on logic, not on any particular programming language."],["🏅","مستويات ونقاط","Levels & points","كل مسألة بأربعة مستويات متدرّجة في الصعوبة.","Each problem comes in four levels of rising difficulty."]];
  return `
${el0<0?thanksHTML():""}
<div class="hero"><div class="herow"><div>
  <span class="tag">${S("بيبراس موهبة 2026","Bebras Mawhiba 2026")}</span>
  <h1>${B("رفيق <b>بيبراس موهبة</b>","Bebras Mawhiba <b>Companion</b>")}</h1>
  <p>${B("تطبيق تعليمي لطلاب الدبلوما — بنين: تتبّع المسائل والمستويات، حلولها، وأنماط التفكير المطلوبة.","A study companion for Diploma Section – Boys: track the problems and levels, their solutions, and the thinking patterns they call for.")}</p>
</div><div class="mainlogo"><img src="logo-bebras.png" alt="Bebras Mawhiba"></div></div>
<div class="cast">${['beaver','fox','bear','panda','elephant','tiger','lion','penguin','rabbit'].map(bub).join('')}</div>
<div class="cta"><a class="btn" href="#tracker" data-go="tracker">${S("ابدأ التتبّع","Start tracking")}</a><a class="btn ghost" href="#patterns" data-go="patterns">${S("أنماط التفكير","Thinking patterns")}</a>${el0<0?"":`<a class="btn ghost" href="https://english.bebrasksa.org/" target="_blank" rel="noopener">${S("التدريب والاختبار التجريبي","Practice & pilot test")}</a><a class="btn ghost" href="https://bebrasksa.org/bebras-register" target="_blank" rel="noopener">${S("رابط التسجيل","Registration link")}</a>`}</div>
<div class="callout">${reg}</div></div>
<div class="sponsor"><div class="sl"><b>${S("الراعي الرسمي","Official Sponsor")}</b><p>${B("موهبة — المؤسسة المنظِّمة للمسابقة.","Mawhiba — the organization running the contest.")}</p></div><img src="logo-mawhiba.png" alt="Mawhiba"></div>

${el0>=0?`<section class="card" id="exam-tips"><h2 style="margin-top:0">${S("🎯 الاختبار الرسمي: الدخول والنصائح","🎯 Official exam: entry & tips")}</h2>
<div id="ex-status" class="reg" style="margin:8px 0">${exStatus()}</div>
<p class="mut">${B("<b>السبت 5 ديسمبر 2026 (بتوقيت المملكة):</b> الدخول متاح من <b>2:00 إلى 2:15 م</b> ولا يُقبل تسجيل الدخول بعد ذلك. بمجرد دخولك تُحتسب <b>ساعة كاملة</b> من لحظة الدخول؛ فمن دخل 2:10 ينتهي وقته 3:10.","<b>Saturday, Dec 5, 2026 (KSA time):</b> entry is open <b>2:00–2:15 PM</b> and no login is accepted after that. Once you enter, a <b>full hour</b> counts from your entry time; enter at 2:10 and your time ends at 3:10.")}</p>
<div class="cta"><a class="btn" href="https://arabic.bebrasksa.org/" target="_blank" rel="noopener">${S("ابدأ بالعربية","Start in Arabic")}</a><a class="btn" href="https://english.bebrasksa.org/" target="_blank" rel="noopener">Start in English</a><a class="btn ghost" href="https://s.mawhiba.sa/RAC" target="_blank" rel="noopener">${S("رابط موهبة القصير (RAC)","Mawhiba short link (RAC)")}</a></div>
<p class="mut"><a href="https://www.bebrasksa.org/race/" target="_blank" rel="noopener">bebrasksa.org/race</a> · <a href="https://www.bebrasksa.org/en/compete/" target="_blank" rel="noopener">bebrasksa.org/en/compete</a></p>
<h3>${S("⏱️ كيف يُحسب وقتك؟","⏱️ How is your time counted?")}</h3>
<p class="mut">${B("الساعة تبدأ من <b>لحظة دخولك</b> لا من 2:00، وتنتهي بعد 60 دقيقة بالضبط:","Your hour starts <b>when you enter</b>, not at 2:00, and ends exactly 60 minutes later:")}</p>
<ul class="mut exl"><li>${B("دخلت <b>2:00</b> ← ينتهي وقتك <b>3:00</b>","Enter <b>2:00</b> → your time ends <b>3:00</b>")}</li><li>${B("دخلت <b>2:10</b> ← ينتهي وقتك <b>3:10</b>","Enter <b>2:10</b> → your time ends <b>3:10</b>")}</li><li>${B("دخلت <b>2:15</b> ← ينتهي وقتك <b>3:15</b> (آخر دخول مقبول)","Enter <b>2:15</b> → your time ends <b>3:15</b> (last accepted entry)")}</li><li>${B("بعد <b>2:15</b>: لا يُقبل الدخول","After <b>2:15</b>: entry is not accepted")}</li></ul>
<h3>${S("الدخول: ثلاث خطوات","Entry: three steps")}</h3><ol class="mut">
<li>${B("افتح الرابط بلغتك، وقبل أن تضغط جهّز <b>كود الطالب</b> (انسخه من بطاقتك أدناه) وورقة وقلماً؛ فالوقت يبدأ بالدخول.","Open the link in your language; before you tap, have your <b>Student Code</b> ready (copy it from your card below) plus paper and a pen, because the clock starts when you enter.")}</li>
<li>${B("ادخل <b>بين 2:00 و2:05</b> تفادياً لأي تعثّر، ولا تؤجّل لآخر دقيقة؛ بعد 2:15 لا يُقبل الدخول.","Enter <b>between 2:00 and 2:05</b> to leave room for hiccups; don't wait for the last minute, as nothing is accepted after 2:15.")}</li>
<li>${B("تأكد من ظهور <b>اسمك الصحيح</b> قبل البدء.","Make sure your <b>correct name</b> appears before you start.")}</li></ol>
<h3>${S("قبل السبت","Before Saturday")}</h3><ul class="mut">
<li>${B("جرّب جهازك وإنترنتك واشحنه، وأغلق التطبيقات الأخرى، واختر مكاناً هادئاً. لا تجرّب الدخول بالكود قبل الموعد على أنه الاختبار نفسه، فالمحاولة واحدة.","Check your device and connection, charge it, close other apps and pick a quiet place. Don't use your code to \"test\" the exam before the day, as there is one attempt.")}</li></ul>
<h3>${S("أثناء الاختبار","During the exam")}</h3><ul class="mut">
<li>${B("60 دقيقة لعشر مسائل (40 نقطة لكل مسألة): نحو 5–6 دقائق لكل مسألة، وأبقِ وقتاً للمراجعة.","60 minutes for ten problems (40 points each): about 5–6 minutes per problem, keeping time to review.")}</li>
<li>${B("ابدأ بما تفهمه، وإن علقت فانتقل وارجع لاحقاً.","Start with what you understand; if stuck, move on and return.")}</li>
<li>${B("إن كنت واثقاً من المستوى الرابع فأجب عنه مباشرة لتنال الـ40 كاملة.","If you're confident about level 4, answer it directly to earn the full 40.")}</li>
<li>${B("تتبّع الحل على الورق قبل الإدخال؛ الإجابات المُدخلة تُحتسب.","Trace on paper before entering; entered answers count.")}</li>
<li>${B("راجع قبل التسليم؛ فلا يُعاد فتح الاختبار بعد التسليم.","Review before submitting; the test can't be reopened after submission.")}</li></ul>
<h3>${S("إن واجهتك مشكلة","If something goes wrong")}</h3><p class="mut">${B("لا تنتظر: حدّث المتصفح أو جرّب جهازاً آخر، وتواصل فوراً مع الدعم عبر واتساب فقط: <b>920014025</b>. إن تعطّل جهازك بعد الدخول فاذكر وقت دخولك للدعم.","Don't wait: refresh or try another device and contact support immediately via WhatsApp only: <b>920014025</b>. If your device fails after you've entered, tell support your entry time.")}</p></section>`:""}
${cardsHTML()}

<h2>${S("ما هي بيبراس موهبة؟","What is Bebras Mawhiba?")}</h2>
<div class="card"><p>${B("مسابقة في التفكير الحاسوبي وحل المسائل لطلاب المدارس، تنظّمها موهبة، وتُجرى عن بُعد عبر الإنترنت. لا تتطلّب معرفة مسبقة بلغة برمجة، وإنما قدرة على التحليل والتتبّع والبحث المنظّم.","A computational-thinking and problem-solving contest for school students, organized by Mawhiba and held online. It needs no prior programming knowledge, only the ability to analyze, trace and search systematically.")}</p>
${left("2026-12-05")>=0?`<p class="mut">${B("الاختبار الرسمي: السبت 5 ديسمبر 2026، الدخول من 2:00 إلى 2:15 م، ومدته 60 دقيقة من لحظة دخولك.","Official exam: Saturday, Dec 5, 2026, entry 2:00–2:15 PM, 60 minutes from the moment you enter.")}</p>`:""}}</div>
<h2>${S("نظام النقاط","Scoring")}</h2>
<div class="grid g4"><div class="card"><div class="stat">400</div><p class="mut">${B("مجموع نقاط المسابقة (10 مسائل)","total contest points (10 problems)")}</p></div><div class="card"><div class="stat">40</div><p class="mut">${B("نقطة لكل مسألة","points per problem")}</p></div><div class="card"><div class="stat">10</div><p class="mut">${B("نقاط لكل مستوى (4 مستويات)","points per level (4 levels)")}</p></div><div class="card"><div class="stat">★ 4</div><p class="mut">${B("حلّ المستوى الرابع يمنح الـ40 كاملة للمسألة دون الحاجة لحلّ المستويات قبله.","Solving level 4 earns the full 40 for the problem, without having to solve the earlier levels.")}</p></div></div>
<div class="callout">${B("ملاحظة: إن كنتَ واثقاً من حلّ المستوى الرابع فابدأ به مباشرة؛ فالزمن محدود (60 دقيقة).","Note: if you are confident you can solve level 4, start with it directly; time is limited (60 minutes).")}</div>

<h2>${S("مسائل 2026 على المنصة","The 2026 problems on the platform")}</h2>
<p class="mut">${B("هذه المسائل العشر هي موضوع هذا التطبيق: تحليلها، أنماط تفكيرها، وطرق حلّها. اضغط أي مسألة لفتحها.","These ten problems are what this app analyzes: their thinking patterns and solution methods. Tap any problem to open it.")}</p>
<div class="gal">${GAL.map(([id,ar,en])=>{const p=P.find(x=>x.id===id),n=p.lv.filter((_,i)=>cur(p,i)==='solved').length;return `<a class="gcard" href="#tracker" data-open="${id}"><b>${B(ar,en)}</b><img src="th-${id}.png" alt="${en}"><span class="stars" aria-label="${n}/4">${'★'.repeat(n)}<i>${'★'.repeat(4-n)}</i></span></a>`}).join('')}</div>

<h2>${S("المواعيد المهمة","Key dates")}</h2>
<div class="tl">${EV.filter(e=>left(e[0])>=0).map(e=>`<div class="ev ${e[5]?'hot':''}"><div><b>${B(e[1],e[2])}</b></div><div class="d">${B(e[3],e[4])}${cd(left(e[0]))}</div></div>`).join('')}</div>

<h2>${S("كيف تشارك؟","How to join")}</h2>
<div class="grid g2">${steps.map((s,i)=>`<div class="card step"><span class="num">${i+1}</span><div>${B(s)}</div></div>`).join('')}</div>

<h2>${S("لماذا بيبراس؟","Why Bebras?")}</h2>
<div class="grid g4">${why.map(w=>`<div class="card"><div class="ico">${w[0]}</div><h3>${B(w[1],w[2])}</h3><p class="mut">${B(w[3],w[4])}</p></div>`).join('')}</div>`;
}

function trackerShell(){return `
<h2>${S("متتبّع المسائل والمستويات","Problems & levels tracker")}</h2>
<div class="card"><div id="pTxt" style="font-weight:800;font-size:19px"></div><div class="mut" id="pPts"></div><div class="bar" style="margin-top:8px"><i id="pBar"></i></div>
<div class="legend"><span style="--c:var(--mint)">${S("محلول","Solved")}</span><span style="--c:var(--gold)">${S("للمراجعة","Review")}</span><span style="--c:var(--coral)">${S("لم يُحلّ","Open")}</span><span>${S("اضغط رقم المستوى لتبديل حالته","Tap a level number to cycle its status")}</span></div></div>
<div class="tools"><input id="q" type="search" placeholder="${ST("ابحث في المسائل…","Search problems…")}"><select id="f"><option value="all">${ST("الكل","All")}</option><option value="done">${ST("المكتملة","Completed")}</option><option value="open">${ST("غير المكتملة","Not yet complete")}</option></select><button class="btn ghost sm" id="reset">${S("إعادة ضبط الحالات","Reset statuses")}</button></div>
<div id="list"></div>`}

const NEON=["#00f5d4","#ff2bd6","#ffe600","#39ff14","#00b7ff","#ff7a00","#b967ff","#ff3860"];
const patOpen=new Set();
const patternsHTML=()=>`<h2>${S("أنماط التفكير","Thinking patterns")}</h2><p class="mut">${B("الأنماط التي تكرّرت في حلول المسائل المسجّلة. اضغط على أي بطاقة لتظهر تلميحات تقرّب لك مفهومها.","The patterns that recurred across the recorded solutions. Tap any card to see hints that make the idea easier to grasp.")}</p><div class="pgrid">${PAT.map(([a,b,e,f],i)=>{const h=PATH[i],op=patOpen.has(i);return `<article class="pc${op?' open':''}" style="--n:${NEON[i%8]}"><button class="pc-h" type="button" data-pat="${i}" aria-expanded="${op}" aria-controls="pc-${i}"><span class="pc-ic" aria-hidden="true">${h[0]}<span class="pc-num">${i+1}</span></span><span class="pc-t"><b>${B(a,e)}</b><span class="pc-d">${B(b,f)}</span></span><span class="pc-chev" aria-hidden="true">⌄</span></button><div class="pc-p" id="pc-${i}"${op?'':' hidden'}><div class="pc-hint"><span class="pc-k">💡 ${S("فكرة قريبة","A familiar picture")}</span>${B(h[1])}</div><div class="pc-hint"><span class="pc-k">❓ ${S("اسأل نفسك","Ask yourself")}</span>${B(h[2])}</div><div class="pc-hint"><span class="pc-k">🚀 ${S("ابدأ بـ","Start with")}</span>${B(h[3])}</div></div></article>`}).join('')}</div>`;

const footHTML=()=>`<div class="flogos"><img src="logo-forsan.png" alt="Dar Al-Forsan"><img src="logo-diploma.png" alt="Diploma Section"><img src="logo-mawhiba.png" alt="Mawhiba" class="wide"><img src="logo-bebras.png" alt="Bebras Mawhiba 2026"></div><b>${S("مدارس دار الفرسان · قسم الدبلوما — بنين","Dar Al-Forsan Schools · Diploma Section – Boys")}</b><small>${S("تنظيم المسابقة: موهبة","Contest organizer: Mawhiba")}</small>`;

/* ============ المتتبّع ============ */
function renderProg(){let s=0,t=0,r=0;P.forEach(p=>p.lv.forEach((_,i)=>{const c=cur(p,i);t++;if(c==="solved")s++;if(c==="review")r++}));
  const a=`${s} من ${t} مستوى محلول`+(r?` · ${r} للمراجعة`:""),e=`${s} of ${t} levels solved`+(r?` · ${r} to review`:"");
  $('pTxt').textContent=ST(a,e);const pt=P.reduce((x,p)=>x+ptsP(p,cur),0);$('pPts').textContent=ST(`${pt} من 400 نقطة (10 لكل مستوى؛ حلّ المستوى الرابع = 40 كاملة)`,`${pt} of 400 points (10 per level; solving level 4 = the full 40)`);$('pBar').style.width=(s/t*100)+"%"}
function mount(el,fn){if(el&&!el.dataset.on){el.dataset.on=1;try{fn(el)}catch(e){el.textContent=ST('تعذّر عرض المحاكي','Could not render the simulator')}}}
const revLabel=on=>on?S("أخفِ","Hide"):S("اكشف نمط التفكير والحل","Reveal thinking pattern & solution");
const planBlock=l=>l.plan?`<h4>${S("استراتيجية مقترحة لهذا المستوى","Suggested strategy for this level")}</h4><ul><li>${B(l.plan)}</li></ul><div class="mut">${B("اقتراح مني حسب نوع المسألة وتدرّج المستويات، وليس من حلولي المسجّلة.","My suggestion based on the problem type and level progression, not from my recorded solutions.")}</div>`:'';
function panel(p,i){
  const l=p.levels[i],b=BADGE[l.st];let h=`<div class="lvhead"><b>${ORDN(i)}</b><span class="badge ${b[1]}">${S(b[0])}</span></div>`;
  if(l.st==='u'||l.st==='a'){
    const msg=l.st==='a'?["حاولتُ هذا المستوى ولم أصل إلى حل. لا أملك حلاً موثّقاً له، ولن أقدّم تخميناً. أنماط التفكير العامة للمسألة أدناه قد تفيدك في المحاولة.","I attempted this level without reaching a solution. I have no documented solution for it and won't offer a guess. The problem's general thinking patterns below may help your attempt."]:["لا أملك حلاً موثّقاً لهذا المستوى، ولن أقدّم تخميناً. أنماط التفكير العامة للمسألة أدناه قد تفيدك في المحاولة.","I have no documented solution for this level and won't offer a guess. The problem's general thinking patterns below may help your attempt."];
    return h+`<div class="note">${B(msg)}</div>${l.plan?planBlock(l):`<h4>${S("أنماط التفكير العامة للمسألة","General thinking patterns for the problem")}</h4><ul>${p.think.map(x=>`<li>${B(x)}</li>`).join('')}</ul>`}`;
  }
  const on=revealed.has(p.id+':'+i);
  h+=`${l.q?`<h4>${S("سؤال توجيهي — فكّر قبل أن تكشف","Guiding question — think before you reveal")}</h4><div class="gq">${B(l.q)}</div>`:''}<button class="btn sm" style="margin-top:10px" data-lrev="${p.id}:${i}">${revLabel(on)}</button><div class="reveal" id="lr-${p.id}-${i}" ${on?'':'hidden'}>`;
  if(l.skill)h+=`<h4>${S("نمط التفكير في هذا المستوى","Thinking pattern for this level")}</h4><ul>${l.skill.map(x=>`<li>${B(x)}</li>`).join('')}</ul>`;
  else h+=l.plan?planBlock(l):`<h4>${S("أنماط التفكير العامة للمسألة","General thinking patterns for the problem")}</h4><div class="mut">${B("لم أسجّل نمطاً خاصاً بهذا المستوى.","I did not record a level-specific pattern.")}</div><ul>${p.think.map(x=>`<li>${B(x)}</li>`).join('')}</ul>`;
  return h+`<h4>${S("الحل","Solution")}</h4>${B(l.sol)}${l.viz?`<p class="mut">${B("المحاكاة التفاعلية لهذا المستوى في قسم «محاكاة المسألة» أعلاه.","The interactive simulation for this level is in the “Problem simulation” section above.")}</p>`:''}</div>`;
}
function drawBody(p,d){
  const i=sel[p.id]??0;
  d.querySelector('.ltabs').innerHTML=p.levels.map((l,k)=>`<button class="ltab" data-lt="${p.id}:${k}" aria-selected="${k===i}" data-s="${cur(p,k)}">${ORDN(k)}</button>`).join('');
  d.querySelector('.lpanel').innerHTML=panel(p,i);
  
}
const hay=p=>(p.n.join(' ')+' '+p.tags+' '+p.ask.join(' ')+' '+p.levels.map(l=>(l.q||[]).join(' ')+' '+(l.skill||[]).flat().join(' ')).join(' ')).toLowerCase();
function render(){
  const q=$('q').value.trim().toLowerCase(),f=$('f').value,box=$('list');box.innerHTML="";
  P.filter(p=>{const done=p.lv.every((_,i)=>cur(p,i)==="solved");if(f==="done"&&!done)return false;if(f==="open"&&done)return false;if(q&&!hay(p).includes(q))return false;return true})
  .forEach(p=>{
    const d=document.createElement("details");d.className="card prob";d.id="p-"+p.id;
    const lv=p.lv.map((_,i)=>`<button class="lvb" data-p="${p.id}" data-i="${i}" data-s="${cur(p,i)}" title="${ORDT(i)}">${i+1}</button>`).join("");
    const ch=p.chars.length?`<span class="chars">${p.chars.map(bub).join('')}</span>`:'';
    const cm=p.common?(p.commonOpen?`<h4>${B(p.commonCap)}</h4><div class="viz" id="cm-${p.id}"></div>`:`<details class="sub"><summary>${B(p.commonCap)}</summary><div class="viz" id="cm-${p.id}"></div></details>`):'';
    const sims=p.levels.map((l,i)=>l.viz?[l,i]:null).filter(Boolean);
    const sm=sims.length?`<h4>${S("محاكاة المسألة","Problem simulation")}</h4>`+sims.map(([l,i])=>`<details class="sub simd" open><summary>${S(`محاكاة — ${['المستوى الأول','المستوى الثاني','المستوى الثالث','المستوى الرابع'][i]}`,`Simulation — Level ${i+1}`)}</summary><div class="viz" id="sv-${p.id}-${i}"></div></details>`).join(''):'';
    d.innerHTML=`<summary>${ch}<span class="ttl">${B(p.n)}</span><span class="cnt">${p.lv.filter((_,i)=>cur(p,i)==="solved").length}/4</span><span class="lv">${lv}</span></summary>
    <div class="body"><h4>${S("المطلوب","The task")}</h4><p>${B(p.ask)}</p>${cm}${sm}
      <h4>${S("المستويات","Levels")}</h4><div class="ltabs"></div><div class="lpanel"></div>
      <details class="sub gen"><summary>${S("ملخص المسألة: أنماط التفكير العامة والفخاخ","Problem summary: general thinking patterns & traps")}</summary><h4>${S("أنماط التفكير العامة","General thinking patterns")}</h4><ul>${p.think.map(x=>`<li>${B(x)}</li>`).join('')}</ul>${p.traps.length?`<h4>${S("فخاخ شائعة","Common traps")}</h4><ul>${p.traps.map(x=>`<li>${B(x)}</li>`).join('')}</ul>`:''}<div class="gq" style="margin-top:8px">${B(p.gq)}</div></details>
    </div>`;
    d.addEventListener('toggle',()=>{if(d.open){if(p.common&&p.commonOpen)mount($('cm-'+p.id),p.common);p.levels.forEach((l,i)=>{if(l.viz)mount($(`sv-${p.id}-${i}`),l.viz)})}});
    const sub=d.querySelector('details.sub:not(.gen):not(.simd)');if(sub)sub.addEventListener('toggle',()=>{if(sub.open)mount($('cm-'+p.id),p.common)});
    box.appendChild(d);drawBody(p,d);if(p.common&&p.commonOpen)mount($('cm-'+p.id),p.common);p.levels.forEach((l,i)=>{if(l.viz)mount($(`sv-${p.id}-${i}`),l.viz)});
  });
  if(!box.children.length)box.innerHTML=`<p class="mut">${S("لا نتائج.","No results.")}</p>`;
  renderProg();
}


/* ============ شريط الأخبار: مواعيد التسجيل + أخبار + نصائح ============ */
function tickItems(){
  const it=[];const pl=left("2026-11-29"),el=left("2026-12-05");
  if(el<0){const rl=left("2027-01-05");it.push(["n",["شكراً لمشاركتكم الفاعلة في بيبراس موهبة 2026 🌟 اكتملت المشاركة","Thank you for your active participation in Bebras Mawhiba 2026 🌟 participation is complete"]]);
    if(rl>=0)it.push(["r",["إعلان النتائج 5 يناير 2027"+(rl===0?" (اليوم)":rl===1?" (غداً)":` (متبقٍّ ${rl} يوماً)`),"Results Jan 5, 2027"+(rl===0?" (today)":rl===1?" (tomorrow)":` (${rl} days left)`)]])}
  if(pl>=0)it.push(["r",["قيد التدريب · اختبار تجريبي حتى 29 نوفمبر 2026"+(pl===0?" (آخر يوم)":pl<=7?` (متبقٍّ ${pl===1?"يوم":pl===2?"يومان":pl+" أيام"})`:""),"In training · pilot test until Nov 29, 2026"+(pl===0?" (last day)":pl<=7?` (${pl} day(s) left)`:"")]]);
  if(el>=0)it.push(["n",["الاختبار الرسمي: السبت 5 ديسمبر 2026 · الدخول 2:00–2:15 م فقط · 60 دقيقة من لحظة الدخول","Official exam: Sat, Dec 5, 2026 · entry 2:00–2:15 PM only · 60 min from entry"]]);
  if(el>=0&&pl<0)it.push(["t",["لا يُقبل الدخول بعد 2:15 م: ادخل بين 2:00 و2:05، وتُحتسب ساعتك من لحظة الدخول","No entry after 2:15 PM: log in between 2:00 and 2:05; your hour counts from the moment you enter"]]);
  if(el>=0&&pl<0)it.push(["t",["نصيحة: 60 دقيقة لعشر مسائل (≈5–6 دقائق لكل مسألة)، ابدأ بما تفهمه وراجع قبل التسليم، فالمحاولة واحدة","Tip: 60 minutes for ten problems (≈5–6 min each) — start with what you understand and review before submitting; one attempt only"]]);
  if(left("2027-02-05")>=0)it.push(["n",["إعلان النتائج 5 يناير 2027 · تسليم الميداليات 5 فبراير 2027","Results Jan 5, 2027 · Medals Feb 5, 2027"]]);
  if(pl>=0)it.push(["n",["للتدريب: افتح english.bebrasksa.org ← اضغط Start a contest ← أدخل كود الطالب لخوض الاختبار التجريبي (وضع التدريب)","To practice: open english.bebrasksa.org → tap Start a contest → enter your Student Code to take the pilot test (training mode)"]]);
  if(pl>=0)it.push(["t",["لم يدخل الكود؟ حدّث المتصفح، أو احذف الكوكيز المؤقتة، أو جرّب جهازاً آخر. الدعم 24/7 عبر واتساب: 920014025","Can't log in? Refresh, clear temporary cookies, or try another device. 24/7 WhatsApp support: 920014025"]]);
  it.push(["n",["400 نقطة للمسابقة · 40 لكل مسألة · حلّ المستوى الرابع يمنح الـ40 كاملة","400 points in total · 40 per problem · solving level 4 earns the full 40"]]);
  (el<0?[]:[["تتبّع الحل بجدول على الورق قبل أن تُدخل إجابتك.","Trace the solution in a table on paper before you enter your answer."],
   ["الإجابات المُدخلة على المنصة تُحتسب، فتحقق منها ذهنياً أولاً.","Answers entered on the platform are counted, so verify them mentally first."],
   ["إن كنتَ واثقاً من المستوى الرابع فابدأ به؛ الزمن 60 دقيقة فقط.","If you're confident about level 4, start with it; you only have 60 minutes."],
   ["اعمل عكسياً من الهدف: ما الذي ينتج هذا الشكل؟","Work backwards from the target: what produces this result?"],
   ["في مسائل الشبكة والقيود ابدأ بأول خلية أو أكثر قيد.","In grid and constraint problems, start with the first cell or the tightest constraint."],
   ["ارسم المسألة (عقد وأسهم) قبل أن تحاول حلّها.","Draw the problem (nodes and arrows) before trying to solve it."]
  ]).forEach(x=>it.push(["t",x]));
  return it;
}
const TKL={r:["التدريب","Training"],n:["أخبار","News"],t:["نصيحة","Tip"]};
function tickerHTML(){
  const grp=hid=>`<span class="grp"${hid?' aria-hidden="true"':''}>${tickItems().map(([k,[a,e]])=>`<span class="it" dir="${mode==='en'?'ltr':'rtl'}"><span class="lb ${k==='r'?'':k}">${ST(TKL[k][0],TKL[k][1])}</span><span>${mode==='en'?e:mode==='ar'?a:`${a} <span class="eni" style="margin:0 .3em">· ${e}</span>`}</span></span>`).join('')}</span>`;
  return `<button class="tkp" id="tkp" aria-pressed="false" aria-label="${ST('إيقاف/تشغيل الشريط','Pause/play the ticker')}" title="${ST('إيقاف/تشغيل','Pause/play')}">❚❚</button><div class="vp" tabindex="0"><div class="trk" id="trk">${grp(false)}${grp(true)}</div></div>`;
}
/* التحريك: scrollLeft بمؤقّت (setInterval) — لا يعتمد على CSS animation ولا requestAnimationFrame،
   ويتيح السحب اليدوي أيضاً؛ وإن لم يتحرك لأي سبب فنعود إلى transform. */
const TK_SPEED=70;let tkTimer=0,tkPos=0,tkLastT=0,tkIdleUntil=0,tkHover=false,tkMode="scroll",tkChecked=0,tkRaf=0;
const tkPaused=()=>tkHover||$('tick').classList.contains('paused')||Date.now()<tkIdleUntil||document.hidden;
function tkStep(){
  const vp=document.querySelector('#tick .vp'),t=$('trk');if(!vp||!t)return;
  const now=performance.now(),dt=Math.min((now-(tkLastT||now))/1000,.2);tkLastT=now;
  const w=t.scrollWidth/2;if(w<=0)return;
  if(tkPaused()){tkPos=vp.scrollLeft;return}
  tkPos+=dt*TK_SPEED;if(tkPos>=w)tkPos-=w;
  if(tkMode==="scroll"){vp.scrollLeft=Math.round(tkPos)}
  else{vp.scrollLeft=0;t.style.webkitTransform=t.style.transform=`translate3d(${-tkPos}px,0,0)`}
}
function setTick(){
  const vp=document.querySelector('#tick .vp');if(!vp)return;
  tkPos=0;tkMode="scroll";tkChecked=0;
  vp.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')tkHover=true});
  vp.addEventListener('pointerleave',()=>{tkHover=false});
  const hold=()=>{tkIdleUntil=Date.now()+2500};
  ['touchstart','touchmove','wheel','pointerdown'].forEach(ev=>vp.addEventListener(ev,hold,{passive:true}));
  vp.addEventListener('scroll',()=>{ // لفّ سلس عند السحب اليدوي
    const w=$('trk').scrollWidth/2;if(!w)return;
    if(Date.now()<tkIdleUntil){if(vp.scrollLeft>=w)vp.scrollLeft-=w;else if(vp.scrollLeft<=0)vp.scrollLeft+=w}
  },{passive:true});
  if(!tkTimer)tkTimer=setInterval(tkStep,33);
  // تحقّق: إن لم يتحرك الشريط خلال 1.5 ثانية بدّل إلى transform
  setTimeout(()=>{if(tkPaused())return;const s=vp.scrollLeft;setTimeout(()=>{if(!tkPaused()&&Math.abs(vp.scrollLeft-s)<1&&tkMode==="scroll"){tkMode="transform"}},1500)},800);
}

/* ============ بناء الصفحة وتبديل اللغة ============ */
function build(){
  const qv=$('q')?$('q').value:'',fv=$('f')?$('f').value:'all';
  const open=[...document.querySelectorAll('details.prob[open]')].map(d=>d.id),subs=[...document.querySelectorAll('details.prob details.sub:not(.gen):not(.simd)[open]')].map(d=>d.closest('details.prob').id);
  const de=document.documentElement;de.lang=mode==='en'?'en':'ar';de.dir=mode==='en'?'ltr':'rtl';de.dataset.mode=mode;
  document.title=mode==='en'?'Bebras Mawhiba 2026 Companion':mode==='ar'?'رفيق بيبراس موهبة 2026':'رفيق بيبراس موهبة 2026 · Bebras Mawhiba 2026 Companion';
  $('nav').innerHTML=navHTML();$('v-home').innerHTML=homeHTML();$('v-tracker').innerHTML=trackerShell();$('v-patterns').innerHTML=patternsHTML();$('foot').innerHTML=footHTML();$('tick').innerHTML=tickerHTML();setTick();cardsInit();thanksInit();
  $('q').value=qv;$('f').value=fv;render();
  open.forEach(id=>{const d=$(id);if(d)d.open=true});
  subs.forEach(id=>{const d=$(id);if(d){const s=d.querySelector('details.sub:not(.gen):not(.simd)');if(s)s.open=true}});
  show(view,true);
}
function show(v,keep){if(!["home","tracker","patterns"].includes(v))v="home";view=v;
  ["home","tracker","patterns"].forEach(k=>$("v-"+k).hidden=k!==v);
  document.querySelectorAll(".tab").forEach(t=>t.setAttribute("aria-current",t.dataset.v===v));
  try{if(location.hash!=="#"+v)history.replaceState(null,"","#"+v)}catch(e){}
  if(!keep)window.scrollTo(0,0)}
function setMode(m){mode=m;try{localStorage.setItem(LKEY,m)}catch(e){}const y=window.scrollY;build();window.scrollTo(0,y)}

document.addEventListener("click",e=>{
  const tk=e.target.closest("#tkp");if(tk){const p=$("tick").classList.toggle("paused");tk.setAttribute("aria-pressed",p);tk.textContent=p?"▶":"❚❚";return}
  const pt=e.target.closest("[data-pat]");if(pt){const i=+pt.dataset.pat,card=pt.closest(".pc"),o=!card.classList.contains("open");card.classList.toggle("open",o);pt.setAttribute("aria-expanded",o);$("pc-"+i).hidden=!o;o?patOpen.add(i):patOpen.delete(i);return}
  const lg=e.target.closest("[data-lang]");if(lg){setMode(lg.dataset.lang);return}
  const b=e.target.closest(".lvb");
  if(b){e.preventDefault();e.stopPropagation();const p=P.find(x=>x.id===b.dataset.p),i=+b.dataset.i;st[p.id]=st[p.id]||{};st[p.id][i]=nextS[cur(p,i)];save();b.dataset.s=st[p.id][i];const d=b.closest("details");d.querySelector(".cnt").textContent=p.lv.filter((_,k)=>cur(p,k)==="solved").length+"/4";const t=d.querySelector(`.ltab[data-lt="${p.id}:${i}"]`);if(t)t.dataset.s=st[p.id][i];renderProg();return}
  const t=e.target.closest(".ltab");
  if(t){const[id,k]=t.dataset.lt.split(':'),p=P.find(x=>x.id===id);sel[id]=+k;drawBody(p,t.closest('details.prob'));return}
  const r=e.target.closest("[data-lrev]");
  if(r){const[id,k]=r.dataset.lrev.split(':'),p=P.find(x=>x.id===id),el=$(`lr-${id}-${k}`),key=id+':'+k;el.hidden=!el.hidden;if(el.hidden)revealed.delete(key);else revealed.add(key);r.innerHTML=revLabel(!el.hidden);return}
  const og=e.target.closest("[data-open]");if(og){e.preventDefault();show('tracker');const d=$('p-'+og.dataset.open);if(d){d.open=true;d.scrollIntoView()}return}
  const g=e.target.closest("[data-go]");if(g){e.preventDefault();show(g.dataset.go);return}
  const tb=e.target.closest(".tab");if(tb)show(tb.dataset.v);
  if(e.target.closest("#reset")){st={};save();render()}
});
document.addEventListener("input",e=>{if(e.target.id==="q")render()});
function exRefresh(){const i=$('ex-in'),o=$('ex-out'),s=$('ex-status');if(o&&i){const t=exOut(i.value);if(o.textContent!==t)o.textContent=t}if(s){const t=exStatus();if(s.innerHTML!==t)s.innerHTML=t}}
document.addEventListener("input",e=>{if(e.target.id==="ex-in")exRefresh()});setInterval(exRefresh,1000);
document.addEventListener("change",e=>{if(e.target.id==="f")render()});
window.addEventListener("hashchange",()=>show(location.hash.slice(1)));
view=["home","tracker","patterns"].includes(location.hash.slice(1))?location.hash.slice(1):"home";
build();
