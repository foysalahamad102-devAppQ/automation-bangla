/* অটোমেশন বাংলা — প্রো লেআউট: ওভারল্যাপ, কাটা লেখা, ফাঁকা বাক্স, ক্যাপশন-দ্বৈত ঠিক করে এবং layout/items থেকে নিজেই জায়গা সাজায় */
(function(g){
'use strict';
const AB=g.AB=g.AB||{};
const num=(v,d)=>(v===null||v===''||v===undefined||!Number.isFinite(+v))?d:+v;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const dimsOf=o=>{const a=(o.project&&o.project.aspect_ratio)||'9:16';return a==='9:16'?[1080,1920]:a==='1:1'?[1080,1080]:a==='4:5'?[1080,1350]:[1920,1080]};
const ostOf=s=>{const x=s.on_screen_text;return x&&typeof x==='object'?{arabic:x.arabic||'',bangla:x.bangla||'',reference:x.reference||''}:{arabic:'',bangla:String(x==null?'':x),reference:''}};
const EMPTY_CARDS=['card','panel','glass','glass_card','box','placeholder','container','tile'];
const FREE=['ripple','burst','sun','cloud'];
const ICONS=['circle','ring','star','star5','crescent','heart','check','book','sun','mosque','lantern','cloud','arrow'];

function zones(o){
  const [W,H]=dimsOf(o),port=H>W,capOn=!(o.captions&&o.captions.enabled===false);
  const z=port?{title:[.10,.34],hero:[.37,.60],caption:[.62,.82]}:{title:[.08,.30],hero:[.33,.64],caption:[.70,.92]};
  if(!capOn)z.hero=[z.hero[0],port?.80:.88];
  return Object.assign({margin:.07,gap:.025,capOn},z,AB.LAYOUT_CFG||{});
}
function box(e,W,H){
  const m=Math.min(W,H),x=num(e.x,.5),y=num(e.y,.5),s=num(e.size,.12);let w,h;
  if(e.type==='text'||e.type==='banner'||e.type==='speech_bubble'){
    const fs=num(e.font_size,e.type==='text'?56:46),n=[...String(e.text||'')].length,pad=e.type==='text'?0:fs*1.8;
    w=(n*fs*.58+pad)*m/1080/W;h=fs*(e.type==='text'?1.5:2)*m/1080/H;
  }else if(e.type==='counter'){const fs=num(e.font_size,110),n=String(num(e.to,100)).length+String(e.suffix||'').length;w=n*fs*.62*m/1080/W;h=fs*(e.label?2.1:1.4)*m/1080/H}
  else if(e.type==='progress_bar'){w=1.8*s*m/W;h=.035}
  else if(e.type==='line'||e.type==='arrow'){w=s*m/W;h=.03}
  else if(e.type==='rect'){w=s*m/W;h=(e.h?num(e.h,.1)*m:s*.6*m)/H}
  else{w=s*m/W;h=s*m/H}
  return{x,y,w,h,x0:x-w/2,x1:x+w/2,y0:y-h/2,y1:y+h/2};
}
const hit=(a,b,gap)=>a.x0<b.x1+gap&&a.x1>b.x0-gap&&a.y0<b.y1+gap&&a.y1>b.y0-gap;
const words=t=>String(t||'').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(Boolean);
function similar(a,b){const A=new Set(words(a)),B=new Set(words(b));if(!A.size||!B.size)return 0;let n=0;A.forEach(w=>{if(B.has(w))n++});return n/(A.size+B.size-n)}

/* layout + items থেকে এলিমেন্ট তৈরি */
function build(s,o,Z,W,H,dur){
  const items=(Array.isArray(s.items)?s.items:[]).slice(0,4).map(it=>typeof it==='string'?{label:it}:it);
  const L=String(s.layout||'');const out=[],m=Math.min(W,H),[h0,h1]=Z.hero,mid=(h0+h1)/2;
  if(L==='big_number'){const c=s.counter||items[0]||{};out.push({_pro:true,type:'counter',x:.5,y:mid,size:.3,from:num(c.from,0),to:num(c.to!=null?c.to:c.value,100),suffix:c.suffix||'',label:c.label||'',font_size:120,color:c.color||'accent',animation:'pop',start:.4,end:dur});return out}
  if(!items.length)return out;
  const n=items.length;
  if(L==='icon_row'){
    const colW=(1-2*Z.margin)/n,wpx=colW*W;
    items.forEach((it,i)=>{
      const sz=Math.min(.17,colW*W/m*.62),cx=Z.margin+colW*(i+.5),hs=sz*m/H;
      const fs0=n>=4?34:40;let fs=fs0;const len=[...String(it.label||'')].length||1;
      while(fs>28&&len*fs*.58*m/1080>wpx*.95)fs-=2;
      const iy=mid-hs*.45;
      out.push({_pro:true,type:ICONS.includes(it.icon)?it.icon:'circle',x:cx,y:iy,size:sz,color:it.color||'secondary',animation:'pop',start:.4+i*.3,end:dur});
      if(it.label)out.push({_pro:true,type:'text',x:cx,y:iy+hs/2+.035,text:String(it.label),font_size:fs,color:it.label_color||'text',animation:'slide_up',start:.6+i*.3,end:dur});
    });
  }else if(L==='list'){
    const rowH=Math.min(.085,(h1-h0)/n),top=mid-rowH*n/2;
    items.forEach((it,i)=>{
      const y=top+rowH*(i+.5),sz=Math.min(.09,rowH*H/m*.75),ix=.2,fs=44,len=[...String(it.label||'')].length,estW=len*fs*.58*m/1080/W;
      out.push({_pro:true,type:ICONS.includes(it.icon)?it.icon:'check',x:ix,y,size:sz,color:it.color||'secondary',animation:'pop',start:.4+i*.35,end:dur});
      if(it.label)out.push({_pro:true,type:'text',x:Math.min(1-Z.margin-estW/2,ix+sz*m/W/2+.05+estW/2),y,text:String(it.label),font_size:fs,color:it.label_color||'text',animation:'slide_right',start:.5+i*.35,end:dur});
    });
  }
  return out;
}

AB.ICONS=ICONS; /* v12 item 28: 13 icons shared with validation */
AB.proLayout=function(o){
  const log=[];AB.lastLayoutReport=log;
  if(!o||!Array.isArray(o.scenes))return o;
  const [W,H]=dimsOf(o),Z=zones(o),M=Z.margin;
  o.scenes.forEach((s,si)=>{
    const dur=Math.max(1,num(s.end,0)-num(s.start,0)||5),tag='দৃশ্য '+(si+1)+': ';
    s.elements=Array.isArray(s.elements)?s.elements.filter(e=>e&&typeof e==='object'):[];
    const ost=ostOf(s),hasTitle=!!(ost.arabic||ost.bangla),hasCap=Z.capOn&&!!s.narration;
    /* ১. ফাঁকা কার্ড বাদ */
    const before=s.elements.length;
    s.elements=s.elements.filter(e=>!(EMPTY_CARDS.includes(String(e.type))&&!e.text));
    if(s.elements.length<before)log.push(tag+(before-s.elements.length)+'টি ফাঁকা বাক্স বাদ দেওয়া হয়েছে');
    /* ২. layout/items থেকে সাজানো (idempotent: আগের _pro এলিমেন্ট সরিয়ে নতুন করে বানানো) */
    s.elements=s.elements.filter(e=>!e._pro);
    if(s.layout&&s.layout!=='title_only'){
      const gen=build(s,o,Z,W,H,dur);
      if(gen.length){s.elements=s.elements.concat(gen);log.push(tag+'"'+s.layout+'" ছকে '+gen.length+'টি এলিমেন্ট সাজানো হয়েছে');
        if(hasTitle){s.text=Object.assign({position:'top'},s.text||{})}}
    }
    s.elements.forEach(e=>{e.start=clamp(num(e.start,0),0,dur-.3);e.end=clamp(num(e.end,dur),e.start+.3,dur);e.size=num(e.size,.12);e.x=num(e.x,.5);e.y=num(e.y,.5)});
    s.elements.forEach((a,i)=>s.elements.forEach((c,j)=>{if(i<j&&Math.abs(a.x-c.x)<.02&&Math.abs(a.y-c.y)<.02){a._grp=c._grp=a._grp||c._grp||('g'+i)}}));
    /* ৩. নিষিদ্ধ ব্যান্ড (শিরোনাম/ক্যাপশন) থেকে হিরো ব্যান্ডে আনা, মার্জিনে আটকানো */
    const [h0,h1]=Z.hero;let moved=0,shrunk=0;
    s.elements.forEach(e=>{
      if(e.free||FREE.includes(e.type)&&e.size>.4)return;
      let b=box(e,W,H);
      const inBand=(hasTitle&&b.y1>Z.title[0]&&b.y0<Z.title[1])||(hasCap&&b.y1>Z.caption[0]&&b.y0<Z.caption[1]);
      if(inBand||b.y0<h0-.0001&&b.y1>h0||b.y1>h1&&b.y0<h1){
        if(b.h>h1-h0){const k=(h1-h0)/b.h*.92;if(e.type==='text'||e.type==='banner'||e.type==='speech_bubble')e.font_size=Math.max(28,Math.round(num(e.font_size,50)*k));else if(e.type==='counter')e.font_size=Math.max(40,Math.round(num(e.font_size,110)*k));else e.size=+(e.size*k).toFixed(3);b=box(e,W,H);shrunk++}
        e.y=+clamp(e.y,h0+b.h/2,h1-b.h/2).toFixed(3);moved++;
      }
      b=box(e,W,H);
      if(b.w>1-2*M){const k=(1-2*M)/b.w;if(e.type==='text'||e.type==='banner'||e.type==='speech_bubble')e.font_size=Math.max(26,Math.round(num(e.font_size,50)*k));else e.size=+(e.size*k).toFixed(3);b=box(e,W,H);shrunk++}
      e.x=+clamp(e.x,M+b.w/2,1-M-b.w/2).toFixed(3);
    });
    if(moved)log.push(tag+moved+'টি এলিমেন্ট লেখা/ক্যাপশনের উপর থেকে সরানো হয়েছে');
    if(shrunk)log.push(tag+shrunk+'টি এলিমেন্ট পর্দায় আঁটানোর জন্য ছোট করা হয়েছে');
    /* ৪. ওভারল্যাপ ছাড়ানো */
    const E=s.elements.filter(e=>!FREE.includes(e.type)&&!e.free);let fixed=0,left=0;
    for(let pass=0;pass<40;pass++){
      let any=false;
      for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){
        const a=E[i],c=E[j];if(a.start>=c.end||c.start>=a.end)continue;
        if(a._grp&&a._grp===c._grp)continue; /* এক কেন্দ্রের জোড়া (যেমন তারার চারপাশে আংটি) ইচ্ছাকৃত */
        const A=box(a,W,H),B=box(c,W,H);if(!hit(A,B,.008))continue;
        any=true;
        const ox=Math.min(A.x1,B.x1)-Math.max(A.x0,B.x0),oy=Math.min(A.y1,B.y1)-Math.max(A.y0,B.y0);
        if(oy<=ox*(H>W?.6:1.2)){ // উপর-নিচে সরাও
          const d=(oy+.012)*(B.y>=A.y?1:-1);c.y=+clamp(c.y+d,h0+B.h/2,h1-B.h/2).toFixed(3);
          if(hit(A,box(c,W,H),.008)){c.x=+clamp(c.x+(B.x>=A.x?1:-1)*(ox+.012),M+B.w/2,1-M-B.w/2).toFixed(3)}
        }else{
          const d=(ox+.012)*(B.x>=A.x?1:-1);c.x=+clamp(c.x+d,M+B.w/2,1-M-B.w/2).toFixed(3);
        }
        fixed++;
      }
      if(!any)break;
      if(pass===39)left=1;
    }
    if(fixed)log.push(tag+'ওভারল্যাপ ঠিক করা হয়েছে ('+fixed+' বার সরানো)');
    if(left)log.push(tag+'সতর্কতা: এই দৃশ্যে এলিমেন্ট বেশি, সব জায়গা মেলেনি — সংখ্যা কমান');
    /* ৫. একসাথে না এসে ধাপে ধাপে আসা */
    const st={};s.elements.forEach(e=>{const k=e.start.toFixed(1);(st[k]=st[k]||[]).push(e)});
    Object.values(st).forEach(arr=>{if(arr.length>1){arr.forEach((e,i)=>{e.start=+clamp(e.start+i*.25,0,dur-.5).toFixed(2);e.end=Math.max(e.end,e.start+.3)})}});
    /* ৬. লেখা ও ক্যাপশন একই কথা হলে ক্যাপশন বন্ধ */
    if(hasTitle&&s.narration&&similar(ost.bangla,s.narration)>=.6){const _tw=new Set(words(ost.bangla)),_nw=words(s.narration);if(_nw.length&&_nw.every(w=>_tw.has(w))){s.show_caption=false;log.push(tag+'লেখা ও ক্যাপশন একই, তাই ক্যাপশন লুকানো হয়েছে')}}
    if(ost.bangla&&[...ost.bangla].length>70)log.push(tag+'সতর্কতা: পর্দার লেখা ৭০ অক্ষরের বেশি, ছোট করুন');
    s.elements.forEach(e=>{delete e._grp});
    if(s.elements.length>7)log.push(tag+'সতর্কতা: ৭টির বেশি এলিমেন্ট ভিড় তৈরি করে');
  });
  return o;
};
})(typeof window!=='undefined'?window:globalThis);
