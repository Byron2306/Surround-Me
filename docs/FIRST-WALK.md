# Phase 1 — The First Walk

The opening now follows a quiet expedition from the Holdfast to Eastbank Clinic and back. Movement speed, simulation time and the later chapter remain unchanged. Pacing comes from route direction, discoveries, a single local threat and a reason to return.

## Play

Pull `codex/occupied-suburb-market-street`, run `python3 -m http.server 8080`, and hard-refresh the game. Choose **The First Walk · separate journey save** on the title screen, or open `http://127.0.0.1:8080/?district=town&first-walk=1`.

That link uses a separate persistent save; it resumes that journey on subsequent visits. It does not erase the ordinary chapter slot. New ordinary chapter slots also receive the opening. Pre-existing chapter saves keep the earlier objective order and encounter unlocks. Nothing automatically restarts an established journey.

- E examines notes and supplies. Notes pause simulation until **Put the note away**, Enter or Escape.
- The compass first leads through the stone gate, onto Chapel Road around the south wall, then onto Market Street. Road waypoints complete automatically as you reach them.
- Examine the delivery bag and then the clinic entrance. The school and wider objectives open after the first return.
- One nearby Lingering appears after the threshold discovery. It has a 1.6-second neutral warning, a 2.1-second recovery and slower pursuit; Greyline still modifies its tell. You can create space instead of clearing the town.
- Recover supplies and follow the road compass back through the gate. Returning to the Keeper restores health/stamina, relieves some burden, and awards the expedition's first upgrade point. Then the wider circuit opens.
- J pauses and opens the journal; completed discoveries remain readable there. Basic movement and all later enemy controllers retain their existing timings.

## Opening beats

1. The Keeper gives a clinic-first instruction and an empty satchel.
2. Automatic route markers guide the actual gate and road, without extra confirmation screens.
3. A damp delivery bag contains Aliza's signature on a collection she has not made.
4. Footprints at the clinic start to double; a single nearby threat becomes active.
5. Supplies provide a reason to return, with their upgrade reward held until the Keeper's desk.
6. The Keeper denies sending the delivery. The school becomes the next lead.

The return guide follows the same collision-checked road in reverse. After death/reload at the Holdfast, it recognizes that Aliza is already home. No arbitrary waiting period or minimum reading time is enforced.

## Verification and performance

137 unit tests cover the new opening gates, legacy-save behavior, saved opening stages, one-local-threat budget, slower first encounter, reward timing, separate save keys, return guidance and existing map/gameplay rules.

The actual-engine native Canvas smoke driver checks the full route against structures, props, trees, fences, wall segments and gate pillars with a five-point actor body. It opens a reading panel through E, verifies that simulation pauses, closes it, completes every opening beat and the later chapter, exercises all Warden patterns, checks death recovery, and reloads saved progression. Old chapter-save compatibility is also checked separately.

The opening adds no texture downloads, dynamic lights, music, particles or extra enemy actors. The bag and sparse footprints use a small number of Canvas shapes. Reading panels use DOM text and stop the simulation/render loop while open. Existing building/ground caches and collision buckets are retained.

Performance comparison uses the same seeded native Canvas driver on the preceding build and this build, with the briefing/threshold flags set as a benchmark fixture. Four scenes receive 12 warmup and 30 measured frames each. Actor counts intentionally differ because the opening suppresses the earlier encounter crowd. Timings include the driver's yield and do not represent browser/GPU FPS. See `evidence/town/first-walk/qualification.json`.

An interactive browser playthrough is still needed to judge emotional pacing, reading comfort and actual duration. This is the first playable opening pass, not a claim that the route already sustains a 10–15 minute play session.
