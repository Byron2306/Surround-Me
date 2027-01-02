# Town playthrough polish · 2 January 2027

Holdfast perimeter masonry is capped at 1.05 world units, falling to 0.7 beside structures (formerly 2.25). Runs are clipped against expanded building footprints before collision indexing and masonry prewarming. Gate piers are shorter, and wall depth sorting uses run midpoints. The fractured city boundaries remain in place.

An enemy on the other side of a solid wall no longer prevents examining a note or using a station. The seven-unit interruption distance is unchanged; the interruption now requires line of sight.

Exterior grain reuses its pixel buffer and a repeating canvas pattern, refreshing at no more than 15 Hz. Ghost history captures the clean world, before HUD and previous-frame composition, at no more than 30 Hz. Two reusable full-resolution history surfaces replace recursive capture of the composited screen; this adds one viewport-sized RGBA surface to the previous implementation. History older than 200 ms is discarded. Fog, ground art, darkness and flashlight resolution are retained.

A subsequent player gesture resumes suspended score and creature AudioContexts. Creature buffers are not fetched again. An opt-in `town-debug=1` overlay reports rolling frame intervals, render CPU time and audio state. Normal play has no diagnostic overlay or telemetry reporting.

## Validation and limits

`node --test tests/*.test.mjs`: 257 passed. New regressions cover wall trimming, wall-obstructed examination, suspended enemy audio and bounded opt-in diagnostics.

The movement controller in `tools/walk-town-campaign.cjs` uses the real movement, attack, reload, room interactions and stairs. It sets the exterior invulnerability timer for navigation, renders periodically and captures every room. Normal damage/recovery paths can still occur; it does not grant health or directly kill enemies. It is an automated navigation/playability check, not an uninterrupted manual playthrough, a difficulty qualification or a hardware FPS result. Saved-floor resumes were needed; the first occurred after the controller approached the police cabinet too close to the neighbouring radio panel; a closer cabinet approach resolved the selection.

The separate engine smoke driver deliberately stages positions and defeats outdoor encounters to test quest, puzzle, save and death-recovery integration. Its results must not be described as ordinary player combat.

All six active music files and thirteen creature recordings decoded completely and remained below full-scale peak level. This is a file/routing check. Subjective listening was unavailable: the audio tool reported that audio input was unsupported. No music or creature recordings were replaced in this pass.

Seven clinic lighting/occlusion review views passed, with accounted interior shell plus flashlight storage below 96 MiB (maximum 76,975,424 bytes in that review). Room captures cover the other institutions as well. This budget excludes decoded source images and the rest of the game, so it is not total browser memory.

Matched native CPU-rendered samples were mixed: four-view medians before were 160.96, 193.71, 277.04 and 267.72 ms; after were 247.22, 506.08, 182.01 and 287.36 ms. These eight-frame samples include native canvas readback/GC on a shared executor; they do not demonstrate an FPS improvement. Per-stage `costs` in those archived short logs used a 30-frame divisor and must be multiplied by 30/8. The harness divisor and short-sample percentile indexes have since been corrected. The shipped frame overlay permits device-specific follow-up. Live browser verification was blocked by browser protocol timeouts during this pass.

Evidence: `evidence/town/playthrough-polish/`.

The long route also exposed two conflicting legacy key bindings: C without care items cast a dash, and R reloaded and cast Reclamation. Town care no longer falls back to a dash, and town reload consumes R before skill aliases. Predatory Motion, Adaptive Snare, Reclamation and basic melee now check their GREYLINE-adjusted stamina costs before committing. `TOWN_CONTROLS_REVIEW=1` checks all four insufficient-stamina guards and both key-binding regressions against the running engine.

A second navigation resume was necessary after those legacy care/dash effects displaced the automated controller from its planned path. The resumed route uses the corrected game controls. The controller also needed to discard its remaining path after a death/checkpoint jump; an ending-only continuation checks the Warden and final return without repeating the already traversed districts. The staged integration smoke test can run with `TOWN_LOGIC_SMOKE=1` to omit rendering and avoid native canvas readback memory pressure; its captures are not visual evidence. A concurrent fully rendered smoke run was terminated by the executor (exit 137), so it is not recorded as a pass.

Final navigation receipts cover 64 distinct rooms, 13 floors/areas, all five interiors, eight district checkpoints and the Warden/final-return completion. Coverage spans four saved-session legs, not a single continuous run. The last ending-only leg completed in 2,696 controller ticks with no engine errors. `room-coverage.json` and the exact navigation logs preserve the distinction between room coverage and the smaller ending-only report. The standalone world map was exported again from the initialized final world after wall trimming.

Final staged integration run with rendering omitted: all five interior completions, quest rewards through the ending, death recovery and separate opening-save isolation passed; engine errors were empty. This supplies logic regression coverage alongside the independently rendered room and lighting captures.
