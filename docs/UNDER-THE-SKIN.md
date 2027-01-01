# Under the Skin — 1 January 2027

This pass addresses the sparse score, missing Greyline audio response, limited skill repertoire, static monsters and open hospital rooms. It preserves the existing fog and full-resolution independent mouse-aimed flashlight.

## Score

Two new original 120-second compositions, **Under the Skin** and **Pressure Line**, replace the sparse cues. Their briefs specify developed guitar/piano phrasing, bass/drum movement and composed industrial textures at 104 BPM. No existing soundtrack was fetched or reconstructed. The user's original local `audio/greyline` compulsion and restraint atmosphere stems return as additional state layers.

Four reused streaming elements crossfade continuously. There is no programmed sixteen-second gap between repetitions. Greyline controls actual playback pitch with browser pitch preservation disabled: restraint approaches 0.84×, compulsion 1.14×. A low-pass stage moves from 1.4 kHz through 6.8 kHz to 7.8 kHz. Machinery gains increase with compulsion; restraint introduces the original air texture. Dialogue ducks the score; pause, visibility and mute stop playback. The compositions are streamed rather than decoded into multi-minute game buffers.

FFmpeg decoding verified both compositions at exactly 120 seconds, with every quarter-second window above −50 dB RMS. This establishes continuity, not subjective musical quality. A headphone/speaker listening review remains pending.

## Illustrated disciplines

The three branches contain **18 distinct disciplines and 30 connected insight nodes**: the six starting techniques retain their three tiers, and twelve further abilities/passives have single unlocks. A new local 18-icon painted atlas appears in the tree and six-slot field HUD. Owned active abilities can be assigned to keys 1–6 from the selected node; assignments survive save/reload. Space retains the outdoor starting movement action and indoor knife attack.

New disciplines: Blind-side Step, Rupture, Steady Hands, Tripwire, Listen Between, Aftercare, False Signal, Cold Reading, Unbroken, Return Thread, Undertow and Let It Go. Their effects include collision-sampled evasion, local damage, weapon/potion bonuses, one-hit-per-enemy traps, audible presence information, decoy pursuit, stamina capacity, a line-of-sight return anchor, slowing and burden expenditure. Ground marks are capped at three; return anchors expire and reset on scene changes. Door collision and sight checks also constrain techniques.

## Monsters

Three original source atlases provide eight poses for each of nine families in three Greyline forms: **216 source frames**. Atlas metadata follows the actual row spacing, rather than assuming the generated sheets have uniform rows. Runtime selection follows real displacement and committed combat phases: idle, alternate steps, anticipation, strike, recovery and death. State transitions blend at most two frame draws; missing atlases retain the old renderer as fallback. Old fallback sprite surfaces are only created when needed.

Nine separately generated five-second family recordings replace the shared Foley source. Each family retains its material identity, directional attenuation, wall filtering and state-dependent pitch. Attack/tell excerpts use the measured active portion of that family's recording, avoiding silent clip tails. Decoding occurs once after a gesture in batches of three, outside the frame loop. Playback remains capped at three voices.

## Hospital and doors

Full walls rise from 84 to **140 projected pixels**; foreground cutaways rise from 26 to **62** to preserve visibility while giving the rooms more enclosure. An additional projected-occlusion check lowers foreground walls and door panels that overlap Aliza, including north/west room faces seen from the corridor. Solid framed, numbered doors are openable/closable and can be locked or stuck. The clinic has sixteen playable room doors, six stuck service entries and a three-key optional chain. Other existing interiors also gain room doors.

Closed doors stop bodies, pursuit rays and torch rays. Opening/closing invalidates the cached light geometry. An occupied doorway cannot close. Locked rooms unlatch from inside, protecting old saves. Collected keys, unlocked doors and tested states persist; nearby prompts identify the room number and door state. The key chain adds optional exploration without replacing the clinic's existing power/discharge/card puzzles.

## Validation and limits

- 231 automated tests pass, including the complete clinic key route, body/light-grid blocking, saved door states, all frame sequences, adaptive score targets, active abilities, passive effects, assignment persistence and the expanded prerequisite graph.
- Native engine casebook fixture passes: thirty illustrated nodes, actual purchase/assignment, a newly bound action outdoors and indoors, healing, opening/closing/saving doors and bounded lighting effects. The measured combined indoor surfaces plus new decoded source art were approximately 43 MiB in this fixture, within a 96 MiB accounted ceiling.
- Scripted native campaign completes the clinic and school across all six floors, existing wrong/right puzzle answers, return-route secrets, the Warden’s three patterns, saved chapter progress and death recovery, with no engine errors. This uses staged positioning and probe defeats; it is not an uninterrupted manual playthrough.
- Native clinic encounter simulation passes: normal gun damage is 28 against a 100-HP actor, a warned dynamic encounter appears with its emergence grace and saved budget, and its AI investigates the noise. The route fixture opens a room through the real interaction before expecting a hidden reachable spawn.
- The longer native pressure rendering benchmark exhausted this host's process memory budget around 1.4 GiB RSS. It is **not a completed soak or browser/GPU performance qualification**. A separate simulation fixture and short rendered capture pass; they do not replace the long benchmark. The harness now drains full-surface native drawing periodically instead of relying exclusively on single-pixel reads.
- Mobile layout, long browser play and subjective audio mix still need real-device review. Source art and atmosphere were retained.

Evidence is in `evidence/town/under-skin/`. Run `node --test tests/*.test.mjs`. The native engine fixtures require `linkedom` and `@napi-rs/canvas`; see `tools/check-town-engine.cjs`.
