# TEST REPORT — v4 এক্সটেনশন (SECTION 15 + CATALOG EXTENSION v4)

**তারিখ:** ২০২৬-১২-০৩ ~২১:০০ +06
**ফাইল:** `www/index.html` (৩৯০,২৭৩ বাইট, ৫,৫০২ লাইন) — v2+v3+গ্যালারি ফিক্স+v4
**টেস্ট রানার:** `/tmp/v4test/run-v4.js` (Playwright + headless Chromium, `/tmp/v4test/www` নতুন বিল্ড vs `/tmp/v4test/old-www` প্রি-v4 ব্যাকআপ)
**ফলাফল: ৩৫/৩৫ PASS — RESULT: ALL PASS** (মূল ৩২টি + রিভিউ ফিক্সের ৩টি অতিরিক্ত চেক, নিচে দেখুন)

## T0 — JS সিনট্যাক্স

| চেক | ফল |
|---|---|
| `node --check` (মূল `<script>` ব্লক, ৩৩২,২৬০ অক্ষর) | PASS |

## T1 — রেজিস্ট্রি (৯টি চেক, সব PASS)

| রেজিস্ট্রি | আগে → পরে | v4 নাম সব আছে | ডুপ্লিকেট |
|---|---|---|---|
| FX_TYPES | ৫৮ → ৯৩ | হ্যাঁ (৩৫/৩৫) | ০ |
| EL_TYPES | ৭৯ → ১২৬ | হ্যাঁ (৪৭/৪৭) | ০ |
| EL_ANIMS | ৩৪ → ৫১ | হ্যাঁ (১৭/১৭) | ০ |
| TEXT_ANIMS | ৩৩ → ৫২ | হ্যাঁ (১৯/১৯) | ০ |
| TRANSITIONS | ৩৩ → ৬০ | হ্যাঁ (২৭/২৭) | ০ |
| CAMERAS | ১৮ → ২৮ | হ্যাঁ (১০/১০) | ০ |
| SFX_TYPES | ৫৫ → ১০২ | হ্যাঁ (৪৭/৪৭, custom-সহ) | ০ |
| FX অবজেক্টে ফাংশন | — | ৩৫/৩৫ | — |

লেবেলও মিলেছে: FX_LABEL ৫৮→৯৩, EL_LABEL ৭৯→১২৬, EL_ANIM_LABEL ৩৪→৫১, TEXT_ANIM_LABEL ৩৩→৫২, TR_LABEL ৩৩→৬০, CAM_LABEL ১৮→২৮, SFX_LABEL ৫৫→১০২; FX_ALIAS ৫৮→৯৩, SFX_ALIAS ৫৪→১০১; SFX_SYNTH এন্ট্রি ১০২; drawEl ব্রাঞ্চ ১২৪; drawTransition ব্রাঞ্চ ৫৬; SFX_NOT_ISLAMIC ৩৯টি।

## T2 — v4 মিক্সড রেন্ডার (৩টি চেক, সব PASS)

- ৫ দৃশ্যের প্রজেক্ট: zoom_punch (bpm ১২০), time_ramp, screen_shake_hit (at [1]), freeze_flash (at [2]), gradient_mesh, glass_panels, neon_grid, retro_sun_grid, digital_rain, hud_overlay, kaleidoscope, confetti_cannon, vhs_noise, film_burn, paper_cut_layers + callout_circle, rank_card, chat_messages, zoom_lens, countdown_ring, world_dots_map, face_smile + hormozi_pop, text_slam, text_scramble, odometer_roll, caret_type (tilt -৪°) + speed_ramp, jump_cut_zoom, dutch_angle, whip_zoom, reverse_motion ক্যামেরা + liquid_morph, zoom_through, shape_stack, big_word_wipe ট্রানজিশন।
- **সতর্কবার্তা ০টি**, ৫ দৃশ্য, ১০টি ফ্রেমের মধ্যে ৮টি আলাদা ও সব দৃশ্যমান (গড় RGB/স্ট্যান্ডার্ড ডেভিয়েশন যাচাই)।
- ensure() `bpm`/`at` ফিল্ড সংরক্ষণ করে — zoom_punch bpm=১২০, screen_shake_hit at=[1], freeze_flash at=[2] যাচাইকৃত।

## T3 — রেজিস্ট্রি সুইপ (১টি চেক, PASS)

- ৩৫টি FX + ৪৭টি এলিমেন্ট + ১৭টি এলিমেন্ট অ্যানিমেশন + ১৯টি লেখার অ্যানিমেশন + ২৭টি ট্রানজিশন + ১০টি ক্যামেরা — **প্রতিটি আলাদা দৃশ্যে রেন্ডার করে দেখা হয়েছে; সব ফ্রেম দৃশ্যমান (কালো/ফাঁকা নয়), কোনো ব্যর্থতা নেই।**

## T4 — সাউন্ডট্র্যাক ও সতর্কতা (৪টি চেক, সব PASS)

- ৮ সেকেন্ডের সাউন্ডট্র্যাক: দৈর্ঘ্য ৮.৫০ সেকেন্ড, RMS ০.০৮৫ (নীরব নয়); vine_boom, braam, ui_pop, typing_burst, level_up, sad_trombone — সব ইভেন্ট উপস্থিত।
- **ইসলামিক সতর্কতা:** vine_boom, braam, level_up, sad_trombone — ৪টির জন্যই ‘ইসলামিক ভিডিওতে ব্যবহার করবেন না’ সতর্কবার্তা (মোট ৪টি)।
- **strobe সতর্কতা:** ‘ইফেক্ট "strobe" ঝলকানি দেয় — আলোক সংবেদনশীল দর্শকের জন্য সতর্ক থাকুন’।
- **custom সাউন্ড:** sfx-তে রাখা হয় (ড্রপ হয় না), সাউন্ডট্র্যাক বানাতে ব্যর্থ হয় না, সতর্ক করে ‘কাস্টম সাউন্ডের জন্য আপলোড করা অডিও নেই — ব্যাকগ্রাউন্ড মিউজিক আপলোড ব্যবহার করুন’।

## T5 — রেজলভার (২টি চেক, সব PASS)

- trType: liquid_morph, ‘তরল রূপান্তর’ → liquid_morph, camera_flash, zoom_through, hyperlapse_zoom, page_peel — সব ঠিক।
- camKnown: speed_ramp, jump_cut_zoom, dutch_angle, stutter, reverse_motion, bounce_zoom_beat — ১০টির সবাই চেনা।

## T6 — এডিটর UI (৭টি চেক, সব PASS)

- gradient_mesh FX চিপ ✓; zoom_lens এলিমেন্ট ড্রপডাউনে ✓; vine_boom সাউন্ড ড্রপডাউনে ✓; hormozi_pop লেখার-অ্যানিমেশন ড্রপডাউনে ✓; speed_ramp ক্যামেরা datalist-এ ✓; emphasis_words / highlight_color / tilt ইনপুট ✓।
- (নোট: প্রথম রানে ৩টি চেক ফেল করেছিল — কারণ ছিল টেস্ট হেলপারের ভুল: সিলেক্টের `.value` ম্যাপ করা হয়েছিল অপশনের বদলে। অ্যাপে কোনো সমস্যা ছিল না; হেলপার ঠিক করে আবার চালালে সব PASS।)

## T7 — পুরনো v1 JSON রিগ্রেশন (৩টি চেক, সব PASS)

- `bismillah-motion-graphics.json` (৩০ সেকেন্ড, ৬ দৃশ্য) নতুন বিল্ডে **সতর্কবার্তা ০টি**।
- **৮টি সময়ে (০.৫, ২.৫, ৭, ১২, ১৭, ২২, ২৭, ২৯.৫ সেকেন্ড) পিক্সেল-হুবহু একই** — প্রি-v4 ব্যাকআপের সাথে সর্বোচ্চ পার্থক্য **০.০০** (diffs = 0,0,0,0,0,0,0,0)।
- ক্যানভাস আকার একই (৫৪০×৯৬০)।

## T8 — গ্যালারি ফিক্স এখনো কাজ করে (৩টি চেক, সব PASS)

- **T8a (ভিডিও ছাড়া):** Download চাপলে নির্দেশনা আসে — ‘আগে ‘ভিডিও তৈরি করো’ চাপুন — এখনো কোনো ভিডিও তৈরি হয়নি।’ (হ্যান্ডলার বাঁধা, কখনো চুপ নয়)।
- **T8b (আসল এক্সপোর্ট):** ৪ সেকেন্ডের আসল ভিডিও এক্সপোর্ট করে Download চাপলে **GallerySaver ঠিক ১ বার ডাকা হয়, Share ০ বার**; বার্তা — ‘গ্যালারিতে সেভ হয়েছে: v4-টেস্ট-1796308851886.mp4 (Movies/Automation Bangla)’। (মক করা Capacitor প্লাগইন দিয়ে; আসল MediaStore কল ফোনে যাচাই করতে হবে।)
- গ্যালারি ব্লক (safeName + downloadVideoToGallery) ব্যাকআপের সাথে **বাইট-হুবহু identical** (২,৯৩৪ অক্ষর); `android/` ছোঁয়া হয়নি।

## T9 — কনসোল/পেজ এরর (১টি চেক, PASS)

- **pageerrors ০, অ-পরিবেশগত console errors ০।** ১০৩টি ‘Failed to load resource’ লাইন শুধু স্যান্ডবক্সের বাইরের নেটওয়ার্ক (Google Fonts/gstatic টানেল) — অ্যাপের নিজের কোডের এরর নয়।

## যা পরীক্ষা করা যায়নি (সত্যি করে)

1. **ফোনে আসল গ্যালারি সেভ** — T8b মক প্লাগইন দিয়ে পাস; আসল Android MediaStore-এ ভিডিও গ্যালারিতে আসে কি না, তা শুধু ফোনেই যাচাই করা যাবে (v6 APK ইনস্টল করে)।
2. **v4 সাউন্ডের আসল শব্দ** — headless Chromium-এ OfflineAudioContext দিয়ে RMS যাচাই হয়েছে (নীরব নয়, দৈর্ঘ্য ঠিক); কিন্তু কেমন শোনায় (বিশেষ করে vine_boom/braam-এর মতো জোরালো সাউন্ড) তা কানে শোনা হয়নি।
3. **v4 ক্যামেরা/ট্রানজিশনের চোখে দেখা গতি** — ফ্রেম দৃশ্যমান ও আলাদা কি না যাচাই হয়েছে; অ্যানিমেশনের মসৃণতা/সৌন্দর্য চোখে দেখা হয়নি।
4. **§15.3-এর ৭টি অ্যানিমেশন** (morph_in, magnetic_snap, tilt_pop, zip_in, hand_drawn_boil, glow_trail, ping_pong_float) — ক্যাটালগ নাম থেকে বাস্তবায়ন করা; এগুলোর বিস্তারিত স্পেক সোর্সে ছিল না (CHANGELOG-v4.md দেখুন)।
5. **custom সাউন্ডের আসল অডিও** — অ্যাপে প্রতি-সাউন্ড আপলোড নেই বলে এটি নীরব থাকে (সতর্কবার্তা দেয়); ফোনে এই আচরণ বদলায় না।
6. **APK বিল্ড** — ইচ্ছাকৃতভাবে করা হয়নি (parent করবে, v6 বিল্ডে গ্যালারি ফিক্সের সাথে)।

## অতিরিক্ত চেক — রিভিউ ফিক্স যাচাই (মোট ৩৫/৩৫ PASS)

উপরের ৩২টি চেকের সাথে রিভিউ ফিক্সের জন্য আরও ৩টি চেক যোগ করা হয়েছে
(`/tmp/v4test/run-v4.js`-এ) — একই রানে সব PASS (`run-output-patched.txt`, exit 0):

- **T4 (৫ম চেক) — স্ট্রিং strobe সতর্ক করে না:** `effects: ['strobe']` (intensity ১ =
  ঝলকানি নেই) প্রয়োগে strobe সতর্কবার্তা **০টি** — PASS। (অবজেক্ট ফর্ম
  `{type:'strobe',intensity:1.5}` এখনো সতর্ক করে — উপরের T4 strobe চেক।)
- **T7b — typewriter পিক্সেল-হুবহু (P1 ফিক্স):** typewriter লেখার অ্যানিমেশনের ১টি
  দৃশ্য t=১.৫ সেকেন্ডে প্রি-v4 ব্যাকআপের সাথে তুলনা — সর্বোচ্চ পার্থক্য **০** — PASS।
- **T7c — time_ramp: শেষের এলিমেন্ট দৃশ্যমান (P2 ফিক্স):** ০–৫ সেকেন্ডের time_ramp
  দৃশ্যে ৪–৫ সেকেন্ডের red_x এলিমেন্ট, t=৪.৫-এ লাল পিক্সেল **৬,৬৫৫**; time_ramp
  ছাড়া একই দৃশ্যে **৬,৫৫৪** (পার্থক্য ১.৫%-এর মধ্যে) — PASS।

## কন্ট্রোল রান — ফিক্স ছাড়া ফাইল (প্রমাণ যে চেকগুলো আসলেই ধরে)

ফিক্সের আগের `www/index.html` (৩৯০,২২০ বাইট) দিয়ে একই রানার চালানো হয়েছে
(`run-output-unpatched.txt`, exit 1) — **ঠিক ৩টি FAIL, বাকি ৩২টি PASS:**

- T4 স্ট্রিং strobe — সতর্ক করেছিল (ভুল অ্যালার্ম)।
- T7b typewriter — সর্বোচ্চ পার্থক্য **৩৯** (double-draw)।
- T7c time_ramp — লাল পিক্সেল **০** (এলিমেন্ট উধাও; কন্ট্রোল ৬,৫৫৪)।

ফিক্স করা ফাইলে আবার চালালে **৩৫/৩৫ PASS** — অর্থাৎ তিনটি ফিক্সই আসল বাগ সারিয়েছে,
আর অন্য কিছু বদলায়নি।
