# CHANGELOG — v4 এক্সটেনশন (SECTION 15 + CATALOG EXTENSION v4)

**তারিখ:** ২০২৬-১২-০৩ (রাত ~২০:২০–২১:০০ +06)
**ফাইল:** `www/index.html` — ২৮৮,৮৫১ → **৩৯০,২৭৩ বাইট** (+১০১,৪২২ বাইট), ৫,৫০২ লাইন
**নিয়ম:** শুধু যুক্ত করা (additive only) — আগের কিছু ডিলিট/রিরাইট করা হয়নি; v2+v3 ক্যাটালগ ও গ্যালারি-সেভ ফিক্স অপরিবর্তিত।
**কমিট/বিল্ড:** এখনো হয়নি — v6 বিল্ডে গ্যালারি ফিক্সের সাথে একসাথে যাবে (parent করবে)।

## যা যুক্ত হয়েছে (সব নতুন নাম, ডুপ্লিকেট শূন্য)

| ক্যাটাগরি | আগের | নতুন | যোগ | নতুন নামগুলো |
|---|---|---|---|---|
| ইফেক্ট (FX) | ৫৮ | ৯৩ | +৩৫ | gradient_mesh, liquid_blobs, flowing_lines, wave_lines, glass_panels, neon_grid, retro_sun_grid, anamorphic_streaks, lens_dirt, bloom_pulse, rgb_split_pulse, vhs_noise, crt_curve, film_burn, dust_scratches, strobe, double_exposure, kaleidoscope, mirror_tile, digital_rain, hud_overlay, spotlight_sweep, focus_spotlight, reflection_floor, comic_halftone_pop, ink_splatter, paper_cut_layers, torn_paper_edge, tape_strips, orbit_dots, confetti_cannon, zoom_punch, screen_shake_hit, freeze_flash, time_ramp |
| এলিমেন্ট | ৭৯ | ১২৬ | +৪৭ | callout_circle, scribble_underline, curvy_arrow, sticker_label, lower_third_modern, news_ticker, big_number_reveal, rank_card, countdown_ring, stamp, thought_bubble, spark_cross, zoom_lens, dotted_path_trace, arrow_loop, question_mark, exclamation_mark, red_x, green_tick_badge, warning_triangle, loading_spinner, play_button, typing_dots, thumbs_up, trophy, medal, crown, rocket, fire_icon, lightning_bolt, magnifier, coin_stack, map_pin, world_dots_map, chat_messages, notification_popup, phone_frame, browser_window, laptop_frame, polaroid_frame, film_strip, split_screen_frame, stick_figure, face_smile, face_shock, face_think, face_cry |
| এলিমেন্ট অ্যানিমেশন | ৩৪ | ৫১ | +১৭ | overshoot_pop, squash_stretch, rubber_band, pendulum, stomp_in, slam_down, peel_in, tear_in, stack_in, cascade_in, morph_in, magnetic_snap, tilt_pop, zip_in, hand_drawn_boil, glow_trail, ping_pong_float |
| লেখার অ্যানিমেশন | ৩৩ | ৫২ | +১৯ | hormozi_pop, caption_bounce, text_slam, stamp_text, sticker_text, neon_flicker, text_scramble, odometer_roll, split_flap, redact_reveal, highlighter_marker, caret_type, elastic_stretch, text_slices, marquee_loop, liquid_morph_text, extrude_3d_text, spotlight_text, word_slam_stack |
| ট্রানজিশন | ৩৩ | ৬০ | +২৭ | liquid_morph, shape_morph_wipe, zoom_through, match_cut_circle, swipe_blur, speed_ramp_cut, strobe_flash, rgb_split_cut, film_burn_wipe, paper_tear, sticker_peel, fold_over, flip_3d, glass_shatter, doodle_wipe, brush_stroke_wipe, shape_stack, elastic_push, element_zoom_fill, big_word_wipe, countdown_cut, cartoon_pop_burst, camera_flash, vhs_rewind, tv_static_change, page_peel, hyperlapse_zoom |
| ক্যামেরা | ১৮ | ২৮ | +১০ | speed_ramp, punch_in, jump_cut_zoom, whip_zoom, slow_mo_push, floating_3d, dutch_angle, stutter, bounce_zoom_beat, reverse_motion |
| সাউন্ড | ৫৫ | ১০২ | +৪৭ | ৪৬টি সাউন্ড (vine_boom, bruh_tone, record_scratch, airhorn, boing, spring_boing, slide_whistle_up/down, cartoon_slip, cartoon_bonk, cartoon_run, squeak_toy, clown_horn, fail_womp, sad_trombone, dun_dun_dun, rimshot, censor_beep, tape_stop, record_rewind, balloon_pop, cork_pop, glass_break, slap_whack, punch_hit, ufo_wobble, laser_pew, level_up, power_up, game_over, ka_ching, awkward_crickets, orchestral_hit, braam, sub_drop, bass_drop, pitch_dive, suspense_sting, dramatic_hit, zip_zoom, sword_swish, camera_flash_click, ui_pop, ui_swipe, toggle_switch, typing_burst) + `custom` টাইপ |
| **মোট** | — | — | **+২০২** | (১৯২টি ক্যাটালগ নাম + ১০টি ক্যামেরা নাম = ২০২; টাস্কে বলা ২৬ ট্রানজিশনের বদলে সোর্সে ২৭টি — গুনে দেখা) |

## ডুপ্লিকেট চেক (Foysal-এর নিয়ম: এক জিনিস দুইবার নয়)

- বসানোর আগে v4-এর সব নাম রেজিস্ট্রি + AI প্রম্পট ক্যাটালগে word-boundary regex দিয়ে খোঁজা হয়েছে।
- **ডুপ্লিকেট শূন্য — একটাও নাম বাদ দিতে হয়নি।** v4 স্পেকের সব ২০২টি নামই নতুন।
- ভুল পজিটিভ: `stamp` নামটা `serverTimestamp`-এর ভেতরে মিলেছিল — আসল ডুপ্লিকেট নয়।
- সোর্সের ব্যবহার-গাইডে উল্লেখ থাকা পুরনো নাম (calligraphy_reveal, ease_in, ease_out, slow/fast/shake modifier) — এগুলো v4 সংযোজন নয়, আগে থেকেই ছিল, তাই আবার যোগ করা হয়নি।

## প্রতিটি নাম কোথায় বসেছে

- **রেজিস্ট্রি:** FX_TYPES, EL_TYPES, EL_ANIMS, TEXT_ANIMS, TRANSITIONS, CAMERAS, SFX_TYPES — সব অ্যারে শেষে append।
- **বাংলা লেবেল:** FX_LABEL, EL_LABEL, EL_ANIM_LABEL, TEXT_ANIM_LABEL, TR_LABEL, CAM_LABEL, SFX_LABEL — প্রতিটির জন্য বাংলা নাম।
- **Alias:** FX_ALIAS, SFX_ALIAS + trType/camKnown-এর বাংলা alias (যেমন ‘তরল রূপান্তর’ → liquid_morph)।
- **ইমপ্লিমেন্টেশন:** FX অবজেক্টে ৩৫টি ফাংশন; drawEl-এ ৪৭টি এলিমেন্ট ব্রাঞ্চ; drawTransition-এ ২৭টি ট্রানজিশন ব্রাঞ্চ; SFX_SYNTH-এ ৪৭টি সাউন্ড (custom-সহ ১০২টি); camOf-এ ১০টি ক্যামেরা।
- **AI প্রম্পট ক্যাটালগ (AGENT_PROMPT_V2):** EXTRA EFFECTS/ELEMENTS/ELEMENT ANIMS/TEXT ANIMS/TRANSITIONS/CAMERA/SOUNDS v4 সেকশন + USAGE GUIDE v4 + RHYTHM RULES v4 যুক্ত; আগের সংখ্যা (২৪/২২/২৫) অপরিবর্তিত (v3-এর প্যাটার্ন)।
- **এডিটর UI:** ক্যামেরা datalist-এ ১০টি নতুন ক্যামেরা; নতুন টেক্সট ফিল্ড highlight_color, tilt (-৩০..৩০°), emphasis_words (কমা দিয়ে আলাদা) — highlight_words-এর পাশে ইনপুট যুক্ত; বাকি UI (FX চিপ, এলিমেন্ট/সাউন্ড/টেক্সট-অ্যানিম ড্রপডাউন, ট্রানজিশন সিলেক্ট) রেজিস্ট্রি থেকে নিজে নিজে আসে।

## বিশেষ ডিজাইন সিদ্ধান্ত

- **সিন-লেভেল ইফেক্ট (৪টি):** zoom_punch / screen_shake_hit / freeze_flash / time_ramp — পুরো দৃশ্যে একসাথে লাগে (ব্যাকগ্রাউন্ড + এলিমেন্ট + লেখা), তাই drawScene()-এ `timeRampSpeed()` হেলপার দিয়ে প্রয়োগ: time_ramp গতি ১ → ০.৩৫ → ২ → ১ (৩২ ধাপে ইন্টিগ্রেশন), zoom_punch স্কেল ১ + ০.০৮·sin(beat) (bpm ফিল্ড, ডিফল্ট ১২০), screen_shake_hit ১০ px শেক ০.৩৫ সেকেন্ডে কমে (`at` সময়ে), freeze_flash সাদা ফ্ল্যাশ + সত্যিকারের ১৫০ ms ফ্রেম হোল্ড। এগুলো না থাকলে পুরনো JSON হুবহু একইভাবে রেন্ডার হয় (T7-তে ০.০০ diff প্রমাণিত)।
- **ক্যামেরা:** speed_ramp/punch_in/whip_zoom/slow_mo_push camOf-এর z0/z1/ease দিয়ে; jump_cut_zoom (১.২ সেকেন্ডে ১০০%/১১৫% বদল), stutter (ধাপে ধাপে প্রগ্রেস), bounce_zoom_beat (বিটে পালস) ফ্ল্যাগ দিয়ে drawBg-তে; dutch_angle ১২° tilt; reverse_motion দৃশ্য উল্টো করে রেন্ডার করে (ন্যারেশন অডিও অপরিবর্তিত); floating_3d প্যারালাক্স + হালকা অরবিট। v3-এর T7 শিক্ষা: নতুন ক্যামেরা নাম camOf modifier-strip regex ও camKnown-এও যুক্ত — পুরনো ক্যামেরা নাম ভাঙে না।
- **পারফরম্যান্স ফলব্যাক:** `FX_DETAIL` (১ বা ০.৫) + `fxN()` হেলপার — v4 ইফেক্টের পার্টিকল সংখ্যা এতে চলে; render() ফ্রেম টাইম মাপে (রোলিং গড়) — ২০ ms-এর বেশি হলে সংখ্যা অর্ধেক, ১২ ms-এর নিচে গেলে আগের মতো।
- **সিডেড র‍্যান্ডমনেস:** সব v4 ইফেক্ট/এলিমেন্ট t-এর pure function; প্রতি আইটেমে try/catch; ১০৮০-ইউনিট স্পেস।
- **hormozi_pop:** আলাদা `drawTextHormozi()` — শব্দে শব্দে পপ; চলতি শব্দ বড় + highlight_color; emphasis_words-ও বড় + রঙিন।
- **অটো-সিঙ্ক সাউন্ড (sfxEvents):** text_slam/stamp_text/word_slam_stack → impact; caret_type → ticks; hormozi_pop → প্রতি শব্দে pop; odometer_roll → ticks; neon_flicker → zap; overshoot_pop/tilt_pop → pop; stomp_in/slam_down → impact; confetti_cannon → success।
- **ensure() আপগ্রেড:** ইফেক্ট অবজেক্টের `at` (সংখ্যার অ্যারে) ও `bpm` ফিল্ড এখন সংরক্ষিত হয় (আগে `{type,intensity,color}` নরমালাইজেশনে মুছে যেত) — screen_shake_hit/freeze_flash/zoom_punch-এর জন্য দরকার।

## ইসলামিক ভিডিও সতর্কতা (Foysal-এর নিয়ম)

- **SFX_NOT_ISLAMIC = ৩৯টি সাউন্ড:** ৩৩টি মজার/মিম সাউন্ড + braam, sub_drop, bass_drop, pitch_dive, suspense_sting, dramatic_hit। এগুলো ব্যবহার করলে ensure() সতর্কবার্তা দেয় (কখনো ড্রপ করে না): ‘সাউন্ড "vine_boom" মজার/জোরালো — ইসলামিক ভিডিওতে ব্যবহার করবেন না, নরম সাউন্ড ব্যবহার করুন’।
- **strobe:** ensure() সতর্ক করে (আলোক সংবেদনশীলতা); শুধু intensity > ১ হলে চলে।
- **custom সাউন্ড (`{"type":"custom","name":"..."}`):** রেজিস্ট্রিতে আছে; কিন্তু অ্যাপে প্রতি-সাউন্ড আপলোড নেই (শুধু ভয়েস/মিউজিক ফাইল ইনপুট), তাই SFX_SYNTH.custom একবার সতর্ক করে চুপ থাকে — ব্যর্থ হয় না। সৎভাবে জানানো হলো: কাস্টম সাউন্ড শুনতে হলে ব্যাকগ্রাউন্ড মিউজিক আপলোড ব্যবহার করতে হবে।

## অসম্পূর্ণ সোর্স অংশ (সত্যি করে জানানো)

- **§15.3 (এলিমেন্ট অ্যানিমেশন) মাঝখান কাটা ছিল** — চ্যাটে পাঠানোর সময় মাঝের অংশ আসেনি। প্রথম ১০টি অ্যানিমেশন §15.3-এর লেখা থেকে; বাকি ৭টি (morph_in, magnetic_snap, tilt_pop, zip_in, hand_drawn_boil, glow_trail, ping_pong_float) ফাইলের সম্পূর্ণ ক্যাটালগ তালিকা থেকে নেওয়া। ক্যাটালগ তালিকা সম্পূর্ণ ছিল, তাই ১৭টির সবাই বসেছে — কিন্তু এই ৭টির বিস্তারিত বর্ণনা/প্যারামিটার সোর্সে ছিল না; এগুলো নাম ও সাধারণ ব্যবহার-ধারণা থেকে বাস্তবায়ন করা হয়েছে। Foysal চাইলে এই ৭টির বিস্তারিত স্পেক পাঠালে মিলিয়ে নেওয়া যাবে।

## রিভিউতে ধরা বাগ ও ফিক্স (P1–P5) — ফাইল বসানোর পর লাইন-বাই-লাইন যাচাই

ইনস্টলার স্ক্রিপ্ট চালানোর পর `www/index.html` লাইন-বাই-লাইন পড়ে ৫টি সমস্যা ধরা পড়ে;
স্ক্রিপ্টে ফিক্স করে প্রি-v4 ব্যাকআপ থেকে ফাইলটি আবার বানানো হয়েছে। প্রথম ইনস্টল আর
ফিক্স করা ফাইলের diff-এ শুধু এই ৫টি জায়গাই বদলেছে (৩০ লাইন)।

1. **P1 — CRITICAL, drawTexts hormozi চেইন:** hormozi ইন্টারসেপ্ট `if` হিসেবে বসানো
   হয়েছিল, ফলে `if (isLetter) … else if (la.custom) … else …` চেইন ভেঙে গিয়েছিল —
   প্রতিটি লেটার অ্যানিমেশন (typewriter, word_by_word, …) পুরো লাইনটি দুইবার আঁকত
   (drawLineLetters + drawTextWords), তাই শুরু থেকেই পুরো লেখা দেখা যেত। `else if`
   করা হয়েছে। কন্ট্রোল: ফিক্স ছাড়া ফাইলে typewriter-এর পিক্সেল পার্থক্য **৩৯**,
   ফিক্সের পর **০** (T7b)।
2. **P2 — time_ramp নরমালাইজেশন:** warped সময় `ltW` দৃশ্যের শেষে দৈর্ঘ্য ছাড়িয়ে
   যেত (~১২% বেশি), তাই শেষ এক সেকেন্ডের এলিমেন্ট উধাও হয়ে যেত। মোট ইন্টিগ্রাল দিয়ে
   ভাগ করে নরমালাইজ করা হয়েছে (`ltW = dur*u0*acc/tot`, তাই দৃশ্যের শেষে `ltW === dur`)।
   কন্ট্রোল: time_ramp দৃশ্যে ৪–৫ সেকেন্ডের red_x এলিমেন্ট t=৪.৫-এ ফিক্স ছাড়া **০**
   লাল পিক্সেল, ফিক্সের পর **৬,৬৫৫** (time_ramp ছাড়া কন্ট্রোল: ৬,৫৫৪) (T7c)।
3. **P3 — strobe সতর্কতা:** ensure() সব strobe-তেই সতর্ক করত, এমনকি intensity ≤ ১-এও
   যেখানে কোনো ঝলকানি হয় না। এখন শুধু intensity > ১ (অবজেক্ট ফর্ম) হলে সতর্ক করে;
   স্ট্রিং ফর্ম `strobe` (= intensity ১ = ঝলকানি নেই) কখনো সতর্ক করে না।
   `{type:'strobe',intensity:1.5}` এখনো সতর্ক করে (T4)।
4. **P4 — strobe_flash ১২ Hz → ৩ Hz** (আলোক সংবেদনশীলতা ক্যাপ)।
5. **P5 — word_slam_stack:** শব্দগুলো একের পর এক slam হতো কিন্তু একই লাইনে থাকত;
   স্পেক বলে প্রতিটি শব্দ নিজের লাইনে। drawTexts এখন বাংলা ব্লকের লাইনগুলোকে এক শব্দ
   প্রতি লাইনে ভাঙে (আরবি ব্লক কখনো ভাঙা হয় না) এবং stagger লাইন ইনডেক্স ধরে চলে।

## গ্যালারি ফিক্স — অপরিবর্তিত

- গ্যালারি-সেভ ব্লক (safeName, downloadVideoToGallery, #bSaveVideo/#bShareVideo বাইন্ডিং) বাইট-হুবহু একই — ব্যাকআপের সাথে তুলনায় identical (২,৯৩৪ অক্ষর)।
- `android/` ছোঁয়া হয়নি (শুধু MainActivity.java — আগের মতোই Keep-screen-on সংস্করণ); `plugins/gallery-saver/` অপরিবর্তিত।
- v6 বিল্ডে গ্যালারি ফিক্স + v4 একসাথে যাবে।
