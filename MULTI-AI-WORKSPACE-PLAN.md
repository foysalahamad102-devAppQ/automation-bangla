# Multi-AI Workspace — Phase 1 Inspection + Plan (BornoMotion)

**তারিখ:** ২০২৬-১২-০৫ · **উৎস:** `MULTI-AI-WORKSPACE-MASTER-PROMPT.md` (Foysal, ২০২৬-১২-০৪ ~১৮:১০; সিদ্ধান্ত: "V18 এর পরে")
**অবস্থা:** শুধু inspection + plan। কোনো app code বদলানো হয়নি। v19 spinner-fix-এর সিদ্ধান্ত অপেক্ষমাণ — সেটা এই plan-এর বাইরে, আলাদা ডেলিভারি।
**নিয়ম:** additive only (আগের কিছু ডিলিট/বদলানো নয়), একই জিনিস দুইবার নয়, সৌন্দর্য অক্ষত (গাঢ় সবুজ-কালো + সোনালি, একই ফন্ট/স্পেসিং), ফ্রি-প্রথম, কোড আগে লিখে Foysal-কে দেখানো → অনুমতির পর app-এ বসানো (কমিট/বিল্ড/ডেলিভারি)।

---

## ১. যা ইতিমধ্যে আছে ও reuse হবে (কোডে যাচাই করা)

Master prompt-এর প্রায় অর্ধেক কাজ v10–v18-এ হয়ে আছে। এগুলো নতুন করে বানানো যাবে না — reuse করতে হবে।

- **Provider registry — ১২টা provider** (`www/index.html:7329` `PV_DEFS`): FreeModel, Gemini AI Studio, Groq, Z.AI, Dahl, **OpenRouter** (master prompt-এর A ইতিমধ্যেই আছে), AIHubMix, AgentRouter, DeepSeek, LLMsRelay, Mistral, Firebase Gemini। প্রতিটার full base URL + default model + বাংলায় hint; পেইডগুলোতে `paid:true` চিহ্ন আছে। সবাই OpenAI-compatible (`/chat/completions`)।
- **Failover engine** (`pvGenerate` :7526 JSON-এর জন্য, `pvChatGenerate` :7572 ফ্রি-টেক্সটের জন্য): primary provider আগে, তারপর `PV_ORDER` ক্রমে (ফ্রি আগে, পেইড পরে, Firebase শেষে); একই provider-এর পরের key আগে, তারপর পরের provider; প্রতিটা key সর্বোচ্চ একবার; Settings-এ failover টগল (ডিফল্ট অন); কোন provider-এ কাজ হলো বাংলায় দেখায়।
- **Error classification** (`pvClassify` :7430): 400-এ failover নয়; 401 key ভুল / 402 ক্রেডিট শেষ / 429 rate limit / 404 মডেল ভুল / 5xx / timeout / খালি উত্তর — প্রতিটার আলাদা বাংলা কারণ। ভুল key চিহ্নিত (`bad`) হয়, কখনো ডিলিট হয় না।
- **Model failover** (`pvModelChain` :7410): এক key-র ভেতরে মডেল বদলে চেষ্টা (404 / মডেল-নামের 400-এ), সীমা নির্দিষ্ট।
- **Per-key Test + model list** (`pvTestKey` :7619, `pvRunTest` :7707): GET `/models` (টোকেন খরচ ছাড়া), সবুজ "সক্রিয়" / লাল "নিষ্ক্রিয়" + বাংলা কারণ / ধূসর "পরীক্ষা করা হয়নি", ফল key-র সাথে সেভ; প্রতি key-র model তালিকা (`keyModels`) সেভ হয়ে Settings-এ dropdown আসে। ElevenLabs/Cartesia-তেও একই Test reuse হয়।
- **Native HTTP পথ** (`pvHttp` :7464): CapacitorHttp native request — CORS নেই এমন provider-ও (LLMsRelay) চলে; WebView fetch fallback। Timeout: request ৬০ সেকেন্ড, key test ১২ সেকেন্ড।
- **একক-কলের ভিত্তি** (`pvChatTextMsgs` :7487): provider+key+model+messages দিয়ে একটা উত্তর আনে — Arena-র parallel কলের মূল একক এটাই হবে (নতুন করে HTTP লেখা নয়)।
- **Settings UI**: ড্যাশবোর্ডের "AI প্রোভাইডার" ক্যাটাগরি (১২ provider, একাধিক key, Test, model dropdown, failover টগল); More → "AI প্রোভাইডার" সারি সেখানেই যায়। Key সেভ থাকে ফোনের localStorage-এ (`automation-bangla-provider-v1`), UI-তে masked দেখায়।
- **Navigation**: ৫-গন্তব্য নিচের ন্যাভ (`www/home.js:115` `NAV5` — হোম/প্রজেক্ট/বানান/টুলস/আরও), Tools স্ক্রিনে ৭ সারি (`rowBtn`, প্রতিটায় `data-action`), Back history stack (`AB.nav`)। Workspace-এর প্রবেশপথ এখানেই বসবে (সিদ্ধান্ত ১ দেখুন)।
- **Chat UI-এর অভিজ্ঞতা**: এডিটরের agent chat (`#aiChat`, `chatSend` :9165, ইতিহাস `abng-chat-v1`) — কিন্তু এটা ভিডিও-এজেন্ট-নির্দিষ্ট (plan-first, JSON), সাধারণ Multi-AI chat নয়। UI প্যাটার্ন reuse হবে, conversation storage নতুন হবে (পুরনোটা ছোঁয়া নয়)।

**সতর্কতা (আছে কিন্তু কাজ করে না):** Firebase Gemini registry-তে আছে, কিন্তু Firebase browser key-র API restriction-এর কারণে app থেকে চলে না (২০২৬-১২-০৩ যাচাই করা)। Workspace-এ এটাকে "চালু" বলে দেখানো যাবে না।

**Master prompt-এর সাথে একটা সংঘাত:** বর্তমান failover chain ফ্রি ব্যর্থ হলে পেইড provider-এও যেতে পারে (key থাকলে)। Master prompt §10 বলে অনুমতি ছাড়া পেইডে switch নয়। Workspace-এর জন্য পেইড-সুরক্ষা যোগ করতে হবে (সিদ্ধান্ত ৩); বিদ্যমান ভিডিও-এজেন্টের আচরণ বদলানো হবে না।

---

## ২. যা সত্যিই নতুন (কোডে নেই — grep-এ ০)

- **Venice AI** — registry-তে নেই। OpenAI-compatible হলে একটা `PV_DEFS` সারি + যাচাই (endpoint master prompt-এ দেওয়া: `https://api.venice.ai/api/v1`)।
- **Direct OpenAI / Anthropic Claude / xAI Grok** — নেই। OpenAI ও Grok সম্ভবত compatible-সারি; **Anthropic-এর API আলাদা ফরম্যাট** — আলাদা adapter লাগবে (headers, messages ফরম্যাট, response ফরম্যাট)। কোডিংয়ের আগে প্রতিটার অফিসিয়াল docs যাচাই করতে হবে (research-first নিয়ম)।
- **Custom Provider** — নেই। নাম + base URL + key + model ID + enable/disable + Test; registry-কে dynamic করতে হবে (বিদ্যমান ১২টা অপরিবর্তিত, custom গুলো শেষে যোগ)।
- **Multi-AI Workspace স্ক্রিন + সাধারণ AI Chat** — নতুন মডিউল: provider/model বেছে সাধারণ কথোপকথন (ভিডিও-এজেন্ট থেকে আলাদা)।
- **Model Explorer UI** — model তালিকা প্রতি key-তে সেভ আছে, কিন্তু খোঁজা/ফিল্টার/favorite/default বাছাইয়ের স্ক্রিন নেই। Metadata (context, দাম, capability) শুধু যেখানে provider দেয় সেখানেই দেখানো যাবে — OpenRouter-এর `/models` দাম/context দেয়, বেশিরভাগ provider শুধু model ID দেয়; না থাকলে "তথ্য নেই" লিখতে হবে, বানানো যাবে না।
- **Multi-Model Arena (parallel)** — এক prompt, বাছাই করা একাধিক model-এ একসাথে কল, প্রতিটার আলাদা প্যানেল, সময়, আলাদা error, copy, retry। Classic (২–৩ model) ও Multi-Model (বেশি model, concurrency সীমা) — একই Arena-র দুই preset। পেইড/বেশি model হলে চালানোর আগে নিশ্চিতকরণ।
- **Answer Comparison** — পাশাপাশি পড়া, পছন্দ বাছাই, অন্য model দিয়ে review, consolidated উত্তর, export। AI score থাকলে "যাচাই করা সত্য নয়" সতর্কতা + evaluator model-এর নাম দেখাতে হবে।
- **Usage & Cost Monitor** — এখন response-এর `usage` ফিল্ড ফেলে দেওয়া হয় (`pvChatTextMsgs` শুধু text ফেরত দেয়)। Token/খরচ গুনতে হলে additive ভাবে metadata ফেরত আনার পথ লাগবে; দাম শুধু provider দিলে (OpenRouter) বা ইউজার বসালে — নইলে "তথ্য নেই"। খরচের সীমা + পেইড নিশ্চিতকরণ।
- **Conversation Management** — একাধিক conversation, rename, search, export/import, regenerate, stop। নতুন storage key (যেমন `abng-mai-conv-v1`); localStorage কোটা (~৫MB) মাথায় রেখে সীমা/সতর্কতা।
- **Local Models (Ollama)** — নেই। Custom provider-এর বিশেষ রূপ: LAN server-এর ঠিকানা + Test + model discovery। ফোনে Ollama চলে না (সীমাবদ্ধতা ৪ দেখুন)।
- **Streaming** — এখন নেই (পুরো উত্তর একবারে আসে)। Native `pvHttp` streaming দেয় না; fetch-SSE পথে CORS-ওয়ালা provider (LLMsRelay) আটকাবে। তাই streaming আলাদা ধাপে, যেখানে সম্ভব সেখানে, fallback হিসেবে পুরো-উত্তর পথ থাকবে।
- **Send to BornoMotion Editor** — সাধারণ উত্তর থেকে এডিটরে পাঠানোর handoff নেই (এজেন্ট chat নিজেই ভিডিও বানায়, সেটা আলাদা)। নিশ্চিতকরণ ছাড়া বিদ্যমান প্রজেক্ট overwrite নয়।
- **API Key Manager-এর বাকি অংশ** — add/edit/delete/Test/একাধিক key আছে; নতুন: key enable/disable, শেষ error দেখানো, manual key বাছাই।

---

## ৩. বাস্তবায়ন ক্রম (ছোট ছোট ধাপ)

প্রতিটা ধাপ: কোড আগে লিখে Foysal-কে দেখানো → অনুমতি → app-এ বসানো। প্রতিটা ধাপে নতুন টেস্ট (`v10-tests/test-multi-ai.js` নতুন ফাইল) + রিগ্রেশন (৩৫/৩৫) + `test-v18.js` (৩৬৭/৩৬৭) অক্ষত থাকতে হবে। নতুন স্ক্রিন/সারি শুধু তখনই আসবে যখন ফিচারটা সত্যিই কাজ করে — "শীঘ্রই আসছে" বোতাম নয় (Foysal-এর ২০২৬-১২-০৪ সিদ্ধান্ত)। নতুন মডিউলের কোড আলাদা ফাইলে (`www/multi-ai.js`, additive) রাখার প্রস্তাব — `index.html`-এ শুধু script tag + hook; এতে ভিডিও এডিটরের কোডে হাত পড়ে না।

1. **Docs যাচাই (কোড নয়):** Venice / OpenAI / Anthropic / xAI-এর অফিসিয়াল API docs থেকে endpoint, auth, model discovery, streaming যাচাই করে এই plan-এ নোট যোগ। ফাইল: শুধু এই plan। টেস্ট: নেই।
2. **Venice + compatible direct provider সারি:** `PV_DEFS`-এর শেষে Venice (ও যাচাই হলে OpenAI/Grok) যোগ — বিদ্যমান ১২টা অপরিবর্তিত, ক্রমে ফ্রি-আগে নীতি মেনে। ফাইল: `www/index.html`। টেস্ট: registry-তে একবারই আছে, Test পথ mock-এ চলে, failover chain ভাঙে না।
3. **Workspace স্ক্রিন + সাধারণ AI Chat:** Tools থেকে প্রবেশ (সিদ্ধান্ত ১ অনুযায়ী), provider/model বাছাই (সেভ করা `keyModels` reuse), একাধিক conversation-এর ভিত্তি storage, উত্তর copy/regenerate/stop। ফাইল: `www/multi-ai.js` (নতুন), `www/home.js` (এক সারি), `www/index.html` (script tag + hook)। টেস্ট: mock provider-এ chat round-trip, conversation সেভ/ফেরা, ব্যাক বোতাম, থিম মিল।
4. **Model Explorer:** সব connected provider-এর সেভ করা model তালিকা এক স্ক্রিনে — খোঁজা, provider ফিল্টার, favorite, default বাছাই, refresh (Test পথ reuse)। দাম/context শুধু provider দিলে। ফাইল: `www/multi-ai.js`। টেস্ট: ফিল্টার/খোঁজা, favorite সেভ, metadata না থাকলে "তথ্য নেই"।
5. **Arena (parallel):** model বাছাই (Classic ২–৩ / Multi বেশি, concurrency সীমা), একসাথে কল (`pvChatTextMsgs` reuse, একটা ব্যর্থ হলে বাকিগুলো থামে না), প্যানেলে সময়/error/copy/retry, পেইড হলে আগে নিশ্চিতকরণ। ফাইল: `www/multi-ai.js`। টেস্ট: mock-এ ৩ parallel, একটা fail হলেও বাকি আসে, cancel কাজ করে।
6. **Answer Comparison:** Arena-র উত্তর পাশাপাশি, পছন্দ বাছাই, reviewer model দিয়ে review + consolidated উত্তর (বিদ্যমান failover পথ reuse), export (টেক্সট ফাইল), score-সতর্কতা লেখা। ফাইল: `www/multi-ai.js`। টেস্ট: mock review, export বিষয়বস্তু, সতর্কতা লেখা আছে।
7. **Usage & Cost:** response metadata ধরা (additive — পুরনো পথ অপরিবর্তিত), provider/model অনুযায়ী request/token/সময়/error গোনা, দাম শুধু জানা থাকলে, খরচ-সীমা + সতর্কতা। ফাইল: `www/index.html` (metadata পথ), `www/multi-ai.js` (dashboard)। টেস্ট: mock usage গোনা ঠিক, দাম না জানলে "তথ্য নেই"।
8. **Custom Provider + Local (Ollama) endpoint:** নিজের base URL/key/model যোগ, enable/disable, Test; Local-এর জন্য LAN ঠিকানা + পৌঁছানো যায় কি না যাচাই, না গেলে বাংলায় কারণসহ disabled। ফাইল: `www/index.html` (dynamic registry), `www/multi-ai.js`। টেস্ট: custom সেভ/মুছা, বিদ্যমান ১২টা অপরিবর্তিত, unreachable server-এ সৎ error।
9. **Anthropic adapter (যদি Foysal চান):** আলাদা ফরম্যাটের adapter, একই Test/failover/Arena-তে অংশ নেবে। ফাইল: `www/index.html` বা `www/multi-ai.js`। টেস্ট: mock Anthropic response parse, error classification।
10. **Send to Editor + Conversation export/import:** উত্তর বেছে এডিটরে পাঠানো (নিশ্চিতকরণসহ, overwrite নয়), conversation export/import। ফাইল: `www/multi-ai.js`, `www/index.html` (hook)। টেস্ট: handoff-এ প্রজেক্ট নষ্ট হয় না।
11. **Streaming (সম্ভাব্যতা যাচাই আগে):** কোন provider-এ fetch-SSE চলে পরীক্ষা; চললে Arena/Chat-এ ধীরে ধীরে লেখা, না চললে পুরো-উত্তর fallback। ফাইল: `www/multi-ai.js`। টেস্ট: mock SSE, fallback।
12. **শেষ যাচাই + ডেলিভারি রিপোর্ট:** পুরো রিগ্রেশন, ফোনে যাচাই (আসল key দিয়ে Test, Arena), master prompt §20 অনুযায়ী রিপোর্ট (নতুন/বদলানো ফাইল, provider অবস্থা, সীমাবদ্ধতা)। কমিট/বিল্ড/ডেলিভারি শুধু Foysal-এর অনুমতিতে।

ধাপ ২–৬ = মূল Workspace (প্রথম ডেলিভারিযোগ্য অংশ); ৭–১১ পরে ধাপে ধাপে (সিদ্ধান্ত ২)।

---

## ৪. সীমাবদ্ধতা (সৎভাবে)

- **G0DM0D3 AGPL-3.0:** ওই প্রজেক্টের কোড কপি/এমবেড করা হবে না। শুধু ধারণা (Arena, Comparison) দেখে নিজে স্বাধীনভাবে বানানো হবে — কোনো AGPL বাধ্যবাধকতা app-এ ঢুকবে না।
- **Backend নেই:** app-এর কোনো সার্ভার নেই; key ফোনের localStorage-এ থাকে (UI-তে masked, কিন্তু ডিভাইসে plaintext — এখনকার অবস্থাও তাই)। Master prompt-এর "encrypted server-side storage / server proxy" করতে হলে আলাদা backend লাগবে (খরচ + রক্ষণাবেক্ষণ) — এই plan-এ নেই; চাইলে আলাদা সিদ্ধান্ত।
- **Ollama ফোনে চলে না:** Android app-এর ভেতরে desktop Ollama চলবে না। শুধু একই নেটওয়ার্কে পৌঁছানো যায় এমন server (যেমন বাসার PC-তে Ollama) থাকলে connect হবে; না থাকলে ফিচার সৎভাবে disabled থাকবে, ভুয়া model দেখানো হবে না। LAN-এর http ঠিকানায় Android-এর cleartext নীতিও যাচাই করতে হবে।
- **Metadata/দাম সব provider দেয় না:** বেশিরভাগ শুধু model ID দেয়। দাম/context/capability না পেলে "তথ্য নেই" — বানানো সংখ্যা দেখানো হবে না। Token গোনা হবে শুধু response-এ `usage` এলে।
- **Streaming সব জায়গায় নয়:** CORS-ছাড়া provider-এ fetch-SSE আটকাতে পারে; সেখানে পুরো উত্তর একবারে আসবে।
- **Consumer subscription ≠ API access:** ChatGPT/Claude সাবস্ক্রিপশন থাকলেই API key মিলবে না — প্রতিটা direct provider-এ আলাদা API key (অনেক ক্ষেত্রে পেইড) লাগবে। ফ্রি-প্রথম নীতিতে ডিফল্ট বাছাই ফ্রি provider/model-ই থাকবে।
- **localStorage কোটা:** conversation ইতিহাস বড় হলে জায়গা শেষ হতে পারে — সীমা ও পুরনো মুছার সতর্কতা থাকবে; খসড়া/প্রজেক্টের জায়গা নষ্ট করা যাবে না।

---

## ৫. Foysal-এর সিদ্ধান্ত দরকার (সর্বোচ্চ ৩টা)

1. **প্রবেশপথ কোথায়?** Master prompt বলে নতুন main navigation entry; কিন্তু v18-এ ৫-গন্তব্য ন্যাভ আপনার সিদ্ধান্তে হয়েছে, ৬ষ্ঠ ট্যাব বসালে ভিড় হবে ও সৌন্দর্য নষ্ট হতে পারে। **সুপারিশ: Tools স্ক্রিনে "Multi-AI Workspace" সারি** — ন্যাভ ৫টাই থাকবে, Workspace নিজের স্ক্রিনে খুলবে।
2. **প্রথম ডেলিভারির পরিধি?** **সুপারিশ: ধাপ ২–৬ আগে** (Venice + Workspace Chat + Model Explorer + Arena + Comparison) এক ডেলিভারিতে, তারপর Usage/Custom/Local/Streaming ধাপে ধাপে — প্রতিটা ধাপ ফোনে যাচাই করে এগোনো যাবে। সব একসাথে করলে যাচাই কঠিন ও দেরি বেশি।
3. **পেইড সুরক্ষা?** **সুপারিশ: Workspace-এ ডিফল্ট ফ্রি-only** — পেইড provider/model বাছাই বা Arena-তে পেইড থাকলে চালানোর আগে নিশ্চিতকরণ চাইবে, নিজে থেকে পেইডে switch হবে না। বিদ্যমান ভিডিও-এজেন্টের failover আচরণ আগের মতোই থাকবে।

---

*পরের ধাপ: Foysal এই plan দেখে সিদ্ধান্ত ১–৩ জানালে ধাপ ১ (docs যাচাই) থেকে শুরু। কোড লেখা হবে আগে, দেখানো হবে, অনুমতির পর app-এ বসবে।*

---

## ধাপ ১ — অফিসিয়াল docs যাচাই (২০২৬-১২-০৫)

- **Venice AI:** OpenAI-compatible; base `https://api.venice.ai/api/v1`, `POST /chat/completions`, `GET /models`, Bearer key, streaming সমর্থিত। API ব্যবহারে balance/credits লাগে, তাই provider **paid**। Model ID runtime-এ `GET /models` থেকে নেওয়া উচিত; registry default হিসেবে অফিসিয়াল model page-এ যাচাই করা `zai-org-glm-5-2` রাখা হবে, Test/refresh দিয়ে বদলানো যাবে। উৎস: https://docs.venice.ai/api-reference/endpoint/chat/completions · https://docs.venice.ai/models/glm-5-2 · https://docs.venice.ai/llms-full.txt
- **OpenAI:** base `https://api.openai.com/v1`, `POST /chat/completions`, `GET /models`, Bearer key, streaming সমর্থিত; API **paid**। Default `gpt-6-luna` অফিসিয়াল model page-এ Chat Completions সমর্থিত ও তুলনামূলক সাশ্রয়ী। নতুন reasoning model-এ `temperature` পাঠানো যাবে না এবং token cap `max_completion_tokens` ব্যবহার করতে হবে। উৎস: https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create · https://developers.openai.com/api/reference/resources/models/methods/list · https://developers.openai.com/api/docs/models/gpt-6-luna
- **xAI/Grok:** OpenAI-compatible predecessor হিসেবে `POST https://api.x.ai/v1/chat/completions`, `GET https://api.x.ai/v1/models`, Bearer key; API **paid**। অফিসিয়াল উদাহরণে model `latest` আছে, কিন্তু নির্দিষ্ট স্থায়ী default যাচাইয়ে model list refresh-ই নির্ভরযোগ্য; registry default অফিসিয়াল উদাহরণের `latest`, Test/refresh দিয়ে যাচাই করতে হবে। উৎস: https://docs.x.ai/developers/rest-api-reference/inference/chat-completions · https://docs.grok.com/developers/rest-api-reference/inference/models
- **Anthropic Claude:** native Messages API `POST https://api.anthropic.com/v1/messages`, model list `GET /v1/models`; header-এ `Authorization: Bearer` অথবা legacy `x-api-key`, সঙ্গে আবশ্যক `anthropic-version` ও JSON content type। Request/response OpenAI-compatible নয় (`max_tokens`, content blocks), তাই এই ধাপে provider যোগ করা হবে না; adapter plan ধাপ ৯-এ। উৎস: https://platform.claude.com/docs/en/api/overview · https://platform.claude.com/docs/en/api/typescript/models/list
- **সিদ্ধান্ত:** ধাপ ২-তে Venice, OpenAI, xAI/Grok registry-র শেষে paid হিসেবে যোগ হবে। কোনো live key দিয়ে connection test হয়নি; phone-এ আসল key Test বাকি।

