# School and town cast qualification — 2026-12-30

163/163 Node tests pass. Tests cover distinct school geometry and services, furniture/enemy placement, two different deduction answers, bounded saved stages/secrets, completed-save migration, BFS access to every room/action and doors/wall cutaways. Every current NPC conversation variant maps to an existing local recording and its intended caption. A media mock checks gesture/mute/visibility and twenty line changes without allocating beyond five elements (two loops, two effects, one reused voice).

The actual-engine native run passed the whole First Walk chapter, clinic regression, all five interior cases, combat/input, exterior pause, inventory pause, both school stair locks, rejected wrong answers, initially locked ribbon, both secrets, backtracking/re-entry, final register recovery, 25 observations/four connections, save separation and demo restart. A separate process reloaded all five cases plus both clinic mechanisms/secret and both school mechanisms/secrets. No engine errors.

## Resource and moving-frame checks

The school moving sample advances over five world units along each corridor and asserts displacement, rather than measuring movement into a wall. Median / p95 / max elapsed native frame times:

| Floor | Median ms | p95 ms | Maximum ms | Sampled floor/wall/prop bytes |
| --- | ---: | ---: | ---: | ---: |
| Admissions | 18.55 | 20.81 | 21.90 | 38,965,680 |
| Classrooms | 19.38 | 22.28 | 22.58 | 38,588,112 |
| Assembly/archive | 19.44 | 20.75 | 23.21 | 40,717,840 |

Floor/wall LRU stays at two. Every-room tours check combined surfaces under 64 MiB; the largest recorded school sample is ~38.8 MiB. This does not include decoded source atlases, the existing ground surfaces/history canvas or total process memory. The three prop atlases have at most 24 cached display-sized sprites (~1.15 MiB).

The seeded 221-frame exterior moving route recorded 62.22 median / 81.82 p95 / 110.07 max ms, zero first-use ground bakes and 1,993,281,536-byte peak RSS (~1.86 GiB). A same-slice baseline before the audio-player reuse measured 63.83 / 83.60 / 114.14 ms and 1,978,126,336-byte peak RSS. Differences between these noisy runs are not a demonstrated performance improvement. Ground surfaces remain 139,101,412 bytes.

New stage instrumentation separates static effects from the finish stage: median 0.43 ms static versus 47.68 ms finish (including the existing previous-frame clear/copy), p95 0.66 versus 59.37. This locates a native cost; deferred Canvas rendering can contribute, and it does not prove a browser/GPU copy bottleneck. No frame-history dimensions/frequency, post-processing buffers, simulation population or visual effects were changed to improve the figures. Outdoor frame drops are not declared fixed.

## Audio checks and limitations

Nine new MP3s decode: eight for the four remaining residents, one Keeper ending line. Mono 24 kHz exports preserve their 15-second planned intervals (Keeper 8 seconds); peak gain is adjusted to about -3 dBFS before encoding, with short edge fades. Original WAV/continuation pairs are retained privately. `voice-checks.json` records durations, source peaks, applied gains and file sizes. Several quiet sources required 21–26 dB gain; noise and perceived consistency need listening review. Timed gaps were retained rather than cut on a guessed speech boundary.

Catalog previews and audio listening are unavailable here. Exact audible words, names, identity, pace, noise and mix have not been verified. No auditions or acceptable performances are claimed. The additional Aliza conversational reply recording was blocked by Sound; it was not retried, rephrased or replaced. Her existing 18 recordings remain, and conversational replies stay captioned. All five NPCs' current town lines now have recording keys. No new music.

Native screenshots show the actual Canvas renderer; browser DOM/CSS, audible playback and GPU performance remain unverified. Files: engine.log, reload.log, unit.log, traversal-baseline.log, traversal.log, voice-checks.json; screenshots admissions.webp, classrooms.webp, assembly.webp. The original transparent school atlas was inspected for alpha-zero background and exported at 960×640, 3×2 cells. The school is a new authored scene, not an existing game's map or sound reproduction.
