"use strict";
/* ============ بطاقة الطالب: قائمة منسدلة ← قندس الانتظار ← كاروسيل البطاقات ============ */
const SC={i:-1,busy:false,cache:{}};
const scSrc=i=>STU[i].f;
const scName=m=>mode==="en"?m.en:mode==="ar"?m.ar:m.ar+" · "+m.en;
const scSleep=ms=>new Promise(r=>setTimeout(r,ms));

/* انتظار بحركة القندس كشريط تقدّم (مؤقّت لا rAF ليعمل في كل العارضات) */
async function scWait(minMs,work){
  const w=document.getElementById("bw"),f=document.getElementById("bw-fill"),bv=document.getElementById("bw-bv"),pc=document.getElementById("bw-pct"),tr=document.getElementById("bw-track");
  if(!w)return work?work():null;
  document.getElementById("bw-txt").textContent=ST("الرجاء الانتظار","Please wait");w.classList.add("on");const t0=Date.now();let done=false,res,err;
  const p=Promise.resolve().then(work||(()=>{})).then(v=>{res=v},e=>{err=e}).then(()=>{done=true});
  const tick=()=>{const el=Date.now()-t0;let q=Math.min(el/minMs,1);if(!done)q=Math.min(q,.96);
    f.style.width=(q*100)+"%";bv.style.left=Math.round(tr.clientWidth*(.04+.92*q))+"px";pc.textContent=Math.round(q*100)+"%"};
  const iv=setInterval(tick,33);tick();await p;
  while(Date.now()-t0<minMs)await scSleep(40);
  tick();await scSleep(120);clearInterval(iv);w.classList.remove("on");
  if(err)throw err;return res;
}

function cardsHTML(){
  let opts="",g="";
  STU.forEach((m,i)=>{if(m.ga!==g){if(g)opts+="</optgroup>";g=m.ga;opts+=`<optgroup label="${ST(m.ga,m.ge)}">`}
    opts+=`<option value="${i}"${i===SC.i?" selected":""}>${m.x?"⭐ ":""}${scName(m)}</option>`});opts+="</optgroup>";
  return `<section class="sc" id="sc" aria-labelledby="sc-h">
  <div class="sc-head"><div class="sc-ico" aria-hidden="true">🪪</div><div><h2 id="sc-h">${S("احصل على بطاقتك","Get your student card")}</h2>
  <p>${B("اختر اسمك من القائمة لتظهر بطاقتك وفيها <b>كود الطالب</b> الذي تدخل به إلى التدريب والاختبار التجريبي.","Pick your name from the list to see your card with the <b>Student Code</b> you use for practice and the pilot test.")}</p></div></div>
  <label class="sc-l" for="sc-sel">${S("اختر الاسم","Choose your name")}</label>
  <select id="sc-sel"><option value="" disabled${SC.i<0?" selected":""}>${ST("— اختر اسم الطالب —","— Choose the student —")}</option>${opts}</select>
  <div class="sc-empty${SC.i>=0?" sc-hide":""}" id="sc-empty">${S("اختر اسمك لتظهر بطاقتك 👆","Choose your name to see your card 👆")}</div>
  <div id="sc-view" class="${SC.i>=0?"":"sc-hide"}">
    <div class="sc-frame" id="sc-frame"><img id="sc-img" alt="" draggable="false"></div>
    <div class="sc-info"><div class="sc-n" id="sc-inA"></div><div class="sc-e" id="sc-inE"></div>
      <div class="sc-code"><button id="sc-cpy" type="button">${ST("نسخ","Copy")}</button><b id="sc-inC"></b></div></div>
    <div class="sc-acts">
      <button class="scb" id="sc-aCopy"><span>${S("نسخ الكود","Copy code")}</span></button>
      <button class="scb" id="sc-aPng"><span>${S("لقطة شاشة PNG","Image (PNG)")}</span></button>
      <button class="scb" id="sc-aPdf"><span>${S("تحميل PDF","Download PDF")}</span></button>
      <button class="scb ghost" id="sc-aShare"><span>${S("مشاركة","Share")}</span></button>
    </div>
    <div class="sc-msg" id="sc-msg" role="status" aria-live="polite"></div>
  </div>
  <p class="sc-note">${left("2026-11-29")>=0?B("للتدريب: افتح <b dir=\"ltr\">english.bebrasksa.org</b> ← اضغط <b dir=\"ltr\">Start a contest</b> ← أدخل كود الطالب لخوض الاختبار التجريبي (وضع التدريب).","To practice: open <b>english.bebrasksa.org</b> → tap <b>Start a contest</b> → enter the Student Code to take the pilot test (training mode)."):B("احتفظ بكود الطالب: الاختبار الرسمي السبت 5 ديسمبر 2026، الدخول من <b>2:00 إلى 2:15 م</b> فقط، ثم 60 دقيقة من لحظة الدخول.","Keep your Student Code: official exam Sat Dec 5, 2026, entry <b>2:00–2:15 PM</b> only, then 60 minutes from the moment you enter.")}</p>
  </section>`;
}

function cardsInit(){
  const $=id=>document.getElementById(id);if(!$("sc"))return;
  const img=$("sc-img"),fr=$("sc-frame");
  const say=(t,bad)=>{const m=$("sc-msg");m.textContent=t;m.style.color=bad?"#ffd0d0":"var(--mintsoft)"};
  function show(i){
    SC.i=i;const m=STU[i];
    img.alt=ST("بطاقة ","Card of ")+(mode==="en"?m.en:m.ar);img.src=scSrc(i);
    fr.classList.remove("in");void fr.offsetWidth;fr.classList.add("in");
    $("sc-inA").textContent=(m.x?"⭐ "+ST("خبير","Expert")+" · ":"")+(mode==="en"?m.en:m.ar);
    $("sc-inE").textContent=(mode==="ar"?m.ga:(mode==="en"?m.ge:m.en+" · "+m.ge+" · "+m.ga));
    $("sc-inC").textContent=m.c;say("");
  }
  $("sc-sel").addEventListener("change",async()=>{
    const i=+$("sc-sel").value;if(SC.busy||isNaN(i))return;SC.busy=true;
    try{await scWait(2400);$("sc-empty").classList.add("sc-hide");$("sc-view").classList.remove("sc-hide");show(i)}finally{SC.busy=false}
  });
  if(SC.i>=0)show(SC.i);

  /* ----- الإجراءات ----- */
  const safeName=()=>"BebrasCard-"+STU[SC.i].en.replace(/[^A-Za-z0-9]+/g,"-").replace(/^-|-$/g,"");
  async function copyText(t){
    try{await navigator.clipboard.writeText(t);return true}catch(e){}
    try{const a=document.createElement("textarea");a.value=t;a.setAttribute("readonly","");a.style.cssText="position:fixed;opacity:0;top:0;left:0";document.body.appendChild(a);a.select();a.setSelectionRange(0,99);const ok=document.execCommand("copy");a.remove();return ok}catch(e){return false}
  }
  async function copyCode(){const c=STU[SC.i].c;say((await copyText(c))?ST("تم نسخ الكود ","Code copied ")+c+" ✓":ST("تعذّر النسخ تلقائياً — الكود: ","Could not copy automatically — code: ")+c)}
  $("sc-aCopy").onclick=copyCode;$("sc-cpy").onclick=copyCode;
  const bytes=async i=>{if(SC.cache[i])return SC.cache[i];const r=await fetch(scSrc(i));if(!r.ok)throw new Error("fetch");return SC.cache[i]=new Uint8Array(await r.arrayBuffer())};
  async function pngBlob(){const b=await bytes(SC.i),url=URL.createObjectURL(new Blob([b],{type:"image/jpeg"}));
    try{return await new Promise((res,rej)=>{const im=new Image();im.onload=()=>{const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext("2d").drawImage(im,0,0);c.toBlob(x=>x?res(x):rej(new Error("png")),"image/png")};im.onerror=()=>rej(new Error("img"));im.src=url})}finally{URL.revokeObjectURL(url)}}
  async function pdfBlob(){
    const jpg=await bytes(SC.i),W=900,H=1600,pw=147.4,ph=262.2,enc=new TextEncoder(),parts=[],off=[];let len=0;
    const add=x=>{const b=typeof x==="string"?enc.encode(x):x;parts.push(b);len+=b.length};
    add("%PDF-1.4\n");
    const obj=(n,body,stream)=>{off[n]=len;add(n+" 0 obj\n"+body+"\n");if(stream){add("stream\n");add(stream);add("\nendstream\n")}add("endobj\n")};
    const cs="q "+pw+" 0 0 "+ph+" 0 0 cm /Im0 Do Q";
    obj(1,"<< /Type /Catalog /Pages 2 0 R >>");obj(2,"<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    obj(3,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+pw+" "+ph+"] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>");
    obj(4,"<< /Type /XObject /Subtype /Image /Width "+W+" /Height "+H+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+jpg.length+" >>",jpg);
    obj(5,"<< /Length "+cs.length+" >>",cs);
    const xr=len;let x="xref\n0 6\n0000000000 65535 f \n";for(let n=1;n<=5;n++)x+=String(off[n]).padStart(10,"0")+" 00000 n \n";
    add(x+"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n"+xr+"\n%%EOF");return new Blob(parts,{type:"application/pdf"});
  }
  async function saveFile(name,blob){
    try{const d=(window.claude&&claude.use)?await claude.use("downloads"):null;if(d&&d.save){await d.save({filename:name,data:blob});return}}catch(e){}
    const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);
  }
  $("sc-aPng").onclick=async()=>{try{await saveFile(safeName()+".png",await pngBlob());say(ST("تم تجهيز اللقطة (PNG).","Image (PNG) is ready."))}catch(e){say(ST("تعذّر إنشاء الصورة.","Could not create the image."),1)}};
  $("sc-aPdf").onclick=async()=>{try{await saveFile(safeName()+".pdf",await pdfBlob());say(ST("تم تجهيز ملف PDF.","PDF is ready."))}catch(e){say(ST("تعذّر إنشاء PDF.","Could not create the PDF."),1)}};
  $("sc-aShare").onclick=async()=>{
    const m=STU[SC.i],text="بطاقة الطالب · بيبراس موهبة 2026 – 2027 / Student Card\n"+m.ar+" ("+m.en+")\n"+m.ga+" · "+m.ge+"\nكود الطالب / Student Code: "+m.c+"\nالاختبار الرسمي: السبت 5 ديسمبر، الدخول 2:00–2:15 م / Official exam: Sat Dec 5, entry 2:00–2:15 PM\narabic.bebrasksa.org · english.bebrasksa.org";
    try{if(navigator.share){let data={title:"بطاقة الطالب",text};
        try{const f=new File([await pngBlob()],safeName()+".png",{type:"image/png"});if(navigator.canShare&&navigator.canShare({files:[f]}))data={title:"بطاقة الطالب",text,files:[f]}}catch(e){}
        await navigator.share(data);say(ST("تمت المشاركة ✓","Shared ✓"));return}}catch(e){if(e&&e.name==="AbortError")return}
    say((await copyText(text))?ST("المشاركة المباشرة غير متاحة هنا، فنسخنا نص البطاقة — الصقه حيث تريد.","Direct sharing isn't available here, so the card text was copied — paste it anywhere."):ST("المشاركة غير متاحة هنا. استخدم زر نسخ الكود.","Sharing isn't available here. Use the Copy code button."));
  };
}

/* ============ القندس يظهر بحركاته عند كل نقرة أو لمسة ============ */
(function(){
  if(window.__bvpop)return;window.__bvpop=1;let live=0;
  const pre=new Image();pre.src="beaver-anim.png";
  document.addEventListener("click",e=>{
    if(!e.clientX&&!e.clientY)return;           // نقرات لوحة المفاتيح
    if(live>=6)return;live++;
    const el=document.createElement("img");el.src="beaver-anim.png";el.alt="";el.className="bv-pop";el.setAttribute("aria-hidden","true");
    el.style.left=e.clientX+"px";el.style.top=e.clientY+"px";
    el.style.setProperty("--dx",(Math.random()*90-45).toFixed(0)+"px");
    el.style.setProperty("--rot",(Math.random()<.5?-1:1)*360+"deg");
    document.body.appendChild(el);
    const rm=()=>{if(el.parentNode){el.remove();live--}};
    el.addEventListener("animationend",rm);setTimeout(rm,1600);
  },true);
})();
