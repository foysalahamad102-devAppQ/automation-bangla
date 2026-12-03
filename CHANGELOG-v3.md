# CHANGELOG — v3 EXTENSION (SECTION 14 + CATALOG EXTENSION)

Date: 2026-12-03 (evening, +06)
Source: Foysal, from Claude — SECTION 14: EXTENSION v3 (§14.1–14.5) + CATALOG EXTENSION v3.
Source text saved verbatim: `V3-EXTENSION-SOURCE.md` (13,387 bytes).
**Note: §14.5 in the pasted text was truncated ("14.5 N") — nothing recoverable from it. All §14.5 items below come from the CATALOG EXTENSION block, which was complete.**

## Placement (as instructed — the two copies are NOT mixed up)

- **COPY 1 — CATALOG EXTENSION (names + usage only)** → appended at the END of the CATALOG inside `AGENT_PROMPT_V2` in `www/index.html`, right after the line `background music style: none, nature, ambient_pad, cinematic_drone`. Old `AGENT_PROMPT` untouched.
- **COPY 2 — SECTION 14 (how to build each item)** → into the CODE registries in `www/index.html`, additively.

## What was added (counts verified in code and in tests)

| Registry | Before (v2) | Added (v3) | Now |
|---|---|---|---|
| Effects (`FX_TYPES` / `FX`) | 24 | **34** | 58 |
| Elements (`EL_TYPES` / `drawEl`) | 22 | **57** (19 Islamic + 28 general + 10 infographic) | 79 |
| Element animations (`EL_ANIMS` / `elAnim`) | 16 | **18** | 34 |
| Text animations (`TEXT_ANIMS` / `lineAnim` + `drawLineLetters` + `drawTextCustom`) | 15 | **18** | 33 |
| Transitions (`TRANSITIONS` / `drawTransition`) | 14 | **19** | 33 |
| Cameras (`CAMERAS` / `camOf`) | 7 | **11** | 18 |
| Sounds (`SFX_TYPES` / `SFX_SYNTH`) | 25 | **30** (29 new + `click` as a new SFX entry) | 55 |
| Background-music styles (`MUSIC_STYLES` / `scheduleMusic`) | 4 | **7** | 11 |
| Scene looks (`LOOKS` / `lookOf` / `drawBg` grade) | 0 | **9** | 9 (+ `warm` accepted, see below) |
| Layouts (`LAYOUTS` / `layoutOf`) | 0 | **4** | 4 |
| Sound beds (`SFX_BEDS`) | 6 | **7** (`stream`, `ocean_waves`, `crickets`, `crowd_murmur`, `wind_chime`, `heartbeat_fast`, `rumble`) | 13 |

### Exceptions — NOT duplicated (already existed)
- **`warm`** — already a background style in `STYLES`. It is NOT in `LOOKS`, but `lookOf()` still accepts `look: "warm"` (and Bangla `উষ্ণ`) and grades it with a warm tint.
- **`click`** — already existed as a word in code but NOT in `SFX_TYPES`. It is added as a new SFX entry (counted in the 30).

## New names (exact, as given)

- **Effects (34):** aurora, nebula, galaxy_spiral, starfield_warp, meteor_shower, fireworks, smoke, fog_ground, sand_wind, heat_haze, light_beams_window, sun_glints, water_caustics, birds_flying, moon_glow, candle_flames, fireflies_trail, snow_storm, falling_leaves, floating_geometry, arabesque_flow, muqarnas_pattern, halftone, paper_texture, film_flicker, scanlines, chromatic_aberration, lens_flare, color_pulse, gradient_shift, particles_burst, speed_lines, tilt_blur, god_rays.
- **Elements (57):** moon_full, dome, minaret, mihrab_arch, arch_window, kaaba_silhouette, madinah_dome_silhouette, tasbih, rehal, candle, hands_dua, prayer_beads_counter, ornament_divider, arabesque_border, ayah_frame, rub_el_hizb, qibla_compass, hilal_phase, prayer_clock, tree, palm_tree, mountain, bird, butterfly, flower, lightbulb, key, lock, hourglass, clock, compass, globe, path_road, bridge, door, ladder, scale, puzzle, gear, shield, target, quote_mark, underline_highlight, bracket, number_badge, subscribe_button, bell_icon, pie_chart, bar_chart, line_chart, timeline, checklist, vs_split, icon_grid, step_circles, comparison_table, percentage_ring.
- **Element animations (18):** elastic, spring, flip, spin_in, zoom_out_fade, glow_pulse, wobble, typewriter_reveal, wipe_left, wipe_right, stroke_draw, trace_outline, orbit, breathe, jelly, drop_in, scatter_in, assemble.
- **Text animations (18):** glow_text, gradient_text, outline_draw, split_reveal, mask_reveal, calligraphy_reveal, flip, shake_text, glitch_text, highlight_sweep, underline_draw, karaoke, letter_spacing_expand, blur_out, fade_scale, curve_text, count_up_text, shine_sweep.
- **Transitions (19):** page_turn, curtain, ink_drop, light_sweep, circle_wipe_out, zoom_blur, shutter, pixelate, ripple_distort, push, radial_wipe, split_horizontal, split_vertical, smoke_reveal, whip_pan, star_iris, arch_reveal, cube_turn, luma_fade.
- **Cameras (11):** ken_burns, parallax, orbit_slow, push_in_fast, crash_zoom, drift, roll, handheld, rack_focus, dolly_zoom, tilt_shift. Modifiers: `slow` / `fast` (speed), `ease_in` / `ease_out` (acceleration) — e.g. `ken_burns slow`, `zoom_in fast ease_in`.
- **Sounds (30):** swoosh_up, swoosh_down, camera_shutter, click, key_type, paper_rustle, clock_tick, clock_chime, door_open, footsteps, crowd_murmur, water_drip, stream, ocean_waves, crickets, owl, wind_chime, singing_bowl, gong, reverse_swell, stinger, notification, coin, error_buzz, applause, heartbeat_fast, breath, rumble, sparkle_long, whoosh_fast.
- **Music styles (7):** rain_ambience, night_crickets, ocean, forest, soft_hum, deep_space, calm_strings_pad. No melody anywhere: beds reuse `SFX_SYNTH`; pads are slow sine/triangle tones with slow filter/gain movement.
- **Looks (9):** cool, sepia, bw, high_contrast, faded, vivid, golden_hour, moonlight, dreamy.
- **Layouts (4):** full, split_left_right, split_top_bottom, pip (+ `safe_zone` 0–0.4 for the 15% text margin when set).

## New JSON fields (all optional; every old field works unchanged)

- Scene: `look`, `layout`, `safe_zone` (0–0.4; unset = previous margins).
- Scene text: `font` (`naskh`/`kufi` for Arabic; `bangla_bold`/`bangla_light`/`handwritten` for Bangla), `stroke` (colour), `shadow` (true/false), `size` (already existed), `align` (`left`/`center`/`right`), `highlight_words` (array of words, drawn in the accent colour).
- Elements: `items[]`, `values[]`, `labels[]` (infographics), `phase` 0–1 (e.g. `hilal_phase`), `progress` 0–1 (e.g. `percentage_ring`).
- Audio: `background_music.style` accepts the 7 new styles; `background_music.type` (Bangla/English description) is also mapped to them in `ensure()`.

## How each new name is wired (per §12)

- **Bangla label** for every new name (`FX_LABEL`, `EL_LABEL`, `EL_ANIM_LABEL`, `TEXT_ANIM_LABEL`, `TR_LABEL`, `CAM_LABEL`, `SFX_LABEL`, `MUSIC_LABEL`, `LOOK_LABEL`, `LAYOUT_LABEL`).
- **Alias:** Bangla label → name and English name → name (`FX_ALIAS`, `SFX_ALIAS`); transitions and cameras resolve through `trType` / `camOf` (Bangla + English patterns); looks/layouts through `lookOf` / `layoutOf`.
- **Warning logic:** `ensure()` warns and drops unknown looks/layouts/fonts/alignments, clamps `safe_zone`/`phase`/`progress`, filters bad `items`/`values`/`labels`/`highlight_words`, and warns on unknown effect/element/animation/transition/camera/sound names exactly as v2 did. Unknown names never crash a render.
- **Drawing code:** every FX is a pure function of `t` (seeded `mulberry32`, no `Math.random`/`Date`), wrapped in the existing per-effect `try/catch` in `drawEffects`. Every element case is inside the existing `drawEl` try/catch. `paper_texture` reuses a cached 256×256 canvas in `_FXC` (new cache object, same pattern as the transition snapshot caches).
- **Arabic rule:** Arabic text is never split into letters — `drawLineLetters` is skipped for Arabic blocks; `calligraphy_reveal` / `mask_reveal` / `fade` are the only reveal styles that touch Arabic lines.
- **Islamic audio rule:** no melodic instruments, no drums, no human singing. New music styles are beds/pads only.

## Editor UI (all additive)

- Scene editor: look dropdown, layout dropdown, safe-zone input; text font dropdown, stroke colour picker, shadow checkbox, align dropdown, highlight-words input; element rows gain phase / progress / items / labels / values inputs.
- Camera datalist gains the 11 new cameras. Music section gains a style dropdown (11 options).
- FX chips, element dropdown, sound dropdowns and text-animation dropdown are generated from the registries, so the new names appear automatically.
- `window.__AB` now also exposes `CAMERAS`, `EL_ANIMS`, `MUSIC_STYLES`, `LOOKS`, `LAYOUTS`, `trType`, `camKnown`, `lookOf`, `layoutOf` (test/debug API, no behaviour change).

## Bug found and fixed during v3 testing (T7)

- The new camera speed modifier read Bangla `ধীর` anywhere in the camera string, so the old cameras `ধীরে জুম-ইন` / `ধীরে পুল-ব্যাক` (used by the old v1 `bismillah-motion-graphics.json`) were wrongly slowed (zoom 1.14 → 1.084). Fixed: the canonical camera name (Latin + Bangla) is stripped from the string before checking modifiers, and `ধীর`/`দ্রুত`/`slow`/`fast` now need word boundaries. T7 pixel diff went from 2.00 back to **0.00**. No other v3 change touches old rendering.

## Files changed

- `www/index.html` — 172,926 bytes (post-v2) → **282,985 bytes**. Only file changed.
- `CHANGELOG-v3.md` (this file), `TEST-REPORT-v3.md` — new.
- `V3-EXTENSION-SOURCE.md` — the pasted v3 text, verbatim (pre-existing from the v3 work).

## NOT changed / NOT done

- License / admin / Firebase / auto-update / FreeModel code untouched.
- No commit, no push, no APK build. Local `APP_VERSION_CODE` is still 1 (GitHub main is 4); `scripts/bump-version.js` corrects it at build time, as in v2.
- Not tested on a phone (install, license, FreeModel key, in-app update) — same as v2.
