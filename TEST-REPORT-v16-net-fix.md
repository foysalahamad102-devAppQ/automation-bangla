# TEST REPORT — v16 নেট ফিক্স

টেস্ট ফাইল: `v10-tests/test-net-fix.js` (Playwright + headless Chromium, মোবাইল ভিউপোর্ট ৩৬০×৮০০)।
সব mocked — আসল Firebase/API কল নয়, আসল key কোডে নয়।

## ফল: ৫১/৫১ পাস + কনসোলিডেটেড রিগ্রেশন ৩৫/৩৫ পাস

### N0 — config (২/২)
- CapacitorHttp প্যাচ নেই (plugins key-ই নেই) ✅
- বাকি key অপরিবর্তিত (appId, appName, webDir, androidScheme https) ✅

### N1 — স্ট্যাটিক অডিট (১০/১০)
- pvHttp সংজ্ঞা ঠিক ১ বার; chat কল pvHttp দিয়ে; models টেস্ট pvHttp/http দিয়ে ✅
- ElevenLabs/Cartesia টেস্ট WebView fetch-এই থাকে (kind দেখে বেছে নেওয়া) ✅
- fetch সাইট ঠিক ৪টি (ElevenLabs, Cartesia TTS, Cartesia voices, APK ডাউনলোড); কোনো প্রোভাইডার /chat বা /models কল fetch-এ নেই ✅
- Firebase পথে (fbInit → pvFetchTimeout) pvHttp নেই ✅
- checkUpdate-এর ৩ বার retry অপরিবর্তিত (v14) ✅; no XMLHttpRequest ✅
- licCheck-এ ৩ বার retry লুপ আছে; __AB-তে নতুন টেস্ট হুক (licCheck, licState, pvHttp) ✅

### N2 — পেজ বুট (৩/৩)
- pageerror/console error ছাড়া বুট হয়; canvas + __AB + নতুন হুক ✅
- ক্যাশে লাইসেন্স থাকলে startup-এ সঙ্গে সঙ্গে খোলে (grace fast-path — retry-তে আটকায় না) ✅

### N3 — pvHttp নেটিভ পথ, mocked CapacitorHttp (১০/১০)
- chat: নেটিভ প্লাগইন দিয়ে LLMsRelay-এ পৌঁছায় (POST + Bearer key + JSON body); ওই কলে fetch ডাকা হয়নি; উত্তর "হ্যালো বন্ধুরা" ঠিক আসে ✅
- models টেস্ট: নেটিভ পথে /models; ok + মডেল তালিকা (claude-sonnet-5, gpt-6-luna); fetch ডাকা হয়নি ✅
- ElevenLabs টেস্ট: নেটিভ পথে যায়নি; WebView fetch দিয়েই হয়েছে; ok ✅

### N4 — pvHttp fetch fallback (৩/৩)
- প্লাগইন না থাকলে WebView fetch চলে (freemodel.in); উত্তর ঠিক আসে ✅

### N5 — লাইসেন্স retry (৮/৮)
- ১ম-২য় বার unavailable → ৩য় বারে সফল, গেট খোলে; getDoc ঠিক ৩ বার ✅
- ৩ বারই ব্যর্থ → বাংলায় "যাচাই করা যায়নি" + (unavailable) কোড + "আবার যাচাই করুন" বোতাম; getDoc ঠিক ৩ বার ✅
- "আবার যাচাই করুন" বোতাম আসল চেক চালায় — মক সফল করে চাপলে গেট খোলে; getDoc মোট ৪ বার ✅
- টেস্ট-বাগ ধরা পড়েছিল: প্রথম রানে getDoc ৫ বার গোনা গিয়েছিল — কারণ ব্যাকগ্রাউন্ডের startup checkUpdate-ও একই মক getDoc ডাকছিল। মক ঠিক করা হয়েছে ('app' কালেকশনের কল আলাদা করে পুরনো ভার্সন ফেরায়, শুধু 'licenses' গোনে); অ্যাপের কোডে কোনো ভুল ছিল না। দ্বিতীয় রানে ৫১/৫১।

### N6 — আপডেট-চেক গ্রহণযোগ্যতা, mocked Firestore (১০/১০)
- নতুন ভার্সন (code 16): ব্যাজ সোনালি "v16 • আপডেট" ✅
- মেনুর "আপডেট চেক করুন": আসল স্ট্যাটাস "নতুন আপডেট আছে: v16 — উপরের সোনালি ব্যাজে চাপ দিন" ✅
- ব্যাজ চাপলে doUpdate: ব্রাউজারে early-return বার্তা "আপডেট শুধু ইনস্টল করা অ্যাপে চলবে" (ওয়্যারিং অক্ষত) ✅
- নতুন ভার্সন না থাকলে (code 1): ব্যাজ ধূসর v1-ই থাকে; মেনু চেক "কোনো নতুন আপডেট নেই" ✅

### N7 — Bismillah রিগ্রেশন vs v11 (২/২)
- সতর্কতা v11-এর মতো; t=0,5,15,25-এ পিক্সেল-অভিন্ন (max diff 0) ✅

### কনসোলিডেটেড রিগ্রেশন — ৩৫/৩৫ পাস
`node v10-tests/test-regression.js` — "REGRESSION SUMMARY: 35 PASS, 0 FAIL" (R8: APP_VERSION_CODE অপরিবর্তিত =1; আসল key কোডে নেই)।

## সীমা
- Mocked টেস্ট ফোনের আসল নেটিভ CapacitorHttp/Firebase আচরণ প্রমাণ করে না — আসল যাচাই Foysal-এর ফোনে v16 বসিয়ে (CHANGELOG-এর "ফোনে যাচাই বাকি" দেখুন)।
- নেটিভ `CapacitorHttp.request()`-এর timeout: AbortSignal-এর race দিয়ে অনুকরণ করা হয়েছে (নেটিভ কল নিজে বাতিল করা যায় না — টাইমআউটে প্রমিস reject হয়, নেটিভ অনুরোধ ব্যাকগ্রাউন্ডে চলতে পারে)।
