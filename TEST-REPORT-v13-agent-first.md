# TEST REPORT — v13: এজেন্ট-প্রথম + অডিও ফিক্স

তারিখ: ২০২৬-১২-০৪। ভিত্তি ফাইল: www/index.html ৬৮৬,১২৯ বাইট (v12 + skill-লিংক সরানো + এই কাজ)।
সব টেস্ট Playwright + headless Chromium; প্রোভাইডার কল mocked (window.fetch বদলে দেওয়া), PDF extraction mocked (fake window.pdfjsLib — CDN লোড টেস্টে হয়নি), আসল API key নেই, আসল API কল নেই।

## সারাংশ

| স্যুট | ফল |
|---|---|
| test-agent-first.js (এজেন্ট-প্রথম) | **৩২/৩২ PASS** |
| test-audio-fix.js (অডিও ফিক্স) | **২৩/২৩ PASS** |
| test-regression.js (কনসোলিডেটেড রিগ্রেশন) | **৩৫/৩৫ PASS** |
| Bismillah v1 (দুই স্যুটেই, v11-এর সাথে) | সতর্কতা অভিন্ন + পিক্সেল-অভিন্ন (max diff 0.00) |

## test-agent-first.js — ৩২/৩২

### AFa: সোর্স যাচাই (৬)
- AGENT INPUTS দুই প্রম্পটে (V1+V2 = ২), doc + skill-এ ১ করে ✅
- ডুপ্লিকেট নেই: SRT + TEXT সেকশন ২টা করে হেডার (AGENT INPUTS-এর ভেতরের রেফারেন্সসহ মোট ৪ উল্লেখ), MOTION CRAFT ২ ✅
- skill-লিংক নেই (skillLink/SKILL.md/"Claude Skill" ০) ✅
- সরানো বাক্সের id/key/ফাংশন নেই (srtInput, bSrtMake, textInput, bTextMake, SRT_INPUT_KEY, TEXT_INPUT_KEY, srtMake, textMake) ✅
- ইঞ্জিন আছে: srtBuild, routePastedText, chatRouteSrt, chatPickScheme, chatOnAttachFile, chatExtractPdfText ✅
- অডিও ফিক্স সোর্সে আছে (export dest শর্ত, decode-ফেল বার্তা, optTts অটো-চেক) ✅

### AFb: DOM গঠন (৬)
- চ্যাট সবার উপরে: #aiChat → #aiTopic-এর আগে, #bAi চ্যাটের নিচে ✅
- SRT + লেখা বাক্স DOM-এ নেই ✅
- মেনু: "SRT থেকে ভিডিও" নেই, "AI চ্যাট" আছে ✅
- attach বোতাম + hidden ফাইল ইনপুট (accept-এ .srt/.txt/.pdf) ✅
- লাইভ পেজে skill-লিংক নেই ✅
- মেনুর "AI চ্যাট" চাপলে #aiInput ফোকাস হয় ✅
- (এই সেকশনে page error ০ — AFb-র "no page errors" চেক ✅)

### AFc: চ্যাটে SRT রুটিং (৭)
- SRT পেস্ট: কালার স্কিমের প্রশ্ন, engine এখনো ডাকা হয়নি, প্রোভাইডার কল ০ ✅
- "২" উত্তর: ২ সিনের ভিডিও, palette religious, pending খালি ✅
- থিম আগে বাছা থাকলে (religious): প্রশ্ন ছাড়াই বানায় ✅
- #hex উত্তর (#0B3D2E): primary colour #0B3D2E বসে ✅
- chatPickScheme ইউনিট: ২→religious, ১→tech, hex, সাধারণ লেখা→null, "৩০ সেকেন্ড"→null, "৩ নম্বরটা"→motivation, নাম "ধর্মীয়"→religious ✅
- srtBuild ইউনিট: ok, ২ সিন, palette motivation ✅
- page error ০ ✅
- নোট: প্রথম রানে ৫টা FAIL হয়েছিল — কারণ টেস্টের SRT-র দুই cue-র ফাঁক ছিল ০ সেকেন্ড, তাই srtToProject (v12 item 21-এর নিয়ম: ≤৮ সেকেন্ড + ≤২৪ শব্দ + ফাঁক ≤১.৫ সেকেন্ড হলে cue এক সিনে মেশে) ১ সিন বানিয়েছিল। অ্যাপের বাগ নয় — টেস্টের SRT বদলে ফাঁক ২ সেকেন্ড করা হয়েছে, তারপর ২ সিন আসে।

### AFd: লম্বা লেখা + ফাইল attach (৯)
- লম্বা লেখা: প্রোভাইডার কল ১, মেসেজ "এই লেখা থেকে ভিডিও বানাও" দিয়ে শুরু, পরিকল্পনা আসে ✅
- .txt attach: "[ফাইল: agent-first-note.txt]" বাবল + ফাইলের লেখা প্রোভাইডার মেসেজে ✅
- .srt attach: কালার স্কিমের প্রশ্ন, pending সেট, প্রোভাইডার কল ০ ✅
- .srt attach + "১": palette tech-এ ভিডিও ✅
- ছবি attach: img বাবল + "লোগো হিসেবে বসাও" বোতাম + "ছবিটি দেখেছি" ✅
- লোগো বোতাম: project.logo.image = attached data URL ✅
- চ্যাট হিস্টরি localStorage-এ ছবি ছাড়া সেভ হয় (data:image নেই) ✅
- downscale: ১২০০×৮০০ ছবি → লম্বা দিক ৫১২, বাইট কমে; ছোট ছবি অপরিবর্তিত ✅
- .pdf attach (mocked pdf.js): বের করা লেখা + "[ফাইল: agent-first.pdf]" প্রোভাইডার মেসেজে ✅
- page error ০ ✅

### AFe: Bismillah রিগ্রেশন (২)
- সতর্কতা v11-এর মতোই ✅
- পিক্সেল-অভিন্ন, t=0,5,15,25, max diff 0 ✅

## test-audio-fix.js — ২৩/২৩

### AUa: সোর্স যাচাই (৪)
- এক্সপোর্ট dest শর্তে `||elNarrationPlan(0).length` ✅
- decode-ফেল বার্তা দুই জেনারেটরেই (২ বার) ✅
- optTts অটো-চেক দুই জেনারেটরেই (২ বার) ✅
- সৎ সফল বার্তা আছে, পুরনো "ভয়েস প্রিভিউ চালু করুন" বার্তা নেই ✅

### AUb: ElevenLabs সফল (৪)
- ১ম চাপে খরচ দেখায়, টগল তখনো বন্ধ ✅
- ২য় চাপে true ফেরে, দুই বাফার decode হয়, plan-এ ২ এন্ট্রি ✅
- "ভয়েস প্রিভিউ চালু করা হয়েছে" + #optTts অটো-চেক ✅
- page error ০ ✅

### AUc: দুই সিনেই decode-ফেল (৪)
- false ফেরে, বাফার নেই, plan খালি ✅
- "তৈরি হয়েছে" নেই — "অডিও বানানো যায়নি" ✅
- টগল অটো-চেক হয়নি (বাজানোর মতো কিছু নেই) ✅
- page error ০ ✅

### AUd: মিশ্র — ১ম সিন ok, ২য় সিন decode-ফেল (৩)
- true ফেরে (১ ok), সিন ১-এর বাফার আছে, সিন ২-এর নেই, plan-এ শুধু সিন ১ ✅
- "১টি হয়েছে, ১টি হয়নি" + টগল অটো-চেক ✅
- page error ০ ✅

### AUe: Cartesia (৩)
- সফল: true, বাফার decode, টগল অটো-চেক ✅
- decode-ফেল: false, "তৈরি হয়েছে" নেই, টগল বন্ধ ✅
- page error ০ ✅

### AUf: এক্সপোর্ট শর্তের ইউনিট (৩)
- ন্যারেশন না থাকলে plan খালি ✅
- ন্যারেশন থাকলে plan ১ এন্ট্রি, hasNarration true (নতুন dest শর্ত সত্যি হয়) ✅
- page error ০ ✅
- সীমা: পুরো এক্সপোর্ট (MediaRecorder) টেস্টে চালানো হয়নি — ফোনে যাচাই করতে হবে (মিউজিক ছাড়া প্রজেক্ট এক্সপোর্ট করে ভয়েস আছে কি না)।

### AUg: Bismillah রিগ্রেশন (২)
- সতর্কতা v11-এর মতোই ✅
- পিক্সেল-অভিন্ন, t=0,5,15,25, max diff 0 ✅

## test-regression.js — ৩৫/৩৫
- R1 প্রোভাইডার রোস্টার (১২টা, ক্রম ঠিক) ✅
- R2 ফেলওভার (402 → পরের প্রোভাইডার) ✅
- R3 dots_counter (১০→২০০, পিক্সেল আসে) ✅
- R4 pattern_dissolve ✅
- R5 easing (ease_in/ease_out/linear) ✅
- R6 SRT তৈরি + কপি (হুবহু) ✅
- R7 ElevenLabs Test বোতাম + সবুজ "সক্রিয়" ✅
- R8 APP_VERSION_CODE = ১ (ছোঁয়া হয়নি), কোডে আসল API key নেই ✅

## টেস্টে যা ধরা পড়েনি / ফোনে যাচাই বাকি
- PDF attach-এর আসল CDN লোড (jsDelivr/unpkg) — টেস্টে pdf.js mocked; ফোনে ইন্টারনেট অন রেখে আসল PDF দিয়ে যাচাই করতে হবে। অফলাইন PDF-এর বার্তাটাও ফোনে দেখতে হবে।
- পুরো এক্সপোর্টে ন্যারেশন ঢোকা (AUf শুধু শর্তের ইউনিট) — ফোনে মিউজিক ছাড়া প্রজেক্ট এক্সপোর্ট করে দেখতে হবে।
- Play-র মাঝখানে টগল টিক করলে কাজ হয় না (অডিটের জরুরি ১) — এই ফিক্সের স্কোপের বাইরে; ফোনে দেখতে হবে অটো-অন টগলেই কাজ হয় কি না।
- Foysal-এর রিপোর্ট (~১৩:১০): v12-এ টিক দিলেও আর শোনা যায় না — এই ফিক্সের পর ফোনে নিশ্চিত করতে হবে অডিও আদৌ বাজে কি না (decode-ফেল হলে এখন "তৈরি হয়েছে" না দেখিয়ে ফেইল দেখাবে — সেটাও ফোনে যাচাই দরকার)।
