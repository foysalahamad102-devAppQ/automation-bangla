/* v16 net fix — নেটওয়ার্ক স্ট্যাক v12-এর আগের জানা-ভালো অবস্থায় ফেরানো + লাইসেন্স retry।
   ফিক্স: (১) capacitor.config.json থেকে গ্লোবাল CapacitorHttp প্যাচ সরানো;
   (২) প্রোভাইডার API কল (chat + models টেস্ট) নেটিভ CapacitorHttp.request() দিয়ে,
   প্লাগইন না থাকলে WebView fetch fallback; Firebase/ElevenLabs/Cartesia ছোঁয়া হয়নি;
   (৩) licCheck ব্যর্থ হলে ~৫ সেকেন্ড ব্যবধানে সর্বোচ্চ ৩ বার চেষ্টা (ক্যাশ বৈধ থাকলে
   আগের মতোই সঙ্গে সঙ্গে খোলে); শেষে ব্যর্থ হলে বাংলায় বার্তা; "আবার যাচাই করুন"
   আসল চেক চালায়।
   গ্রহণযোগ্যতা (Foysal ২০২৬-১২-০৪ ~১৫:২৪): আপডেট অবশ্যই অ্যাপের ভেতরে আসতে হবে —
   mocked Firestore-এ নতুন ভার্সন থাকলে ব্যাজ সোনালি হবে, মেনু চেক আসল স্ট্যাটাস দেবে;
   ব্যাজ/UI-এর আকার বদলাবে না (ছোট, আগের মতোই)।
   Playwright + headless Chromium, মোবাইল ভিউপোর্ট ৩৬০×৮০০। আসল Firebase/API কল নয়, সব mocked।
   Run: node v10-tests/test-net-fix.js */
const {chromium}=require('playwright-core');
const fs=require('fs');
const EXE='/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const WS='/home/hatch/workspace/automation-bangla-apk';
const DIR=WS+'/v10-tests';
const NEW_URL='file://'+DIR+'/www/index.html';
const OLD_URL='file://'+DIR+'/www-v11.html';
let pass=0,fail=0;
function check(name,cond,extra){
  if(cond){pass++;console.log('PASS',name)}
  else{fail++;console.log('FAIL',name,extra||'')}
}
fs.copyFileSync(WS+'/www/index.html',DIR+'/www/index.html');
fs.copyFileSync(WS+'/www/home.js',DIR+'/www/home.js');
const BISMILLAH=JSON.parse(fs.readFileSync(WS+'/bismillah-motion-graphics.json','utf8'));
const SRC=fs.readFileSync(WS+'/www/index.html','utf8');
async function openPage(url){
  const browser=await chromium.launch({executablePath:EXE,args:['--no-sandbox']});
  const ctx=await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const page=await ctx.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push('pageerror: '+e.message));
  page.on('console',m=>{
    if(m.type()==='error'&&!/Failed to load resource|ERR_|fonts|gstatic|firebase|net::/i.test(m.text()))errors.push('console: '+m.text());
  });
  await page.addInitScript(()=>{
    try{localStorage.setItem('abng-lic','testhash');localStorage.setItem('abng-ok',String(Date.now()))}catch{}
    try{
      const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'font');
      Object.defineProperty(CanvasRenderingContext2D.prototype,'font',{
        get(){return d.get.call(this)},
        set(v){if(typeof v==='string')v=v.replace(/"Hind Siliguri",sans-serif/g,'"Hind Siliguri","Noto Sans Bengali",sans-serif');d.set.call(this,v)}
      });
    }catch{}
  });
  await page.goto(url||NEW_URL);
  await page.waitForTimeout(1800);
  await page.evaluate(()=>{try{window.AB.home.hide()}catch{}});
  return {browser,page,errors};
}
async function waitFor(page,fn,timeoutMs){
  const t0=Date.now();
  while(Date.now()-t0<(timeoutMs||20000)){
    try{if(await page.evaluate(fn))return true}catch{}
    await page.waitForTimeout(200);
  }
  return false;
}
/* ---- native CapacitorHttp mock + fetch spy ---- */
async function installNativeMock(page){
  await page.evaluate(()=>{
    window.__pvCalls=[];window.__fetchCalls=[];
    const origFetch=window.fetch.bind(window);
    window.fetch=(...a)=>{window.__fetchCalls.push(String(a[0]));return origFetch(...a)};
    window.Capacitor={Plugins:{CapacitorHttp:{request:async(o)=>{
      window.__pvCalls.push(o);
      if(String(o.url).includes('/chat/completions'))return{status:200,data:JSON.stringify({choices:[{message:{content:'হ্যালো বন্ধুরা'}}]})};
      if(String(o.url).includes('/models'))return{status:200,data:JSON.stringify({data:[{id:'claude-sonnet-5'},{id:'gpt-6-luna'}]})};
      return{status:404,data:'{}'};
    }}}};
  });
}
/* ---- licence FB mock: mode 'ok' | 'fail' | 'fail-twice' ---- */
async function installLicMock(page,mode){
  await page.evaluate((mode)=>{
    window.__lic={calls:0,mode:mode||'ok'};
    const FB=window.__AB.FB;
    FB.db={};
    FB.auth={authStateReady:async()=>{},currentUser:{uid:'test-uid'}};
    FB.au={};
    FB.fs={
      doc:(db,c,i)=>({c:c,i:i}),
      getDoc:async(ref)=>{
        /* ব্যাকগ্রাউন্ডের startup checkUpdate-ও একই FB.fs ব্যবহার করে — 'app' কালেকশনের
           কল গুনবে না, পুরনো ভার্সন ফিরিয়ে চুপচাপ শেষ করতে দেবে; শুধু 'licenses' গুনবে */
        if(ref.c==='app')return{exists:()=>true,data:()=>({code:1,apkUrl:'https://example.com/x.apk'})};
        const m=window.__lic;m.calls++;
        if(m.mode==='fail'){const e=new Error('unavailable');e.code='unavailable';throw e}
        if(m.mode==='fail-twice'&&m.calls<=2){const e=new Error('unavailable');e.code='unavailable';throw e}
        return{exists:()=>true,data:()=>({status:'active',uid:'test-uid'})};
      }
    };
  },mode);
}
async function licState(page){
  return page.evaluate(()=>({
    gateHidden:(()=>{const g=document.querySelector('#gate');return g?g.hidden:null})(),
    msg:(()=>{const e=document.querySelector('#gMsg');return e?e.textContent:null})(),
    retryHidden:(()=>{const e=document.querySelector('#gRetry');return e?e.hidden:null})(),
    calls:window.__lic?window.__lic.calls:null
  }));
}
/* ---- update-check FB mock (v14 প্যাটার্ন) ---- */
async function installUpdMock(page,code){
  await page.evaluate((code)=>{
    window.__upd={calls:0,doc:{code:code,apkUrl:'https://example.com/app-debug.apk',notes:''}};
    const FB=window.__AB.FB;
    FB.db={};
    FB.fs={
      doc:(db,c,i)=>({c:c,i:i}),
      getDoc:async(ref)=>{window.__upd.calls++;return{exists:()=>true,data:()=>window.__upd.doc}}
    };
  },code);
}
async function updState(page){
  return page.evaluate(()=>({
    checking:window.__AB.UPD_CHECKING,
    remote:window.__AB.UPD_REMOTE?window.__AB.UPD_REMOTE.code:null,
    badge:(()=>{const b=document.querySelector('#bUpdate');return b?{text:b.textContent,disabled:b.disabled,gold:b.classList.contains('has-update')}:null})(),
    status:(()=>{const el=document.querySelector('#sbText');return el?el.textContent:null})(),
    calls:window.__upd?window.__upd.calls:null
  }));
}
async function main(){
  /* ---------- N0: config — গ্লোবাল প্যাচ নেই ---------- */
  {
    const cfg=JSON.parse(fs.readFileSync(WS+'/capacitor.config.json','utf8'));
    check('N0 config: CapacitorHttp প্যাচ নেই (plugins key-ই নেই)',
      !cfg.plugins||!cfg.plugins.CapacitorHttp||cfg.plugins.CapacitorHttp.enabled!==true,
      JSON.stringify(cfg.plugins));
    check('N0 config: বাকি key অপরিবর্তিত (appId, appName, webDir, androidScheme https)',
      cfg.appId==='com.automationbangla.app'&&cfg.appName==='অটোমেশন বাংলা'&&cfg.webDir==='www'
      &&cfg.server&&cfg.server.androidScheme==='https',
      JSON.stringify(cfg));
  }
  /* ---------- N1: স্ট্যাটিক অডিট ---------- */
  {
    check('N1 pvHttp সংজ্ঞা ঠিক ১ বার',
      (SRC.match(/async function pvHttp\(/g)||[]).length===1);
    check('N1 chat কল pvHttp দিয়ে',SRC.includes("await pvHttp(pvJoin(base,'/chat/completions')"));
    check('N1 models টেস্ট pvHttp/http দিয়ে',
      SRC.includes('await http(modelsUrl,')&&SRC.includes("await http(pvJoin(base,'/chat/completions')"));
    check('N1 ElevenLabs/Cartesia টেস্ট WebView fetch-এই থাকে (http = kind দেখে fetch)',
      SRC.includes("const http=(kind==='elevenlabs'||kind==='cartesia')?fetch:pvHttp;"));
    const fetchSites=(SRC.match(/await fetch\(/g)||[]).length;
    check('N1 fetch সাইট ঠিক ৪টি (ElevenLabs, Cartesia TTS, Cartesia voices, APK ডাউনলোড)',
      fetchSites===4,'count='+fetchSites);
    check('N1 fetch সাইটে কোনো প্রোভাইডার /chat বা /models কল নেই',
      !/await fetch\([^)]*chat\/completions|await fetch\([^)]*\/models/.test(SRC));
    check('N1 Firebase পথে pvHttp নেই (licState/fbInit/checkUpdate অপরিবর্তিত)',
      (()=>{const a=SRC.indexOf('async function fbInit');const b=SRC.indexOf('function pvFetchTimeout');return a>=0&&b>a&&!SRC.slice(a,b).includes('pvHttp')})());
    check('N1 checkUpdate-এর ৩ বার retry অপরিবর্তিত (v14)',
      SRC.includes("for(let a=0;a<3;a++){\n      try{snap=await FB.fs.getDoc"));
    check('N1 no XMLHttpRequest',!/XMLHttpRequest/.test(SRC));
    check('N1 licCheck-এ ৩ বার retry লুপ আছে',
      SRC.includes('for(let a=0;a<3;a++){\n    try{st=await licState();lastErr=null;break}'));
    check('N1 __AB-তে নতুন টেস্ট হুক (licCheck, licState, pvHttp)',
      SRC.includes('licCheck,licState,pvHttp,'));
  }
  /* ---------- N2: পেজ বুট হয় ---------- */
  {
    const{browser,page,errors}=await openPage();
    check('N2 page boots without pageerror/console error',errors.length===0,errors.join(' | '));
    const booted=await page.evaluate(()=>!!document.querySelector('#cv')&&typeof window.__AB==='object'
      &&typeof window.__AB.licCheck==='function'&&typeof window.__AB.pvHttp==='function');
    check('N2 app booted (canvas + __AB + নতুন হুক)',booted);
    const gateHidden=await page.evaluate(()=>document.querySelector('#gate').hidden);
    check('N2 ক্যাশে লাইসেন্স থাকলে startup-এ সঙ্গে সঙ্গে খোলে (grace fast-path)',gateHidden===true);
    await browser.close();
  }
  /* ---------- N3: pvHttp নেটিভ পথ (mocked CapacitorHttp) ---------- */
  {
    const{browser,page,errors}=await openPage();
    await installNativeMock(page);
    const before=await page.evaluate(()=>({pv:window.__pvCalls.length,fetch:window.__fetchCalls.length}));
    const txt=await page.evaluate(()=>window.__AB.pvChatTextMsgs('llmsrelay','test-key','claude-sonnet-5',[{role:'user',content:'hi'}],false));
    const after=await page.evaluate(()=>({pv:window.__pvCalls.length,fetch:window.__fetchCalls.length,
      lastPv:window.__pvCalls[window.__pvCalls.length-1]||null}));
    check('N3 chat: নেটিভ প্লাগইন দিয়ে LLMsRelay-এ পৌঁছায়',after.pv===before.pv+1&&after.lastPv&&String(after.lastPv.url).includes('api.llmsrelay.com'),JSON.stringify(after));
    check('N3 chat: নেটিভ পথে fetch ডাকা হয়নি',after.fetch===before.fetch,'fetch calls +'+(after.fetch-before.fetch));
    check('N3 chat: উত্তর ঠিক আসে',txt==='হ্যালো বন্ধুরা','txt='+JSON.stringify(txt));
    check('N3 chat: নেটিভ কলে POST + Bearer key + JSON body',
      after.lastPv&&after.lastPv.method==='POST'&&String(after.lastPv.headers&&after.lastPv.headers.Authorization).startsWith('Bearer ')
      &&String(after.lastPv.data||'').includes('claude-sonnet-5'),JSON.stringify(after.lastPv));
    const before2=await page.evaluate(()=>({pv:window.__pvCalls.length,fetch:window.__fetchCalls.length}));
    const res=await page.evaluate(()=>window.__AB.pvTestKey('llmsrelay','test-key','claude-sonnet-5'));
    const after2=await page.evaluate(()=>({pv:window.__pvCalls.length,fetch:window.__fetchCalls.length,
      lastPv:window.__pvCalls[window.__pvCalls.length-1]||null}));
    check('N3 models টেস্ট: নেটিভ পথে /models',after2.pv===before2.pv+1&&after2.lastPv&&String(after2.lastPv.url).includes('/models'),JSON.stringify(after2));
    check('N3 models টেস্ট: ok + মডেল তালিকা আসে',
      res&&res.ok===true&&Array.isArray(res.models)&&res.models.includes('claude-sonnet-5')&&res.models.includes('gpt-6-luna'),JSON.stringify(res));
    check('N3 models টেস্ট: fetch ডাকা হয়নি',after2.fetch===before2.fetch);
    /* ElevenLabs টেস্ট — WebView fetch-এই থাকবে, নেটিভে যাবে না */
    await page.evaluate(()=>{
      window.__fetchCalls=[];
      window.fetch=async(url,opts)=>{window.__fetchCalls.push(String(url));return{ok:true,status:200,json:async()=>({}),text:async()=>('{}')}};
    });
    const pvBefore=await page.evaluate(()=>window.__pvCalls.length);
    const elRes=await page.evaluate(()=>window.__AB.pvTestKey('elevenlabs','test-key',''));
    const elAfter=await page.evaluate(()=>({pv:window.__pvCalls.length,fetch:window.__fetchCalls}));
    check('N3 elevenlabs টেস্ট: নেটিভ পথে যায়নি',elAfter.pv===pvBefore,'pv calls +'+(elAfter.pv-pvBefore));
    check('N3 elevenlabs টেস্ট: WebView fetch দিয়েই হয়েছে',
      elAfter.fetch.some(u=>u.includes('api.elevenlabs.io')),JSON.stringify(elAfter.fetch));
    check('N3 elevenlabs টেস্ট: ok',elRes&&elRes.ok===true,JSON.stringify(elRes));
    check('N3 no page errors',errors.length===0,errors.join(' | '));
    await browser.close();
  }
  /* ---------- N4: pvHttp fetch fallback (প্লাগইন নেই) ---------- */
  {
    const{browser,page,errors}=await openPage();
    await page.evaluate(()=>{
      try{delete window.Capacitor}catch{}
      window.__fetchCalls=[];
      window.fetch=async(url,opts)=>{window.__fetchCalls.push(String(url));
        return{ok:true,status:200,json:async()=>({choices:[{message:{content:'ফলব্যাক উত্তর'}}]}),text:async()=>('{"choices":[{"message":{"content":"ফলব্যাক উত্তর"}}]}')}};
    });
    const txt=await page.evaluate(()=>window.__AB.pvChatTextMsgs('freemodel','test-key','gpt-6-luna',[{role:'user',content:'hi'}],false));
    const fc=await page.evaluate(()=>window.__fetchCalls);
    check('N4 fallback: প্লাগইন না থাকলে WebView fetch চলে',fc.some(u=>u.includes('freemodel.in')),JSON.stringify(fc));
    check('N4 fallback: উত্তর ঠিক আসে',txt==='ফলব্যাক উত্তর','txt='+JSON.stringify(txt));
    check('N4 no page errors',errors.length===0,errors.join(' | '));
    await browser.close();
  }
  /* ---------- N5: লাইসেন্স retry ---------- */
  {
    /* N5a: ১ম-২য় বার unavailable → ৩য় বারে সফল */
    const{browser,page,errors}=await openPage();
    await page.evaluate(()=>{try{localStorage.removeItem('abng-ok')}catch{}});
    await installLicMock(page,'fail-twice');
    await page.evaluate(()=>window.__AB.licCheck());
    const ok=await waitFor(page,()=>document.querySelector('#gate').hidden===true,25000);
    const st=await licState(page);
    check('N5a fail-twice: ৩য় চেষ্টায় গেট খোলে',ok&&st.gateHidden===true,JSON.stringify(st));
    check('N5a fail-twice: getDoc ঠিক ৩ বার ডাকা হয়েছে',st.calls===3,'calls='+st.calls);
    check('N5a no page errors',errors.length===0,errors.join(' | '));
    await browser.close();
    /* N5b: ৩ বারই ব্যর্থ → বাংলায় বার্তা + আবার যাচাই বোতাম */
    const{browser:b2,page:p2,errors:e2}=await openPage();
    await p2.evaluate(()=>{try{localStorage.removeItem('abng-ok')}catch{}});
    await installLicMock(p2,'fail');
    await p2.evaluate(()=>window.__AB.licCheck());
    const shown=await waitFor(p2,()=>{
      const m=document.querySelector('#gMsg');
      return m&&m.textContent.includes('যাচাই করা যায়নি')&&document.querySelector('#gRetry').hidden===false;
    },25000);
    const st2=await licState(p2);
    check('N5b 3x fail: বাংলায় ব্যর্থতার বার্তা + আবার যাচাই বোতাম দেখায়',shown,JSON.stringify(st2));
    check('N5b 3x fail: getDoc ঠিক ৩ বার ডাকা হয়েছে',st2.calls===3,'calls='+st2.calls);
    check('N5b 3x fail: বার্তায় (unavailable) কোড আছে',st2.msg&&st2.msg.includes('(unavailable)'),'msg='+JSON.stringify(st2.msg));
    /* N5c: "আবার যাচাই করুন" আসল চেক চালায় — মক সফল করে বোতাম চাপা */
    await p2.evaluate(()=>{window.__lic.mode='ok'});
    await p2.evaluate(()=>document.querySelector('#gRetry').click());
    const ok2=await waitFor(p2,()=>document.querySelector('#gate').hidden===true,15000);
    const st3=await licState(p2);
    check('N5c retry বোতাম: আসল চেক চালিয়ে গেট খোলে',ok2&&st3.gateHidden===true,JSON.stringify(st3));
    check('N5c retry বোতাম: getDoc আবার ডাকা হয়েছে (মোট ৪)',st3.calls===4,'calls='+st3.calls);
    check('N5b/c no page errors',e2.length===0,e2.join(' | '));
    await b2.close();
  }
  /* ---------- N6: আপডেট-চেক গ্রহণযোগ্যতা (mocked Firestore) ---------- */
  {
    /* N6a: নতুন ভার্সন থাকলে ব্যাজ সোনালি */
    const{browser,page,errors}=await openPage();
    await installUpdMock(page,16);
    const done=await waitFor(page,()=>!window.__AB.UPD_CHECKING,40000);
    const st=await updState(page);
    check('N6a নতুন ভার্সন: চেক শেষ হয়',done);
    check('N6a নতুন ভার্সন: ব্যাজ সোনালি v16 • আপডেট',
      st.badge&&st.badge.gold&&st.badge.text==='v16 • আপডেট'&&st.badge.disabled===false,JSON.stringify(st.badge));
    check('N6a নতুন ভার্সন: getDoc ডাকা হয়েছে',st.calls>=1,'calls='+st.calls);
    /* N6b: মেনুর "আপডেট চেক করুন" আসল স্ট্যাটাস দেয় */
    await page.evaluate(()=>{document.querySelector('#drawer [data-nav="update"]').click()});
    await page.waitForTimeout(500);
    const st2=await updState(page);
    check('N6b মেনু চেক: আসল স্ট্যাটাস "নতুন আপডেট আছে: v16"',
      st2.status==='নতুন আপডেট আছে: v16 — উপরের সোনালি ব্যাজে চাপ দিন','status='+JSON.stringify(st2.status));
    /* N6c: ব্যাজ চাপলে doUpdate — ব্রাউজারে "শুধু ইনস্টল করা অ্যাপে চলবে" */
    await page.evaluate(()=>{document.querySelector('#bUpdate').click()});
    await page.waitForTimeout(500);
    const badgeAfter=await page.evaluate(()=>document.querySelector('#bUpdate').textContent);
    check('N6c doUpdate: ব্রাউজারে early-return বার্তা (ওয়্যারিং অক্ষত)',
      badgeAfter==='আপডেট শুধু ইনস্টল করা অ্যাপে চলবে','badge='+JSON.stringify(badgeAfter));
    check('N6a/b/c no page errors',errors.length===0,errors.join(' | '));
    await browser.close();
    /* N6d: নতুন ভার্সন না থাকলে ব্যাজ ধূসর, মেনু চেক "কোনো নতুন আপডেট নেই" */
    const{browser:b2,page:p2,errors:e2}=await openPage();
    await installUpdMock(p2,1);
    const done2=await waitFor(p2,()=>!window.__AB.UPD_CHECKING,40000);
    const st3=await updState(p2);
    check('N6d পুরনো ভার্সন: চেক শেষ হয়',done2);
    check('N6d পুরনো ভার্সন: ব্যাজ ধূসর v1-ই থাকে',
      st3.badge&&!st3.badge.gold&&st3.badge.text==='v1'&&st3.badge.disabled===true,JSON.stringify(st3.badge));
    await p2.evaluate(()=>{document.querySelector('#drawer [data-nav="update"]').click()});
    await p2.waitForTimeout(500);
    const st4=await updState(p2);
    check('N6d পুরনো ভার্সন: মেনু চেক "কোনো নতুন আপডেট নেই"',
      st4.status==='কোনো নতুন আপডেট নেই','status='+JSON.stringify(st4.status));
    check('N6d no page errors',e2.length===0,e2.join(' | '));
    await b2.close();
  }
  /* ---------- N7: Bismillah রিগ্রেশন vs v11 ---------- */
  {
    const{browser:newB,page:newP}=await openPage(NEW_URL);
    const{browser:oldB,page:oldP}=await openPage(OLD_URL);
    const newWarn=await newP.evaluate((j)=>{window.__AB.applyObject(JSON.parse(JSON.stringify(j)));return window.__AB.WARN.slice()},BISMILLAH);
    const oldWarn=await oldP.evaluate((j)=>{window.__AB.applyObject(JSON.parse(JSON.stringify(j)));return window.__AB.WARN.slice()},BISMILLAH);
    check('N7 Bismillah: warnings identical to v11',
      JSON.stringify(newWarn)===JSON.stringify(oldWarn),
      'new='+JSON.stringify(newWarn)+' old='+JSON.stringify(oldWarn));
    const times=[0,5,15,25];
    const getPx=async(pg)=>pg.evaluate((times)=>{
      const cv=document.querySelector('#cv');const out=[];
      for(const tt of times){window.__AB.render(tt);out.push(Array.from(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data))}
      return out;
    },times);
    const nPx=await getPx(newP),oPx=await getPx(oldP);
    let m=0;for(let i=0;i<nPx.length;i++)for(let j=0;j<nPx[i].length;j++){const dd=Math.abs(nPx[i][j]-oPx[i][j]);if(dd>m)m=dd}
    check('N7 Bismillah: pixel-identical to v11 at t=0,5,15,25 (max diff 0)',m===0,'max diff='+m);
    await newB.close();await oldB.close();
  }
  console.log('\nTOTAL: '+pass+' PASS, '+fail+' FAIL');
  process.exit(fail?1:0);
}
main().catch(e=>{console.error('HARNESS ERROR',e);process.exit(2)});
