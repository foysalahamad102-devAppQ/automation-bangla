# TEST REPORT — v6 গ্যালারি-সেভ প্লাগইন (2026-12-03)

Date: 2026-12-03 (evening, +06)
Build under test: `www/index.html` (288,851 bytes — v5 + অন্য এজেন্টের v6 JS
ব্লক: `safeName()` + `downloadVideoToGallery()` + `#bShareVideo`) এবং নতুন
লোকাল প্লাগইন `plugins/gallery-saver/`।
Test runner: `/tmp/v6test/run-v6.js` (Playwright-core + headless Chromium 1255,
v2/v3 হ্যারনেসের ধাঁচে), mock `window.Capacitor.Plugins` (Filesystem CACHE
write/deleteFile + Share + GallerySaver)।
Full log: `/tmp/v6test/run-new.txt`. Runner exit code: **0**.

## Result: 31/31 PASS (T1–T10)

### T1 — ভিডিও ডাউনলোড (webm) → গ্যালারি, Share নয়
- **PASS.** `gallery=1 share=0`
- `saveVideo` ডাক: `filePath=file:///data/user/0/com.automationbangla.app/cache/gallery-1796307580691.webm`,
  `fileName=শুকরিয়া-কৃতজ্ঞতার-শক্তি-1796307580691.webm`,
  `mimeType=video/webm`, `relativePath=Movies/Automation Bangla`।
- CACHE-এ `gallery-<ts>.webm` লেখা হয়েছে, তারপর অস্থায়ী ফাইল মুছে ফেলা হয়েছে।
- স্ট্যাটাস: `#exStatus = "গ্যালারিতে সেভ হয়েছে: শুকরিয়া-কৃতজ্ঞতার-শক্তি-1796307580691.webm (Movies/Automation Bangla)"`,
  স্ট্যাটাস বার `"গ্যালারিতে সেভ হয়েছে"`।

### T2 — mp4 ভিডিও → mime video/mp4
- **PASS.** `mimeType=video/mp4`, `fileName=...1796307583003.mp4`, `share=0`,
  গ্যালারি-সাফল্য মেসেজ।

### T3 — খালি blob type → এক্সটেনশন থেকে mime
- **PASS.** type `''` + `.mp4` নাম → `mimeType=video/mp4`।

### T4 — প্লাগইন নেই (পুরনো অ্যাপ) → স্পষ্ট মেসেজ, ক্র্যাশ নয়
- **PASS.** `gallery=0 share=0 writeFile=0` — কিছুই চেষ্টা হয়নি।
- `#exStatus = "গ্যালারিতে সরাসরি সেভ হচ্ছে না — অ্যাপটি আপডেট করুন, অথবা ‘শেয়ার করুন’ দিয়ে সেভ করুন।"`,
  স্ট্যাটাস বার `"গ্যালারিতে সেভ হয়নি"`।

### T5 — saveVideo reject → কারণসহ এরর, অস্থায়ী ফাইল তবুও মোছা হয়
- **PASS.** `gallery=1 share=0`; `#exStatus = "সেভ হয়নি — mock gallery failure"`;
  `deleteFile=1` (finally ব্লক চলে)।

### T6 — ভিডিও না বানিয়ে ডাউনলোড → নির্দেশনা, কিছুই চেষ্টা নয়
- **PASS.** `gallery=0 writeFile=0 share=0`;
  `#exStatus = "আগে ‘ভিডিও তৈরি করো’ চাপুন — এখনো কোনো ভিডিও তৈরি হয়নি।"`।
  (এটাই v5-এর নীরব-চাপ বাগের ঠিক — এখন বোতাম সবসময় কিছু না কিছু দেখায়।)

### T7 — "শেয়ার করুন" বোতাম → আগের CACHE + Share পথ, গ্যালারি ছোঁয়া হয়নি
- **PASS.** `gallery=0`, `share=1` (`files:[file:///.../automation-bangla-1796307593306.webm]`,
  `dialogTitle: 'সেভ বা শেয়ার করুন'`),
  `#exStatus = "শেয়ার মেনু থেকে ফাইল সেভ বা শেয়ার করুন"`।

### T8 — JSON ডাউনলোড আগের মতোই
- **PASS.** `gallery=0`, `share=1` (`title=automation-bangla-<ts>.json`),
  writeFile-এ string (utf8), CACHE ডিরেক্টরি,
  `#jStatus = "শেয়ার মেনু থেকে ফাইল সেভ বা শেয়ার করুন"`।

### T9 — safeName ঠিক + v2/v3 রেজিস্ট্রি আগের মতোই লোড হয়
- **PASS.** `safeName('Test: Video/1') = 'Test-Video1'` (`:` ও `/` বাদ যায়,
  স্পেস `-` হয়); FX 58 (`aurora`, `god_rays` আছে), এলিমেন্ট 79
  (`kaaba_silhouette`, `pie_chart` আছে), SFX 55 (`click` আছে);
  `trType('page_turn')='page_turn'`, `trType('তারকা আইরিস')='star_iris'`,
  `camKnown('ken_burns')=true`।

### T10 — কোনো pageerror নেই, পরিবেশ-বহির্ভূত console error নেই
- **PASS.** `pageerrors=0`; console error 37টির সবগুলোই পরিবেশের শব্দ
  (Google Fonts / gstatic Firebase CDN `ERR_TUNNEL_CONNECTION_FAILED` — এই
  স্যান্ডবক্সে headless Chromium বাইরের নেটে যেতে পারে না — আর একটা
  `favicon.ico` 404)। আসল প্রজেক্ট `www/` আর v5 বেসলাইন
  (`/tmp/v6test/old-www`, v6 ব্লক বাদ দিয়ে পুনর্গঠিত) দুটোতেই লোড-পর্যায়ের
  এরর হুবহু একই — ৫টি করে, সব resource-load ব্যর্থতা; নতুন কোড কোনো নতুন
  এরর যোগ করেনি।

## পরীক্ষার পদ্ধতির নোট
- পেজের মূল স্ক্রিপ্ট IIFE-এর ভেতরে (`(()=>{...})();`), তাই `saveFile` /
  `downloadVideoToGallery` সরাসরি `window`-এ নেই। v2/v3-এর আগের নজির অনুযায়ী
  শুধু টেস্টের কপিতে (`/tmp/v6test/www`, আসল ফাইলে নয়) বিদ্যমান
  `window.__AB` হুকে `saveFile, downloadVideoToGallery, shareVideo, safeName,
  gallerySaverPlugin` ও `lastBlob`/`lastExt` অ্যাক্সেসর যোগ করা হয়েছে —
  `diff` দেখায় কপিটি আসল থেকে শুধু ওই হুক লাইনগুলোতেই আলাদা, আর কপির
  inline JS-ও `node --check` OK। বোতামগুলো আসল DOM `.click()` দিয়ে চাপা
  হয়েছে, তাই আসল হ্যান্ডলারই চলেছে; ভিডিও blob mock করা হয়েছে (আসল
  MediaRecorder এক্সপোর্ট v2/v3-এর T2-তে আগেই যাচাই হয়েছে — এখানে নতুন শুধু
  সেভের পথ)।
- পরীক্ষা চলাকালীন দুটো ভুল আমার টেস্টের প্রত্যাশায় ধরা পড়ে ঠিক করা হয়েছে
  (অ্যাপের বাগ নয়): T8-এ JSON মেসেজ `#exStatus`-এ নয় `#jStatus`-এ যায়;
  T9-এ `safeName('Test: Video/1')` = `'Test-Video1'` (আমি ভুল করে
  `'Test-Video-1'` আশা করেছিলাম — `/` মুছে যায়, `-` হয় না)। ঠিক করে
  আবার চালিয়ে সব PASS।

## অতিরিক্ত যাচাই (headless-এর বাইরে)
- **JS সিনট্যাক্স:** আসল `www/index.html`-এর inline `<script>` বের করে
  `node --check` — OK (প্রতি এডিটের পর); `plugins/gallery-saver/dist/index.js`
  `node --check` — OK; দুই `package.json` valid JSON।
- **`npm install` + `cap sync` (স্ক্র্যাচ `/tmp/v6check`):** `npm install`
  (আসল প্রজেক্টে চালানো হয়নি যাতে `node_modules/`/`package-lock.json` না
  জমে) — `file:` ডিপেন্ডেন্সি সিমলিংক হয়
  (`node_modules/@automation-bangla/gallery-saver -> ../../plugins/gallery-saver`),
  `dist/index.js` লোড হয়। `npx cap add android` তারপর `npx cap sync android`
  (workflow-এর হুবহু ক্রম) — `android/capacitor.settings.gradle`-এ
  `include ':automation-bangla-gallery-saver'` + সঠিক `projectDir`,
  `android/app/capacitor.build.gradle`-এ
  `implementation project(':automation-bangla-gallery-saver')`,
  `android/app/src/main/assets/capacitor.plugins.json`-এ
  `{"pkg": "@automation-bangla/gallery-saver", "classpath": "com.automationbangla.gallerysaver.GallerySaverPlugin"}`।
  অর্থাৎ কোনো workflow বদল ছাড়াই প্লাগইন বিল্ডে যায়।
- **Java API মিল:** আসল `@capacitor/android` 6.2.0 সোর্সের সাথে মিলিয়ে দেখা —
  `PluginCall.getString(String, String)`, `reject(String, Exception)`,
  `resolve(JSObject)`, `Plugin.getContext()`, `JSObject.put(String, Object)`,
  `@CapacitorPlugin(name=...)`, `@PluginMethod` — সব আছে। (এই VM-এ `javac`/
  `java` নেই — নিচে দেখুন।)

## যা পরীক্ষা হয়নি
- **Java কম্পাইল হয়নি** — এই VM-এ Android SDK নেই। GitHub workflow-এর
  `./gradlew assembleDebug` বিল্ডই আসল প্রমাণ দেবে।
- **আসল ফোনে গ্যালারি সেভ হয়নি** — MediaStore পথ mock দিয়ে যাচাই হয়েছে;
  ফোনে পরীক্ষার ধাপ: (1) v6 APK ইনস্টল করুন; (2) ছোট ভিডিও বানান (২–৫ সে.);
  (3) "ভিডিও ডাউনলোড" চাপুন → "গ্যালারিতে সেভ হয়েছে: <নাম>
  (Movies/Automation Bangla)" দেখাবে; (4) ফোনের Gallery/Photos অ্যাপ খুলে
  "Automation Bangla" অ্যালবামে ভিডিওটি আছে কিনা দেখুন; (5) "শেয়ার করুন"
  চাপলে আগের মতো Share শিট খুলবে কিনা দেখুন; (6) ভিডিও না বানিয়ে ডাউনলোড
  চাপলে "আগে ‘ভিডিও তৈরি করো’ চাপুন" দেখায় কিনা দেখুন।
- Commit / push / build করা হয়নি — নির্দেশ অনুযায়ী বাবা এজেন্ট করবে।
- ⚠️ বিল্ডের আগে `CHANGELOG-v6.md`-এর শুরুর সতর্কতা দেখুন: একই `GallerySaver`
  প্লাগইনের দুটো ডেলিভারি রিপোতে আছে (এই `plugins/` প্যাকেজ আর
  `android/.../GallerySaverPlugin.java` + MainActivity `registerPlugin`) —
  একটা বেছে নিতে হবে, নইলে দুটো প্লাগইন সংঘাত করবে।
