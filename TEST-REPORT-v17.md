# v17 — TEST REPORT

**তারিখ:** ২০২৬-১২-০৪
**ভিত্তি:** v16 (কমিট ed28d1b) → v17 লোকাল কোড
**পরিবেশ:** Playwright (playwright-core) + headless Chromium shell, মোবাইল ভিউপোর্ট ৩৬০×৮০০, আসল Firebase/API কল নয় (সব mocked)। v16 ব্যাকআপ `/tmp/index-v16-backup.html` + `/tmp/home-v16-backup.js` থেকে `v10-tests/www-v16/`-এ কপি করে তুলনা করা হয়েছে।

## ফলাফল
- **নতুন টেস্ট `v10-tests/test-v17.js` (২৬,৯০১ বাইট): ৭৪ PASS, ০ FAIL**
- **রিগ্রেশন `v10-tests/test-regression.js`: ৩৫ PASS, ০ FAIL**
- `www/index.html`-এর ইনলাইন স্ক্রিপ্ট `node --check`-এ OK; টেস্ট ফাইল নিজেও `node --check`-এ OK।

## গ্রুপ অনুযায়ী
| গ্রুপ | কী যাচাই | ফল |
|---|---|---|
| V1 (২০টি) | নাম বদল: config appId/appName; index.html-এ "অটোমেশন বাংলা" ০, "বর্ণ মোশন" ৮×; "Automation Bangla" শুধু গ্যালারি ফোল্ডারের ৩ লাইনে; "BornoMotion Script Writer" ২×; CHAT_PLAN_SYS; localStorage key অপরিবর্তিত (৭×); এক্সপোর্ট prefix; ওয়াটারমার্ক fallback; APP_VERSION_CODE=1 ছোঁয়া হয়নি; home.js ০/১×; প্রম্পট ডক ও skill-এ পুরনো নাম ০; Firebase config অপরিবর্তিত; DOM: title/#appname/#gTitle/ড্রয়ার/About — সব "বর্ণ মোশন"; পেজে কোনো এরর নেই | ২০/২০ |
| V2 (৭টি) | ৩৬০px-এ scrollWidth ≤৩৬০; #fVoice/#fMusic ডান কিনারা ভিউপোর্টের ভেতরে; input[type=file] computed min-width:0; ≤480px মিডিয়া ক্যোয়ারি আছে; .field min-width:0 ডুপ্লিকেট নয় (১×); পেজ এরর নেই | ৭/৭ |
| V3 (৮টি) | তিন এডিটরে আলাদা id (#peText / #peBangla / #peCaption); এলিমেন্ট-লেখা, পর্দার-লেখা, ন্যারেশন — তিনটাই সেভ হয়ে scenes-এ গেল; পর্দার-লেখা রাউন্ড-ট্রিপ (আবার খুলে একই লেখা); পেজে ডুপ্লিকেট id নেই; পেজ এরর নেই | ৮/৮ |
| V4 (১১টি) | normCam pull_back→zoom_out; pullback/push_in/dolly_in/dolly_out; জানা নাম হুবহু; বাংলা নাম হুবহু পাস (ভাঙে না); অজানা নাম হুবহু পাস; camOf(pull_back)==camOf(zoom_out); camOf("ধীরে পুল-ব্যাক")==camOf(zoom_out); pull_back JSON-এ "অজানা ক্যামেরা" সতর্কতা নেই; সত্যিকারের অজানা ক্যামেরায় এখনো সতর্কতা আসে; __AB-এ normCam/camOf এক্সপোর্ট আছে; আগের ৭ ক্যামেরার টেক্সট-ছাড়া রেন্ডার v16-এর মতোই (পিক্সেল max diff 0) | ১১/১১ |
| V5 (২টি) | AGENT_PROMPT-এ x 0.12-0.88 / y 0.10-0.90 নিয়ম ১×; ৫% সেফ-জোন clamp কোড আগের মতোই আছে | ২/২ |
| V6 (৭টি) | @font-face ×৪; Google Fonts লিংক ২× রাখা; ৪টি woff2 ম্যাজিক বাইট; Google Fonts ব্লক থাকলেও Hind Siliguri (400/600/700) ও Noto Sans Bengali লোড (document.fonts.check); পেজ এরর নেই | ৭/৭ |
| V7 (১৪টি) | workflow: assembleRelease আছে, assembleDebug নেই; release.keystore + PKCS12; নতুন fingerprint চেক 56:DE:DF:45; পুরনো F6:04 চেক নেই; DEBUG_KEYSTORE_BASE64 নেই; MainActivity package com.bornomotion.app; release APK পাথ + bornomotion-apk artifact; release notes "বর্ণ মোশন"; ৪টি RELEASE_* secret পড়া হয়; keystore ফাইল + b64 রেপোর বাইরে আছে; PKCS12 ম্যাজিক; V17-STATUS.md-এ নতুন fingerprint লেখা; docs/app-debug.apk সার্ভ-নাম অপরিবর্তিত | ১৪/১৪ |
| V9 (২টি + INFO) | Bismillah warnings v16-এর মতোই; টেক্সট-ছাড়া রেন্ডার পিক্সেল-একই (max diff 0); INFO: ফন্ট-সহ পিক্সেল max diff ২৫২ (বান্ডলড ফন্টে বাংলা গ্লিফ বদলায় — ডিজাইন, ফেইল নয়) | ২/২ |

## টেস্ট লেখার সময় ধরা দুই ভুল (ঠিক করা হয়েছে)
1. **V4k/V9c-র প্রথম ডিজাইন ভুল ছিল:** টেক্সট-সহ রেন্ডার তুলনা করায় max diff ২৪৫/২৫১ এসেছিল — বান্ডলড ফন্টে বাংলা গ্লিফ ডিজাইন অনুযায়ী বদলায়, তাই টেক্সট-সহ diff ০ হওয়া অসম্ভব। প্রোব দিয়ে যাচাই: টেক্সট-ছাড়া সিন static ও zoom_in-এ diff ০। তাই V4k ও V9c টেক্সট-ছাড়া তুলনায় বদলানো হয়েছে (V9c-তে Bismillah-এর on_screen_text/narration/captions/end_card টেক্সট সরিয়ে)। আগের `**/fonts/*` ব্লক পদ্ধতিও ভুল ছিল — ওটা বান্ডলড ফন্টও ব্লক করত, ফলে নতুন পেজ ফলব্যাক ফন্টে আর পুরনো পেজ Google ফন্টে রেন্ডার করত।
2. **কমেন্টে `*/` ভুল:** V9c-র কমেন্টে `'**/fonts/*'` লেখায় `*/` কমেন্ট বন্ধ করে দিয়েছিল — harness error (`fonts is not defined`)। কমেন্ট থেকে `*/` সরিয়ে ঠিক করা হয়েছে; `node --check` দিয়ে সিনট্যাক্স যাচাই করা হয়েছে।

## যা ফোনে যাচাই বাকি (ডেলিভারির পর Foysal-এর ফোনে)
- BornoMotion নতুন অ্যাপ হিসেবে ইনস্টল হয় কি না (v16 আনইন্সটল করে); G4WR key দিয়ে লাইসেন্স খোলে কি না।
- ৩৬০px ফোনে ফাইল-ইনপুট আর কাটে না; peText তিন ফিল্ডে আলাদা লেখা সেভ হয়; pull_back ক্যামেরার ভিডিও zoom_out-এর মতো বানায়।
- অফলাইনে (নেট বন্ধ) বাংলা লেখা Hind Siliguri-তে দেখায় কি না।
- v17 থেকে ইন-অ্যাপ আপডেটের পথ (এই বিল্ডে যাচাই করা যাবে না — পরের ভার্সনে)।
