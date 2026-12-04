/* অটোমেশন বাংলা — হোম: সক্রিয়করণ স্ক্রিন, প্রথমবারের পরিচিতি, নিউ প্রজেক্ট, আগের প্রজেক্ট ও টেমপ্লেট (নিচে ২টি অপশন: হোম, প্রজেক্ট) */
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
const say=m=>{try{H.hooks.status&&H.hooks.status(m)}catch{}};

/* ---------- সংরক্ষণ ---------- */
const list=()=>ls.get(KEY,[]).filter(p=>p&&p.id&&p.json);
function put(p){const a=list().filter(x=>x.id!==p.id);a.unshift(p);a.sort((x,y)=>y.updated-x.updated);if(!ls.set(KEY,a)){say('জায়গা কম: পুরনো প্রজেক্ট মুছুন');return false}return true}
function del(id){ls.set(KEY,list().filter(p=>p.id!==id))}
const get=id=>list().find(p=>p.id===id);

/* বিল্ট-ইন টেমপ্লেট (নিজের টেমপ্লেট AB.home.templates-এ যোগ করুন) */
H.templates=[
 {id:'t-empty',title:'খালি ছক',emoji:'📄',bg:'#17302A',json:{project:{title:'নতুন ভিডিও',aspect_ratio:'9:16',duration_seconds:10,color_palette:{primary:'#0B3D2E',secondary:'#D4AF37',background:'#08130F',text:'#FFFFFF'}},scenes:[{id:1,start:0,end:10,style:'emerald',effects:['geometric','sparkles'],on_screen_text:'এখানে আপনার লেখা',narration:'',transition:'fade'}]}},
 {id:'t-night',title:'রাতের দোয়া',emoji:'🌙',bg:'#1B2A44',json:{project:{title:'রাতের দোয়া',aspect_ratio:'9:16',duration_seconds:10,color_palette:{primary:'#0A1B30',secondary:'#D4AF37',background:'#050A14',text:'#FFFFFF'}},scenes:[{id:1,start:0,end:10,style:'night',camera:'zoom_in',effects:['stars','fireflies'],elements:[{type:'crescent',x:.5,y:.45,size:.18,color:'#FFF2B0',animation:'float',start:.3,end:10}],text:{animation:'blur_in',position:'top'},on_screen_text:'শুভ রাত্রি',narration:'',transition:'fade'}]}}
];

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
#abHome .th .mn{position:absolute;top:6px;right:6px;width:32px;height:32px;border-radius:10px;border:0;background:rgba(0,0,0,.55);color:#fff;font-size:18px}
#abHome .empty{border:2px dashed #28463A;border-radius:16px;padding:18px;text-align:center;color:#9DB5A9;font-size:15px}
#abHome .nav{display:flex;border-top:1px solid #1B3A2E;background:#0A1A14;padding:6px 10px calc(6px + env(safe-area-inset-bottom,0px))}
#abHome .nav button{flex:1;border:0;background:none;color:#9DB5A9;font-size:15px;padding:10px;border-radius:12px;font-family:inherit}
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
#abSheet button.d{color:#FF8A80}`;
let root,body,sheet;
function build(){
  if(root)return;
  const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
  root=el('div');root.id='abHome';root.hidden=true;document.body.append(root);
  sheet=el('div');sheet.id='abSheet';sheet.hidden=true;document.body.append(sheet);
  sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.hidden=true});
}
function frame(inner,navOn){
  root.replaceChildren();body=el('div','hm-body',null,[inner]);root.append(body);
  if(navOn){const nav=el('div','nav');[['home','হোম'],['projects','প্রজেক্ট']].forEach(([k,t])=>{const b=el('button',H.screen===k?'a':'',t);b.type='button';b.addEventListener('click',()=>H.show(k));nav.append(b)});root.append(nav)}
}

/* v15: হোম ছাড়া অন্য স্ক্রিনে ☰-এর জায়গায় ব্যাক বাটন — হোম স্ক্রিনে ফেরে */
function backBtn(){const b=el('button','gear','←');b.type='button';b.setAttribute('aria-label','ফিরে যান');b.addEventListener('click',()=>H.show('home'));return b}
function topBack(){return el('div','top',null,[backBtn()])}

/* ---------- কার্ড ---------- */
function thumb(p,isTpl){
  const b=el('button','th');b.type='button';
  const pv=el('div','p',isTpl?p.emoji||'🎬':(p.thumb?'':'🎬'));
  if(isTpl)pv.style.background=p.bg||'#17302A';else if(p.thumb)pv.style.backgroundImage='url('+p.thumb+')';else pv.style.background='#17302A';
  b.append(pv,el('div','n',p.title||'নামহীন'),el('div','d',isTpl?'টেমপ্লেট':ago(p.updated)));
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

/* ---------- স্ক্রিন ---------- */
function homeScreen(){
  const all=list(),projects=all.filter(p=>!p.userTpl),tpls=H.templates.concat(all.filter(p=>p.userTpl));
  const w=el('div');
  const menu=el('button','gear','☰');menu.type='button';menu.setAttribute('aria-label','মেনু');menu.addEventListener('click',()=>{H.hooks.openMenu&&H.hooks.openMenu()}); /* v15: হোমে ☰ (আগে ⚙ গিয়ার ছিল — Settings আর ওখান দিয়ে খুলবে না, শুধু ☰ মেনুর ভিতরে) */
  w.append(el('div','top',null,[el('div',null,null,[el('h2',null,projects.length?'আবার স্বাগতম':'স্বাগতম'),el('div','mut',projects.length?'কোথা থেকে শুরু করবেন?':'আজ কী বানাবেন?')]),menu]));
  const np=el('button','newp','＋ নিউ প্রজেক্ট');np.type='button';np.append(el('small',null,'Claude-এর JSON পেস্ট করে শুরু করুন'));np.addEventListener('click',()=>H.newProject());w.append(np);
  const s1=el('div','sec',null,[el('span',null,'আগের প্রজেক্ট')]);
  if(projects.length>4){const m=el('button',null,'সবগুলো ›');m.type='button';m.addEventListener('click',()=>H.show('projects'));s1.append(m)}
  w.append(s1);
  if(projects.length){const g=el('div','grid');projects.slice(0,4).forEach(p=>g.append(thumb(p)));w.append(g)}
  else w.append(el('div','empty',null,[document.createTextNode('এখনো কোনো প্রজেক্ট নেই'),document.createElement('br'),document.createTextNode('প্রথম ভিডিও বানালে এখানে জমা হবে')]));
  w.append(el('div','sec',null,[el('span',null,'টেমপ্লেট')]));
  const g2=el('div','grid');tpls.forEach(t=>g2.append(thumb(t,true)));w.append(g2);
  frame(w,true);
}
function projectsScreen(){
  const projects=list().filter(p=>!p.userTpl),w=el('div');
  w.append(topBack(),el('h2',null,'সব প্রজেক্ট'),el('div','mut',bnCount(projects.length)));
  if(projects.length){const g=el('div','grid');g.style.marginTop='16px';projects.forEach(p=>g.append(thumb(p)));w.append(g)}
  else w.append(el('div','empty','এখনো কোনো প্রজেক্ট নেই'));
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
  if(k==='home')homeScreen();else if(k==='projects')projectsScreen();else if(k==='intro')introScreen(0);else if(k==='activated')activatedScreen(H.info);
};
H.hide=()=>{if(root)root.hidden=true};
H.newProject=function(){H.cur=null;H.hide();H.hooks.newProject&&H.hooks.newProject()};
H.open=function(id){const p=get(id);if(!p)return;H.cur=id;H.hide();try{H.hooks.load&&H.hooks.load(JSON.parse(p.json))}catch{say('প্রজেক্ট খোলা যায়নি')}};
H.useTemplate=function(t){const json=t.json&&typeof t.json==='object'?t.json:(()=>{try{return JSON.parse(t.json)}catch{return null}})();
  if(!json)return;const id=uid();put({id,title:(json.project&&json.project.title)||t.title,json:JSON.stringify(json),updated:Date.now(),thumb:''});H.cur=id;H.hide();H.hooks.load&&H.hooks.load(JSON.parse(JSON.stringify(json)))};
/* অ্যাপ থেকে প্রতিটি পরিবর্তনে ডাকুন: AB.home.onChange(প্রজেক্ট অবজেক্ট) — নিজে ০.৮ সেকেন্ড অপেক্ষা করে সেভ করে */
let tm=null;
H.onChange=function(obj){clearTimeout(tm);tm=setTimeout(()=>{
  try{if(!obj||!Array.isArray(obj.scenes))return;
    const old=H.cur&&get(H.cur),id=H.cur||(H.cur=uid()),tb=H.hooks.thumb?H.hooks.thumb():'';
    put({id,title:(obj.project&&obj.project.title)||'নামহীন',json:JSON.stringify(obj),updated:Date.now(),thumb:tb||(old&&old.thumb)||'',userTpl:false});
  }catch{}},800)};
/* ছোট থাম্বনেইল: H.thumbFrom(canvas) */
H.thumbFrom=function(cv){try{const c=document.createElement('canvas'),k=240/Math.max(cv.width,cv.height);c.width=Math.max(1,Math.round(cv.width*k));c.height=Math.max(1,Math.round(cv.height*k));c.getContext('2d').drawImage(cv,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.6)}catch{return''}};
/* লাইসেন্স */
H.afterActivate=function(info){H.info=info;H.justActivated=true};
H.onUnlock=function(){build();if(H.justActivated){H.justActivated=false;H.show('activated')}else if(!ls.get(INTRO,false)&&!list().length&&false){H.show('intro')}else H.show('home')};
H.init=function(hooks){H.hooks=hooks||{};build()};
})();
