# CHANGELOG — Automation Bangla v2

তারিখ: 2026-12-03। ভিত্তি: `www/index.html` (APP_VERSION_CODE=4, v4 APK-র কোড)।
নিয়ম: **additive only** — আগের কোনো কোড, ফিল্ড বা ফিচার মোছা/বদলানো হয়নি; নতুন সবকিছু আগের
কাজের সাথে যুক্ত করা হয়েছে। লাইসেন্স / Firebase / অ্যাডমিন / auto-update / FreeModel কোড
একদম ছোঁয়া হয়নি। কমিট/পুশ করা হয়নি — শুধু লোকাল ফাইল।

## §1 — JSON Schema v2 (পেছন-সামঞ্জস্য রেখে)
- `ensure()` এখন নতুন ঐচ্ছিক ফিল্ড নরমালাইজ করে: `effects`, `elements`, `sfx`, `text`
  (animation/position/size/color/arabic_color/reference_color), `audio` (auto_sfx, text_sfx,
  sfx_volume, sfx তালিকা, background_music style), `end_card` (color/bg), `captions`
  (color/background), `colors` (দৃশ্যের গ্রেডিয়েন্ট রং, ২–৩টি)।
- নতুন `parseJsonLenient()` — কোড ফেন্স (```json), স্মার্ট কোট (“ ” ‘ ’), ট্রেলিং কমা সহ্য
  করে; JSON না পেলে পরিষ্কার এরর দেয়।
- `applyObject()` এখন সারাংশ দেখায়: দৃশ্য সংখ্যা, মোট সেকেন্ড, সাউন্ড সংখ্যা, ইফেক্ট সংখ্যা।
- পুরনো v1 JSON হুবহু চলে (T7) — `on_screen_text` স্ট্রিং, `transition: 'ফেড'`,
  `background_music.type` (পুরনো লেখা) সব আগের মতো কাজ করে।

## §2 — রং ব্যবস্থা (resolveColor)
- নতুন `resolveColor(v, fb)` — hex / rgb(a) / hsl(a) / palette নাম (primary, secondary,
  text, background, accent, highlight) / CSS কালার নাম সব চেনে; চিনতে না পারলে সতর্কতা
  দিয়ে fallback রং ব্যবহার করে।
- `PAL_KEYS` = primary, secondary, text, background, accent, highlight।
- দৃশ্যের `colors` (২–৩টি) দিয়ে গ্রেডিয়েন্ট, `text.color` / `arabic_color` /
  `reference_color`, `end_card.color`/`bg`, `captions.color`/`background`, এলিমেন্ট ও
  ইফেক্টের রং — সব জায়গায় প্রয়োগ। এডিটরে কালার পিকার যুক্ত।

## §3 — FX রেজিস্ট্রি: ২৪টি ইফেক্ট
geometric, rays, stars, bokeh, dust, sparkles, rain, snow, fireflies, glow, grain,
confetti, bubbles, lightning, shooting_stars, clouds, waves, lanterns, petals, mist,
light_leak, ripples, embers, vignette_pulse।
- প্রতিটির বাংলা লেবেল (`FX_LABEL`) ও বাংলা/ইংরেজি alias (`FX_ALIAS`)।
- `FX` অবজেক্টে প্রতিটির আঁকার ফাংশন — seeded RNG (`mulberry32`) বলে প্রিভিউ আর এক্সপোর্টের
  ফ্রেম হুবহু এক।
- `lightningTimes(dur)` — রেন্ডারার ও সাউন্ড ইঞ্জিন একই ফাংশন ব্যবহার করে (বজ্রের আলো ও
  শব্দ একই সময়ে)।
- আঁকার ক্রম: bg → effects → ভিনিয়েট → elements → text → captions। `geometric` (তারকা
  গ্রিড) আগের মতো `drawBg`-তেই আঁকা হয়, দুবার নয়।

## §4 — এলিমেন্ট রেজিস্ট্রি: ২২টি
circle, ring, rect, line, star, crescent, text, counter, progress_bar, heart, star5,
cloud, sun, mosque, lantern, arrow, check, banner, burst, ripple, speech_bubble, book।
- `drawEl(el, …)` — প্রতিটির আঁকার কোড, `EL_LABEL` বাংলা নাম।
- এলিমেন্ট অ্যানিমেশন ১৬টি (`EL_ANIMS`): fade, pop, pulse, rotate, float, draw,
  slide_up, slide_down, slide_left, slide_right, bounce, shake, swing, blink, grow, none।
- এডিটরে এলিমেন্ট যোগ/মোছা/সম্পাদনা (লেখা, কাউন্টার from→to, প্রগ্রেস মান, তীরের কোণ,
  আয়তের উচ্চতা, রং, অবস্থান, আকার, সময়)।

## §5 — টেক্সট অ্যানিমেশন: ১৫টি
fade_up, fade, slide_up, slide_down, pop, bounce, zoom_in, blur_in, pulse,
typewriter, word_by_word, rise_letters, wave, stagger_lines, none — সবগুলোর বাংলা লেবেল।
- `graphemes()` — `Intl.Segmenter` দিয়ে অক্ষর ভাঙা (যৌগাক্ষর/ইমোজি ভাঙে না); না থাকলে
  fallback।
- `lineAnim()` + `drawLineLetters()` — অক্ষরে-অক্ষরে / শব্দে-শব্দে অ্যানিমেশন।
- `drawTexts()` পুনর্লেখন (একই সিগনেচার): আরবি + বাংলা + রেফারেন্স ব্লক, অবস্থান
  (top/center/bottom), আকার গুণক, ক্যাপশন বার।
- ছোট নোট: `isArabic()` হেল্পার লেখা আছে কিন্তু কোথাও ডাকা হয় না (আরবি ব্লক
  `getOST()` দিয়েই চেনা হয়) — ক্ষতিকর নয়, ভবিষ্যতে ব্যবহারের জন্য রাখা।

## §6 — ট্রানজিশন ১৪টি + ক্যামেরা
- ট্রানজিশন: fade, dissolve, slide_left, slide_right, slide_up, slide_down, zoom,
  wipe, iris, flash, blinds, spin, glitch, cut — বাংলা নামসহ (`TR_LABEL`)।
- `trType()` পুরনো বাংলা নামও চেনে ('ফেড', 'ক্রস-ডিসলভ', 'কাট', 'ফেড আউট' …)।
- `drawTransition()` — fade/dissolve/cut আগের কোড পথেই আছে; বাকি ১১টি নতুন ইঞ্জিনে।
- `camOf()` — zoom_in / zoom_out / pan / tilt_up / tilt_down / static + `shake` ও
  `rotate` (পুরনো বাংলা ক্যামেরা শব্দের মান আগের মতোই)।
- `drawBg()` ক্যামেরা প্রয়োগ করে (জুম, প্যান, টিল্ট, কাঁপা, ঘূর্ণন)।

## §7 — সাউন্ড ইঞ্জিন (WebAudio, ফাইল ছাড়া)
- ২৫টি সিন্থ সাউন্ড (`SFX_TYPES` + বাংলা `SFX_LABEL`): whoosh, whoosh_soft, ding,
  chime, bell, drop, water, wind, birds, rain, thunder, heartbeat, tick, pop, impact,
  riser, sparkle, page_flip, splash, fire, success, glitch, zap, bubble, magic।
- `buildSoundtrack()` — `OfflineAudioContext`-এ পুরো ভিডিওর সাউন্ডট্র্যাক আগে থেকে বানায়,
  সিগনেচার-ক্যাশ সহ; ব্যাকগ্রাউন্ড মিউজিক স্টাইল ৪টি: none, nature, ambient_pad,
  cinematic_drone (কম্প্রেসর দিয়ে মিক্স)।
- `sfxEvents()` — অটো-সিঙ্ক: দৃশ্য বদলে whoosh_soft, টাইপরাইটার লেখায় tick, এলিমেন্টে
  pop, বজ্রপাতের সময় thunder, বৃষ্টি/পানি/বাতাস/পাখি/আগুন/হৃদস্পন্দনে ব্যাকগ্রাউন্ড বেড।
- `startAudio()` আপলোড করা ভয়েস/মিউজিকের সাথে সিন্থ বাফার মিক্স করে; `exportVideo()`
  `MediaStreamDestination` দিয়ে ভিডিওর সাথে অডিও ট্র্যাক জুড়ে দেয়।
- সেটিংস ট্যাবে: মিউজিক ভলিউম স্লাইডার, সাউন্ড ইফেক্ট ভলিউম স্লাইডার, "অটো সাউন্ড চালু"
  সুইচ। দৃশ্যে সাউন্ড সারি + "▶ শুনুন" স্যাম্পল বোতাম (`playSample`)।

## §8 — স্ট্যাটাস বার
- নতুন `#statusBar` (নিচে ভাসমান): স্পিনার + লেখা + প্রগ্রেস বার; সফল হলে সবুজ ✓,
  ব্যর্থ হলে লাল ✗; সফল বার্তা ২.৫ সেকেন্ড পর নিজে লুকায়।
- `setStatus(msg, ok?)` / `doneStatus(text)` / `failStatus(text)` — applyObject,
  exportVideo, saveFile, AI, JSON লোডে ডাকা হয় (লাইসেন্স গেটে নয়)।
- পরিকল্পনায় `setStatus`-কে `jSetStatus` নামে বদলানোর কথা ছিল; বাস্তবে একটাই
  `setStatus` রাখা হয়েছে — পুরনো দুই-আর্গুমেন্ট কলগুলোও একই ফাংশনে চলে, তাই নামের
  সংঘাত নেই (কোডে মন্তব্যে লেখা আছে)।

## §9 — সতর্কতা (warnings)
- গ্লোবাল `WARN[]` — `ensure()` অজানা নাম পেলেই যোগ করে: ইফেক্ট, এলিমেন্ট, সাউন্ড,
  টেক্সট অ্যানিমেশন, ট্রানজিশন, ক্যামেরা, ব্যাকগ্রাউন্ড, রং, মিউজিক স্টাইল।
- `applyObject()`-র পর `#warnBox`-এ সংখ্যাসহ তালিকা দেখায় (খুলে দেখা যায়)।
- warnings JSON-এ সেভ হয় না। দৃশ্যে ৬টির বেশি ইফেক্ট থাকলে আলাদা সতর্কতা।

## §10 — এডিটর UI
- দৃশ্য এডিটরে: ইফেক্ট চিপ (চালু/বন্ধ + intensity স্লাইডার + রং), এলিমেন্ট এডিটর,
  সাউন্ড সারি (টাইপ/সময়/ভলিউম + শুনুন বোতাম), টেক্সট অ্যানিমেশন ড্রপডাউন, লেখার
  রং/আরবি রং/রেফারেন্স রং, ট্রানজিশন ড্রপডাউন, ক্যামেরা ইনপুট (datalist সহ)।
- `setField()` নতুন ফিল্ডগুলো সামলায়; `bindProject()` প্রজেক্ট-স্তরের নতুন ফিল্ড।

## §11 — পারফরম্যান্স
- `drawScene`-এ প্রতিটি ইফেক্ট ও এলিমেন্ট আলাদা try/catch-এ — একটা ভাঙলে বাকিগুলো
  আঁকা বন্ধ হয় না, ফ্রেম কালো হয় না।
- প্রিভিউ আগের মতোই 960px (canvas 960×540 / 960×1707)।
- ৬টির বেশি ইফেক্টে সতর্কতা (ধীর ফ্রেমের আগাম জানান)।

## §12 — এক্সটেনশন পয়েন্ট
- সব ক্যাটালগ এক জায়গায়: `FX_TYPES` / `EL_TYPES` / `TEXT_ANIMS` / `TRANSITIONS` /
  `SFX_TYPES` + বাংলা লেবেল + alias ম্যাপ (`FX_ALIAS`, `SFX_ALIAS`) — নতুন নাম যোগ
  করলেই এডিটর, নরমালাইজার ও AI ক্যাটালগে চলে আসে।
- `AGENT_PROMPT`-এ v2 ক্যাটালগ: কাজ ২-এর `AGENT_PROMPT_V2` (Script Writer নির্দেশনা)
  আগের নির্দেশনার পাশে যুক্ত আছে — AI বোতাম পুরনো + নতুন দুটো নির্দেশনাই পায়।

## §13 — টেস্ট
- `/tmp/v2test/`-এ Playwright + headless Chromium দিয়ে T1–T7 চালানো হয়েছে (রিপোতে নয়)।
  ফলাফল: `TEST-REPORT-v2.md` দেখুন।
- টেস্ট হুক: `window.__AB` (S, render, ensure, applyObject, parseJsonLenient,
  resolveColor, FX, FX_TYPES, EL_TYPES, SFX_TYPES, TEXT_ANIMS, TRANSITIONS, drawEl,
  drawElements, buildSoundtrack, sfxEvents, lightningTimes, total, sceneAt,
  setStatus, doneStatus, failStatus, WARN, SND_CACHE)।

## যা বদলানো হয়নি
- লাইসেন্স গেট, Firebase auth/Firestore, অ্যাডমিন পেজ, auto-update
  (`APP_VERSION_CODE`, `#bUpdate`, `scripts/bump-version.js`), FreeModel / Firebase AI
  পথ, `AGENT_PROMPT` (পুরনোটা হুবহু আছে) — সব আগের মতো।
- পুরনো সব JSON ফিল্ড কাজ করে; `bismillah-motion-graphics.json` (v1) নতুন বিল্ডে
  সতর্কতা ছাড়াই চলে ও আগের মতোই দেখায় (T7)।
