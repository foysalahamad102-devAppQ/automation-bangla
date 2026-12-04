# v14 আপডেট-চেক ফিক্স — TEST REPORT

ফাইল: `v10-tests/test-update-check-fix.js` (Playwright + headless Chromium, মোবাইল ভিউপোর্ট ৩৬০×৮০০, টাচ এমুলেশন)। সব mocked — আসল Firebase/API কল নয়। FB mock `window.__AB.FB`-এ বসানো (IIFE-র ভেতরের FB evaluate থেকে পাওয়া যায় না বলে `__AB`-এ টেস্ট হুক যোগ করা হয়েছে — CHANGELOG দেখো)।

## ফল: ২৩/২৩ পাস, ০ ফেল

| টেস্ট | কী যাচাই করে | ফল |
|---|---|---|
| U1 FB.db 20s late: startup check finishes | FB.db ২০ সেকেন্ড দেরিতে তৈরি হলে startup চেক শেষ হয় | PASS |
| U1 FB.db 20s late: badge gold v13 | ব্যাজ সোনালি 'v13 • আপডেট', disabled=false | PASS |
| U1 FB.db 20s late: getDoc called | getDoc ডাকা হয়েছে | PASS |
| U1 no page errors | পেজে কোনো pageerror/console error নেই | PASS |
| U2 FB.db never: check finishes (not stuck) | FB.db কখনো না এলেও ৩০ সেকেন্ডে চেক শেষ হয়, আটকায় না | PASS |
| U2 FB.db never: Bengali failure status shown | স্ট্যাটাস 'আপডেট চেক করা যায়নি — ইন্টারনেট দেখে আবার চেষ্টা করুন' | PASS |
| U2 FB.db never: badge stays grey v1 | ব্যাজ ধূসর 'v1', disabled=true | PASS |
| U2 no page errors | — | PASS |
| U3 read fail-twice: check finishes | ২ বার ফেলের পরেও চেক শেষ হয় | PASS |
| U3 read fail-twice: getDoc tried 3 times | getDoc ঠিক ৩ বার ডাকা হয়েছে (৫ সেকেন্ড গ্যাপে retry) | PASS |
| U3 read fail-twice: badge gold v13 | ৩য় বারে সফল হয়ে ব্যাজ সোনালি | PASS |
| U3 no page errors | — | PASS |
| U4 menu: checkUpdate actually runs | মেনু "আপডেট চেক করুন" চাপলে getDoc ডাকা হয় (আগে ধূসর ব্যাজে click — কিছু হতো না) | PASS |
| U4 menu: update-available status | 'নতুন আপডেট আছে: v13 — উপরের সোনালি ব্যাজে চাপ দিন' | PASS |
| U4 menu: no-update status when code is current | code বর্তমান হলে 'কোনো নতুন আপডেট নেই' | PASS |
| U4 menu: fail status after 3 failed reads | ৩ বার ফেলের পর 'চেক করা যায়নি — ইন্টারনেট দেখুন' | PASS |
| U4 no page errors | — | PASS |
| U5 page visible in test | headless-এ document.hidden false | PASS |
| U5 visibility within 60s: throttled | ৬০ সেকেন্ডের মধ্যে visibilitychange-এ নতুন চেক হয় না (calls=0) | PASS |
| U5 visibility after 60s: re-check runs | UPD_LAST_CHECK=0 (৬০ সেকেন্ড পার) করে visibilitychange দিলে আবার চেক হয় | PASS |
| U5 no page errors | — | PASS |
| U6 Bismillah: warnings identical to v11 | সতর্কতা v11-এর মতো হুবহু | PASS |
| U6 Bismillah: pixel-identical to v11 | t=0,5,15,25-এ max diff 0 | PASS |

## কনসোলিডেটেড রিগ্রেশন
`v10-tests/test-regression.js` — **৩৫/৩৫ পাস** (R8: APP_VERSION_CODE untouched =1, কোনো আসল API key নেই)।

## টেস্ট চালাতে গিয়ে ধরা পড়া সমস্যা (টেস্টের, অ্যাপের নয়)
- প্রথম রানে EXE পাথ ভুল ছিল (`chrome-headless-shell-linux64/` অংশ বাদ) — ঠিক করা হয়েছে।
- `FB`/`checkUpdate` IIFE-র ভেতরে থাকায় evaluate থেকে পাওয়া যায় না — `window.__AB`-এ টেস্ট হুক যোগ করা হয়েছে (অ্যাপের আচরণে বদল নেই)।
