Current camera, vehicle/ground art and ambient mix: [PRESENTATION-POLISH.md](PRESENTATION-POLISH.md).

Current school floors, secrets and town NPC voices: [SCHOOL.md](SCHOOL.md).

Current clinic layouts, puzzles and secret: [CLINIC.md](CLINIC.md).

# Surround Me — The Unfinished Circuit demo

Use **New demo** or **Continue demo · The First Walk** on the title screen, or open
http://127.0.0.1:8080/?district=town&first-walk=1 after serving this checkout.

New demo asks before replacing the demo save; Continue demo resumes it. The main chapter slot is retained. The first-walk link uses its own persistent save. Existing ordinary chapter saves keep their
progress and receive the town observations. No save is automatically erased.

The journey begins at the Keeper's desk. Leave by the gate and follow Chapel Road to Market
Street. Examine the delivery bag, reach the clinic, recover supplies, and bring them home.
The school register leads to the Waterworks, rail signal, old crossing and Hollow Warden.
Return to the Keeper after the Warden for the demo ending. You can continue exploring afterwards.

WASD moves, Shift crouches, left/right mouse attacks/shoots, E examines, J opens the paused
journal, P spends points, C uses a potion. Enter or Escape puts a reading away.
Read the in-game controls for the remaining skills.

The town contains 65 homes outside the Holdfast, seven street shops, a waiting garden,
bus stops, household and civic scenes, 15 parked vehicles, and 25 optional investigations.
Discoveries persist in the notebook. Four connections emerge from related evidence.
Optional observations grant no repeated XP or compulsory collectible gate.
The Waterworks roster changes after the bypass is opened.

Interiors, fully voiced dialogue, expanded ambient sound and a final browser balance pass
remain future work. This is an exterior exploration/combat demo, not a finished game.
Vehicles and minor clutter use cached original game geometry; benches, shelters, notices, crates, prams and washing use a shared transparent art sheet. The newly generated vehicle
atlas has not replaced them until its transparency/scale can be qualified.

Run node --test tests/*.test.mjs for the unit suite.
The native Canvas driver tools/check-town-engine.cjs accepts TOWN_STORIES=1, TOWN_SEPARATE=1,
TOWN_SAVE_PATH, TOWN_BENCH=1, TOWN_BENCH_OPENING=1 and TOWN_BENCH_CITY=1.
The driver scripts encounter clearing through normal damage hooks. It is not an autonomous
player, browser/GPU FPS benchmark, audio check or human pacing playthrough.

## Qualification

137 unit tests pass. Native engine checks complete the opening and later chapter, all 25 investigations, four connections, all Warden patterns and death recovery. New, legacy and separate-slot reloads pass. Restart cancellation and main-save preservation are checked in the engine driver.

The final six-scene native comparison measured mean scene-median cost of 56.25 ms before and 57.42 ms after (2.1% higher) while structures increased from 70 to 88 and 230 scene details were added. These timings include driver overhead and do not represent browser/GPU FPS. Shared-host variance is visible in the logs. Full results are in `evidence/town/demo/qualification.json`.

The cloud browser could not reach the workspace local server, so browser layout, sound, emotional pacing and difficulty still need a human playtest.

## Entering buildings

E at the clinic and school enters their multi-floor investigations. Police, firehouse and Meridian House have optional interior cases. Find three cards across the floors, read the riddle and arrange them at the final cabinet. E uses stairs and the ground-floor exit. Space/left click uses the knife; right click fires; R reloads; C heals. I and P pause for inventory/upgrades. Shift+E at clinic/school keeps field rest after both main recoveries. See [INTERIORS.md](INTERIORS.md) for scope, audio review and performance limits.
