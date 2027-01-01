# Fogbound Town qualification

178 unit tests passed with no skips. Native engine checks passed for:

- Real pointer events over the HUD, movement while retaining independent aim, aiming backwards, flashlight hold/release and saved state.
- Seven new premises, two repaired shop approaches with body clearance, continuous closed perimeter collision, and every original opening-route sample.
- Campaign completion, clinic and school puzzles/floors, death recovery, all five NPC exchanges and Sable trade, 25 observations and four evidence connections.
- A 221-frame moving route with zero cold ground bakes; the prepared ground cache was 142,624,052 bytes.

The fog field is capped at 163,840 bytes; the full-resolution indoor mask plus optics is 4,956,160 bytes at 1152×720. Captures are actual native-engine frames. Main route timings include forced full-frame software readback and do not establish browser/GPU frame rates. The prior stutter issue is still not qualified as eliminated. See docs/FOGBOUND-TOWN.md for scope and limits.
