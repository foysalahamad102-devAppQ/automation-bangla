# v16 স্ট্যাটাস — নেট ফিক্স

Foysal অনুমোদন: ২০২৬-১২-০৪ ~১৫:১৯ (voice call, "Okay শুরু করো")।

## ধাপ
| ধাপ | কাজ | অবস্থা |
|---|---|---|
| ১ | নেট ফিক্স (config প্যাচ সরানো + pvHttp নেটিভ রাউটিং + লাইসেন্স ৩ বার retry) | ✅ সম্পূর্ণ (লোকাল) |
| ২ | কমিট + বিল্ড + ডেলিভারি | ⏳ বাকি (প্যারেন্ট এজেন্টের কাজ) |

## ধাপ ১-এর সারাংশ
- `capacitor.config.json` (১৮১ → ১৩৬ বাইট): `plugins: {CapacitorHttp: {enabled: true}}` সরানো।
- `www/index.html` (৬৯১,৫১৮ → ৬৯৪,৭৭০ বাইট): নতুন `pvHttp()` হেল্পার — প্রোভাইডার chat/models কল নেটিভ `CapacitorHttp.request()` দিয়ে, প্লাগইন না থাকলে WebView fetch fallback; ElevenLabs/Cartesia/Firebase/APK ডাউনলোড ছোঁয়া হয়নি; `licCheck()`-এ ৩ বার retry (~৫ সেকেন্ড ব্যবধানে; ক্যাশ বৈধ থাকলে আগের মতোই সঙ্গে সঙ্গে খোলে)।
- টেস্ট: `v10-tests/test-net-fix.js` **৫১/৫১ পাস** + কনসোলিডেটেড রিগ্রেশন **৩৫/৩৫ পাস**; Bismillah v1 পিক্সেল-অভিন্ন (max diff 0.00), সতর্কতা v11-এর মতো।
- আপডেট-চেক গ্রহণযোগ্যতা (Foysal ২০২৬-১২-০৪ ~১৫:২৪): mocked Firestore-এ নতুন ভার্সন থাকলে ব্যাজ সোনালি হয়, মেনু চেক আসল স্ট্যাটাস দেয়; ব্যাজ/UI-এর আকার বদলায়নি।
- বিস্তারিত: [CHANGELOG-v16-net-fix.md](CHANGELOG-v16-net-fix.md), [TEST-REPORT-v16-net-fix.md](TEST-REPORT-v16-net-fix.md)
