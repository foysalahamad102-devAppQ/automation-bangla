# STEP 0 — পরিকল্পনা (Automation Bangla v2)

তারিখ: 2026-12-03। ভিত্তি: `www/index.html` (1021 লাইন, APP_VERSION_CODE=4, FreeModel + auto-update চালু)।
নিয়ম: স্ক্র্যাচ থেকে নতুন করে লেখা হবে না। লাইসেন্স / Firebase / অ্যাডমিন / auto-update / FreeModel কোড ছোঁয়া হবে না।
কমিট/পুশ করা হবে না — শুধু লোকাল ফাইল বদল।

## বর্তমান কোডে যা আছে (পড়া হয়েছে)
- `STYLES` + `styleOf(s,i)` — 6টি ব্যাকগ্রাউন্ড প্রিসেট (dawn/warm/emerald/night/sunset/plain)
- `camOf(text)` — `{z0,z1,dx}` ফেরত দেয় (জুম-ইন/পুল-ব্যাক/প্যান/স্থির)
- `trType(x)` — শুধু cut/dissolve/fade চেনে
- `drawBg / drawTexts / drawScene(i,lt,alpha) / render(tt)` — গ্রেডিয়েন্ট + গ্লো + তারা + জ্যামিতিক তারকা গ্রিড + লেখা + ক্যাপশন + এন্ড কার্ড
- `ensure(o)` + `reflow(o)` — প্রজেক্ট/সিন নরমালাইজ, দৃশ্য একটানা সাজায়
- `getAC / startAudio(from,dest) / audio.voice / audio.music` — আপলোড করা ভয়েস/মিউজিক বাজায়
- `exportVideo()` — canvas.captureStream + MediaRecorder, রিয়েল-টাইম রেকর্ড
- `renderScenes() / sceneHTML(s,i) / bindProject() / applyObject()` — দৃশ্য এডিটর, প্রজেক্ট ফিল্ড, JSON প্রয়োগ
- `saveFile()` — Capacitor Filesystem+Share, না হলে ব্রাউজার ডাউনলোড
- `setStatus(msg,ok)` — JSON ট্যাবের ছোট স্ট্যাটাস লাইন (নতুন স্ট্যাটাস বারের নামের সঙ্গে সংঘাত — `jSetStatus` নামে বদলানো হবে)
- সবকিছু একটাই IIFE-র ভেতরে — বাইরে থেকে টেস্টের জন্য `window.__AB` হুক যোগ করা হবে (S, render, ensure, FX, drawEl, buildSoundtrack, applyObject)

## কোন ফাংশনে কোন কাজ (স্পেস §1–§13)
| কাজ | ছোঁয়া হবে |
|---|---|
| §1 Schema v2 | `ensure()` (effects/elements/sfx/text/audio/end_card/captions নরমালাইজ), নতুন `parseJsonLenient()` (ফেন্স/ট্রেলিং কমা/স্মার্ট কোট), `applyObject()` (সারাংশ লাইন) |
| §2 Color | নতুন `resolveColor(v, fb)`; `drawBg` (scene.colors), `drawTexts` (text রং), `render` (end_card রং), `bindProject` + `sceneHTML` (কালার পিকার) |
| §3 FX রেজিস্ট্রি | নতুন `FX` (24টি), `FX_TYPES/LABEL/ALIAS`, `lightningTimes(dur)`; `drawScene` (আঁকার ক্রম: bg → effects → ভিনিয়েট → elements → text → captions) |
| §4 Elements | নতুন `drawEl(el,…)` (22টি) + `EL_TYPES/LABEL`; `drawScene` থেকে ডাক; `sceneHTML` এলিমেন্ট এডিটর |
| §5 Text anim | `drawTexts` পুনর্লেখন (একই সিগনেচার), নতুন `graphemes()` (Intl.Segmenter) + `isArabic()` |
| §6 Transition/Camera | `trType()` (14 নাম + বাংলা), `render()` (ট্রানজিশন ইঞ্জিন), `camOf()` (zoom/pan/tilt + shake/rotate), `drawBg` (ক্যামেরা প্রয়োগ) |
| §7 Sound | নতুন SFX লাইব্রেরি (25টি), `buildSoundtrack()` + ক্যাশ, `sfxEvents()` (অটো-সিঙ্ক), `startAudio()` (সিন্থ বাফার মিক্স), `exportVideo()` (MediaStreamDestination), সেটিংস ট্যাব (ভলিউম স্লাইডার + অটো সুইচ), দৃশ্যে সাউন্ড সারি + স্যাম্পল বোতাম |
| §8 Status bar | নতুন `#statusBar` (HTML+CSS) + `setStatus/doneStatus/failStatus`; ডাক: applyObject, exportVideo, saveFile, AI, JSON লোড (লাইসেন্স গেটে নয় — লাইসেন্স কোড ছোঁয়া নিষেধ) |
| §9 Warnings | `ensure()` → গ্লোবাল `WARN[]`; `applyObject()` সারাংশ + সতর্কতা তালিকা দেখায়; warnings JSON-এ সেভ হয় না |
| §10 Editor UI | `sceneHTML()` (ইফেক্ট চিপ, এলিমেন্ট, সাউন্ড, টেক্সট, রং, ট্রানজিশন, ক্যামেরা), `setField()`, `bindProject()` |
| §11 Performance | `drawScene`-এ প্রতিটি effect/element try/catch; দৃশ্যে 6টির বেশি effect হলে warning; প্রিভিউ 960px (আগে থেকেই আছে) |
| §12 Extension | `FX_TYPES/EL_TYPES/TEXT_ANIMS/TRANSITIONS/SFX_TYPES` + বাংলা লেবেল + alias ম্যাপ; `AGENT_PROMPT`-এ v2 ক্যাটালগ যোগ |
| §13 Tests | `/tmp/v2test` (Playwright + headless Chromium, রিপোতে নয়) — T1–T7 |

## যাচাইয়ের ধাপ (প্রতি ধাপের পর)
1. `<script>` অংশ বের করে `node --check` (সিনট্যাক্স)।
2. Playwright দিয়ে পেজ লোড + `__AB` হুক দিয়ে render/soundtrack চালিয়ে কনসোল এরর দেখা।
3. শেষে T1–T7 পুরো রিপোর্ট `TEST-REPORT-v2.md`-এ।
