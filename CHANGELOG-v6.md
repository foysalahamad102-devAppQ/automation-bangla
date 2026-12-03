# CHANGELOG — v6 গ্যালারি-সেভ: নেটিভ প্লাগইন প্যাকেজ (2026-12-03)

## ⚠️ আগে পড়ুন — একই প্লাগইনের দুটো ডেলিভারি আছে, বিল্ডের আগে একটা বেছে নিতে হবে

এই ফিক্সের JS অংশ (`www/index.html`-এ `safeName()` + `downloadVideoToGallery()`
+ "শেয়ার করুন" বোতাম) আরেকজন এজেন্ট একই সময়ে বসিয়েছে — বিবরণ
`CHANGELOG-v6-gallery-fix.md`-এ। সেই এজেন্ট নেটিভ প্লাগইনটাও বসিয়েছে, তবে
অন্য পথে: `android/app/src/main/java/com/automationbangla/app/GallerySaverPlugin.java`
(সরাসরি `android/` গাছে) + MainActivity-তে `registerPlugin(...)` — যেটা বিল্ডে
নিতে `build-apk.yml`-এর "Keep screen on" ধাপ বদলাতে হয়।

এই ডকুমেন্টের কাজটা **অন্য পথে** একই প্লাগইন দেয়: রিপোতে কমিট করা যায় এমন
লোকাল Capacitor প্লাগইন প্যাকেজ (`plugins/gallery-saver/`), যেটা `npm install`
+ `npx cap sync android` (workflow-এ আগে থেকেই আছে) দিয়ে ধরা পড়ে — **workflow
বদলাতে হয় না** (নিচে যাচাই দেখুন)। দুই পথেই প্লাগইনের নাম একই (`GallerySaver`)
আর JS থেকে ডাকও একই (`saveVideo({filePath, fileName, mimeType, relativePath})`),
তাই JS কোড দুটোর যেকোনো একটার সাথেই চলে।

**কিন্তু দুটো একসাথে APK-তে গেলে দুটো `GallerySaver` প্লাগইন নিবন্ধিত হবে**
(একটা `capacitor.plugins.json` থেকে, একটা MainActivity-র `registerPlugin`
থেকে) — কোনটা জিতবে তা অনিশ্চিত। তাই বিল্ডের আগে **একটা পথ বেছে নিন**:
- **এই পথ (সুপারিশ):** `plugins/gallery-saver/` + `package.json`-এর `file:`
  ডিপেন্ডেন্সি রাখুন; `android/app/src/main/java/com/automationbangla/app/GallerySaverPlugin.java`
  আর তার MainActivity-র `registerPlugin` লাইন বাদ দিন (ওগুলো `android/`-এ,
  gitignored — commit-এ এমনিতেই যাবে না, তবে workflow-এ heredoc ধাপ যোগ
  করবেন না)। কোনো workflow বদল লাগবে না।
- **অন্য পথ:** ওপরের workflow ধাপটি যোগ করুন (`CHANGELOG-v6-gallery-fix.md`
  দেখুন) আর তখন এই `plugins/gallery-saver/` ডিরেক্টরি ও `package.json`-এর
  `file:` লাইনটি সরিয়ে ফেলুন — নইলে দুটো প্লাগইন সংঘাত করবে।

## সমস্যা (Foysal-এর রিপোর্ট, 2026-12-03 ~20:08)
ভিডিও তৈরি হয়, কিন্তু "ভিডিও ডাউনলোড" চাপলে কিছুই দেখায় না — কোনো মেসেজও
না; ভিডিও গ্যালারিতেও যায় না। মূল কারণ দুটো (দুটোই v5-এ ছিল):
1. `safeName()` কোথাও লেখা ছিল না — হ্যান্ডলার ডাকতেই নীরব `ReferenceError`।
2. `saveFile()` শুধু অ্যাপের প্রাইভেট CACHE-এ লিখে Share শিট খুলত — গ্যালারি
   ওই ফাইল দেখতেই পায় না; আর targetSdk 34-এ scoped storage-এর জন্য
   `Filesystem` দিয়ে public ফোল্ডারে সরাসরি লেখাও চলে না
   (`@capacitor/filesystem` 6.0.2-এর `Filesystem.java` যাচাই করা হয়েছে:
   `writeFile` সরাসরি `FileOutputStream`; scan শুধু সফল লেখার পরে চলে)।
   তাই MediaStore-ই সঠিক পথ। JS দিকের ঠিকটা `CHANGELOG-v6-gallery-fix.md`-এ।

## এই ডকুমেন্টে যা আছে (শুধু নেটিভ প্লাগইন প্যাকেজ)

### নতুন: `plugins/gallery-saver/` (লোকাল Capacitor 6 প্লাগইন প্যাকেজ)
- `package.json` — নাম `@automation-bangla/gallery-saver`, `capacitor.android.src`
  → `android/`, `main` → প্রি-বিল্ট `dist/index.js` (CI-তে প্লাগইন বিল্ড ধাপ
  নেই বলে `dist/` হাতে বানিয়ে কমিট করা — TS বদলালে `dist/`-ও বদলাতে হবে)।
- `android/build.gradle` (৩০ লাইন) — `@capacitor/filesystem` 6.0.2-এর gradle-এর
  আদলে লাইব্রেরি মডিউল (compileSdk 34, Java 17, `implementation project(':capacitor-android')`)।
- `android/src/main/AndroidManifest.xml` (২ লাইন) — খালি ম্যানিফেস্ট।
- `android/src/main/java/com/automationbangla/gallerysaver/GallerySaverPlugin.java`
  (১৩২ লাইন) — `saveVideo({filePath, fileName, mimeType, relativePath})`:
  - Android 10+: `MediaStore.Video.Media`-এ insert, `RELATIVE_PATH =
    relativePath` (ডিফল্ট `"Movies/Automation Bangla"`), `IS_PENDING = 1` দিয়ে
    CACHE ফাইল থেকে 8 KB বাফারে স্ট্রিম করে কপি, তারপর `IS_PENDING = 0`;
    MediaStore content URI ফেরত দেয়। Android 10+-এ কোনো storage permission লাগে না।
  - Android 9 ও নিচে: `RELATIVE_PATH` নেই — `DATA` কলামে পুরো পথ বসে;
    `WRITE_EXTERNAL_STORAGE` না থাকলে insert `SecurityException` ছোড়ে →
    reject হয় (ক্র্যাশ নয়), JS তখন "অ্যাপটি আপডেট করুন / শেয়ার করুন" মেসেজ দেখায়।
  - `filePath` না থাকলে `path` পড়ে (পুরনো ডাকের জন্য); `content://` ও
    `file://` দুই রকম URI-ই খুলতে পারে; মাঝপথে ব্যর্থ হলে আধা-কপি গ্যালারি
    এন্ট্রি মুছে ফেলা হয়।
- `src/definitions.ts` (২১ লাইন) + `src/index.ts` (৭ লাইন) — TypeScript সোর্স।
- `dist/index.js` (৭ লাইন) + `dist/index.d.ts` (৪ লাইন) — প্রি-বিল্ট।
- `README.md` (৫৫ লাইন) — কেন এই প্লাগইন, লেআউট, আবিষ্কারের পদ্ধতি, নেটিভ আচরণ।

### বদল: `package.json` (লাইন ৬)
- শুধু এক লাইন যোগ: `"@automation-bangla/gallery-saver": "file:./plugins/gallery-saver"`।
  আগের কোনো ডিপেন্ডেন্সির ভার্সন বদলানো হয়নি।

### বদল হয়নি: `www/index.html` (আমার পক্ষ থেকে নেট ০ লাইন)
- কাজের শুরুতে আমি `saveFile()`-এর ভেতরে একটা গ্যালারি-চেষ্টা বসিয়েছিলাম
  (টাস্ক ব্রিফ অনুযায়ী), কিন্তু ততক্ষণে ফাইলে অন্য এজেন্টের v6 ব্লক এসে গেছে:
  "ভিডিও ডাউনলোড" বোতাম আর `saveFile()` দিয়ে যায় না (এখন
  `downloadVideoToGallery()` দিয়ে যায়), আর "শেয়ার করুন" বোতাম `saveFile()`
  দিয়েই Share শিট আশা করে। আমার ব্লক রাখলে "শেয়ার করুন" চাপলে Share শিটের
  বদলে গ্যালারি-সেভ হতো — তাই আমার নিজের ওই যোগটা ফিরিয়ে নিয়েছি; `saveFile()`
  এখন হুবহু আগের মতো (CACHE + Share)। গ্যালারি-সেভের JS পথ
  `downloadVideoToGallery()` → `GallerySaver.saveVideo({filePath, fileName,
  mimeType, relativePath})` — এই প্লাগইনের সিগনেচার ঠিক সেই ডাকের সাথে মিলিয়ে
  বানানো হয়েছে।

### ছোঁয়া হয়নি
- `.github/workflows/build-apk.yml`, `firestore.rules`, `firebase-config.js`,
  `docs/`, লাইসেন্স/অ্যাডমিন/Firebase কোড — কিছুই বদলানো হয়নি।
- v4 এক্সটেনশন (SECTION 15, `V4-EXTENSION-SOURCE.md`) — বসানো হয়নি; এই
  ফিক্স তার সাথে সংঘাত করে না (আলাদা জায়গা: ডাউনলোড/নেটিভ প্লাগইন বনাম
  ক্যাটালগ/রেজিস্ট্রি)।

## workflow বদল লাগবে না — যাচাই
স্ক্র্যাচ কপিতে (`/tmp/v6check`, রিপোর কপি — আসল প্রজেক্টে `npm install`
চালানো হয়নি যাতে `node_modules/`/`package-lock.json` না জমে):
- `npm install` — `file:` ডিপেন্ডেন্সি লিংক হয়
  (`node_modules/@automation-bangla/gallery-saver -> ../../plugins/gallery-saver`),
  `dist/index.js` লোড হয়।
- `npx cap add android` তারপর `npx cap sync android` (workflow-এর ধাপগুলোর
  হুবহু ক্রম) — `android/capacitor.settings.gradle`-এ
  `include ':automation-bangla-gallery-saver'` + সঠিক `projectDir`,
  `android/app/capacitor.build.gradle`-এ
  `implementation project(':automation-bangla-gallery-saver')`,
  `android/app/src/main/assets/capacitor.plugins.json`-এ
  `{"pkg": "@automation-bangla/gallery-saver", "classpath": "com.automationbangla.gallerysaver.GallerySaverPlugin"}`।
  অর্থাৎ workflow-এর বিদ্যমান ধাপগুলোই প্লাগইনটিকে বিল্ডে নিয়ে যায়।

## যা পরীক্ষা হয়নি — ফোনে পরীক্ষা করতেই হবে
- **Java কম্পাইল** — এই VM-এ Android SDK নেই (`javac`/`java` কোনোটাই নেই),
  তাই নেটিভ কোড কম্পাইল করে দেখা হয়নি। বদলে আসল `@capacitor/android`
  6.2.0 সোর্সের সাথে API মিলিয়ে দেখা হয়েছে (`PluginCall.getString(String,
  String)`, `reject(String, Exception)`, `resolve(JSObject)`,
  `Plugin.getContext()`, `JSObject.put(String, Object)`, `@CapacitorPlugin(name=...)`,
  `@PluginMethod`) — সব আছে। আসল প্রমাণ GitHub workflow-এর
  `./gradlew assembleDebug` বিল্ডই দেবে।
- **আসল ফোনে গ্যালারি সেভ** — MediaStore পথটি headless-এ mock দিয়ে যাচাই
  হয়েছে, কিন্তু আসল Android-এ ফাইল গ্যালারিতে দেখা যায় কিনা সেটা Foysal-কে
  ফোনে দেখতে হবে (ধাপগুলো `TEST-REPORT-v6.md`-এ)।
- Commit/push/build করা হয়নি — নির্দেশ অনুযায়ী বাবা এজেন্ট করবে।

## Conflict resolution (2026-12-03 ~20:24 +06, by Muse)

Two `GallerySaver` implementations existed at the same time and would have conflicted (same plugin name registered twice):
- (A) This package: `plugins/gallery-saver/` + `file:` dependency in `package.json` — the standard Capacitor mechanism, picked up by the workflow's existing `npx cap add android` + `npx cap sync android` steps with NO workflow change (verified in a scratch run: plugin appears in `capacitor.settings.gradle`, `capacitor.build.gradle`, `capacitor.plugins.json`).
- (B) A hand-written copy: `android/app/src/main/java/com/automationbangla/app/GallerySaverPlugin.java` + `registerPlugin()` in the local `MainActivity.java` — would have needed a workflow edit, and `android/` is regenerated fresh by every build anyway, so it could not survive on its own.

Decision: keep (A). The (B) copy was moved to recoverable trash (trash_id `20261203-142400-f116b85f4abc46ddabf263bc7966f0c1`, restorable for 30 days), and the local `MainActivity.java` was restored to the plain "Keep screen on" version the workflow generates. The JS call site in `www/index.html` (`saveVideo({filePath, fileName, mimeType, relativePath})`) matches (A) exactly. No workflow change is needed for the gallery fix. `CHANGELOG-v6-gallery-fix.md` (the other agent's doc) describes approach (B) — superseded by this note; its JS findings (the missing `safeName()` root cause, `downloadVideoToGallery()`, `#bShareVideo`) remain valid and are the code actually in `www/index.html`.
