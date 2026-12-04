# v14 "আমার প্রজেক্ট" + স্পিনার ফিক্স — TEST REPORT

ফাইল: `v10-tests/test-my-projects-fix.js` (Playwright + headless Chromium, মোবাইল ভিউপোর্ট ৩৬০×৮০০)। সব mocked — আসল Firebase/API কল নয়।

## ফল: ১৪/১৪ পাস, ০ ফেল

| টেস্ট | কী যাচাই করে | ফল |
|---|---|---|
| M1 projects: AB.home.screen is projects | ড্রয়ার থেকে "আমার প্রজেক্ট" চাপলে H.screen 'projects' হয় | PASS |
| M1 projects: home root visible | #abHome hidden নয় | PASS |
| M1 projects: heading "সব প্রজেক্ট" shown | প্রজেক্ট স্ক্রিনের শিরোনাম দেখা যায় | PASS |
| M1 projects: drawer closed after tap | চাপের পর ড্রয়ার বন্ধ হয় | PASS |
| M1 projects: no "শীঘ্রই আসছে" status from this tap | এই চাপে আর "শীঘ্রই আসছে" মেসেজ আসে না | PASS |
| M1 no page errors | পেজে কোনো pageerror/console error নেই | PASS |
| M2 soon: status text shown | "ছবি থেকে ভিডিও — শীঘ্রই আসছে" লেখা দেখায় | PASS |
| M2 soon: spinner hidden immediately | চাপার সাথে সাথে স্পিনার থেমে যায় (আর চিরকাল ঘোরে না) | PASS |
| M2 soon: checkmark shown | ✓ চিহ্ন দেখায় | PASS |
| M2 soon: status bar auto-hides after 2.5s | ৩ সেকেন্ড পর বার মিলিয়ে যায় | PASS |
| M2 soon (Talking Footage): spinner hidden, status shown | বাদ দেওয়া আইটেমেও একই — স্পিনার আটকায় না | PASS |
| M2 no page errors | — | PASS |
| M3 Bismillah: warnings identical to v11 | সতর্কতা v11-এর মতো হুবহু | PASS |
| M3 Bismillah: pixel-identical to v11 | t=0,5,15,25-এ max diff 0 | PASS |

## কনসোলিডেটেড রিগ্রেশন
`v10-tests/test-regression.js` — **৩৫/৩৫ পাস** (ফিক্সের পর আবার চালানো; R8: APP_VERSION_CODE untouched =1, কোনো আসল API key নেই)।

## নোট
- "আগের" আচরণের তুলনা পুরনো ফাইলে করা যায়নি — v11-এ ড্রয়ার মেনুই নেই (মেনু v12-এর); আগের আচরণ কোড পড়ে যাচাই করা (setStatus → sbShow স্পিনার ছাড়ে না, done/fail ডাকা হয় না)।
- M1/M2 পেজে v14 আপডেট-চেকের startup চেকও চলছিল (FB.db নেই বলে ৩০ সেকেন্ড অপেক্ষা) — টেস্টের ফলে প্রভাব ফেলেনি।
