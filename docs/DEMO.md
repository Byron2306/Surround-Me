# Surround Me — The Unfinished Circuit demo

Use the title's **Play demo · The First Walk** link, or open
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
The vehicle/scene silhouettes use cached original game geometry; the newly generated vehicle
atlas has not replaced them until its transparency/scale can be qualified.

Run node --test tests/*.test.mjs for the unit suite.
The native Canvas driver tools/check-town-engine.cjs accepts TOWN_STORIES=1, TOWN_SEPARATE=1,
TOWN_SAVE_PATH, TOWN_BENCH=1, TOWN_BENCH_OPENING=1 and TOWN_BENCH_CITY=1.
The driver scripts encounter clearing through normal damage hooks. It is not an autonomous
player, browser/GPU FPS benchmark, audio check or human pacing playthrough.
