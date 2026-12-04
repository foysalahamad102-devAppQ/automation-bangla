# v17 — CHANGELOG (BornoMotion)

**অনুমোদন:** Foysal, ২০২৬-১২-০৪ ~১৭:০২ ("নাম বদলসহ সব ঠিক করো")
**উৎস:** বাইরের অডিট ফাইল `~/workspace/user/files/v16_fixes_and_agent_guide_11_xoor.md`-এর ৭টা আইটেম
**ভিত্তি:** v16 (কমিট ed28d1b) — কোডিং লোকাল সম্পূর্ণ; কমিট/বিল্ড হয়নি (ডেলিভারি এজেন্টের কাজ)
**নিয়ম:** additive only, ডুপ্লিকেট নয়, APP_VERSION_CODE ছোঁয়া হয়নি (=1 ফাইলে, workflow বাড়ায়)

## ১. নাম বদল — Automation Bangla → BornoMotion
- `capacitor.config.json` (১৩৬ → ১০৫ বাইট): `{"appId":"com.bornomotion.app","appName":"BornoMotion",...}`
- `www/index.html` (৬৯৪,৭৭০ → ৬৯৭,৩৮৫ বাইট): "অটোমেশন বাংলা" ৮× → "বর্ণ মোশন" (title, #appname h1, ড্রয়ার, #gTitle লাইসেন্স শিরোনাম, pro-layout মন্তব্য, about মোডাল, AGENT_PROMPT pro-layout ভূমিকা, AGENT_PROMPT_V2 ভূমিকা); "Automation Bangla Script Writer" ২× → "BornoMotion Script Writer"; CHAT_PLAN_SYS "Automation Bangla video agent" → "BornoMotion video agent"; এক্সপোর্ট ফাইলের prefix `automation-bangla-` → `bornomotion-`; ওয়াটারমার্ক fallback `'automation-bangla'` → `'bornomotion'`।
- `www/home.js` (১৭,৯৮৯ → ১৭,৯৭৭ বাইট): লাইন-১ মন্তব্যের নাম।
- `AI-SCRIPT-WRITER-PROMPT.md` (৭৩,৭৬৫ বাইট): ২টি নাম বদল। `skill/SKILL.md` (৬৭,৯৭১ বাইট): ৫টি নাম বদল। `PRO-LAYOUT-AGENT-RULES.md` (১৫,৪৮২ বাইট): ১টি নাম বদল।
- **বদলায়নি (ইচ্ছাকৃত):** Firebase প্রজেক্ট/config (`automation-bangla`), রেপো নাম, `automation-bangla-*` localStorage key (৭×), Firestore নাম, লাইসেন্স ফরম্যাট, গ্যালারি ফোল্ডার "Movies/Automation Bangla" (৩ লাইন — নাম বদলালে পুরনো ভিডিও অন্য ফোল্ডারে ছড়িয়ে যেত), `docs/app-debug.apk` সার্ভ-নাম (bump-version.js-এর apkUrl বদলাতে হয়নি)।

## ২. ফাইল-ইনপুট কাটা
- `input[type=file]` নিয়মে `width:100%;min-width:0;overflow:hidden;text-overflow:ellipsis` যোগ; ≤480px মিডিয়া ক্যোয়ারি যোগ (দুই ফাইল-ফিল্ড ওপর-নিচে)। `.field{min-width:0}` আগেই ছিল (লাইন ৭৪) — ডুপ্লিকেট করা হয়নি। ৩৬০px-এ যাচাই: পেজের scrollWidth ৩৬০-এর বেশি নয়, #fVoice/#fMusic ডান কিনারা ভিউপোর্টের ভেতরে।

## ৩. peText ×৩ → peText / peBangla / peCaption
- ৬৪২৮ `peText` (এলিমেন্টের লেখা, আগের মতো), ৬৪৩৪ → `peBangla` (পর্দার লেখা, label `for` সহ), ৬৪৪১ → `peCaption` (ক্যাপশন/ন্যারেশন); JS রিড ৬৪৫৫/৬৪৫৯/৬৪৬৫ সেই অনুযায়ী। এডিট-সেভ রাউন্ড-ট্রিপ যাচাই — তিনটাই scenes-এ ঠিকমতো সেভ হয়, পেজে ডুপ্লিকেট id নেই।

## ৪. pull_back অ্যালিয়াস
- `CAM_ALIAS={pull_back:'zoom_out',pullback:'zoom_out',push_in:'zoom_in',dolly_in:'zoom_in',dolly_out:'zoom_out'}` + `normCam()` (CAMERAS-এর পর, লাইন ~৬৬৪); `camOf()`-এর শুরুতে ও ভ্যালিডেটরে (লাইন ~৪২০৩) বসানো — অজানা ক্যামেরায় এখনো সতর্কতা আসে, শুধু অ্যালিয়াসে আসে না।
- **ইচ্ছাকৃত বিচ্যুতি (V17-STATUS.md-এর আক্ষরিক normCam থেকে):** স্কোপে লেখা normCam অজানা নামে 'static' ফেরাত — সেটা বসানো হয়নি। কারণ `camOf()` regex-ভিত্তিক, বাংলা ক্যামেরা নাম ("ধীরে জুম-ইন" ইত্যাদি) CAMERAS তালিকায় নেই; 'static' ফেরালে সব বাংলা ক্যামেরা ভেঙে যেত। বাস্তবায়িত normCam শুধু exact অ্যালিয়াস বদলায়, বাকি সব হুবহু পাস করে। টেস্টে যাচাই: বাংলা নাম হুবহু পাস, অজানা নাম হুবহু পাস।
- `window.__AB`-এ `normCam, camOf, camKnown` এক্সপোর্ট যোগ (টেস্ট হুক — v14/v16-এর ধাঁচে, additive)।

## ৫. কোণার ট্যাগ — অ্যাপে কোনো বদল নয়
- অ্যাপ আগেই ৫% সেফ জোনে clamp করে + সতর্কতা দেয় — বাগ নয়, তাই কোড বদলায়নি। শুধু AGENT_PROMPT-এর SAFE ZONES অনুচ্ছেদে (লাইন ~৭৭২২) এক বাক্য যোগ: এলিমেন্টের কেন্দ্র x 0.12–0.88 ও y 0.10–0.90-এর ভেতরে। আগে না থাকা যাচাই করে তবেই যোগ (১×, ডুপ্লিকেট নয়)। AGENT_PROMPT_V2-এর SAFE ZONES অনুচ্ছেদ অপরিবর্তিত।

## ৬. ফন্ট অফলাইনে — Hind Siliguri + Noto Sans Bengali বান্ডলড
- `www/fonts/`-এ ৪টি woff2 (মোট ~৩২৬,৫৩৬ বাইট ≈ ৩১৯ KB — APK-তে এতটাই বাড়বে): HindSiliguri-Regular ৭১,০৭৬ B (400), HindSiliguri-SemiBold ৭৪,৭৮৪ B (600), HindSiliguri-Bold ৭২,৯৫৬ B (700), NotoSansBengali ১০৭,৭২০ B (variable font — এক ফাইলেই 400–700)। সব Google Fonts থেকে 200 OK-তে নামানো, woff2 ম্যাজিক বাইট যাচাই করা।
- `@font-face` ×৪ `<style>`-এ (Google-এর exact বাংলা unicode-range, font-display:swap)। Google Fonts `<link>` ২× রাখা আছে — মুছা হয়নি।
- যাচাই: Google Fonts ব্লক থাকলেও Hind Siliguri (400/600/700) ও Noto Sans Bengali লোড হয় (document.fonts.check)।
- **জেনে রাখা:** বান্ডলড ফন্টে বাংলা গ্লিফের রেন্ডারিং Google Fonts-এর চেয়ে সামান্য বদলায় — এটা ডিজাইন। Bismillah পিক্সেল-তুলনায় ফন্ট-সহ diff ২৫২ (INFO); টেক্সট-ছাড়া রেন্ডার পিক্সেল-একই (diff 0)।

## ৭. Release বিল্ড
- Keystore: `~/workspace/release-keystore/bornomotion-release.keystore` (PKCS12, alias `bornomotion`, RSA 2048, CN=BornoMotion; ২০২৬-১২-০৪ → ২০৫৪-০৪-২১) — openssl দিয়ে বানানো (sandbox-এ keytool/Java নেই; ফরম্যাট পুরনো debug keystore-এর মতোই)। `.b64` (৩,৫৭৬ অক্ষর) + README.md (সিক্রেটের নাম/মান কোথায়) + `.pw.txt` (chmod 600) — সব রেপোর বাইরে, কখনো কমিট নয়।
- **নতুন fingerprint:** `56:DE:DF:45:19:2B:3A:E6:95:6F:42:5E:B9:0C:14:54:48:4D:29:CD:49:33:1A:BF:7A:8A:B4:F4:E1:87:7F:F9` (সার্টিফিকেট ও keystore — দুই জায়গা থেকে যাচাই, মিলেছে)।
- Workflow `.github/workflows/build-apk.yml` (৬,৩২৩ বাইট, YAML-valid): MainActivity heredoc → `com/bornomotion/app`; "Use release keystore" ধাপ (RELEASE_KEYSTORE_BASE64 ডিকোড → `android/app/release.keystore`, fingerprint 56:DE:DF:45 চেক — সিক্রেট না থাকলে বা fingerprint না মিললে hard-fail); "Pin release signing" ধাপ (signingConfigs.release, PKCS12, পাসওয়ার্ড/অ্যালিয়াস System.getenv দিয়ে — BUILD ধাপে env দেওয়া, কারণ env ধাপে ধাপে থাকে না); `./gradlew assembleRelease`; `apk/release/app-release.apk` → `docs/app-debug.apk` (সার্ভ-নাম ইচ্ছাকৃত অপরিবর্তিত); artifact `bornomotion-apk`; release notes "বর্ণ মোশন $TAG"। লোকাল MainActivity.java `android/app/src/main/java/com/bornomotion/app/`-এ সরানো (ডিরেক্টরি gitignored; workflow নতুন করে বানায়)।
- **⚠️ ৪টি GitHub secret বসানো যায়নি — connector-এ secret বসানোর টুল নেই** (৪৬টি টুল যাচাই করা, `list-tools`-এ secret-setting নেই — শুধু `run_secret_scanning`)। বিল্ডের আগে Foysal-কে নিজে বসাতে হবে (repo → Settings → Secrets and variables → Actions): `RELEASE_KEYSTORE_BASE64` = `bornomotion-release.keystore.b64`-এর পুরো কনটেন্ট; `RELEASE_KEYSTORE_PASSWORD` = `.pw.txt`-এর মান; `RELEASE_KEY_ALIAS` = `bornomotion`; `RELEASE_KEY_PASSWORD` = `.pw.txt`-এর মান। সিক্রেট না থাকলে workflow hard-fail করবে — এটা ইচ্ছাকৃত, ভুল সাইন নিয়ে APK বেরোবে না। মানগুলো `~/workspace/release-keystore/README.md` + `.pw.txt`-এ আছে।

## ⚠️ Foysal-কে জানানো হয়েছে (আগেই)
- v17 নতুন অ্যাপ (নতুন appId + নতুন সাইন) — v16-এর ওপর ইন-অ্যাপ আপডেট আসবে না। পুরনো "অটোমেশন বাংলা" আনইন্সটল করে লিংক থেকে BornoMotion বসাতে হবে; G4WR key আবার দিতে হবে (বাইন্ডিং এখন খালি, তাই রিসেট ছাড়াই চলবে)।
- v17 থেকে পরের আপডেটগুলো আবার ইন-অ্যাপেই আসবে (একই release keystore + একই appId)।
- ফাইলের এজেন্ট প্রম্পট হুবহু বসানো হয়নি — ওর ক্যামেরা তালিকা (১৪টা) অসম্পূর্ণ, স্কিমা (aspect/duration/colors) অ্যাপের সাথে মেলে না। অ্যাপের নিজের AGENT_PROMPT-ই সঠিক।

## টেস্ট
- `v10-tests/test-v17.js`: **৭৪/৭৪ পাস** (V1 নাম বদল ২০টি, V2 ফাইল-ইনপুট ৭টি, V3 peText ৮টি, V4 pull_back ১১টি, V5 সেফ-জোন ২টি, V6 ফন্ট ৭টি, V7 workflow/keystore ১৪টি, V9 Bismillah ২টি + INFO ১টি)।
- রিগ্রেশন `v10-tests/test-regression.js`: **৩৫/৩৫ পাস**।
- বিস্তারিত: TEST-REPORT-v17.md।
