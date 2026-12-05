# Multi-AI Workspace — Status

**অনুমোদন:** Foysal, ২০২৬-১২-০৫ ~১১:৩৪ — সুপারিশ অনুযায়ী ধাপ ২–৬ শুরু।
**Plan:** `MULTI-AI-WORKSPACE-PLAN.md`
**সিদ্ধান্ত:** Tools থেকে প্রবেশপথ; প্রথমে ধাপ ২–৬; ডিফল্ট ফ্রি-only, পেইড provider/model ব্যবহারের আগে নিশ্চিতকরণ।
**সীমানা:** লোকাল কোডিং + টেস্ট আগে; Foysal-কে দেখিয়ে অনুমতির পর কমিট/বিল্ড/ডেলিভারি। v19 spinner-fix-এর লোকাল বদল অক্ষত থাকবে।

## অগ্রগতি
- ধাপ ১ (অফিসিয়াল docs যাচাই): ✅ সম্পূর্ণ — Venice/OpenAI/xAI compatible, Anthropic native adapter পরে; উৎস plan-এ যোগ হয়েছে
- ধাপ ২ (Venice + যাচাই হওয়া compatible direct provider): চলছে
- ধাপ ৩ (Workspace স্ক্রিন + সাধারণ AI Chat): অপেক্ষমাণ
- ধাপ ৪ (Model Explorer): অপেক্ষমাণ
- ধাপ ৫ (Arena): অপেক্ষমাণ
- ধাপ ৬ (Answer Comparison): অপেক্ষমাণ

## বাস্তবায়ন রেকর্ড — ধাপ ২–৬ (২০২৬-১২-০৫, লোকাল)

> উপরের প্রাথমিক অগ্রগতি-তালিকার পরের হালনাগাদ এখানে। কোনো commit/build/GitHub/Firestore/delivery হয়নি।

### ধাপ ১ — অফিসিয়াল docs যাচাই
- ✅ Venice, OpenAI, xAI/Grok OpenAI-compatible; Anthropic native Messages API, adapter plan ধাপ ৯-এ।
- উৎস ও endpoint/auth/model সিদ্ধান্ত `MULTI-AI-WORKSPACE-PLAN.md`-এর শেষ অংশে যোগ হয়েছে।
- Live key connection test হয়নি; ফোনে আসল key দিয়ে Test বাকি।

### ধাপ ২ — Provider registry
- ✅ বিদ্যমান ১২ provider ও তাদের ক্রম অপরিবর্তিত; শেষে একবার করে Venice AI, OpenAI, xAI Grok যোগ হয়েছে। তিনটিই paid চিহ্নিত, বাংলা hint আছে।
- Venice default `zai-org-glm-5-2`, OpenAI default `gpt-6-luna`, xAI default `latest`; Test/refresh দিয়ে আসল model list আনা যাবে।
- OpenAI request-এ `temperature` বাদ ও `max_completion_tokens` ব্যবহার হয়।
- `pvTestKey` এখন provider দিলে model metadata (context/description/pricing/capabilities/owner) ফেরত দেয়; না দিলে বানানো হয় না।
- ফাইল: `www/index.html`।

### ধাপ ৩ — Workspace + সাধারণ AI Chat
- ✅ Tools-এর শেষে “Multi-AI Workspace” সারি; নিচের navigation ৫টাই আছে।
- ✅ আলাদা `www/multi-ai.js`; বিদ্যমান video-agent chat/storage ছোঁয়া হয়নি।
- ✅ Provider/model বাছাই, একাধিক conversation, rename, দুই-চাপে delete, copy, regenerate, stop, back navigation।
- ✅ Conversation storage `abng-mai-conv-v1`; সর্বোচ্চ ৩০ conversation ও প্রতি conversation-এ শেষ ১০০ message রাখা হয়।
- ফাইল: `www/multi-ai.js`, `www/home.js`, `www/index.html` (script/nav hook)।

### ধাপ ৪ — Model Explorer
- ✅ Connected provider-এর saved model, search, provider filter, favorites-only, favorite, Workspace default, Chat-এ ব্যবহার, provider refresh।
- ✅ Refresh বিদ্যমান `pvTestKey` পথ reuse করে `keyModels`/Test অবস্থা হালনাগাদ করে।
- ✅ Metadata শুধু provider দিলে; না থাকলে “তথ্য নেই”।
- Firebase/keyless provider Workspace-এ দেখানো হয় না, তাই Firebase Gemini চালু বলে দেখানো হয় না।

### ধাপ ৫ — Arena
- ✅ Classic ২–৩ model, Multi সর্বোচ্চ ৮ model, concurrency ১–৫।
- ✅ Parallel worker pool, আলাদা panel/status/time/error, copy, retry, cancel-all।
- ✅ এক model fail হলেও বাকিগুলো চলে; ফল `abng-mai-arena-v1`-এ সেভ থাকে।

### ধাপ ৬ — Answer Comparison
- ✅ উত্তর পাশাপাশি horizontally scroll করে পড়া, পছন্দের উত্তর বাছাই ও সেভ।
- ✅ Reviewer model দিয়ে review + consolidated উত্তর; evaluator provider/model দেখায়।
- ✅ “AI review/score যাচাই করা সত্য নয়” সতর্কতা UI ও export-এ আছে।
- ✅ Text export download ও export copy।

### Paid/free আচরণ
- Workspace ডিফল্টে প্রথম পরিচিত ফ্রি model বাছে; saved Workspace default থাকলে সেটাই আগে আসে।
- Paid provider, OpenRouter-এর `:free` নয় এমন model, এবং AIHubMix/AgentRouter-এর ফ্রি নিশ্চিত নয় এমন model চালানোর আগে স্পষ্ট নিশ্চিতকরণ চায়।
- Chat, Arena, Arena retry ও reviewer—সব পথেই একই paid guard। নিজে থেকে paid-এ switch হয় না।
- বিদ্যমান video-agent failover আচরণ বদলানো হয়নি; নতুন paid provider registry-র শেষে থাকায় পুরনো ক্রম অক্ষত।

### টেস্ট
- নতুন `v10-tests/test-multi-ai.js`: **৩৭/৩৭ PASS** (mock provider; আসল key/API নয়)।
- যাচাই হয়েছে: registry dedupe/order, Venice/OpenAI/xAI Test mock, OpenAI body, Tools entry, ৫ navigation, ফ্রি default, chat/copy/regenerate/stop, একাধিক conversation/rename, paid confirmation cancel/confirm, Explorer search/favorite/default/refresh/metadata, Arena partial failure/cancel, Comparison preferred/review/evaluator/warning/export, back, theme, 360px overflow, page error নেই।
- বিদ্যমান suite-এর চূড়ান্ত সংখ্যা এই রেকর্ডের শেষে যোগ হবে।

### বদলানো/নতুন ফাইল
- `www/index.html` — provider registry, model persistence, OpenAI body, metadata, abort signal, Multi-AI nav/script hook; v19 spinner-fix অক্ষত।
- `www/home.js` — Tools-এ Multi-AI Workspace সারি।
- `www/multi-ai.js` — নতুন Workspace মডিউল।
- `v10-tests/test-multi-ai.js` — নতুন mock টেস্ট।
- `v10-tests/test-v18.js`, `v10-tests/test-v17.js`, `v10-tests/test-regression.js` — নতুন module copy ও ১৫-provider প্রত্যাশা অনুযায়ী হালনাগাদ; টেস্ট সংখ্যা কমানো হয়নি।
- `MULTI-AI-WORKSPACE-PLAN.md`, `MULTI-AI-WORKSPACE-STATUS.md` — docs নোট ও এই রেকর্ড।

### জানা সীমাবদ্ধতা / বাকি
- আসল key দিয়ে Venice/OpenAI/xAI live Test ও ফোনের WebView/native HTTP যাচাই বাকি।
- Anthropic adapter, Usage/Cost, Custom Provider, Ollama, streaming, Send to Editor এই ধাপে নেই।
- Key আগের মতোই ফোনের localStorage-এ থাকে; UI-তে key দেখানো হয় না। Backend/encrypted server storage নেই।
- Conversation localStorage-এ থাকে; cap আছে, কিন্তু export/import এই ধাপে নেই।
- Arena/Chat উত্তর পুরোটা একবারে আসে; streaming নেই।
- Delivery-র আগে Foysal-এর অনুমতি লাগবে; তারপরই commit/build/in-app update।

### ফোনে Foysal যা দেখবেন
1. Tools → Multi-AI Workspace খোলে কি না, নিচে ৫ navigation ঠিক আছে কি না।
2. Settings → AI প্রোভাইডার-এ Venice/OpenAI/xAI সারি, key বসানো ও Test।
3. ফ্রি model-এ Chat, copy/regenerate/stop ও ব্যাক বোতাম।
4. Paid model বাছলে খরচের নিশ্চিতকরণ আসে কি না।
5. Model Explorer search/favorite/default/refresh।
6. Arena-তে ২–৩ model, একটা fail হলেও বাকি উত্তর, cancel/retry।
7. Comparison-এ পছন্দ, reviewer review, consolidated উত্তর ও text export।
8. 360px-এ লেখা/বোতাম কাটা বা clutter লাগে কি না।

### চূড়ান্ত লোকাল যাচাই
- `v10-tests/test-multi-ai.js`: **৩৭/৩৭ PASS**।
- `v10-tests/test-v18.js`: **৩৬৭/৩৬৭ PASS**। প্রথম চালানোয় Tools-এর নতুন অষ্টম সারির জন্য পুরনো F3 প্রত্যাশা fail করেছিল; প্রত্যাশা ৮ সারি করে আবার চালিয়ে সব pass।
- `v10-tests/test-regression.js`: **৩৫/৩৫ PASS**।
- `v10-tests/test-v17.js`: **৭৮/৭৮ PASS**; Bismillah টেক্সট-ছাড়া render pixel max diff **০**।
- কোনো commit/build/GitHub/Firestore/delivery হয়নি। Foysal দেখে অনুমতি দিলে পরের ধাপ delivery।

### v19 delivery
- Foysal অনুমতি দিয়েছেন ২০২৬-১২-০৫ ~১৫:২৫: spinner fixসহ v19 ডেলিভারি।
- Delivery শুরু হয়েছে; commit/build/verification শেষ হলে এখানে ফল যোগ হবে।
