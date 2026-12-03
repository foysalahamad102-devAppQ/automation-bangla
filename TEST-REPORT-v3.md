# TEST REPORT — v3 EXTENSION (SECTION 14 + CATALOG EXTENSION)

Date: 2026-12-03 (evening, +06)
Build under test: `www/index.html` (282,985 bytes, post-v3; JS syntax `node --check` OK after every edit step)
Test runner: `/tmp/v3test/run-v3.js` (Playwright + headless Chromium, same harness style as v2)
Test JSON: `/tmp/v3test/test-v3.json` — 8 scenes, 40 s, using new FX / elements / element anims / text anims / transitions / cameras / looks / layouts / music / text fields / element fields.
Old build for comparison: `/tmp/index-v2-backup.html` (pre-v3, post-v2) served as `/tmp/v3test/old-www/` with the `window.__OLD={applyObject,render}` test hook (test scratch only).
Old JSON: `bismillah-motion-graphics.json` (30 s, v1 schema).
Full log: `/tmp/v3test/run-output.txt`. Runner exit code: **0**.

## Result: 7/7 PASS

### T1 — Full v3 render (8 scenes, 40 s)
- **PASS.** `warnings=[] scenes=8 total=40s distinctFrames=7/7 allVisible=true consoleErrors=0`
- Frames at 2/7/12/17/22/27/32/37 s: `128,99,62 | 41,57,78 | 63,71,35 | 66,68,34 | 113,65,48 | 46,56,78 | 93,79,66 | 120,100,75` — every scene visually distinct, none black.

### T2 — Real video export (v3 scenes)
- **PASS.** `videoDuration=6.23 (want ~6) tracks=["audio","video"] consoleErrors=0`
- 2 scenes, 3 s each, `aurora` + `moon_full` (glow_pulse) → `ink_drop` → `god_rays` + `minaret` (drop_in), music `rain_ambience`, cameras `ken_burns` / `orbit_slow`, looks `golden_hour` / `moonlight`. Real MediaRecorder export with audio + video tracks.

### T3 — Soundtrack (new SFX + new music styles)
- **PASS.** `bufferDur=8.50 total=8 rms=0.0559 events=8 karaokeTicks=2 glowDings=1 beds=["crowd_murmur","crickets"] musicBad=[] consoleErrors=0`
- The 8 s test project (music `ocean`, beds `crowd_murmur` + `crickets`, one-shots `camera_shutter` + `applause`) builds a non-silent 8.50 s buffer.
- Auto-sync works for the new text anims: `karaoke` produced 2 `tick` events, `glow_text` produced 1 `ding`.
- All 7 new music styles (`rain_ambience`, `night_crickets`, `ocean`, `forest`, `soft_hum`, `deep_space`, `calm_strings_pad`) build non-silent buffers and keep their style name through `ensure()`.

### T4 — Look grade, layout, resolvers
- **PASS.** `baseline=[51,62,32]`
- Every look changes the frame (summed RGB-mean diff vs no look): `cool:20, sepia:23, bw:35, high_contrast:17, faded:59, vivid:10, golden_hour:43, moonlight:33, dreamy:38, warm:22` — all > 1.
- Layouts render: `split_left_right:[51,63,32], split_top_bottom:[51,62,32], pip:[50,62,31]`.
- Resolvers: `trType('page_turn')='page_turn'`, `trType('তারকা আইরিস')='star_iris'`, `trType('জুম ব্লার')='zoom_blur'`, `trType('ধোঁয়া প্রকাশ')='smoke_reveal'`; `camKnown('ken_burns'/'rack_focus'/'tilt_shift')=true`; `SFX_TYPES.length=55`. `warnings=0 consoleErrors=0`.

### T5 — Registry sweep (every new name rendered / played)
- **PASS.** `all 34 FX, 57 elements, 18 el anims, 18 text anims, 19 transitions, 11 cameras, 9 looks, 4 layouts, 30 sounds rendered/played without console errors and no black frames`
- Method: one scene per name (FX / element with `items`/`values`/`labels`/`phase`/`progress` supplied / element animation on a circle / text animation / 2-scene transition rendered mid-transition at 4.35 s / camera / look / layout), frame checked for non-black + variance; one soundtrack build per sound with RMS > 0.0002. Zero console errors across the whole sweep.

### T6 — Editor UI (v3 fields present)
- **PASS.** All controls found in the scene editor: look select, layout select, safe-zone input, text font select, text stroke picker, text shadow checkbox, text align select, highlight-words input, music style select (11 options), `ken_burns` in the camera datalist, `aurora` FX chip, `kaaba_silhouette` in the element dropdown, `click` in the sound dropdown, element phase + items inputs. `lookOptions=88` (look select options across open scenes), `consoleErrors=0`.

### T7 — Old v1 JSON still identical (regression)
- **PASS.** `warnings=[]; old-vs-new pixel diff at 8 times max=0.00 (want <2) diffs=0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0`
- `bismillah-motion-graphics.json` (30 s, v1 schema) renders pixel-identically on the new build vs the pre-v3 backup at 0.5/2.5/7/12/17/22/27/29.5 s, with zero warnings on apply.
- **Regression caught and fixed during this test:** the first T7 run measured max diff **2.00** (diffs `1.0,2.0,0.0,1.0,0.0,0.0,0.0,2.0`). Cause: the new camera speed modifier matched Bangla `ধীর` inside the old camera names `ধীরে জুম-ইন` / `ধীরে পুল-ব্যাক`, slowing their zoom (1.14 → 1.084). Fix: strip the canonical camera name (Latin + Bangla) before checking modifiers, and require word boundaries for `ধীর`/`দ্রুত`/`slow`/`fast`. Re-run: **0.00**.

## What was NOT tested
- Phone testing (APK install, license activation, FreeModel key entry + first AI script, in-app update flow) — same as v2, pending Foysal's phone.
- No commit / push / build was done in this task.
