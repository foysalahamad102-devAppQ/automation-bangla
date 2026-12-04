# v17 — STATUS

Foysal অনুমোদন: ২০২৬-১২-০৪ ~১৭:০২ ("নাম বদলসহ সব ঠিক করো") — বাইরের অডিট ফাইল v16_fixes_and_agent_guide_11_xoor.md-এর ৭টা আইটেম।

## ধাপ ১ — কোডিং ✅ (সম্পূর্ণ ২০২৬-১২-০৪, লোকাল — কমিট/বিল্ড হয়নি; টেস্ট test-v17.js ৭৪/৭৪ + রিগ্রেশন ৩৫/৩৫; CHANGELOG-v17.md + TEST-REPORT-v17.md লেখা)
## ধাপ ২ — কমিট + বিল্ড + ডেলিভারি ⏳ (মেইন এজেন্টের কাজ — আলাদা ডেলিভারি এজেন্ট)

## স্কোপ (v17)
1. **নাম বদল (BornoMotion):** appId `com.automationbangla.app` → `com.bornomotion.app`; appName → `BornoMotion`; UI-তে "অটোমেশন বাংলা" → "বর্ণ মোশন" (index.html ৮× + home.js ১× — প্রতিটা যাচাই করে শুধু দেখানোর লেখা বদলাবে); "Automation Bangla Script Writer" → "BornoMotion Script Writer" (AGENT_PROMPT, AGENT_PROMPT_V2, AI-SCRIPT-WRITER-PROMPT.md, skill/SKILL.md)। বদলাবে না: Firebase প্রজেক্ট/config, রেপো নাম, localStorage key (abng-*), Firestore collection/doc নাম, লাইসেন্স ফরম্যাট।
2. **ফাইল-ইনপুট কাটা (লাইন ২৯০-২৯১):** `.field{min-width:0}`, `input[type=file]{min-width:0}`, ≤480px-এ দুই ফিল্ড ওপর-নিচে। ৩৬০px-এ যাচাই — কাটবে না, লেআউট সরবে না।
3. **peText ×৩:** ৬৪২৮ → `peText` (থাকবে), ৬৪৩৪ → `peBangla`, ৬৪৪১ → `peCaption`; JS রিড ৬৪৫৫/৬৪৫৯/৬৪৬৫ সেই অনুযায়ী। এডিট-সেভ রাউন্ড-ট্রিপ যাচাই।
4. **pull_back অ্যালিয়াস:** `CAM_ALIAS={pull_back:'zoom_out',pullback:'zoom_out',push_in:'zoom_in',dolly_in:'zoom_in',dolly_out:'zoom_out'}` + `normCam()` — যেখানে `s.camera` পড়া হয় (camOf + ভ্যালিডেটর) সেখানে বসবে। যাচাই: pull_back-এর JSON zoom_out হয়ে বানাবে, সতর্কতা আসবে না; আগের ক্যামেরা একই থাকবে।
5. **কোণার ট্যাগ:** অ্যাপে কিছু বদলাবে না (৫% সেফ-জোন clamp আগেই আছে)। AGENT_PROMPT-এর safe-zone লেখা আগে দেখে — x∈[0.12,0.88], y∈[0.10,0.90] নিয়ম শুধু তখনই যোগ করবে যদি আগে থেকে না থাকে (ডুপ্লিকেট নয়)।
6. **ফন্ট অফলাইনে:** Hind Siliguri (400,600,700) + Noto Sans Bengali (400,600,700) woff2 `www/fonts/`-এ + `@font-face`। Google Fonts লিংক রাখবে (বাকি ফ্যামিলি: Anek Bangla, Tiro Bangla, Poppins, Montserrat, Inter, Amiri, JetBrains Mono) — মুছবে না। যাচাই: Google Fonts ব্লক করে UI-তে Hind Siliguri চলবে; APK সাইজ বাড়া নোট করবে।
7. **Release বিল্ড:** keytool দিয়ে release keystore (RSA 2048, alias bornomotion) — ব্যাকআপ রেপোর বাইরে `~/workspace/release-keystore/`-এ (কখনো কমিট নয়)। GitHub secrets (RELEASE_KEYSTORE_BASE64, RELEASE_KEYSTORE_PASSWORD, RELEASE_KEY_ALIAS, RELEASE_KEY_PASSWORD) connector দিয়ে বসানোর চেষ্টা; না পারলে থেমে ঠিক কী বসাতে হবে রিপোর্টে লিখবে — বানিয়ে বলবে না। workflow: `assembleRelease` + নতুন fingerprint চেক (পুরনো F6:04:1D:56 চেক সরিয়ে)। নতুন fingerprint এখানে লিখবে: `56:DE:DF:45:19:2B:3A:E6:95:6F:42:5E:B9:0C:14:54:48:4D:29:CD:49:33:1A:BF:7A:8A:B4:F4:E1:87:7F:F9` (CN=BornoMotion, RSA 2048, ২০২৬-১২-০৪ → ২০৫৪-০৪-২১; keystore `~/workspace/release-keystore/bornomotion-release.keystore`, alias bornomotion, PKCS12)।

## সতর্কতা — Foysal-কে জানানো হয়েছে
- v17 নতুন অ্যাপ (নতুন appId + নতুন সাইন) — v16-এর ওপর ইন-অ্যাপ আপডেট আসবে না। পুরনো "অটোমেশন বাংলা" আনইন্সটল করে লিংক থেকে BornoMotion বসাতে হবে; G4WR key আবার দিতে হবে (বাইন্ডিং এখন খালি, তাই রিসেট ছাড়াই চলবে)।
- v17 থেকে পরের আপডেটগুলো আবার ইন-অ্যাপেই আসবে (একই release keystore + একই appId)।

## নিয়ম
- Additive only — আগের কিছু ডিলিট নয়। ডুপ্লিকেট নয় (বসানোর আগে যাচাই)।
- APP_VERSION_CODE ছোঁয়া যাবে না (workflow বাড়ায়)।
- ফাইলের এজেন্ট প্রম্পট হুবহু বসাবে না — ওর ক্যামেরা তালিকা (১৪টা) অসম্পূর্ণ আর স্কিমা (aspect/duration/colors) অ্যাপের সাথে মেলে না। অ্যাপের নিজের AGENT_PROMPT-ই সঠিক; শুধু নাম বদল + (৫)-এর নিয়ম।
- টেস্ট: নতুন `v10-tests/test-v17.js` + রিগ্রেশন ৩৫/৩৫; Bismillah v1 পিক্সেল-একই।
- কোডিং শেষে এই ফাইলের ধাপ ১ ✅ করবে (লোকালে)। কমিট/বিল্ড করবে না — ডেলিভারি এজেন্টের কাজ।
