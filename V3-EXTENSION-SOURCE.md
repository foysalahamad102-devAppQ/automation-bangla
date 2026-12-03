# v3 EXTENSION — source text as pasted by Foysal (2026-12-03 ~19:17, from Claude)

Two copy blocks, do not mix them up:
- COPY 1 (CATALOG EXTENSION): names + usage only → END of the CATALOG inside AGENT_PROMPT_V2.
- COPY 2 (SECTION 14): how to build each item → code registries in www/index.html.

Note: section 14.5 in the pasted text was truncated ("14.5 N") — nothing recoverable from it;
everything implementable is in 14.1–14.4 and the CATALOG EXTENSION below.

---

SECTION 14: EXTENSION v3 (add to existing registries; do not rewrite anything)
Follow section 12 for each addition. All new names must also be added to the AI prompt catalog, labels (Bangla), aliases, and warnings logic. All randomness seeded; all drawing a pure function of t; try/catch per item.

14.1 New effects (FX registry)
aurora: 3 wide sinusoidal color ribbons, additive, slow hue drift (green/teal/violet).
nebula: 4-5 large soft radial blobs in purple/blue/pink, slow drift, plus faint stars.
galaxy_spiral: ~300 dots on 2 logarithmic spiral arms, slow rotation around center.
starfield_warp: 120 stars moving from the center outward, accelerating, streak length ~ speed.
meteor_shower: 5-8 fast diagonal streaks, short bright heads, fading tails.
fireworks: bursts every ~1.4 s: 40 radial particles, gravity, fade, random colors from palette.
smoke: 6 large soft grey/white blobs rising and expanding, low alpha.
fog_ground: 2 bands at the bottom, drifting, gradient to transparent upward.
sand_wind: 90 horizontal streaking particles, sand color, sine turbulence.
heat_haze: 2-3 faint warm bands with horizontal wobble (drawImage strip offsets of the canvas if cheap, else gradient shimmer).
light_beams_window: 3-5 skewed bright parallelograms from the top-left, slow sway, alpha .15 (window light).
sun_glints: 12 small star flares flickering on random positions (lower half).
water_caustics: moving bright network lines via 3 summed sine fields drawn as thin strokes, low alpha.
birds_flying: 5-9 V-shaped silhouettes with flapping wings, crossing the sky.
moon_glow: large soft radial glow top-right with a slow pulse.
candle_flames: 3-5 flickering teardrop flames with glow at the bottom.
fireflies_trail: fireflies with short fading trails.
snow_storm: 200 fast slanted flakes + white haze.
falling_leaves: like petals but autumn colors and flipping scale.
floating_geometry: 12 outlined shapes (triangle, square, hexagon, circle) rotating and drifting.
arabesque_flow: tiled vine curves drawn with sine strokes, slow scroll, secondary color, alpha .12.
muqarnas_pattern: repeating stacked arch pattern, very faint.
halftone: dot grid with size modulated by a moving gradient.
paper_texture: static noise (cached offscreen canvas) multiplied at alpha .08.
film_flicker: random whole-frame brightness .94-1.04 every 1/12 s + a few vertical scratches.
scanlines: horizontal lines every 4 px, alpha .06, slow roll bar.
chromatic_aberration: red/blue offset copies of the frame (use globalCompositeOperation 'lighter' on a cached frame copy, or cheap edge tinting if too slow).
lens_flare: a moving bright dot with 5 hex-ring ghosts along a line, additive.
color_pulse: full-frame tint that pulses with intensity.
gradient_shift: slowly rotating the scene gradient hue/angle.
particles_burst: 60 particles burst outward from the glow point once at t=.2 s.
speed_lines: 40 radial lines from the center edges, fast.
tilt_blur: top/bottom blur bands (ctx.filter if supported, else gradient darkening).
god_rays: like rays but longer, soft, from the top with dust motes.

14.2 New elements (drawEl)
Islamic: moon_full (disc + crater blobs + glow), dome, minaret, mihrab_arch (pointed arch frame + inner glow), arch_window, kaaba_silhouette (dark cube + gold band, no people), madinah_dome_silhouette (green dome + minarets, silhouette), tasbih (circle of beads, one highlighted, rotates), rehal (X-shaped stand + open book), candle (body + flame flicker), hands_dua (cupped hands silhouette from the side, no face), prayer_beads_counter (counter + tasbih), ornament_divider (line with center star and curls), arabesque_border (corner ornaments and edge lines), ayah_frame (ornate rounded frame with corner stars, for Arabic verses; text drawn inside), rub_el_hizb (two overlapping squares = 8-point star with center circle), qibla_compass (compass ring + needle pointing at angle field), hilal_phase (field phase 0..1 draws moon phases), prayer_clock (clock with 5 marked points).
General: tree, palm_tree, mountain, bird, butterfly (wing flap), flower, lightbulb (glow on), key, lock (open/close by progress), hourglass (sand falls), clock (moving hands), compass, globe (rotating meridians), path_road (perspective road with dashes), bridge, door (opens by progress), ladder, scale, puzzle, gear (rotating), shield, target (concentric rings + arrow), quote_mark, underline_highlight (marker sweep under text; fields w,h), bracket, number_badge (circle with number), subscribe_button (red rounded button + click animation), bell_icon (swing).
Infographic: pie_chart (values[], labels[], animated sweep), bar_chart (values[], bars grow), line_chart (values[], draw), timeline (items[], horizontal line + dots + labels appearing in order), checklist (items[], each check draws in order .4 s apart), vs_split (left/right labels, divider), icon_grid (items[] emoji-free simple shapes), step_circles (items[] numbered circles connected by lines), comparison_table (rows[][]), percentage_ring (value 0..1, counter in the center).
Use palette colors cycle for multi-color charts. Text in elements uses the same Bangla grapheme-safe wrapper.

14.3 New element animations
elastic (overshoot scale with damped oscillation), spring, flip (scaleX 1->-1->1), spin_in (rotate 360 + scale), zoom_out_fade, glow_pulse (shadowBlur pulsing), wobble (rotate +-4 deg fast decay), typewriter_reveal (for text elements), wipe_left, wipe_right (clip reveal), stroke_draw (alias draw for any shape via setLineDash), trace_outline (outline draws then fills), orbit (moves on circle around its x,y), breathe (scale 1 +-3% slow), jelly (squash/stretch), drop_in (falls and bounces once), scatter_in (pieces converge; fall back to pop), assemble (alias scatter_in).

14.4 New text animations
glow_text (shadowBlur pulsing in the text color), gradient_text (fillStyle linear gradient primary->secondary, moving), outline_draw (strokeText with lineDash reveal, then fill), split_reveal (text split at the middle, halves slide apart to reveal), mask_reveal (rect clip wipe left to right), calligraphy_reveal (clip wipe RIGHT to LEFT for Arabic, soft edge), flip (scaleY flip in), shake_text, glitch_text (RGB offset copies + random slice offsets for .4 s), highlight_sweep (gold bar sweeps behind the text), underline_draw, karaoke (words highlighted in sequence using narration length / word count timing), letter_spacing_expand (letter spacing from -4 to normal; implement per grapheme positioning), blur_out, fade_scale, curve_text (text on a gentle arc), count_up_text (numbers inside the text count up; Bangla digits), shine_sweep (diagonal white gradient passing over the text once).
Arabic rule stays: never split letters; use fade/mask/calligraphy_reveal only.
Fonts: text.font maps to: naskh (Amiri/Noto Naskh Arabic), kufi (Noto Kufi Arabic), bangla_bold (Noto Sans Bengali 800), bangla_light, handwritten (Hind Siliguri/Galada fallback), always with system fallbacks. text.stroke = outline color (2 px). text.shadow = soft shadow. text.align, highlight_words (draw those words in accent color).

14.5 N
(truncated in the source message — nothing further was sent.)

---

CATALOG EXTENSION (v3). Use these names exactly, in addition to the base catalog.

EXTRA EFFECTS (background, up to 6 per scene)
aurora, nebula, galaxy_spiral, starfield_warp, meteor_shower, fireworks, smoke, fog_ground, sand_wind, heat_haze, light_beams_window, sun_glints, water_caustics, birds_flying, moon_glow, candle_flames, fireflies_trail, snow_storm, falling_leaves, floating_geometry, arabesque_flow, muqarnas_pattern, halftone, paper_texture, film_flicker, scanlines, chromatic_aberration, lens_flare, color_pulse, gradient_shift, particles_burst, speed_lines, tilt_blur, god_rays

EXTRA ELEMENTS
Islamic: moon_full, dome, minaret, mihrab_arch, arch_window, kaaba_silhouette, madinah_dome_silhouette, tasbih, rehal (Quran stand), candle, hands_dua (cupped hands, no face), prayer_beads_counter, ornament_divider, arabesque_border, ayah_frame (ornamental frame for a verse), rub_el_hizb, qibla_compass, hilal_phase (crescent moon phases), prayer_clock
General: tree, palm_tree, mountain, bird, butterfly, flower, lightbulb, key, lock, hourglass, clock, compass, globe, path_road, bridge, door, ladder, scale (balance), puzzle, gear, shield, target, quote_mark, underline_highlight, bracket, number_badge, subscribe_button, bell_icon
Infographic: pie_chart, bar_chart, line_chart, timeline, checklist, vs_split, icon_grid, step_circles, comparison_table, percentage_ring
extra fields: items[] (checklist, timeline, icon_grid), values[] (charts), labels[], phase 0..1 (hilal_phase), progress 0..1

EXTRA ELEMENT ANIMATIONS
elastic, spring, flip, spin_in, zoom_out_fade, glow_pulse, wobble, typewriter_reveal, wipe_left, wipe_right, stroke_draw, trace_outline, orbit, breathe, jelly, drop_in, scatter_in, assemble

EXTRA TEXT ANIMATIONS (scene.text.animation)
glow_text, gradient_text, outline_draw, split_reveal, mask_reveal, calligraphy_reveal (best for Arabic: right-to-left wipe), flip, shake_text, glitch_text, highlight_sweep, underline_draw, karaoke (highlights each word while narrated), letter_spacing_expand, blur_out, fade_scale, curve_text, count_up_text, shine_sweep
text extra fields: font ("naskh"|"kufi"|"bangla_bold"|"bangla_light"|"handwritten"), stroke (color), shadow (true/false), size 0.5..2, align ("left"|"center"|"right"), highlight_words:[...]

EXTRA TRANSITIONS
page_turn, curtain, ink_drop, light_sweep, circle_wipe_out, zoom_blur, shutter, pixelate, ripple_distort, push, radial_wipe, split_horizontal, split_vertical, smoke_reveal, whip_pan, star_iris (8-point Islamic star reveal), arch_reveal (mihrab arch reveal), cube_turn, luma_fade

EXTRA CAMERA
ken_burns, parallax, orbit_slow, push_in_fast, crash_zoom, drift, roll, handheld, rack_focus, dolly_zoom, tilt_shift
(modifiers: "slow", "fast", "ease_in", "ease_out", e.g. "zoom_in slow ease_out")

SCENE LOOK (optional color grade): "look": "warm"|"cool"|"sepia"|"bw"|"high_contrast"|"faded"|"vivid"|"golden_hour"|"moonlight"|"dreamy"
LAYOUT (optional): "layout": "full"|"split_left_right"|"split_top_bottom"|"pip" (picture-in-picture box), "safe_zone": true

EXTRA SOUNDS
swoosh_up, swoosh_down, camera_shutter, click, key_type, paper_rustle, clock_tick, clock_chime, door_open, footsteps, crowd_murmur, water_drip, stream, ocean_waves, crickets, owl, wind_chime, singing_bowl, gong, reverse_swell, stinger, notification, coin, error_buzz, applause, heartbeat_fast, breath, rumble, sparkle_long, whoosh_fast
(Avoid melodic instruments, drums and human singing in Islamic videos.)

EXTRA BACKGROUND MUSIC STYLES
rain_ambience, night_crickets, ocean, forest, soft_hum, deep_space, calm_strings_pad (no melody)

USAGE GUIDE BY VIDEO TYPE
- Islamic reminder: emerald/night + geometric/arabesque_flow + ayah_frame + calligraphy_reveal + bell/chime; transitions star_iris or arch_reveal.
- Dua / night: night + stars + fireflies + moon_glow + hands_dua + wind + crickets.
- Ramadan / Eid: lanterns + fireworks + confetti + moon_full + hilal_phase + success.
- Hajj / Kaaba: warm/golden_hour + kaaba_silhouette (silhouette only) + god_rays + mist.
- Story / history: sepia look + paper_texture + page_turn + path_road + timeline.
- Motivation: sunset + speed_lines + crash_zoom + impact + riser + glow_text + counter.
- Education / explainer: plain/dark + step_circles + checklist + pie_chart/bar_chart + underline_highlight.
- Science / space: nebula + starfield_warp + galaxy_spiral + deep_space music + orbit_slow.
- Health / nature: forest + falling_leaves + sun_glints + birds + stream.
- Comparison / pros-cons: vs_split + check + push transition.
- Tech / modern: scanlines + chromatic_aberration + glitch + gear + zap.
- Kids / cartoon: bright colors + bubbles + star5 + bounce/jelly + pop sounds.

MOTION RULES (professional look)
- One idea per scene; one hero element + one text block.
- Rhythm: vary scene lengths (3-8 s); 1 "big moment" per 15 s (impact/riser/flash).
- Hook scene in the first 3 seconds; strong ending question or dua; end_card last.
- Never repeat the same transition more than twice in a row; change look/colors every 2-3 scenes.
- Keep 15% margin around text; max 2 lines for big text; Arabic always full harakat.
- Match sound to picture: sound at the exact second the element/text appears.

---

Placement (from the same message):
- কপি ১: AI স্ক্রিপ্ট রাইটার প্রম্পটের CATALOG-এর শেষে যোগ করার জন্য। এখানে শুধু নাম আর ব্যবহার আছে।
- কপি ২: ডেভেলপার/এজেন্ট প্রম্পটে যোগ করার জন্য। এখানে প্রতিটি জিনিস কীভাবে বানাতে হবে তা আছে।
