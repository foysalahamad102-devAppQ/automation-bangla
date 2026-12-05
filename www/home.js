/* হোম: সক্রিয়করণ স্ক্রিন, প্রথমবারের পরিচিতি, নিউ প্রজেক্ট, আগের প্রজেক্ট ও টেমপ্লেট (নিচে ৫ গন্তব্যের ন্যাভ: হোম, প্রজেক্ট, বানান, টুলস, আরও) */
(()=>{
'use strict';
const AB=window.AB=window.AB||{};
const H=AB.home={hooks:{},cur:null,screen:'home'};
const KEY='abng-projects',INTRO='abng-intro';
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
const el=(t,c,txt,ch)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;(ch||[]).forEach(x=>x&&e.append(x));return e};
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);if(m<1)return'এইমাত্র';if(m<60)return bn(m)+' মিনিট আগে';const h=Math.round(m/60);if(h<24)return bn(h)+' ঘণ্টা আগে';const d=Math.round(h/24);return d===1?'গতকাল':bn(d)+' দিন আগে'};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const say=(m,ok)=>{try{H.hooks.status&&H.hooks.status(m,ok)}catch{}};

/* ---------- সংরক্ষণ ---------- */
const list=()=>ls.get(KEY,[]).filter(p=>p&&p.id&&p.json);
function put(p){const a=list().filter(x=>x.id!==p.id);a.unshift(p);a.sort((x,y)=>y.updated-x.updated);if(!ls.set(KEY,a)){say(storageBiggestMsg(),false);return false}return true}
/* সমস্যা ৬: কোন key কত বড় — "আগের প্রজেক্ট" খালি থাকলেও কোটা ভরা থাকতে পারে
   (খসড়া/চ্যাট/লোগো); কোটা ভরলে সবচেয়ে বড় key-র নাম + সাইজ + কী মুছতে হবে সেটা বলে।
   সাইজ UTF-16-এ (অক্ষর×২ বাইট) — index.html-এর fmtBytesG(total*2)-এর মতোই। */
const fmtMB=n=>bn(Math.round(n*10)/10)+' MB';
const STORAGE_NAMES={'abng-projects':'সেভড প্রজেক্ট','automation-bangla-project-v1':'খসড়া','abng-chat-v1':'চ্যাটের ইতিহাস','abng-lic':'লাইসেন্স'};
function storageSizes(){const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i)||'';const v=localStorage.getItem(k)||'';out.push([k,((k.length+v.length)*2)/1048576])}}catch{}return out.sort((a,b)=>b[1]-a[1])}
function storageBiggestMsg(){const s=storageSizes();if(!s.length)return'জায়গা কম: কিছু মুছে জায়গা করুন';const[k,mb]=s[0];const nm=STORAGE_NAMES[k]||k;const act=k==='abng-projects'?'পুরনো প্রজেক্ট মুছুন':k==='automation-bangla-project-v1'?'খসড়া মুছুন (সেটিংস → স্টোরেজ → খসড়া মুছুন)':k==='abng-chat-v1'?'চ্যাট মুছুন':'কিছু মুছে জায়গা করুন';return'জায়গা কম: '+nm+' '+fmtMB(mb)+' — '+act}
H.storageSizes=storageSizes;H.storageBiggestMsg=storageBiggestMsg;
function del(id){ls.set(KEY,list().filter(p=>p.id!==id))}
const get=id=>list().find(p=>p.id===id);

/* বিল্ট-ইন টেমপ্লেট (নিজের টেমপ্লেট AB.home.templates-এ যোগ করুন) */
H.templates=[
 {id:'t-empty',title:'খালি ছক',emoji:'📄',bg:'#17302A',json:{project:{title:'নতুন ভিডিও',aspect_ratio:'9:16',duration_seconds:10,color_palette:{primary:'#0B3D2E',secondary:'#D4AF37',background:'#08130F',text:'#FFFFFF'}},scenes:[{id:1,start:0,end:10,style:'emerald',effects:['geometric','sparkles'],on_screen_text:'এখানে আপনার লেখা',narration:'',transition:'fade'}]}},
 {id:'t-night',title:'রাতের দোয়া',emoji:'🌙',bg:'#1B2A44',json:{project:{title:'রাতের দোয়া',aspect_ratio:'9:16',duration_seconds:10,color_palette:{primary:'#0A1B30',secondary:'#D4AF37',background:'#050A14',text:'#FFFFFF'}},scenes:[{id:1,start:0,end:10,style:'night',camera:'zoom_in',effects:['stars','fireflies'],elements:[{type:'crescent',x:.5,y:.45,size:.18,color:'#FFF2B0',animation:'float',start:.3,end:10}],text:{animation:'blur_in',position:'top'},on_screen_text:'শুভ রাত্রি',narration:'',transition:'fade'}]}}
];

/* v18 Phase E (Create): টেমপ্লেট তালিকা — হোমের টেমপ্লেট সেকশন আর Create-র টেমপ্লেট
   ভিউ একই তালিকা দেখায় (দুই জায়গায় দুই কপি নয়); SAMPLE "শুকরিয়া" হুক দিয়ে আসে (D6) */
function templateList(){
  const base=H.templates.slice();
  try{const s=H.hooks.sampleTemplate&&H.hooks.sampleTemplate();if(s&&s.json)base.push(s)}catch{}
  return base.concat(list().filter(p=>p.userTpl));
}

/* ---------- মূল কাঠামো ---------- */
const CSS=`#abHome{position:fixed;inset:0;z-index:40;background:#08130F;color:#fff;font-family:inherit;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top,0px)}
#abHome,#abHome *,#abSheet,#abSheet *{box-sizing:border-box}
#abHome[hidden]{display:none}
#abHome .hm-body{flex:1;overflow:auto;padding:18px max(16px,env(safe-area-inset-left,0px)) 18px max(16px,env(safe-area-inset-right,0px));max-width:720px;width:100%;margin:0 auto}
#abHome h2{margin:0;font-size:26px}#abHome .mut{color:#9DB5A9;font-size:15px;margin-top:4px}
#abHome .top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
#abHome .gear{width:44px;height:44px;border-radius:14px;border:1px solid #28463A;background:#10271F;color:#D4AF37;font-size:22px}
#abHome .newp{display:block;width:100%;margin-top:20px;padding:22px;border:0;border-radius:22px;background:linear-gradient(135deg,#D4AF37,#A8842A);color:#06100C;font-size:24px;font-weight:700;cursor:pointer;font-family:inherit}
#abHome .newp small{display:block;font-size:14px;font-weight:400;margin-top:4px}
#abHome .sec{display:flex;justify-content:space-between;align-items:center;margin:24px 2px 8px;color:#D4AF37;font-size:18px}
#abHome .sec button{background:none;border:0;color:#9DB5A9;font-size:14px;font-family:inherit}
#abHome .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
#abHome .th{position:relative;border-radius:16px;overflow:hidden;background:#10271F;border:1px solid #28463A;cursor:pointer;text-align:left;padding:0;color:inherit;font-family:inherit}
#abHome .th .p{height:110px;display:grid;place-items:center;font-size:38px;background-size:cover;background-position:center}
#abHome .th .n{padding:8px 10px 2px;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#abHome .th .d{padding:0 10px 8px;font-size:12.5px;color:#9DB5A9}
/* v18 Phase D (G5): কার্ডে তথ্য-লাইন (দৃশ্য + সময়কাল) ও ID-সারি (সংক্ষিপ্ত ID + কপি বোতাম) */
#abHome .th .i{padding:0 10px 2px;font-size:12.5px;color:#C9A227}
#abHome .th .id{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:0 10px 8px;font-size:12px;color:#9DB5A9}
#abHome .th .idc{flex:none;border:1px solid #28463A;background:#10271F;color:#D4AF37;font-size:11.5px;padding:3px 8px;border-radius:8px;font-family:inherit;cursor:pointer}
#abHome .psbar{display:flex;gap:10px;margin-top:16px}
#abHome .psq{flex:1;min-width:0;padding:13px 14px;border-radius:14px;border:1px solid #28463A;background:#10271F;color:#fff;font-size:16px;font-family:inherit}
#abHome .pss{flex:none;max-width:150px;padding:12px 10px;border-radius:14px;border:1px solid #28463A;background:#10271F;color:#fff;font-size:15px;font-family:inherit}
#abHome .th .mn{position:absolute;top:6px;right:6px;width:32px;height:32px;border-radius:10px;border:0;background:rgba(0,0,0,.55);color:#fff;font-size:18px}
#abHome .empty{border:2px dashed #28463A;border-radius:16px;padding:18px;text-align:center;color:#9DB5A9;font-size:15px}
#abHome .nav{display:flex;border-top:1px solid #1B3A2E;background:#0A1A14;padding:6px 10px calc(6px + env(safe-area-inset-bottom,0px))}
#abHome .nav button{flex:1;min-width:0;border:0;background:none;color:#9DB5A9;font-size:14px;padding:10px 2px;border-radius:12px;font-family:inherit;white-space:nowrap}
#abHome .nav button.a{color:#D4AF37;font-weight:700;background:#10271F}
#abHome .center{text-align:center;padding-top:36px}
#abHome .big{width:130px;height:130px;border-radius:50%;margin:20px auto 10px;border:5px solid #D4AF37;display:grid;place-items:center;font-size:72px;color:#D4AF37;animation:abPop .6s cubic-bezier(.2,1.4,.4,1)}
@keyframes abPop{from{transform:scale(.2);opacity:0}to{transform:scale(1);opacity:1}}
#abHome .info{text-align:left;margin:18px 0}#abHome .info div{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #1B3A2E;font-size:16px}#abHome .info span:first-child{color:#9DB5A9}
#abHome .btn{display:block;width:100%;padding:15px;border-radius:14px;border:0;background:#D4AF37;color:#06100C;font-size:19px;font-weight:700;margin-top:12px;font-family:inherit;cursor:pointer}
#abHome .btn.g{background:none;color:#9DB5A9;font-weight:400;font-size:15px}
#abHome .card{display:flex;gap:14px;align-items:center;background:#10271F;border:1px solid #28463A;border-radius:18px;padding:18px;margin-top:26px;text-align:left}
#abHome .card .ic{width:60px;height:60px;border-radius:16px;background:#1B4A38;display:grid;place-items:center;font-size:30px;color:#D4AF37;flex:none}
#abHome .card h4{margin:0;font-size:20px}#abHome .card p{margin:4px 0 0;font-size:15px;color:#9DB5A9;line-height:1.4}
#abHome .dots{display:flex;gap:8px;justify-content:center;margin-top:20px}#abHome .dots i{width:9px;height:9px;border-radius:5px;background:#28463A;transition:.2s}#abHome .dots i.a{width:26px;background:#D4AF37}
#abSheet{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}
#abSheet[hidden]{display:none}
#abSheet .box{width:100%;max-width:520px;background:#0E2A20;border-radius:22px 22px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px));border:1px solid #28463A}
#abSheet h3{margin:0 0 12px;font-size:18px;color:#D4AF37}
#abSheet button,#abSheet input{display:block;width:100%;padding:14px;margin-top:8px;border-radius:12px;border:1px solid #28463A;background:#10271F;color:#fff;font-size:16px;font-family:inherit;text-align:left}
#abSheet button.d{color:#FF8A80}
/* v18 Phase B: বেল আইকন (আপডেট থাকলে সোনালি বিন্দু), দ্রুত টুলস, Tools/More সারি, হোম ফুটার */
#abHome .bell{position:relative}
#abHome .bell.has-update::after{content:'';position:absolute;top:8px;right:8px;width:10px;height:10px;border-radius:50%;background:#D4AF37;border:2px solid #08130F}
#abHome .qt{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
#abHome .qt button{border:1px solid #28463A;background:#10271F;color:#fff;font-size:15px;padding:14px 10px;border-radius:14px;font-family:inherit;text-align:left}
#abHome .row{display:flex;gap:12px;align-items:center;width:100%;border:1px solid #28463A;background:#10271F;color:#fff;font-size:16px;padding:14px;border-radius:14px;margin-top:10px;text-align:left;font-family:inherit;cursor:pointer}
#abHome .row small{display:block;font-size:13px;color:#9DB5A9;margin-top:2px}
#abHome .row .go{margin-left:auto;color:#D4AF37;font-size:18px;flex:none}
#abHome .foot{margin-top:26px;text-align:center;color:#5F7A6C;font-size:13px}
/* v18 Phase H (G12): সেন্টারের নোটিশ কার্ড + অ্যাডমিন ফর্মের ফিল্ড (থিম আগের মতোই) */
#abHome .notice{border:1px solid #28463A;background:#10271F;border-radius:14px;padding:12px 14px;margin-top:10px;text-align:left}
#abHome .notice h4{margin:0 0 4px;font-size:16px;color:#D4AF37}
#abHome .notice p{margin:0;font-size:15px;line-height:1.5;white-space:pre-wrap}
#abHome .notice .d{font-size:12.5px;color:#9DB5A9;margin-top:6px}
#abHome .notice .tag{display:inline-block;font-size:12px;color:#06100C;background:#D4AF37;border-radius:99px;padding:1px 8px;margin-bottom:6px}
#abHome .fld{display:block;width:100%;padding:13px 14px;border-radius:14px;border:1px solid #28463A;background:#10271F;color:#fff;font-size:16px;font-family:inherit;margin-top:10px}
#abHome textarea.fld{resize:vertical;min-height:76px}
/* v18 Phase E (Create): ৪ পদ্ধতির কার্ড — আগের .card স্টাইল, বোতাম হিসেবে (ভিড় নয়, এক লাইনে ব্যাখ্যা) */
#abHome button.card{width:100%;margin-top:10px;cursor:pointer;color:#fff;font-family:inherit}`;
let root,body,sheet;
function build(){
  if(root)return;
  const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
  root=el('div');root.id='abHome';root.hidden=true;document.body.append(root);
  sheet=el('div');sheet.id='abSheet';sheet.hidden=true;document.body.append(sheet);
  sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.hidden=true});
}
/* v18 Phase B (G1): ৫ গন্তব্যের নিচের ন্যাভ — প্রতিটা বোতামে আলাদা data-action id (Phase A নিয়ম); Create এডিটরের AI ট্যাব খোলে, Tools/More হোমের ভেতরের স্ক্রিন */
const NAV5=[['home','হোম','navigation.home'],['projects','প্রজেক্ট','navigation.projects'],['create','বানান','navigation.create'],['tools','টুলস','navigation.tools'],['more','আরও','navigation.more']];
function frame(inner,navOn){
  root.replaceChildren();body=el('div','hm-body',null,[inner]);root.append(body);
  if(navOn){const nav=el('div','nav');NAV5.forEach(([k,t,act])=>{const b=el('button',(H.screen===k||(k==='create'&&H.screen==='create-templates'))?'a':'',t);b.type='button';b.setAttribute('data-action',act);b.addEventListener('click',()=>{if(k==='create')H.create();else H.show(k)});nav.append(b)});root.append(nav)}
}

/* v15: হোম ছাড়া অন্য স্ক্রিনে ☰-এর জায়গায় ব্যাক বাটন — হোম স্ক্রিনে ফেরে; v18 Phase A (G11): এখন আসল আগের স্ক্রিনে ফেরে (AB.nav.back), হোমে নয় */
function backBtn(){const b=el('button','gear','←');b.type='button';b.setAttribute('aria-label','ফিরে যান');b.addEventListener('click',()=>{if(window.AB&&AB.nav)AB.nav.back();else H.show('home')});return b}
function topBack(){return el('div','top',null,[backBtn()])}

/* ---------- কার্ড ---------- */
function thumb(p,isTpl){
  const b=el('button','th');b.type='button';
  const pv=el('div','p',isTpl?p.emoji||'🎬':(p.thumb?'':'🎬'));
  if(isTpl)pv.style.background=p.bg||'#17302A';else if(p.thumb)pv.style.backgroundImage='url('+p.thumb+')';else pv.style.background='#17302A';
  b.append(pv,el('div','n',p.title||'নামহীন'));
  if(isTpl){b.append(el('div','d','টেমপ্লেট'))}
  else{
    /* v18 Phase D (G5): কার্ডে তথ্য — দৃশ্য সংখ্যা + সময়কাল (বাংলা সংখ্যায়); ফাইলের আকার দেখানো হয় না (localStorage প্রজেক্টে নির্ভরযোগ্য অর্থ নেই) */
    let info='';
    try{const o=JSON.parse(p.json);const sc=Array.isArray(o.scenes)?o.scenes.length:0;const du=o.project&&o.project.duration_seconds;info=bn(sc)+' দৃশ্য'+(du?' · '+bn(du)+' সেকেন্ড':'')}catch{}
    if(info)b.append(el('div','i',info));
    b.append(el('div','d',ago(p.updated)));
    /* v18 Phase D (G5): প্রজেক্ট ID — সংক্ষিপ্ত রূপ (প্রথম ৮ অক্ষর) + এক চাপে কপি (⋮ মেনুর মতো stopPropagation — কার্ড খোলে না) */
    const idRow=el('div','id');
    idRow.append(el('span',null,'ID: '+(p.id||'').slice(0,8)));
    const cp=el('button','idc','ID কপি');cp.type='button';cp.setAttribute('data-action','projects.id.copy');cp.setAttribute('aria-label','প্রজেক্ট ID কপি করুন');
    cp.addEventListener('click',e=>{e.stopPropagation();copyIdInto(cp,p.id)});
    idRow.append(cp);b.append(idRow);
  }
  b.addEventListener('click',()=>isTpl?H.useTemplate(p):H.open(p.id));
  if(!isTpl||p.userTpl){const m=el('button','mn','⋮');m.type='button';m.setAttribute('aria-label','আরও');m.addEventListener('click',e=>{e.stopPropagation();menu(p,isTpl)});b.append(m)}
  return b;
}
function menu(p,isTpl){
  sheet.replaceChildren();const box=el('div','box');sheet.append(box);box.append(el('h3',null,p.title||'নামহীন'));
  const add=(t,fn,cls)=>{const b=el('button',cls||'',t);b.type='button';b.addEventListener('click',fn);box.append(b);return b};
  if(!isTpl){
    add('নাম বদলান',()=>{box.replaceChildren(el('h3',null,'নতুন নাম'));const i=el('input');i.value=p.title||'';box.append(i);const ok=el('button','','সংরক্ষণ');ok.type='button';ok.addEventListener('click',()=>{p.title=i.value.trim()||p.title;p.updated=Date.now();put(p);sheet.hidden=true;H.show(H.screen)});box.append(ok);i.focus()});
    add('নকল করুন',()=>{put(Object.assign({},p,{id:uid(),title:(p.title||'')+' (কপি)',updated:Date.now()}));sheet.hidden=true;H.show(H.screen)});
    add('টেমপ্লেট বানান',()=>{put(Object.assign({},p,{id:uid(),userTpl:true,updated:Date.now()}));sheet.hidden=true;say('টেমপ্লেট হিসেবে রাখা হয়েছে');H.show(H.screen)});
  }
  let armed=false;const d=add('মুছুন',()=>{if(!armed){armed=true;d.textContent='নিশ্চিত? আবার চাপুন';return}del(p.id);sheet.hidden=true;H.show(H.screen)},'d');
  add('বন্ধ',()=>{sheet.hidden=true});
  sheet.hidden=false;
}

/* ---------- v18 Phase B: সহায়ক ---------- */
/* Tools/More স্ক্রিনের সারি-বোতাম (শিরোনাম + ছোট ব্যাখ্যা + ›) */
function rowBtn(title,sub,act){const b=el('button','row');b.type='button';if(act)b.setAttribute('data-action',act);const tx=el('div',null,null,[el('span',null,title)]);if(sub)tx.append(el('small',null,sub));b.append(tx,el('span','go','›'));return b}
/* বর্তমান প্রজেক্ট (অটো-সেভ করা ক্যাশ) — দৃশ্য থাকলেই "চালিয়ে যান"-এ দেখায় */
function curProject(){try{const o=ls.get('automation-bangla-project-v1',null);return o&&Array.isArray(o.scenes)&&o.scenes.length?o:null}catch{return null}}
/* SRT কপি (হুক দিয়ে এডিটরের copySrt) — বোতামের লেখাতেই সাময়িক জানান দেয় (সারি হলে ছোট ব্যাখ্যায়) */
function copySrtInto(btn){const sm=btn.querySelector('small');const old=sm?sm.textContent:btn.textContent;const done=t=>{if(sm)sm.textContent=t;else btn.textContent=t;setTimeout(()=>{if(sm)sm.textContent=old;else btn.textContent=old},2000)};let p=null;try{p=H.hooks.copySrt&&H.hooks.copySrt()}catch{}Promise.resolve(p).then(ok=>done(ok?'কপি হয়েছে ✓':'ন্যারেশন নেই')).catch(()=>done('কপি হয়নি'))}
/* v18 Phase D (G5): প্রজেক্ট ID কপি — clipboard + পুরনো WebView ফলব্যাক; SRT কপির মতো বোতামের লেখাতেই সাময়িক জানান দেয় */
function copyIdInto(btn,id){
  const old=btn.textContent;const done=t=>{btn.textContent=t;setTimeout(()=>{btn.textContent=old},2000)};
  const fallback=()=>{try{const ta=document.createElement('textarea');ta.value=id;ta.style.cssText='position:fixed;opacity:0';document.body.append(ta);ta.select();const ok=document.execCommand('copy');ta.remove();return ok}catch{return false}};
  const p=(navigator.clipboard&&navigator.clipboard.writeText)?navigator.clipboard.writeText(id).then(()=>true).catch(()=>fallback()):Promise.resolve(fallback());
  Promise.resolve(p).then(ok=>done(ok?'কপি হয়েছে ✓':'কপি হয়নি')).catch(()=>done('কপি হয়নি'));
}
/* v18 Phase D (G5): সর্ট — পছন্দ localStorage-এ থাকে (অ্যাপ বন্ধ করলেও যায় না); শুধু সেভড প্রজেক্টে, খসড়ায় নয় */
const SORT_KEY='abng-proj-sort';
const SORTS=[['new','নতুন আগে'],['name','নাম (অ-হ)'],['old','পুরনো আগে']];
function projSortVal(){const v=ls.get(SORT_KEY,'new');return SORTS.some(s=>s[0]===v)?v:'new'}
function sortProjects(arr,mode){
  const a=arr.slice();
  if(mode==='name')return a.sort((x,y)=>(x.title||'').localeCompare(y.title||'','bn'));
  if(mode==='old')return a.sort((x,y)=>x.updated-y.updated);
  return a.sort((x,y)=>y.updated-x.updated);
}
function filterProjects(arr,q){
  q=(q||'').trim().toLowerCase();
  if(!q)return arr.slice();
  return arr.filter(p=>(p.title||'').toLowerCase().includes(q));
}

/* ---------- স্ক্রিন ---------- */
function homeScreen(){
  const all=list(),projects=all.filter(p=>!p.userTpl),tpls=templateList();
  const w=el('div');
  /* v18 Phase B (D4): ☰/ড্রয়ার তুলে দেওয়া হয়েছে — হোমে এখন শুধু বেল আইকন, কোনো লেখা/লেবেল নয় (সেন্টারেরও কোনো নাম নেই — Foysal ২০২৬-১২-০৪ ~২০:৪৭) */
  const bell=el('button','gear bell','🔔');bell.type='button';bell.setAttribute('data-action','navigation.bell');bell.setAttribute('aria-label','বেল');
  try{const u=H.hooks.getUpdate&&H.hooks.getUpdate();if((u&&u.remote&&(u.remote.code|0)>(u.code|0))||hasUnreadNotices())bell.classList.add('has-update')}catch{}
  bell.addEventListener('click',()=>H.show('bell'));
  w.append(el('div','top',null,[el('div',null,null,[el('h2',null,projects.length?'আবার স্বাগতম':'স্বাগতম'),el('div','mut',projects.length?'কোথা থেকে শুরু করবেন?':'আজ কী বানাবেন?')]),bell]));
  const np=el('button','newp','＋ নিউ প্রজেক্ট');np.type='button';np.append(el('small',null,'Claude-এর JSON পেস্ট করে শুরু করুন'));np.addEventListener('click',()=>H.newProject());w.append(np);
  /* v18 Phase B (§3): "চালিয়ে যান" — বর্তমান প্রজেক্ট (দৃশ্য থাকলে), চাপলে এডিটরে খোলে */
  const cur=curProject();
  if(cur){w.append(el('div','sec',null,[el('span',null,'চালিয়ে যান')]));
    const cr=rowBtn((cur.project&&cur.project.title)||'নামহীন',bn(cur.scenes.length)+' দৃশ্য'+(cur.project&&cur.project.duration_seconds?' · '+bn(cur.project.duration_seconds)+' সেকেন্ড':''),'home.continue');
    cr.addEventListener('click',()=>{H.hide();try{H.hooks.load&&H.hooks.load(cur)}catch{say('প্রজেক্ট খোলা যায়নি',false)}});w.append(cr)}
  const s1=el('div','sec',null,[el('span',null,'আগের প্রজেক্ট')]);
  if(projects.length>4){const m=el('button',null,'সবগুলো ›');m.type='button';m.addEventListener('click',()=>H.show('projects'));s1.append(m)}
  w.append(s1);
  if(projects.length){const g=el('div','grid');projects.slice(0,4).forEach(p=>g.append(thumb(p)));w.append(g)}
  else w.append(el('div','empty',null,[document.createTextNode('এখনো কোনো প্রজেক্ট নেই'),document.createElement('br'),document.createTextNode('প্রথম ভিডিও বানালে এখানে জমা হবে')]));
  /* v18 Phase B (§3): দ্রুত টুলস — শুধু আসলেই চালু আছে এমন জায়গার লিংক */
  w.append(el('div','sec',null,[el('span',null,'দ্রুত টুলস')]));
  const qt=el('div','qt');
  const q1=el('button',null,'AI দিয়ে বানান');q1.type='button';q1.setAttribute('data-action','quick.create');q1.addEventListener('click',()=>H.createAI());qt.append(q1);
  const q2=el('button',null,'কপি SRT');q2.type='button';q2.setAttribute('data-action','quick.srt');q2.addEventListener('click',()=>copySrtInto(q2));qt.append(q2);
  const q3=el('button',null,'আমার প্রজেক্ট');q3.type='button';q3.setAttribute('data-action','quick.projects');q3.addEventListener('click',()=>H.show('projects'));qt.append(q3);
  const q4=el('button',null,'সেটিংস');q4.type='button';q4.setAttribute('data-action','quick.settings');q4.addEventListener('click',()=>{H.hide();if(H.hooks.openTab)H.hooks.openTab('tabG')});qt.append(q4);
  w.append(qt);
  w.append(el('div','sec',null,[el('span',null,'টেমপ্লেট')]));
  const g2=el('div','grid');tpls.forEach(t=>g2.append(thumb(t,true)));w.append(g2);
  /* v18 Phase B (D4/G15): ড্রয়ার হেডারের ভার্সন লেখা এখন হোম ফুটারে — ডাইনামিক ('v'+ভার্সন কোড, হুক থেকে) */
  const vf=el('div','foot');vf.append(document.createTextNode('বর্ণ মোশন '));
  const dv=el('span');dv.id='drVer';try{const u=H.hooks.getUpdate&&H.hooks.getUpdate();dv.textContent=u?('v'+u.code):''}catch{}
  vf.append(dv);w.append(vf);
  frame(w,true);
}
function projectsScreen(){
  const projects=list().filter(p=>!p.userTpl),w=el('div');
  const cnt=el('div','mut',bnCount(projects.length));
  w.append(topBack(),el('h2',null,'সব প্রজেক্ট'),cnt);
  /* v18 Phase C (G2): খসড়া সেকশন — সেভ না করা বর্তমান কাজ (ক্যাশে থাকে, সেভড তালিকায় নয়) */
  const dr=draftProject();
  if(dr){
    w.append(el('div','sec',null,[el('span',null,'খসড়া')]));
    const card=rowBtn((dr.project&&dr.project.title)||'নামহীন',bn(dr.scenes.length)+' দৃশ্য · খসড়া','projects.draft.open');
    card.addEventListener('click',()=>{H.hide();try{H.hooks.load&&H.hooks.load(JSON.parse(JSON.stringify(dr)))}catch{say('খসড়া খোলা যায়নি',false)}});
    w.append(card);
    let armed=false;
    const del=el('button','row','খসড়া মুছুন');del.type='button';del.setAttribute('data-action','projects.draft.delete');
    del.addEventListener('click',()=>{if(!armed){armed=true;del.textContent='নিশ্চিত? আবার চাপুন';return}clearDraft();H.show('projects')});
    w.append(del);
    w.append(el('div','mut','খসড়া ফোনেই থাকে — অ্যাপের ডেটা মুছলে/আনইনস্টল করলে যাবে'));
  }
  if(projects.length){
    /* v18 Phase D (G5): সার্চ + সর্ট — শুধু সেভড প্রজেক্টে; খসড়া সেকশন উপরে আলাদাই থাকে, ফিল্টার/সর্ট হয় না */
    const bar=el('div','psbar');
    const q=el('input','psq');q.type='search';q.placeholder='প্রজেক্ট খুঁজুন…';q.setAttribute('aria-label','প্রজেক্ট খুঁজুন');q.setAttribute('data-action','projects.search');
    const sort=el('select','pss');sort.setAttribute('aria-label','সাজান');sort.setAttribute('data-action','projects.sort');
    SORTS.forEach(([v,t])=>{const o=el('option',null,t);o.value=v;sort.append(o)});
    sort.value=projSortVal();
    bar.append(q,sort);w.append(bar);
    const grid=el('div','grid');grid.style.marginTop='16px';w.append(grid);
    const noMatch=el('div','empty','কোনো প্রজেক্ট মেলেনি');noMatch.style.marginTop='16px';noMatch.hidden=true;w.append(noMatch);
    const renderList=()=>{
      const shown=sortProjects(filterProjects(projects,q.value),sort.value);
      grid.replaceChildren();shown.forEach(p=>grid.append(thumb(p)));
      noMatch.hidden=shown.length>0;
      cnt.textContent=bnCount(shown.length);
    };
    q.addEventListener('input',renderList);
    sort.addEventListener('change',()=>{ls.set(SORT_KEY,sort.value);renderList()});
    renderList();
  }
  else w.append(el('div','empty','এখনো কোনো প্রজেক্ট নেই'));
  frame(w,true);
}
/* ---------- v18 Phase B: Tools / More / বেল স্ক্রিন ---------- */
function toolsScreen(){
  const w=el('div');
  w.append(topBack(),el('h2',null,'টুলস'),el('div','mut','যা আছে, সেখানেই যাবে — নতুন করে কিছু বানানো হয়নি'));
  /* v18 Phase F (G8): অডিও-সংক্রান্ত সারি Audio ট্যাবে যায় (tabAu) — হুক আগে ডাকা হয়
     (ট্যাব বদল তারপর হোম লুকানো), নইলে H.hide()-এর onHomeHidden বর্তমান ট্যাব
     স্ট্যাকে বসিয়ে ব্যাকে এক ধাপ বাড়িয়ে দিত (Phase E-র createAI প্যাটার্ন) */
  const go=(tab,f)=>{if(H.hooks.openTab)H.hooks.openTab(tab,f);H.hide()};
  const r1=rowBtn('AI চ্যাট','এজেন্টকে বলে ভিডিও বানান','tools.chat');r1.addEventListener('click',()=>go('tabA','aiInput'));w.append(r1);
  const r2=rowBtn('অডিও বানাও','ElevenLabs / Cartesia — ন্যারেশনের অডিও','tools.audio');r2.addEventListener('click',()=>go('tabAu','bElAudio'));w.append(r2);
  const r3=rowBtn('ভয়েসওভার ফাইল','পুরো ভিডিওর নিজের রেকর্ড করা অডিও','tools.voiceover');r3.addEventListener('click',()=>go('tabAu','fVoice'));w.append(r3);
  const r4=rowBtn('ব্যাকগ্রাউন্ড মিউজিক','ভিডিওর পেছনের সুর','tools.music');r4.addEventListener('click',()=>go('tabAu','fMusic'));w.append(r4);
  const r5=rowBtn('কপি SRT','ন্যারেশনের SRT ক্লিপবোর্ডে নিন','tools.srt');r5.addEventListener('click',()=>copySrtInto(r5));w.append(r5);
  const r6=rowBtn('ভিডিও তৈরি করো','এক্সপোর্ট — MP4 নামান','tools.export');r6.addEventListener('click',()=>go('tabA','bExport'));w.append(r6);
  /* v18 Phase H (G13): ব্যাকআপ/ফেরান — বোতাম Settings-এর স্টোরেজ ক্যাটাগরিতে (এক জায়গায়), এখান থেকে সেখানে যায় */
  const r7=rowBtn('ব্যাকআপ / ফেরান','সব প্রজেক্ট এক ফাইলে — ডাউনলোড / ফেরান','tools.backup');r7.addEventListener('click',()=>go('tabG','bBackupDownload'));w.append(r7);
  const r8=rowBtn('Multi-AI Workspace','একাধিক AI মডেলের চ্যাট, Arena ও তুলনা','tools.multiAi');r8.addEventListener('click',()=>{if(window.AB&&AB.multiAi)AB.multiAi.open();else say('Multi-AI Workspace লোড হয়নি',false)});w.append(r8);
  frame(w,true);
}
function moreScreen(){
  const w=el('div');
  w.append(topBack(),el('h2',null,'আরও'),el('div','mut','সেটিংস, সাহায্য, অ্যাপ সম্পর্কে'));
  const r1=rowBtn('সেটিংস','AI প্রোভাইডার, ভয়েস, সাউন্ড','more.settings');r1.addEventListener('click',()=>{H.hide();if(H.hooks.openTab)H.hooks.openTab('tabG')});w.append(r1);
  const r2=rowBtn('AI প্রোভাইডার','কোন AI দিয়ে ভিডিও বানাবে','more.provider');r2.addEventListener('click',()=>{H.hide();if(H.hooks.openTab)H.hooks.openTab('tabG','pvProvider')});w.append(r2);
  /* v18 Phase G (G16): লাইসেন্সের অবস্থা এখন Settings-এর "নিরাপত্তা" ক্যাটাগরিতে — More-র সারি সেখানেই যায় (আগের showInfo মোডাল-পথ আর দ্বিতীয় পথ নয়) */
  const r3=rowBtn('লাইসেন্স','key-র অবস্থা দেখুন','more.licence');r3.addEventListener('click',()=>{H.hide();if(H.hooks.openTab)H.hooks.openTab('tabG','secLicStatus')});w.append(r3);
  const r4=rowBtn('আপডেট চেক করুন','নতুন ভার্সন এসেছে কি না দেখুন','more.update');r4.addEventListener('click',()=>H.show('bell'));w.append(r4);
  const r5=rowBtn('সাহায্য','কীভাবে ভিডিও বানাবেন','more.help');r5.addEventListener('click',()=>{if(H.hooks.showInfo)H.hooks.showInfo('help')});w.append(r5);
  const r6=rowBtn('অ্যাপ সম্পর্কে','ভার্সন ও পরিচয়','more.about');r6.addEventListener('click',()=>{if(H.hooks.showInfo)H.hooks.showInfo('about')});w.append(r6);
  try{const u=H.hooks.getUpdate&&H.hooks.getUpdate();if(u)w.append(el('div','foot',null,'ভার্সন: v'+u.code))}catch{}
  frame(w,true);
}
/* বেল সেন্টার — Phase H (G12/D1): আপডেটের অবস্থা + নোটিশের তালিকা (নতুন থেকে পুরনো,
   খোলা থাকলে লাইভ) + আপডেট থাকলে সারি চাপলে বিদ্যমান doUpdate() পথ। নাম নেই —
   UI-তে "নোটিফিকেশন" লেখা নেই। সত্যি পুশ (FCM) এখানে নেই — নোটিশ অ্যাপ খুললেই দেখাবে।
   "নোটিশ লিখুন" শুধু অ্যাডমিন সাইন-ইন থাকলেই রেন্ডার হয় (না থাকলে DOM-এই নেই)। */
const NOTICE_SEEN='abng-notices-seen';
let bellSub=false;
function noticeMs(n){const c=n&&n.createdAt;if(c==null)return 0;if(typeof c==='number')return c;if(typeof c.toMillis==='function')return c.toMillis();if(typeof c.seconds==='number')return c.seconds*1000;const t=Date.parse(c);return isNaN(t)?0:t}
function hasUnreadNotices(){try{const ns=H.hooks.getNotices?H.hooks.getNotices():[];if(!Array.isArray(ns)||!ns.length)return false;const seen=ls.get(NOTICE_SEEN,0)||0;return ns.some(n=>noticeMs(n)>seen)}catch{return false}}
function bellScreen(){
  const w=el('div');
  w.append(topBack());
  const up=H.hooks.getUpdate?H.hooks.getUpdate():null;
  const hasUpd=!!(up&&up.remote&&(up.remote.code|0)>(up.code|0));
  let st='আপডেটের অবস্থা জানা যায়নি';
  if(up){if(up.checking)st='আপডেট চেক হচ্ছে…';else if(hasUpd)st='নতুন আপডেট আছে: v'+up.remote.code+(up.remote.notes?' — '+up.remote.notes:'');else if(up.remote)st='কোনো নতুন আপডেট নেই';else st='এখনো চেক করা হয়নি — নিচের বোতামে চাপুন'}
  const card=el('div','card',null,[el('div','ic','⬆'),el('div',null,null,[el('h4',null,'আপডেট'),el('p',null,st)])]);
  card.querySelector('p').setAttribute('data-action','bell.update.status');
  if(hasUpd){card.setAttribute('data-action','bell.update.row');card.style.cursor='pointer';card.addEventListener('click',()=>{try{H.hooks.runUpdate&&H.hooks.runUpdate()}catch{}})}
  w.append(card);
  const chk=el('button','btn','আপডেট চেক করুন');chk.type='button';chk.setAttribute('data-action','bell.update.check');
  chk.addEventListener('click',()=>{let r=null;try{r=H.hooks.runUpdateCheck&&H.hooks.runUpdateCheck()}catch{}bellScreen();if(r&&typeof r.then==='function')r.then(()=>bellScreen(),()=>bellScreen())});
  w.append(chk);
  if(hasUpd){const now=el('button','btn','আপডেট করুন');now.type='button';now.setAttribute('data-action','bell.update.now');now.addEventListener('click',()=>{try{H.hooks.runUpdate&&H.hooks.runUpdate()}catch{}});w.append(now)}
  w.append(el('div','sec',null,[el('span',null,'নোটিশ')]));
  /* লাইভ আপডেট — একবারই সাবস্ক্রাইব (নোটিশ এলে সেন্টার খোলা থাকলে আবার আঁকে) */
  if(!bellSub&&H.hooks.subscribeNotices){try{bellSub=true;H.hooks.subscribeNotices(()=>{if(H.screen==='bell')bellScreen()})}catch{bellSub=false}}
  let notices=[];
  try{notices=H.hooks.getNotices?H.hooks.getNotices():[]}catch{}
  notices=(Array.isArray(notices)?notices:[]).slice().sort((a,b)=>noticeMs(b)-noticeMs(a));
  try{const m=notices.length?noticeMs(notices[0]):0;if(m)ls.set(NOTICE_SEEN,m)}catch{}
  if(notices.length){
    notices.forEach(n=>{
      const d=el('div','notice');
      if(n.type==='update')d.append(el('span','tag','আপডেট'));
      d.append(el('h4',null,n.title||'নোটিশ'));
      if(n.body)d.append(el('p',null,n.body));
      const ms=noticeMs(n);
      if(ms)d.append(el('div','d',ago(ms)));
      w.append(d);
    });
  }else{
    const nl=el('div','empty','কোনো নোটিশ নেই');nl.setAttribute('data-action','bell.notices');w.append(nl);
  }
  const rf=el('button','btn g','নোটিশ আবার আনুন');rf.type='button';rf.setAttribute('data-action','bell.notices.refresh');
  rf.addEventListener('click',()=>{let r=null;try{r=H.hooks.refreshNotices&&H.hooks.refreshNotices()}catch{}bellScreen();if(r&&typeof r.then==='function')r.then(()=>bellScreen(),()=>bellScreen())});
  w.append(rf);
  /* অ্যাডমিন-শুধু "নোটিশ লিখুন" — সাইন-ইন না থাকলে একদম রেন্ডার হয় না (শুধু লুকানো নয়) */
  let admin=false;try{admin=!!(H.hooks.isAdmin&&H.hooks.isAdmin())}catch{}
  if(admin){
    w.append(el('div','sec',null,[el('span',null,'নোটিশ লিখুন')]));
    const t=el('input','fld');t.type='text';t.id='ntTitle';t.placeholder='শিরোনাম';t.setAttribute('aria-label','নোটিশের শিরোনাম');
    const b=el('textarea','fld');b.id='ntBody';b.rows=3;b.placeholder='নোটিশের লেখা';b.setAttribute('aria-label','নোটিশের লেখা');
    const ty=el('select','fld');ty.id='ntType';ty.setAttribute('aria-label','নোটিশের ধরন');
    [['notice','নোটিশ'],['update','আপডেট']].forEach(([v,lb])=>{const o=el('option',null,lb);o.value=v;ty.append(o)});
    w.append(t,b,ty);
    const st2=el('div','mut','');st2.id='ntStatus';w.append(st2);
    const send=el('button','btn','পাঠান');send.type='button';send.id='bSendNotice';send.setAttribute('data-action','bell.notice.send');
    send.addEventListener('click',async()=>{
      const title=t.value.trim(),body=b.value.trim();
      if(!title||!body){st2.textContent='শিরোনাম আর লেখা — দুটোই লিখুন';return}
      send.disabled=true;
      try{await H.hooks.sendNotice(title,body,ty.value);t.value='';b.value='';bellScreen();say('নোটিশ পাঠানো হয়েছে')}
      catch{st2.textContent='পাঠানো যায়নি — অ্যাডমিন সাইন-ইন দেখুন';send.disabled=false}
    });
    w.append(send);
    const out=el('button','btn g','অ্যাডমিন সাইন আউট');out.type='button';out.id='bAdminOut';out.setAttribute('data-action','bell.admin.signout');
    out.addEventListener('click',async()=>{try{await H.hooks.adminSignOut&&H.hooks.adminSignOut()}catch{}bellScreen()});
    w.append(out);
  }else{
    /* সাইন-ইন বোতাম — চাপলেই তবে ফর্ম বানানো হয় (আগে থেকে DOM-এ থাকে না) */
    const si=el('button','btn g','অ্যাডমিন সাইন ইন');si.type='button';si.id='bAdminIn';si.setAttribute('data-action','bell.admin.signin');
    si.addEventListener('click',()=>{
      const box=el('div');
      const em=el('input','fld');em.type='email';em.id='adEmail';em.placeholder='অ্যাডমিন ইমেইল';em.setAttribute('aria-label','অ্যাডমিন ইমেইল');
      const pw=el('input','fld');pw.type='password';pw.id='adPw';pw.placeholder='পাসওয়ার্ড';pw.setAttribute('aria-label','পাসওয়ার্ড');
      const lg=el('button','btn','সাইন ইন');lg.type='button';lg.id='bAdminLogin';lg.setAttribute('data-action','bell.admin.login');
      const st3=el('div','mut','');st3.id='adStatus';
      lg.addEventListener('click',async()=>{
        if(!em.value.trim()||!pw.value){st3.textContent='ইমেইল আর পাসওয়ার্ড দিন';return}
        lg.disabled=true;st3.textContent='সাইন ইন হচ্ছে…';
        try{const ok=await H.hooks.adminSignIn(em.value,pw.value);if(ok)bellScreen();else{st3.textContent='ইমেইল বা পাসওয়ার্ড ঠিক নয়।';lg.disabled=false}}
        catch{st3.textContent='ইমেইল বা পাসওয়ার্ড ঠিক নয়।';lg.disabled=false}
      });
      box.append(em,pw,lg,st3);
      si.replaceWith(box);em.focus();
    });
    w.append(si);
  }
  frame(w,true);
}
H.noticeMs=noticeMs;
/* ---------- v18 Phase E: Create স্ক্রিন — ৪ তৈরির পদ্ধতি এক জায়গায় ----------
   প্রতিটা কার্ড বিদ্যমান পথের লিংক — নতুন করে কিছু বানানো হয়নি:
   AI → এডিটরের AI ট্যাব (খালি প্রজেক্ট), হাতে → সিন ট্যাব (খালি প্রজেক্ট),
   আমদানি → JSON ট্যাব, টেমপ্লেট → টেমপ্লেট তালিকা (এই স্ক্রিনেরই ভেতরের ভিউ)। */
function createScreen(){
  const w=el('div');
  w.append(topBack(),el('h2',null,'বানান'),el('div','mut','কীভাবে শুরু করবেন?'));
  const mk=(emoji,title,sub,act,fn)=>{const b=el('button','card');b.type='button';b.setAttribute('data-action',act);
    b.append(el('div','ic',emoji),el('div',null,null,[el('h4',null,title),el('p',null,sub)]));
    b.addEventListener('click',fn);return b};
  w.append(mk('🤖','AI দিয়ে বানান','এজেন্টকে বলে ভিডিও বানান','create.ai',()=>H.createAI()));
  w.append(mk('✎','নিজে হাতে বানান','দৃশ্য ধরে ধরে নিজে সাজান','create.manual',()=>H.createManual()));
  w.append(mk('⤓','JSON / প্রজেক্ট আমদানি','JSON পেস্ট করুন বা ফাইল থেকে আনুন','create.import',()=>H.createImport()));
  w.append(mk('▦','টেমপ্লেট থেকে শুরু','তৈরি ছক থেকে শুরু করুন','create.template',()=>H.show('create-templates')));
  frame(w,true);
}
/* Create-র টেমপ্লেট ভিউ — হোমের টেমপ্লেট সেকশনের একই তালিকা (templateList);
   কার্ড চাপলে H.useTemplate দিয়ে সেটাই লোড হয়; ব্যাক → ৪ কার্ডের স্ক্রিন। */
function createTemplatesScreen(){
  const w=el('div');
  w.append(topBack(),el('h2',null,'টেমপ্লেট'),el('div','mut','একটা ছক বেছে নিন — সেটাই লোড হবে'));
  const g=el('div','grid');g.style.marginTop='16px';
  templateList().forEach(t=>g.append(thumb(t,true)));
  w.append(g);
  frame(w,true);
}
const bnCount=n=>bn(n)+'টি প্রজেক্ট';

function activatedScreen(info){
  const w=el('div','center');w.append(topBack(),el('div','big','✓'),el('h2',null,'লাইসেন্স সক্রিয় হয়েছে'));
  const rows=[['ডিভাইস',(info&&info.deviceName)||(AB.deviceName?AB.deviceName():'এই ডিভাইস')]];
  const exp=info&&info.expiresAt&&info.expiresAt.toMillis?info.expiresAt.toMillis():0;
  rows.push(['মেয়াদ',exp?bn(Math.max(0,Math.ceil((exp-Date.now())/864e5)))+' দিন বাকি':'সীমাহীন']);
  const f=AB.feat||{};rows.push(['কোয়ালিটি',bn(f.maxQuality||1080)+'পি · এক্সপোর্ট '+(f.canExport===false?'বন্ধ':'চালু')]);
  w.append(el('div','info',null,rows.map(r=>el('div',null,null,[el('span',null,r[0]),el('span',null,r[1])]))));
  const next=el('button','btn','চালিয়ে যান');next.type='button';next.addEventListener('click',()=>ls.get(INTRO,false)?H.show('home'):H.show('intro'));w.append(next);
  frame(w,false);
}
const INTRO_CARDS=[['⌘','কোড পেস্ট করুন','Claude থেকে ভিডিওর JSON কপি করে এখানে পেস্ট দিন'],['✎','ইচ্ছামতো এডিট করুন','লেখা, রং, শব্দ, সময়, ইফেক্ট, সবকিছু নিজের মতো বদলান'],['⬇','MP4 নামান','এক চাপে ভিডিও তৈরি করে ফোনে সংরক্ষণ করুন']];
function introScreen(i=0){
  const c=INTRO_CARDS[i],w=el('div','center');
  w.append(topBack(),el('div','card',null,[el('div','ic',c[0]),el('div',null,null,[el('h4',null,c[1]),el('p',null,c[2])])]));
  w.append(el('div','dots',null,INTRO_CARDS.map((_,k)=>el('i',k===i?'a':''))));
  const last=i===INTRO_CARDS.length-1,nx=el('button','btn',last?'শুরু করুন':'পরের ধাপ');nx.type='button';
  nx.addEventListener('click',()=>{if(last){ls.set(INTRO,true);H.show('home')}else introScreen(i+1)});w.append(nx);
  if(!last){const sk=el('button','btn g','বাদ দিন');sk.type='button';sk.addEventListener('click',()=>{ls.set(INTRO,true);H.show('home')});w.append(sk)}
  frame(w,false);
}

/* ---------- ব্যবহারের ফাংশন ---------- */
H.show=function(k){build();H.screen=k;sheet.hidden=true;root.hidden=false;
  if(k==='home')homeScreen();else if(k==='projects')projectsScreen();else if(k==='tools')toolsScreen();else if(k==='more')moreScreen();else if(k==='create')createScreen();else if(k==='create-templates')createTemplatesScreen();else if(k==='bell')bellScreen();else if(k==='intro')introScreen(0);else if(k==='activated')activatedScreen(H.info);
  /* v18 Phase A (G11): হোম স্ক্রিন ন্যাভ স্ট্যাকে (AB.nav.push popstate-এ apply করার সময় নিজে থামে) */
  try{if(window.AB&&AB.nav)AB.nav.push({kind:'home',screen:k})}catch{}
};
H.hide=()=>{if(!root)return;const wasVisible=!root.hidden;root.hidden=true;
  /* v18 Phase A (G11): হোম থেকে এডিটরে যাওয়া — এডিটরের বর্তমান ট্যাব স্ট্যাকে (শুধু ওভারলে আসলেই খোলা থাকলে) */
  if(wasVisible){try{if(window.AB&&AB.nav)AB.nav.onHomeHidden()}catch{}}};
/* v18 Phase C (G3): নিউ প্রজেক্ট — হুক (index.html) আগের কাজ খসড়ায় রেখে S খালি করে; H.cur=null যাতে পরের সেভ নতুন এন্ট্রি হয় */
H.newProject=function(){H.cur=null;H.hide();H.hooks.newProject&&H.hooks.newProject()};
/* v18 Phase E (Create): Create — ৪ পদ্ধতির Create স্ক্রিন খোলে (Phase B-তে সরাসরি AI ট্যাব যেত — এখন সেটা AI কার্ডের কাজ) */
H.create=function(){H.show('create')};
/* v18 Phase E (Create): AI কার্ড + হোমের "AI দিয়ে বানান" দ্রুত টুলস — খালি প্রজেক্ট
   দিয়ে এডিটরের AI ট্যাব খোলে। হুক আগে ডাকা হয় (ট্যাব বদল তারপর হোম লুকানো) —
   নইলে H.hide()-এর onHomeHidden বর্তমান ট্যাব স্ট্যাকে বসিয়ে ব্যাকে এক ধাপ বাড়িয়ে দিত;
   হুক না থাকলে পুরনো আচরণ — সরাসরি tabA। */
H.createAI=function(){H.cur=null;if(H.hooks.newAi)H.hooks.newAi();else if(H.hooks.openTab)H.hooks.openTab('tabA');else if(H.hooks.newProject)H.hooks.newProject();H.hide()};
/* v18 Phase E (Create): হাতে বানানো — খালি প্রজেক্ট দিয়ে এডিটরের সিন ট্যাব খোলে (হুক newManual) */
H.createManual=function(){H.cur=null;if(H.hooks.newManual)H.hooks.newManual();else{H.hooks.newProject&&H.hooks.newProject();if(H.hooks.openTab)H.hooks.openTab('tabS')}H.hide()};
/* v18 Phase E (Create): আমদানি — এডিটরের JSON ট্যাব খোলে (বিদ্যমান #fJson পেস্ট + #bSaveJson); যা পেস্ট করা হবে সেটাই লোড হবে */
H.createImport=function(){H.cur=null;if(H.hooks.openTab)H.hooks.openTab('tabJ');H.hide()};
H.open=function(id){const p=get(id);if(!p)return;H.cur=id;H.hide();try{H.hooks.load&&H.hooks.load(JSON.parse(p.json))}catch{say('প্রজেক্ট খোলা যায়নি',false)}};
H.useTemplate=function(t){const json=t.json&&typeof t.json==='object'?t.json:(()=>{try{return JSON.parse(t.json)}catch{return null}})();
  if(!json)return;const id=uid();put({id,title:(json.project&&json.project.title)||t.title,json:JSON.stringify(json),updated:Date.now(),thumb:''});H.cur=id;H.hide();H.hooks.load&&H.hooks.load(JSON.parse(JSON.stringify(json)))};
/* অ্যাপ থেকে প্রতিটি পরিবর্তনে ডাকুন: AB.home.onChange(প্রজেক্ট অবজেক্ট) */
/* v18 Phase C (G2): সেভ বনাম খসড়া — প্রতিটা পরিবর্তন আর নিজে থেকে abng-projects-এ
   সেভ হয় না। এডিট শুধু খসড়া ক্যাশে যায় (index.html-এর queueSync লেখে
   automation-bangla-project-v1-এ); সেভড তালিকায় যায় শুধু স্পষ্ট সেভে (H.save)। */
H.onChange=function(obj){/* খসড়া ক্যাশেই যায় — সেভড তালিকায় নয় */};
/* v18 Phase C (G2): স্পষ্ট সেভ — বর্তমান প্রজেক্ট abng-projects-এ সেভ হয় (H.cur
   থাকলে ওই এন্ট্রি আপডেট হয়, না থাকলে নতুন এন্ট্রি)। সেভ হয়েছে কি না ফেরায়। */
H.save=function(obj){
  try{
    if(!obj||!Array.isArray(obj.scenes)||!obj.scenes.length)return false;
    const old=H.cur&&get(H.cur),id=H.cur||(H.cur=uid()),tb=H.hooks.thumb?H.hooks.thumb():'';
    return put({id,title:(obj.project&&obj.project.title)||'নামহীন',json:JSON.stringify(obj),updated:Date.now(),thumb:tb||(old&&old.thumb)||'',userTpl:false});
  }catch{return false}
};
/* v18 Phase C (G2): খসড়া = বর্তমান প্রজেক্টের ক্যাশ (automation-bangla-project-v1) —
   দৃশ্য আছে, আর সেভড তালিকার কোনো এন্ট্রির সাথে হুবহু মিলছে না। সেভড প্রজেক্ট
   কখনো খসড়ায় যায় না; ক্যাশ খালি হলে খসড়া নেই। তুলনায় key-র ক্রম ধরা হয় না
   (stable stringify), তাই normalize করা ক্যাশও সেভডের সাথে মেলে। */
function stable(o){if(o===null||typeof o!=='object')return JSON.stringify(o);if(Array.isArray(o))return'['+o.map(stable).join(',')+']';return'{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+stable(o[k])).join(',')+'}'}
function draftProject(){
  let o=null;try{o=ls.get('automation-bangla-project-v1',null)}catch{}
  if(!o||!Array.isArray(o.scenes)||!o.scenes.length)return null;
  const sig=stable(o);
  if(list().some(p=>{try{return stable(JSON.parse(p.json))===sig}catch{return false}}))return null;
  return o;
}
function clearDraft(){try{localStorage.removeItem('automation-bangla-project-v1')}catch{}}
H.draftProject=draftProject;
/* ছোট থাম্বনেইল: H.thumbFrom(canvas) */
H.thumbFrom=function(cv){try{const c=document.createElement('canvas'),k=240/Math.max(cv.width,cv.height);c.width=Math.max(1,Math.round(cv.width*k));c.height=Math.max(1,Math.round(cv.height*k));c.getContext('2d').drawImage(cv,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.6)}catch{return''}};
/* লাইসেন্স */
H.afterActivate=function(info){H.info=info;H.justActivated=true};
H.onUnlock=function(){build();if(H.justActivated){H.justActivated=false;H.show('activated')}else if(!ls.get(INTRO,false)&&!list().length&&false){H.show('intro')}else H.show('home')};
H.init=function(hooks){H.hooks=hooks||{};build()};
})();
