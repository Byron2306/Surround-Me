# Presentation and ambience qualification — 2026-12-30

165/165 Node tests pass. New audio tests check exported location beds/cue files, no automatic knocks, distinct palettes, cue repeat avoidance, note pause, scene crossfade, visibility stop and a six-element bounded media pool. Existing NPC voice/caption, progression, collision, geometry and save tests remain passing.

The native actual-engine run completes the full chapter, five interiors, both bespoke clinics/school puzzles and secrets, movement/combat, inventory/exterior pause, 25 observations/four connections and separate save/restart. It checks 185% default indoor framing and 140–240% bounds, plus rejection of the old outdoor invulnerability blink timer inside. A separate process reloads completed clinic/school stages and secrets. Engine errors: none. Subsequent removal of the unnecessary card-collection knock changes only an effect call and is covered by the final unit/module reload checks.

## Camera and material checks

Native screenshots show the zoomed scene with screen-space HUD. Aliza is visible in the retained closer-clinic frame after the timer fix. Props use 192-pixel cached sprites; the floor/wall LRU remains two entries, with every-room tours checking combined surfaces below 64 MiB. The largest recorded moving sample is 40,727,488 bytes (~38.8 MiB). Three prop atlases allow at most 24 sprite bitmaps (~3.38 MiB); decoded source images and the outdoor history/ground caches are separate resources.

| Moving native sample | Median ms | p95 ms | Maximum ms |
| --- | ---: | ---: | ---: |
| Clinic admissions | 23.84 | 26.47 | 26.69 |
| Clinic wards | 19.32 | 21.25 | 21.35 |
| Clinic archive | 20.65 | 22.55 | 22.66 |
| School admissions | 19.48 | 39.99 | 65.69 |
| School classrooms | 20.56 | 22.10 | 22.71 |
| School assembly | 21.96 | 23.56 | 23.94 |

Native moving tests assert over five world units of corridor travel. The school admissions outlier is retained, not hidden. Bigger presentation does not imply higher frame rate.

The seeded 221-frame outdoor traversal records median 67.24 / p95 85.90 / maximum 119.14 ms, zero first-use ground bakes, 139,101,412 prepared ground bytes, and 1,987,751,936-byte peak RSS (~1.85 GiB). The prior school slice was 62.22 / 81.82 / 110.07 ms. These noisy separate runs are not a controlled comparison or proof that performance is unchanged/improved. The finish stage remains dominant: 52.49 ms median and 63.26 p95, including previous-frame copy and possibly deferred rendering. It was not modified.

The high-resolution car/material views are exercised separately at three street positions. Median times are 56.67 / 53.34 / 61.42 ms; p95 66.19 / 58.77 / 68.04. Cars retain their existing fifteen locations and collision boxes. Their six cached rendered views use three-times-resolution bitmaps (~2.63 MiB for six 348×330 canvases), within the existing 48-entry prop LRU. The new vehicle atlas is 1152×768 and the three new ground materials are 512×512. Texture blending is 84% only with the new curb/material set; ground still prewarms at the previous surface dimensions.

## Audio checks

Three newly generated environmental beds have two-second circular-crossfade edits and a -24 LUFS loudness-normalisation target; eight exported event cues have peak gain set around -12 dBFS before encoding. Intended cue content: pipe, fluorescent ballast, trolley, bell, chair, basin drops, latch and gust/paper movement. The original near-silent chair slot was not shipped: one focused replacement had source peak -16.75 dBFS and about -40.4 dBFS RMS. Some other source cues are very quiet and required substantial gain; perceived noise and source identity require listening review.

All eleven new runtime MP3s decode. Original WAV/continuation pairs remain private. There is no new music or dialogue, and no reuse/reconstruction of a protected game's audio. The game only streams the active/crossfading beds and bounded cue players; it does not preload the cast or create a new audio element per event.

Audio listening is unavailable here. Audible source accuracy, loop seams, cue quality and mix are provisional. Native media is stubbed, so this harness does not measure browser audio decoding load. DOM/CSS and real-device GPU timing also remain unverified. Files: engine.log, reload.log, unit.log, traversal.log, streets.log, audio-checks.json. Screenshots: clinic-close.webp, school-close.webp, street-vehicles.webp, side-street.webp. The street bench uses a test invulnerability timer, so a still may capture the character's normal blink phase; that is distinct from the fixed indoor carry-over bug.
