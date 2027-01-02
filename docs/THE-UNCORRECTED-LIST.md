# The Uncorrected List — 2 January 2027

This release fixes the interior torch/furniture clipping shown in the supplied second-floor clinic captures and extends the main quest through the school, police station, firehouse and Lantern Pier amusement park.

## Interior rendering

The previous floor visibility polygon could also erase darkness on upright walls occupying the same screen pixels. This produced bright triangular or rectangular slices through walls and props. The beam now starts with ground visibility, then follows the scene's depth order: each wall, closed door and prop first removes the ground contribution from its silhouette and receives its own light. Walls use a soft spot projected onto the hit plane; desks use their opaque silhouettes. A dedicated regression compares a wall pixel against the floor-only beam and verifies that the real wall hit is illuminated.

The implementation retains full-resolution feathered optics and independent mouse aim. It adds one reusable full-resolution illumination surface alongside the existing darkness surface, not a buffer per room or object. Wall spot and prop-light work are capped at 32 and 24 respectively. Both view-sized surfaces, the 640² optical texture, source art and cached interior surfaces are included in the 96 MiB accounting gate. The scripted clipping sweep remained below 71 MB accounted bytes at its 1152×720 rendering size. This is an interior-surface budget, not total browser memory or an FPS guarantee.

Long wall runs render in short depth-sorted panels but share their original parent cutaway decision, preserving continuous heights. Furniture now has room-contained placement, grounded sprite contact points, matching footprints, protected space around evidence and keys, and collision-clear enemy starts. Prop import removes edge-connected white matte and weak stray alpha from cached silhouettes. The cleaned clinic/base atlases and the new park props are processed once during loading; moving frames do not repeat pixel cleanup. Only two floor bakes are retained.

Relevant Canvas API references: [clipping and saved state](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/clip) and [compositing operations](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/globalCompositeOperation).

## Music and dialogue

The original **Under the Skin** piano/melancholic-guitar recording remains the exterior/title score; **The Last Admission** piano recording accompanies interiors. The industrial score and original industrial state layers are removed from the active musical mix. Greyline still changes playback pitch and filtering; pauses, dialogue ducking, mute and visibility controls remain. These are existing original recordings, not new compositions or reconstructed soundtrack material.

Four new Keeper lead/return readings and three new Aliza discovery reactions use their established voice IDs. All seven runtime MP3s decode and have checked durations and levels. Their original WAV and matching signed continuation pairs were saved privately. Listening and word-for-word performance review remain pending; measurements do not establish acting quality. NPC replies also respond to the current evidence while retaining their existing spoken lines and captions. Unvoiced Aliza conversational replies remain captioned.

## Main quest

1. Clinic: recover the parcel and return to the Keeper. A school seal beneath the clinic stamp becomes the next lead.
2. School: recover the excursion register. Iris Vale's name was replaced with Aliza's on a corrected copy. West Gate Police stamped the transfer.
3. Police: restore the missing-person classification and recover channel seventeen's dispatch. The fire engine was diverted before any fire was reported.
4. Firehouse: restore the PIER pump supply and original 06:17 dispatch. Recover the route tracing and park latch number.
5. Lantern Pier: explore the ticket court, abandoned midway and mirror house. Retain the original ticket, follow the emergency-stop sequence and recover the uncorrected passenger list. Iris remains missing; her note names the service exit.
6. The existing water bypass, rail signal, Warden and return now follow that discovery, continuing the search rather than discarding the previous ending.

Police and firehouse have two distinct floors each; the park has three distinct areas. Together these add seven authored sections, six institutional mechanisms, three final record/card deductions, optional evidence, original park entrance/prop artwork and three progression-gated exterior encounters. The five-institution route covers thirteen floors/areas. Meridian House remains optional.

New originals cannot be claimed simply by examining an entrance. Completed sites can become rest points through the existing Shift+E interaction. Old earned flags, purchases, keys, copied cards, door states and institutional completions are retained. A migration marker preserves legitimate older parallel-order progress through subsequent new-version reloads. Fresh progress follows the new sequence.

## Validation

- 245 automated tests pass, including the floor-versus-wall lighting regression, surface limits, prop silhouettes, furniture/actor clearance, all institution mechanisms, reachable new evidence through opened doors, new quest order, repeated save migration and existing-cast voice paths.
- The native scripted campaign completes all five institutions, wrong/right mechanism responses, final card deductions, the Warden's three patterns, the ending, saving and death recovery with zero engine errors.
- A native seven-view clinic sweep covers corridor directions, isolation doors, ward beds, observation and reception desks. Native park views check the exterior and three areas.
- Native automation uses staged positions and probe defeats. It is not an uninterrupted manual playthrough. CPU timings include native rendering/readback and cannot establish browser/GPU performance. Long-session and mobile performance remain unqualified.

Evidence: `evidence/town/uncorrected-list/`. Native fixtures: `TOWN_CLIP_REVIEW=1`, `TOWN_LANTERN_REVIEW=1`, and the standard campaign path in `tools/check-town-engine.cjs` (requires linkedom and @napi-rs/canvas).
