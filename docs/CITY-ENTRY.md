# City entry: Main Street and South Row

Main Street now has infill beside Roxy and the civic buildings, kiosks on the commercial approach, and a north frontage along Chapel Arcade. Southwest of the gate, West Gate Road connects Fringe Street to South Row, with twelve homes on two facing rows. Ten commercial buildings fill the central approaches. Door paths, original opening route and all 25 observations retain body clearance. Lamps, abandoned routine props and three visual mist pools use existing renderers and assets.

Ground chunks and building composites prepare before Begin journey becomes available. This removes ordinary first-arrival ground rasterization from traversal at the cost of startup time and about 133 MiB of prepared ground surfaces. Extreme altered Greyline variants can still prepare on demand. All imports share the same ground cache module. The redundant 40,000-entry floating-coordinate collision memo is removed; exact spatial collision buckets remain authoritative.

## Validation

143 tests pass. Native full-engine checks pass for the opening route, 25 stories, four connections, separate saves and restart isolation. No browser/GPU frame-rate claim is made. Native Canvas traversal uses a fixed seed, 21 enemies and 221 rapid camera steps, after startup warmup.

| Run | Median ms | p95 ms | Max ms | First-use ground builds |
| --- | ---: | ---: | ---: | ---: |
| Before | 56.83 | 78.37 | 128.43 | 69 |
| Infill + warmup | 60.03 | 83.66 | 479.34 | 0 |
| Repeat, before memo removal | 59.02 | 76.27 | 105.11 | 0 |
| Final, memo removed | 61.25 | 82.79 | 125.60 | 0 |

The targeted ground-build hitch is removed, but median and p95 do not improve in this shared-host native test. An earlier 479 ms outlier did not recur in two following runs; its cause is unproven. Browser performance still needs real-device measurement. Logs and native-rendered route images are in evidence/town/city-entry.
