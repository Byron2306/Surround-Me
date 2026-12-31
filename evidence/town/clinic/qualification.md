# Clinic slice qualification — 2026-12-30

159/159 Node tests pass. Reachability tests cover every authored room, clue, switchboard, discharge board, secret, stair and recovery cabinet with furniture collision enabled. The wall coverage/door/cutaway tests now use each floor's authored rooms. Clinic-specific tests verify three distinct cell maps, room roles, dressing bounds, both puzzle answers, bounded saved progress and completed-save migration.

The native actual-engine driver passed the full First Walk chapter, five interiors, combat/input, exterior pause while inside, wrong-answer rejection, locked stairs, both clinic mechanisms, three cards, secret collection, downstairs backtracking, leaving/re-entering, final medicine reward, all 25 town observations, four connections, separate save and demo restart. A separate process reloaded the completed save and checked both clinic mechanisms and the secret. Engine errors: none.

## Native software Canvas measurements

These are elapsed harness frame times, not browser/GPU FPS. One complete moving run after display-sized prop caching:

| Clinic floor | Median ms | p95 ms | Maximum ms | Sampled shell/prop bytes |
| --- | ---: | ---: | ---: | ---: |
| Admissions | 58.80 | 61.79 | 62.19 | 19,774,960 |
| Night wards | 18.83 | 23.67 | 31.89 | 38,432,880 |
| Archive / dispensary | 17.95 | 19.53 | 19.67 | 38,828,368 |

The initial admissions stationary sample was 56.63 / 60.70 / 63.29 ms. It remains slow in this harness; upper-floor results do not resolve that concern. The final moving samples travel over five world units along the corridor, with an explicit displacement assertion. An exploratory version of the test moved toward a wall and stalled; those timings were discarded and are not retained as moving evidence. `engine.log` records the corrected full run, including completed-save migration. There is no controlled before/after performance improvement claim.

Floor/wall LRU never exceeded two entries. Every room tour checked combined floor/wall/prop storage below 64 MiB. The largest recorded clinic sample was 38,828,368 bytes (~37.0 MiB); it does not include decoded source atlases, the game's ground cache, full-screen history, or total process memory. The prop cache has at most 18 possible 112×112 bitmaps, ~0.86 MiB.

The 221-frame outdoor traversal measured median 68.28, p95 86.98, max 134.09 ms, with zero first-use ground bakes and 1,972,367,360-byte peak RSS (~1.84 GiB). Prior wall-pass traversal was 67.71 / 92.22 / 143.87 ms. This is broadly similar native timing, not proof of better real-device performance. The slowest traversal frame spent 107.36 ms in the existing finish/postprocess stage; that subsystem was preserved. Prepared ground remains 139,101,412 bytes. No new full-screen effects were added.

## Limits

Images show the real native Canvas renderer. DOM panels, CSS, browser audio playback and hardware GPU timing are not captured by this harness. Aliza (18 clips), Keeper (3 clips), ambience and effect files remain wired and technically decodable; audible performances/mix have not been reviewed here. Other NPCs remain captioned. This slice adds room-entry captions with the existing knock cue, not new voice recordings.

Files: `engine.log`, `reload.log`, `unit.log`, `traversal.log`; screenshots `admissions.webp`, `wards.webp`, `dispensary.webp`. Clinic prop atlas is original generated art, exported as a transparent 960×640 WebP, 3×2 cells. The second cutout pass removed the original faint backdrop; native screenshots were inspected after integration.
