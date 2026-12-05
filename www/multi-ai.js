/* Multi-AI Workspace (ধাপ ৩–৬) — স্বাধীন মডিউল।
   বিদ্যমান provider registry/key/Test/native HTTP পুনঃব্যবহার করে; ভিডিও-এজেন্ট
   chat/storage ছোঁয় না। G0DM0D3-এর কোড ব্যবহার করা হয়নি। */
(()=>{
'use strict';
const AB=window.AB=window.AB||{};
const CONV_KEY='abng-mai-conv-v1';
const PREF_KEY='abng-mai-prefs-v1';
const ARENA_KEY='abng-mai-arena-v1';
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const ls={
  get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch{return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
};
function el(tag,cls,text,children){
  const e=document.createElement(tag);
  if(cls)e.className=cls;
  if(text!=null)e.textContent=text;
  (children||[]).forEach(c=>c&&e.append(c));
  return e;
}
function btn(text,action,cls){
  const b=el('button',cls||'mai-btn',text);b.type='button';
  if(action)b.setAttribute('data-action',action);
  return b;
}
const api=()=>window.__AB||{};
let root=null,body=null,statusEl=null,confirmBox=null;
let tab='chat';
let prefs=loadPrefs();
let convState=loadConvs();
let arena=loadArena();
let chatController=null;
let arenaControllers=[];
let arenaRunning=false;
let pendingConfirm=null;

function loadPrefs(){
  const p=ls.get(PREF_KEY,{})||{};
  return{
    favorites:Array.isArray(p.favorites)?p.favorites:[],
    defaultSel:typeof p.defaultSel==='string'?p.defaultSel:null,
    meta:(p.meta&&typeof p.meta==='object')?p.meta:{},
    arenaSel:Array.isArray(p.arenaSel)?p.arenaSel:[],
    reviewerSel:typeof p.reviewerSel==='string'?p.reviewerSel:null,
    preset:p.preset==='multi'?'multi':'classic',
    concurrency:[1,2,3,4,5].includes(+p.concurrency)?+p.concurrency:3
  };
}
function savePrefs(){return ls.set(PREF_KEY,prefs)}
function loadConvs(){
  const s=ls.get(CONV_KEY,{})||{};
  const conversations=Array.isArray(s.conversations)?s.conversations.filter(c=>c&&c.id&&Array.isArray(c.messages)):[];
  return{conversations,activeId:typeof s.activeId==='string'?s.activeId:(conversations[0]&&conversations[0].id)||null};
}
function saveConvs(){
  /* object reference বদলানো নয়: চলমান chat closure একই conversation ধরে রাখে */
  if(convState.conversations.length>30)convState.conversations.length=30;
  convState.conversations.forEach(c=>{
    if(!Array.isArray(c.messages))c.messages=[];
    if(c.messages.length>100)c.messages.splice(0,c.messages.length-100);
  });
  return ls.set(CONV_KEY,convState);
}
function loadArena(){
  const a=ls.get(ARENA_KEY,null);
  if(a&&typeof a==='object'&&Array.isArray(a.results))return a;
  return{prompt:'',results:[],preferred:null,review:'',consolidated:'',evaluator:null,at:0};
}
function saveArena(){return ls.set(ARENA_KEY,arena)}
function selId(provider,model){return encodeURIComponent(provider)+'|'+encodeURIComponent(model||'')}
function parseSel(id){
  const p=String(id||'').split('|');
  if(p.length<2)return null;
  try{return{provider:decodeURIComponent(p[0]),model:decodeURIComponent(p.slice(1).join('|'))}}catch{return null}
}
function paidInfo(def,model){
  const m=String(model||'');
  if(def&&def.paid)return{paid:true,known:true,label:'পেইড',reason:'পেইড provider'};
  if(def&&def.id==='openrouter'){
    if(/:free$/i.test(m))return{paid:false,known:true,label:'ফ্রি',reason:':free মডেল'};
    return{paid:true,known:false,label:'খরচ নিশ্চিত নয়',reason:'OpenRouter-এর এই মডেল :free নয়'};
  }
  if(def&&(def.id==='aihubmix'||def.id==='agentrouter')){
    if(/:free$/i.test(m)||/free/i.test(m))return{paid:false,known:true,label:'ফ্রি',reason:'ফ্রি মডেল'};
    return{paid:true,known:false,label:'খরচ নিশ্চিত নয়',reason:'এই মডেল ফ্রি কি না provider নিশ্চিত করেনি'};
  }
  return{paid:false,known:true,label:'ফ্রি',reason:'ফ্রি provider/মডেল'};
}
function entries(){
  const A=api();
  if(!A.loadPv||!A.PV_DEFS)return[];
  const pv=A.loadPv();
  const out=[];
  A.PV_DEFS.forEach(def=>{
    if(def.keyless||!def.base)return; /* Firebase Gemini চালু বলে দেখানো নয় */
    const keys=(pv.keys&&pv.keys[def.id])||[];
    if(!keys.length)return;
    const models=[];
    const add=m=>{m=String(m||'').trim();if(m&&!models.includes(m))models.push(m)};
    add(pv.models&&pv.models[def.id]);
    keys.forEach(k=>(((pv.keyModels||{})[k])||[]).forEach(add));
    if(!models.length)add(def.model);
    models.forEach(model=>{
      const id=selId(def.id,model);
      out.push({
        id,provider:def.id,label:def.label,model,keyCount:keys.length,
        paid:paidInfo(def,model),favorite:prefs.favorites.includes(id),
        isDefault:prefs.defaultSel===id,meta:prefs.meta[def.id+'|'+model]||null
      });
    });
  });
  return out;
}
function entryById(id){return entries().find(e=>e.id===id)||null}
function defaultEntry(){
  const list=entries();
  return list.find(e=>e.id===prefs.defaultSel)||list.find(e=>!e.paid.paid&&e.paid.known)||list[0]||null;
}
function keyFor(provider){
  const A=api();const pv=A.loadPv();
  const keys=(pv.keys&&pv.keys[provider])||[];
  const bad=(pv.bad&&pv.bad[provider])||[];
  return keys.find(k=>!bad.includes(k))||keys[0]||'';
}
function activeConv(create){
  let c=convState.conversations.find(x=>x.id===convState.activeId)||convState.conversations[0]||null;
  if(!c&&create){
    const d=defaultEntry();
    c={id:uid(),title:'নতুন কথোপকথন',sel:d?d.id:null,messages:[],created:Date.now(),updated:Date.now()};
    convState.conversations.unshift(c);convState.activeId=c.id;saveConvs();
  }
  if(c)convState.activeId=c.id;
  return c;
}
function setStatus(text,isError){
  if(!statusEl)return;
  statusEl.textContent=text||'';
  statusEl.className='mai-status'+(isError?' err':'');
}
async function copyText(text,button){
  const old=button?button.textContent:'';
  let ok=false;
  try{await navigator.clipboard.writeText(text);ok=true}catch{
    try{
      const ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;opacity:0';
      document.body.append(ta);ta.select();ok=document.execCommand('copy');ta.remove();
    }catch{ok=false}
  }
  if(button){button.textContent=ok?'কপি হয়েছে ✓':'কপি হয়নি';setTimeout(()=>{button.textContent=old},1800)}
  return ok;
}
function askPaidConfirm(items,action){
  const names=items.map(e=>e.label+' · '+e.model+' ('+e.paid.label+')').join(', ');
  pendingConfirm=action;
  confirmBox.replaceChildren();
  const card=el('div','mai-confirm-card');
  card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');
  card.append(
    el('h3',null,'খরচের নিশ্চিতকরণ'),
    el('p',null,'এই অনুরোধে পেইড বা খরচ-নিশ্চিত-নয় মডেল আছে: '+names+'। নিজে থেকে পেইডে বদলানো হয়নি; চালাতে চাইলে নিশ্চিত করুন।')
  );
  const row=el('div','mai-row');
  const yes=btn('জেনে চালাও','multiAi.paid.confirm','mai-btn primary');
  const no=btn('বাতিল','multiAi.paid.cancel');
  yes.addEventListener('click',()=>{const fn=pendingConfirm;pendingConfirm=null;confirmBox.hidden=true;if(fn)fn()});
  no.addEventListener('click',()=>{pendingConfirm=null;confirmBox.hidden=true;setStatus('বাতিল করা হয়েছে')});
  row.append(yes,no);card.append(row);confirmBox.append(card);confirmBox.hidden=false;
  yes.focus();
}
function guardPaid(selected,action){
  const risky=selected.filter(e=>e&&e.paid&&e.paid.paid);
  if(risky.length)askPaidConfirm(risky,action);
  else action();
}
function errorReason(err){
  if(err&&err.code==='cancelled')return'বন্ধ করা হয়েছে';
  try{return api().pvClassify(err).reason}catch{return'অনুরোধ ব্যর্থ হয়েছে'}
}
async function callEntry(entry,messages,signal){
  const key=keyFor(entry.provider);
  if(!key)throw new Error('key নেই');
  return api().pvChatTextMsgs(entry.provider,key,entry.model,messages,false,signal);
}

const CSS=`
#abMultiAi{position:fixed;inset:0;z-index:46;background:#08130F;color:#E7F0EB;font-family:"Hind Siliguri",system-ui,sans-serif;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top,0px)}
#abMultiAi[hidden]{display:none}
#abMultiAi *{box-sizing:border-box}
.mai-top{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #26392F;background:#0A1712}
.mai-top h2{font-size:19px;margin:0;color:#D4AF37;flex:1;min-width:0}
.mai-icon{width:40px;height:40px;border-radius:12px;border:1px solid #28463A;background:#10271F;color:#fff;font-size:19px;cursor:pointer}
.mai-tabs{display:flex;gap:8px;overflow-x:auto;padding:10px 14px;border-bottom:1px solid #26392F;background:#0A1712}
.mai-tab{flex:0 0 auto;border:1px solid #28463A;background:#10271F;color:#E7F0EB;border-radius:999px;padding:8px 13px;font-family:inherit;cursor:pointer}
.mai-tab.a{background:#D4AF37;color:#17130A;border-color:#D4AF37;font-weight:700}
.mai-body{flex:1;overflow:auto;padding:14px;max-width:980px;width:100%;margin:0 auto}
.mai-status{min-height:22px;color:#9DB5A9;font-size:14px;margin:0 0 10px}
.mai-status.err{color:#FF8A7A}
.mai-card{border:1px solid #26392F;background:#111D18;border-radius:16px;padding:14px;margin:0 0 12px}
.mai-card h3,.mai-card h4{margin:0 0 8px;color:#fff}
.mai-muted{color:#9DB5A9;font-size:14px;line-height:1.55}
.mai-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.mai-row>*{min-width:0}
.mai-btn{border:1px solid #28463A;background:#10271F;color:#E7F0EB;border-radius:12px;padding:9px 12px;font-family:inherit;cursor:pointer}
.mai-btn.primary{background:#D4AF37;color:#17130A;border-color:#D4AF37;font-weight:700}
.mai-btn:disabled{opacity:.55;cursor:default}
.mai-input,.mai-select,.mai-textarea{width:100%;border:1px solid #28463A;background:#0D2018;color:#fff;border-radius:12px;padding:11px 12px;font-family:inherit;font-size:16px}
.mai-textarea{min-height:92px;resize:vertical;line-height:1.5}
.mai-field{margin:0 0 12px}.mai-field label{display:block;color:#C8D8CF;font-size:14px;margin:0 0 6px}
.mai-grid{display:grid;grid-template-columns:1fr;gap:12px}
@media(min-width:720px){.mai-grid{grid-template-columns:1fr 1fr}}
.mai-msg{border:1px solid #26392F;border-radius:16px;padding:12px;margin:0 0 10px;background:#0D2018;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6}
.mai-msg.user{background:#17302A;border-color:#315C4B}
.mai-msg .who{font-size:13px;color:#D4AF37;margin-bottom:6px;white-space:normal}
.mai-pill{display:inline-block;border:1px solid #315C4B;border-radius:999px;padding:2px 8px;font-size:12px;color:#C8D8CF;margin:2px 4px 2px 0}
.mai-pill.paid{border-color:#D4AF37;color:#D4AF37}
.mai-check{display:flex;gap:10px;align-items:flex-start;border:1px solid #26392F;background:#0D2018;border-radius:14px;padding:11px;margin:0 0 8px}
.mai-check input{width:20px;height:20px;accent-color:#D4AF37;flex:0 0 auto}
.mai-compare{display:flex;gap:12px;overflow-x:auto;padding-bottom:8px}
.mai-compare .mai-card{flex:0 0 min(86vw,340px);margin:0}
.mai-answer{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6;max-height:46vh;overflow:auto}
.mai-confirm{position:absolute;inset:0;z-index:5;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;padding:18px}
.mai-confirm[hidden]{display:none}
.mai-confirm-card{max-width:520px;width:100%;background:#111D18;border:1px solid #D4AF37;border-radius:18px;padding:18px;line-height:1.6}
.mai-confirm-card h3{color:#D4AF37;margin-top:0}
`;
function build(){
  if(root)return;
  const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
  root=el('section');root.id='abMultiAi';root.hidden=true;root.setAttribute('aria-label','Multi-AI Workspace');
  const top=el('div','mai-top');
  const back=btn('←','multiAi.back','mai-icon');back.setAttribute('aria-label','ফিরে যান');
  back.addEventListener('click',()=>{if(AB.nav)AB.nav.back();else close()});
  top.append(back,el('h2',null,'Multi-AI Workspace'));
  const tabs=el('nav','mai-tabs');
  [['chat','AI Chat'],['models','Model Explorer'],['arena','Arena'],['compare','Comparison']].forEach(([id,label])=>{
    const b=btn(label,'multiAi.tab.'+id,'mai-tab');b.dataset.maiTab=id;
    b.addEventListener('click',()=>{tab=id;render()});
    tabs.append(b);
  });
  body=el('main','mai-body');
  confirmBox=el('div','mai-confirm');confirmBox.hidden=true;
  root.append(top,tabs,body,confirmBox);
  document.body.append(root);
}
function noEntriesCard(){
  const card=el('div','mai-card');
  card.append(el('h3',null,'কোনো AI provider যুক্ত নেই'),
    el('p','mai-muted','Settings → AI প্রোভাইডার-এ key বসিয়ে টেস্ট করুন। Firebase Gemini এখানে চালু বলে দেখানো হয় না।'));
  const go=btn('AI প্রোভাইডার সেটিংস','multiAi.openProviderSettings','mai-btn primary');
  go.addEventListener('click',()=>{
    close();
    if(AB.home){if(AB.home.hooks.openTab)AB.home.hooks.openTab('tabG','pvProvider');AB.home.hide()}
  });
  card.append(go);
  return card;
}
function entrySelect(id,selectedId,action){
  const sel=el('select','mai-select');sel.id=id;sel.setAttribute('data-action',action);
  const groups={};
  entries().forEach(e=>{(groups[e.provider]=groups[e.provider]||[]).push(e)});
  Object.keys(groups).forEach(provider=>{
    const g=document.createElement('optgroup');g.label=groups[provider][0].label;
    groups[provider].forEach(e=>{
      const o=el('option',null,e.model+' · '+e.paid.label);o.value=e.id;
      if(e.id===selectedId)o.selected=true;
      g.append(o);
    });
    sel.append(g);
  });
  return sel;
}
function render(){
  if(!root||root.hidden)return;
  root.querySelectorAll('[data-mai-tab]').forEach(b=>b.classList.toggle('a',b.dataset.maiTab===tab));
  body.replaceChildren();
  statusEl=el('p','mai-status');statusEl.setAttribute('role','status');statusEl.setAttribute('aria-live','polite');
  body.append(statusEl);
  if(tab==='chat')renderChat();
  else if(tab==='models')renderModels();
  else if(tab==='arena')renderArena();
  else renderCompare();
}
function renderChat(){
  const list=entries();
  if(!list.length){body.append(noEntriesCard());return}
  const conv=activeConv(true);
  let selected=entryById(conv.sel)||defaultEntry();
  if(selected&&conv.sel!==selected.id){conv.sel=selected.id;saveConvs()}

  const head=el('div','mai-card');
  const convRow=el('div','mai-row');
  const convSel=el('select','mai-select');convSel.id='maiConvSelect';convSel.setAttribute('data-action','multiAi.chat.conversation');
  convSel.style.flex='1 1 180px';
  convState.conversations.forEach(c=>{
    const o=el('option',null,c.title||'নামহীন');o.value=c.id;if(c.id===conv.id)o.selected=true;convSel.append(o);
  });
  convSel.addEventListener('change',()=>{convState.activeId=convSel.value;saveConvs();render()});
  const newBtn=btn('নতুন','multiAi.chat.new');
  newBtn.addEventListener('click',()=>{
    const d=defaultEntry();
    const c={id:uid(),title:'নতুন কথোপকথন',sel:d?d.id:null,messages:[],created:Date.now(),updated:Date.now()};
    convState.conversations.unshift(c);convState.activeId=c.id;saveConvs();render();
  });
  convRow.append(convSel,newBtn);head.append(convRow);

  const title=el('input','mai-input');title.id='maiConvTitle';title.value=conv.title||'';title.setAttribute('aria-label','কথোপকথনের নাম');
  title.setAttribute('data-action','multiAi.chat.rename');title.style.marginTop='10px';
  title.addEventListener('change',()=>{conv.title=title.value.trim()||'নামহীন';conv.updated=Date.now();saveConvs();render()});
  head.append(title);

  const f=el('div','mai-field');f.style.marginTop='12px';
  f.append(el('label',null,'Provider / model (ডিফল্ট ফ্রি-only)'));
  const sel=entrySelect('maiChatModel',selected&&selected.id,'multiAi.chat.model');
  sel.addEventListener('change',()=>{conv.sel=sel.value;conv.updated=Date.now();saveConvs();render()});
  f.append(sel);head.append(f);
  if(selected)head.append(el('p','mai-muted',selected.label+' · '+selected.model+' · '+selected.paid.label+' — '+selected.paid.reason));
  body.append(head);

  const msgs=el('div');msgs.id='maiMessages';
  if(!conv.messages.length)msgs.append(el('div','mai-card',null,[el('p','mai-muted','নিচে প্রশ্ন লিখুন। উত্তর এই কথোপকথনেই সেভ থাকবে।')]));
  conv.messages.forEach((m,i)=>{
    const box=el('article','mai-msg '+(m.role==='user'?'user':'assistant'));
    box.append(el('div','who',m.role==='user'?'আপনি':(m.providerLabel||'AI')+(m.model?' · '+m.model:'')));
    box.append(el('div',null,m.content||''));
    if(m.role==='assistant'){
      const cp=btn('কপি','multiAi.chat.copy.'+i);cp.style.marginTop='8px';
      cp.addEventListener('click',()=>copyText(m.content||'',cp));
      box.append(cp);
    }
    msgs.append(box);
  });
  body.append(msgs);

  const form=el('div','mai-card');
  const input=el('textarea','mai-textarea');input.id='maiChatInput';input.placeholder='আপনার প্রশ্ন লিখুন…';
  input.setAttribute('data-action','multiAi.chat.input');
  const row=el('div','mai-row');row.style.marginTop='10px';
  const send=btn('পাঠান','multiAi.chat.send','mai-btn primary');
  const stop=btn('বন্ধ করুন','multiAi.chat.stop');stop.disabled=!chatController;
  const regen=btn('আবার উত্তর','multiAi.chat.regenerate');
  const del=btn('কথোপকথন মুছুন','multiAi.chat.delete');
  let armed=false;
  del.addEventListener('click',()=>{
    if(!armed){armed=true;del.textContent='নিশ্চিত? আবার চাপুন';return}
    convState.conversations=convState.conversations.filter(c=>c.id!==conv.id);
    convState.activeId=convState.conversations[0]?convState.conversations[0].id:null;
    saveConvs();render();
  });
  stop.addEventListener('click',()=>{if(chatController)chatController.abort()});
  send.addEventListener('click',()=>{
    const text=input.value.trim();if(!text){setStatus('আগে প্রশ্ন লিখুন',true);return}
    const entry=entryById(conv.sel)||defaultEntry();if(!entry)return;
    guardPaid([entry],()=>sendChat(conv,entry,text));
  });
  regen.addEventListener('click',()=>{
    const lastUser=[...conv.messages].reverse().find(m=>m.role==='user');
    if(!lastUser){setStatus('আবার উত্তরের জন্য আগের প্রশ্ন নেই',true);return}
    const entry=entryById(conv.sel)||defaultEntry();if(!entry)return;
    guardPaid([entry],()=>{
      if(conv.messages.length&&conv.messages[conv.messages.length-1].role==='assistant')conv.messages.pop();
      sendChat(conv,entry,null);
    });
  });
  row.append(send,stop,regen,del);
  form.append(input,row);
  body.append(form);
}
async function sendChat(conv,entry,newText){
  if(chatController){setStatus('একটা উত্তর আসছে — আগে বন্ধ করুন বা অপেক্ষা করুন',true);return}
  if(newText!=null){
    conv.messages.push({role:'user',content:newText,at:Date.now()});
    if(conv.title==='নতুন কথোপকথন')conv.title=newText.slice(0,42);
  }
  conv.updated=Date.now();saveConvs();render();
  setStatus(entry.label+' উত্তর দিচ্ছে…');
  chatController=new AbortController();
  renderStopState();
  try{
    const messages=conv.messages.map(m=>({role:m.role,content:m.content}));
    const text=await callEntry(entry,messages,chatController.signal);
    conv.messages.push({role:'assistant',content:text,provider:entry.provider,providerLabel:entry.label,model:entry.model,at:Date.now()});
    conv.updated=Date.now();saveConvs();
    chatController=null;render();setStatus('উত্তর এসেছে ✓');
  }catch(err){
    chatController=null;render();
    setStatus(errorReason(err),err&&err.code!=='cancelled');
  }
}
function renderStopState(){
  const stop=root&&root.querySelector('[data-action="multiAi.chat.stop"]');
  if(stop)stop.disabled=!chatController;
}
function metaText(meta){
  if(!meta)return'তথ্য নেই';
  const parts=[];
  if(meta.context)parts.push('Context: '+bn(meta.context));
  if(meta.description)parts.push(String(meta.description));
  if(meta.pricing)parts.push('দাম (provider দিয়েছে): '+(typeof meta.pricing==='string'?meta.pricing:JSON.stringify(meta.pricing)));
  if(meta.capabilities)parts.push('Capability: '+(typeof meta.capabilities==='string'?meta.capabilities:JSON.stringify(meta.capabilities)));
  return parts.length?parts.join(' · '):'তথ্য নেই';
}
async function refreshProvider(provider){
  const A=api();const pv=A.loadPv();
  const keys=(pv.keys&&pv.keys[provider])||[];
  if(!keys.length){setStatus('এই provider-এ key নেই',true);return null}
  const key=keyFor(provider);
  setStatus('মডেল তালিকা আনা হচ্ছে…');
  const res=await A.pvTestKey(provider,key,pv.models&&pv.models[provider]);
  const pv2=A.loadPv();
  pv2.keyTests=pv2.keyTests||{};pv2.keyModels=pv2.keyModels||{};pv2.bad=pv2.bad||{};
  pv2.keyTests[key]={ok:res.ok,reason:res.reason,at:res.at};
  if(res.ok&&Array.isArray(res.models)&&res.models.length)pv2.keyModels[key]=res.models;
  if(res.ok)pv2.bad[provider]=(pv2.bad[provider]||[]).filter(k=>k!==key);
  else if(res.status===401&&!(pv2.bad[provider]||[]).includes(key))pv2.bad[provider]=[...(pv2.bad[provider]||[]),key];
  A.savePv(pv2);
  if(Array.isArray(res.modelDetails)){
    res.modelDetails.forEach(d=>{if(d&&d.id)prefs.meta[provider+'|'+d.id]=d});
    savePrefs();
  }
  render();
  setStatus(res.ok?'মডেল তালিকা হালনাগাদ হয়েছে ✓':'হালনাগাদ হয়নি: '+(res.reason||'কারণ জানা যায়নি'),!res.ok);
  return res;
}
function renderModels(){
  const list=entries();
  if(!list.length){body.append(noEntriesCard());return}
  const controls=el('div','mai-card');
  const search=el('input','mai-input');search.id='maiModelSearch';search.type='search';search.placeholder='মডেল খুঁজুন…';
  search.setAttribute('data-action','multiAi.models.search');
  const filter=el('select','mai-select');filter.id='maiModelProviderFilter';filter.setAttribute('data-action','multiAi.models.filter');
  filter.style.marginTop='10px';
  const all=el('option',null,'সব provider');all.value='';filter.append(all);
  [...new Set(list.map(e=>e.provider))].forEach(provider=>{
    const e=list.find(x=>x.provider===provider);const o=el('option',null,e.label);o.value=provider;filter.append(o);
  });
  const favLabel=el('label','mai-check');
  const favOnly=el('input');favOnly.type='checkbox';favOnly.id='maiFavOnly';favOnly.setAttribute('data-action','multiAi.models.favoritesOnly');
  favLabel.append(favOnly,el('span',null,'শুধু পছন্দের মডেল'));
  controls.append(search,filter,favLabel);
  body.append(controls);
  const wrap=el('div','mai-grid');wrap.id='maiModelList';body.append(wrap);
  const draw=()=>{
    const q=search.value.trim().toLowerCase();
    const provider=filter.value;
    const rows=list.filter(e=>(!provider||e.provider===provider)&&(!favOnly.checked||e.favorite)&&(!q||(e.label+' '+e.model).toLowerCase().includes(q)));
    wrap.replaceChildren();
    if(!rows.length){wrap.append(el('div','mai-card',null,[el('p','mai-muted','কোনো মডেল মেলেনি')]));return}
    rows.forEach(e=>{
      const card=el('article','mai-card');
      card.append(el('h4',null,e.model));
      const pills=el('div');
      pills.append(el('span','mai-pill',e.label),el('span','mai-pill'+(e.paid.paid?' paid':''),e.paid.label));
      if(e.isDefault)pills.append(el('span','mai-pill','Workspace ডিফল্ট'));
      if(e.favorite)pills.append(el('span','mai-pill','পছন্দের'));
      card.append(pills,el('p','mai-muted',metaText(e.meta)));
      const row=el('div','mai-row');
      const fav=btn(e.favorite?'★ পছন্দের':'☆ পছন্দ','multiAi.models.favorite.'+e.provider+'.'+encodeURIComponent(e.model));
      fav.addEventListener('click',()=>{
        prefs.favorites=e.favorite?prefs.favorites.filter(x=>x!==e.id):[...new Set([...prefs.favorites,e.id])];
        savePrefs();render();
      });
      const def=btn('ডিফল্ট করুন','multiAi.models.default.'+e.provider+'.'+encodeURIComponent(e.model));
      def.addEventListener('click',()=>{prefs.defaultSel=e.id;savePrefs();render();setStatus('Workspace ডিফল্ট বসানো হয়েছে ✓')});
      const use=btn('Chat-এ ব্যবহার','multiAi.models.use.'+e.provider+'.'+encodeURIComponent(e.model));
      use.addEventListener('click',()=>{
        const conv=activeConv(true);conv.sel=e.id;conv.updated=Date.now();saveConvs();tab='chat';render();
      });
      const refresh=btn('তালিকা হালনাগাদ','multiAi.models.refresh.'+e.provider);
      refresh.addEventListener('click',()=>refreshProvider(e.provider));
      row.append(fav,def,use,refresh);card.append(row);wrap.append(card);
    });
  };
  search.addEventListener('input',draw);
  filter.addEventListener('change',draw);
  favOnly.addEventListener('change',draw);
  draw();
}
function arenaLimit(){return prefs.preset==='classic'?3:8}
function renderArena(){
  const list=entries();
  if(!list.length){body.append(noEntriesCard());return}
  const card=el('div','mai-card');
  card.append(el('h3',null,'Multi-Model Arena'),
    el('p','mai-muted','একই প্রশ্ন বাছাই করা মডেলগুলোতে একসাথে যাবে। Classic-এ ২–৩টি, Multi-তে সর্বোচ্চ ৮টি মডেল।'));
  const prompt=el('textarea','mai-textarea');prompt.id='maiArenaPrompt';prompt.placeholder='Arena-র প্রশ্ন লিখুন…';
  prompt.value=arena.prompt||'';prompt.setAttribute('data-action','multiAi.arena.prompt');
  card.append(prompt);
  const controls=el('div','mai-grid');controls.style.marginTop='12px';
  const presetField=el('div','mai-field');presetField.append(el('label',null,'Preset'));
  const preset=el('select','mai-select');preset.id='maiArenaPreset';preset.setAttribute('data-action','multiAi.arena.preset');
  [['classic','Classic (২–৩ মডেল)'],['multi','Multi-Model (সর্বোচ্চ ৮)']].forEach(([v,t])=>{
    const o=el('option',null,t);o.value=v;if(prefs.preset===v)o.selected=true;preset.append(o);
  });
  preset.addEventListener('change',()=>{prefs.preset=preset.value;savePrefs();render()});
  presetField.append(preset);
  const concField=el('div','mai-field');concField.append(el('label',null,'একসাথে সর্বোচ্চ অনুরোধ'));
  const conc=el('select','mai-select');conc.id='maiArenaConcurrency';conc.setAttribute('data-action','multiAi.arena.concurrency');
  [1,2,3,4,5].forEach(n=>{const o=el('option',null,bn(n));o.value=String(n);if(prefs.concurrency===n)o.selected=true;conc.append(o)});
  conc.addEventListener('change',()=>{prefs.concurrency=+conc.value;savePrefs()});
  concField.append(conc);
  controls.append(presetField,concField);card.append(controls);

  const selected=new Set(prefs.arenaSel.filter(id=>list.some(e=>e.id===id)));
  list.forEach(e=>{
    const label=el('label','mai-check');
    const cb=el('input');cb.type='checkbox';cb.checked=selected.has(e.id);
    cb.setAttribute('data-action','multiAi.arena.select.'+e.provider+'.'+encodeURIComponent(e.model));
    cb.addEventListener('change',()=>{
      if(cb.checked){
        if(selected.size>=arenaLimit()){cb.checked=false;setStatus('এই preset-এ সর্বোচ্চ '+bn(arenaLimit())+'টি মডেল',true);return}
        selected.add(e.id);
      }else selected.delete(e.id);
      prefs.arenaSel=[...selected];savePrefs();
    });
    const tx=el('span',null,e.label+' · '+e.model+' · '+e.paid.label);
    label.append(cb,tx);card.append(label);
  });
  const row=el('div','mai-row');
  const run=btn('Arena চালাও','multiAi.arena.run','mai-btn primary');run.disabled=arenaRunning;
  const cancel=btn('সব বন্ধ করুন','multiAi.arena.cancel');cancel.disabled=!arenaRunning;
  cancel.addEventListener('click',()=>arenaControllers.forEach(c=>{try{c.abort()}catch{}}));
  run.addEventListener('click',()=>{
    const text=prompt.value.trim();
    const chosen=[...selected].map(entryById).filter(Boolean);
    if(!text){setStatus('আগে Arena-র প্রশ্ন লিখুন',true);return}
    if(chosen.length<2){setStatus('কমপক্ষে ২টি মডেল বাছুন',true);return}
    if(chosen.length>arenaLimit()){setStatus('এই preset-এ সর্বোচ্চ '+bn(arenaLimit())+'টি মডেল',true);return}
    guardPaid(chosen,()=>runArena(text,chosen));
  });
  row.append(run,cancel);card.append(row);
  body.append(card);
  renderArenaResults();
}
function renderArenaResults(){
  if(!arena.results.length)return;
  const wrap=el('div');wrap.id='maiArenaResults';
  wrap.append(el('h3',null,'Arena ফলাফল'));
  arena.results.forEach((r,i)=>{
    const card=el('article','mai-card');
    card.append(el('h4',null,r.label+' · '+r.model));
    const meta=[];
    if(r.status)meta.push(r.status==='done'?'সম্পূর্ণ':r.status==='error'?'ব্যর্থ':r.status==='cancelled'?'বন্ধ':'চলছে');
    if(typeof r.ms==='number')meta.push(bn((r.ms/1000).toFixed(1))+' সেকেন্ড');
    card.append(el('p','mai-muted',meta.join(' · ')));
    card.append(el('div','mai-answer',r.text||r.error||''));
    const row=el('div','mai-row');row.style.marginTop='10px';
    if(r.text){
      const cp=btn('কপি','multiAi.arena.copy.'+i);
      cp.addEventListener('click',()=>copyText(r.text,cp));row.append(cp);
    }
    if(r.status==='error'||r.status==='cancelled'){
      const retry=btn('আবার চেষ্টা','multiAi.arena.retry.'+i);
      retry.addEventListener('click',()=>{
        const entry=entryById(r.sel);if(!entry){setStatus('এই মডেল এখন যুক্ত নেই',true);return}
        guardPaid([entry],()=>retryArena(i,entry));
      });
      row.append(retry);
    }
    card.append(row);wrap.append(card);
  });
  const go=btn('Comparison দেখুন','multiAi.arena.toCompare','mai-btn primary');
  go.addEventListener('click',()=>{tab='compare';render()});
  wrap.append(go);
  body.append(wrap);
}
async function runOneArena(index,entry,prompt,controller){
  const started=performance.now();
  arena.results[index]={sel:entry.id,provider:entry.provider,label:entry.label,model:entry.model,status:'running',text:'',error:'',ms:null};
  saveArena();if(tab==='arena')render();
  try{
    const text=await callEntry(entry,[{role:'user',content:prompt}],controller.signal);
    arena.results[index]=Object.assign({},arena.results[index],{status:'done',text,error:'',ms:Math.round(performance.now()-started)});
  }catch(err){
    arena.results[index]=Object.assign({},arena.results[index],{
      status:err&&err.code==='cancelled'?'cancelled':'error',text:'',error:errorReason(err),ms:Math.round(performance.now()-started)
    });
  }
  saveArena();if(tab==='arena'||tab==='compare')render();
}
async function runArena(prompt,chosen){
  if(arenaRunning)return;
  arena={prompt,results:chosen.map(e=>({sel:e.id,provider:e.provider,label:e.label,model:e.model,status:'queued',text:'',error:'',ms:null})),
    preferred:null,review:'',consolidated:'',evaluator:null,at:Date.now()};
  saveArena();
  arenaRunning=true;arenaControllers=chosen.map(()=>new AbortController());
  render();setStatus('Arena চলছে…');
  let next=0;
  const workers=Array.from({length:Math.min(prefs.concurrency,chosen.length)},async()=>{
    while(next<chosen.length){
      const i=next++;
      await runOneArena(i,chosen[i],prompt,arenaControllers[i]);
    }
  });
  await Promise.all(workers);
  arenaRunning=false;arenaControllers=[];
  render();
  const done=arena.results.filter(r=>r.status==='done').length;
  setStatus('Arena শেষ: '+bn(done)+'/'+bn(chosen.length)+'টি উত্তর এসেছে',done===0);
}
async function retryArena(index,entry){
  if(arenaRunning){setStatus('Arena চলছে — শেষ হলে আবার চেষ্টা করুন',true);return}
  arenaRunning=true;const controller=new AbortController();arenaControllers=[controller];
  render();setStatus('আবার চেষ্টা চলছে…');
  await runOneArena(index,entry,arena.prompt,controller);
  arenaRunning=false;arenaControllers=[];render();
}
function exportText(){
  const lines=['Multi-AI Workspace — Answer Comparison','প্রশ্ন: '+(arena.prompt||''),''];
  arena.results.forEach((r,i)=>{
    lines.push((i+1)+'. '+r.label+' · '+r.model);
    lines.push(r.text||('ব্যর্থ: '+(r.error||'কারণ জানা যায়নি')));
    if(arena.preferred===r.sel)lines.push('[পছন্দের উত্তর]');
    lines.push('');
  });
  if(arena.review){lines.push('Review ('+(arena.evaluator||'evaluator জানা যায়নি')+'):');lines.push(arena.review);lines.push('')}
  if(arena.consolidated){lines.push('Consolidated answer:');lines.push(arena.consolidated);lines.push('')}
  lines.push('সতর্কতা: AI review/score যাচাই করা সত্য নয়।');
  return lines.join('\n');
}
function renderCompare(){
  const list=entries();
  if(!arena.results.length){
    const card=el('div','mai-card');
    card.append(el('h3',null,'তুলনার উত্তর নেই'),el('p','mai-muted','আগে Arena চালান, তারপর এখানে পাশাপাশি তুলনা হবে।'));
    const go=btn('Arena-তে যান','multiAi.compare.toArena','mai-btn primary');
    go.addEventListener('click',()=>{tab='arena';render()});
    card.append(go);body.append(card);return;
  }
  const head=el('div','mai-card');
  head.append(el('h3',null,'Answer Comparison'),
    el('p','mai-muted','প্রশ্ন: '+(arena.prompt||'')),
    el('p','mai-muted','মূল্যায়নের দিক: সঠিকতা, প্রাসঙ্গিকতা, সম্পূর্ণতা, স্পষ্টতা, নির্দেশ মানা ও যুক্তির মান। AI review/score যাচাই করা সত্য নয়।'));
  body.append(head);
  const wrap=el('div','mai-compare');wrap.id='maiCompareList';
  arena.results.forEach((r,i)=>{
    const card=el('article','mai-card');
    card.append(el('h4',null,r.label+' · '+r.model));
    if(typeof r.ms==='number')card.append(el('p','mai-muted',bn((r.ms/1000).toFixed(1))+' সেকেন্ড'));
    card.append(el('div','mai-answer',r.text||('ব্যর্থ: '+(r.error||'কারণ জানা যায়নি'))));
    const row=el('div','mai-row');row.style.marginTop='10px';
    const pref=btn(arena.preferred===r.sel?'✓ পছন্দের':'পছন্দ করুন','multiAi.compare.prefer.'+i,arena.preferred===r.sel?'mai-btn primary':'mai-btn');
    pref.addEventListener('click',()=>{arena.preferred=r.sel;saveArena();render()});
    row.append(pref);
    if(r.text){
      const cp=btn('কপি','multiAi.compare.copy.'+i);
      cp.addEventListener('click',()=>copyText(r.text,cp));row.append(cp);
    }
    card.append(row);wrap.append(card);
  });
  body.append(wrap);

  const reviewCard=el('div','mai-card');
  reviewCard.append(el('h3',null,'Review ও consolidated উত্তর'));
  if(!list.length){
    reviewCard.append(el('p','mai-muted','Reviewer model যুক্ত নেই।'));
  }else{
    const selected=entryById(prefs.reviewerSel)||defaultEntry();
    const f=el('div','mai-field');f.append(el('label',null,'Reviewer model'));
    const sel=entrySelect('maiReviewerModel',selected&&selected.id,'multiAi.compare.reviewer');
    sel.addEventListener('change',()=>{prefs.reviewerSel=sel.value;savePrefs();render()});
    f.append(sel);reviewCard.append(f);
    const run=btn('Review বানাও','multiAi.compare.review','mai-btn primary');
    run.addEventListener('click',()=>{
      const entry=entryById(sel.value);if(!entry)return;
      guardPaid([entry],()=>runReview(entry));
    });
    reviewCard.append(run);
  }
  if(arena.review||arena.consolidated){
    reviewCard.append(el('p','mai-muted','Evaluator: '+(arena.evaluator||'জানা যায়নি')+' — AI review/score যাচাই করা সত্য নয়।'));
    if(arena.review)reviewCard.append(el('h4',null,'Review'),el('div','mai-answer',arena.review));
    if(arena.consolidated)reviewCard.append(el('h4',null,'Consolidated উত্তর'),el('div','mai-answer',arena.consolidated));
  }
  const row=el('div','mai-row');row.style.marginTop='12px';
  const exp=btn('Text export','multiAi.compare.export');
  exp.addEventListener('click',()=>{
    const blob=new Blob([exportText()],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');
    a.href=url;a.download='multi-ai-comparison.txt';document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  const cp=btn('Export কপি','multiAi.compare.copyExport');
  cp.addEventListener('click',()=>copyText(exportText(),cp));
  row.append(exp,cp);reviewCard.append(row);
  body.append(reviewCard);
}
async function runReview(entry){
  const answers=arena.results.map((r,i)=>(i+1)+'. '+r.label+' · '+r.model+'\n'+(r.text||('ব্যর্থ: '+(r.error||'')))).join('\n\n');
  const prompt='নিচের প্রশ্নের একাধিক AI উত্তর মূল্যায়ন করুন। দিকগুলো: সঠিকতা ও তথ্যের সমর্থন, প্রাসঙ্গিকতা, সম্পূর্ণতা, স্পষ্টতা, নির্দেশ মানা, যুক্তির মান।\n'+
    'ঠিক এই দুই heading ব্যবহার করুন:\nREVIEW:\n...\nCONSOLIDATED:\n...\n'+
    'Score দিলে সেটি যাচাই করা সত্য নয় বলে উল্লেখ করুন।\n\nপ্রশ্ন: '+arena.prompt+'\n\nউত্তরগুলো:\n'+answers;
  setStatus('Review বানানো হচ্ছে…');
  try{
    const text=await callEntry(entry,[{role:'user',content:prompt}],null);
    const m=String(text).match(/REVIEW:\s*([\s\S]*?)\nCONSOLIDATED:\s*([\s\S]*)$/i);
    arena.review=m?m[1].trim():String(text).trim();
    arena.consolidated=m?m[2].trim():'';
    arena.evaluator=entry.label+' · '+entry.model;
    saveArena();render();setStatus('Review তৈরি ✓');
  }catch(err){
    setStatus(errorReason(err),true);
  }
}
function open(opts){
  build();
  const wasHidden=root.hidden;
  root.hidden=false;
  if(wasHidden&&!(opts&&opts.fromNav)&&AB.nav)AB.nav.push({kind:'multiAi'});
  render();
}
function close(opts){
  if(!root)return;
  root.hidden=true;
  if(confirmBox)confirmBox.hidden=true;
  pendingConfirm=null;
}
AB.multiAi={
  open,close,
  get isOpen(){return !!root&&!root.hidden},
  entries,paidInfo,exportText,refreshProvider,
  setTab(next){tab=next;render()},
  state(){return{tab,conversations:convState.conversations.length,arenaResults:arena.results.length,arenaRunning}}
};
})();
