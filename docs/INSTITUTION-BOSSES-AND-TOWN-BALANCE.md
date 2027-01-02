# Institutional bosses and town balance — 2 January 2027

This release adds five service-level encounters after the existing puzzles, a shared indoor/outdoor weapon controller, and the town/title fixes requested before the combat expansion. It is a playable demo chapter, not a release candidate.

| Institution | Boss | Extreme | Attacks and counterplay |
| --- | --- | --- | --- |
| Clinic | The Unbedded | Restraint | Straps mark the player's old position; leave the circle. Below half health an additional ring threatens the outside lane. |
| School | The Last Lesson | Restraint | Desk lanes fill the assembly floor; move into a clear aisle. The second phase narrows the safe margins. |
| Police | The Redaction | Restraint | A stamp line commits to the warned position. Second-phase side stamps punish stepping in one habitual direction. |
| Firehouse | Engine Two | Compulsion | A pressure warning commits the engine to a collision-checked charge. Step across its path, then attack its recovery. |
| Amusement park | The Last Passenger | Compulsion | Rotating carriage marks surround the old player position. Move outside the lights; more marks appear in phase two. |

Each boss has original idle, warning, strike and recoil art, a health bar, two phases and an exposed recovery period. Arena hazards are capped at six. No encounter-director spawns run in these arenas. The original record is awarded only after the boss dies and Aliza examines the far service door. The near door permits retreat; an unfinished boss resets on re-entry. Each first victory also awards one skill point and 35–95 insight, increasing along the route. Aliza's service-level memories remain readable in the town notebook.

Old completed records remain completed. Their cabinets offer access to the new service levels without revoking earned story flags or paying record rewards again. Boss unlocks, kills, supplies and arsenal are saved. Supplies are awarded once, not on each retry.

## Combat controls

- **Space + direction:** a 3.3-tile dodge, 20 stamina, 0.85-second cooldown, with a brief evasion window during the movement. Swept collision prevents crossing thin walls. Without movement input, dodge follows the current aim.
- **Left click:** committed melee. The utility knife has a short slash and recovery, with no forced forward movement. The aluminium bat has a slower windup, broader reach, higher stamina cost and stronger stagger against ordinary enemies. Boss attacks cannot be stun-locked.
- **Right click:** raise and fire. The pistol takes 0.32 seconds, the shotgun 0.5 seconds; aim turns at finite speed. Moving and turning disrupt settled aim. Shooting tests body direction and line of sight, rather than selecting the closest enemy automatically.
- **R:** reload from finite reserves. Dodge interrupts the action; un-fired ammunition is retained.
- **V / B:** switch recovered melee / firearms. The clinic entry holds the bat; the police entry holds the shotgun. Service-level supply fallback prevents missing the equipment permanently.
- **I:** the satchel displays the weapon rack, selection and ammunition. Existing equipment bonuses remain separate.

The shotgun trades range, capacity and recovery time for close-range cone damage. Shells and pistol rounds are tracked separately. Weapon state and reserves survive save/reload. Firearm effects now respect master/effects controls; the shotgun has a heavier report and the bat a metallic impact.

## Audio and art

One shared 1,220 × 1,288 atlas contains twenty boss poses. The import compiler removes detached fragments from adjacent cells; pose changes also invalidate the existing actor light mask, preventing old silhouettes from lingering. Four original eight-second creature recordings cover the school, police, firehouse and park. Sound blocked the clinic take; the clinic therefore retains the game's existing Deferred recording. No replacement generation was attempted. The clinic recording is not claimed as new or unique.

The four original WAVs and matching continuation files were saved privately. Runtime MP3s retain the source duration. Decoding, duration and levels were checked. In-tool audio audition was unavailable, so subjective headphone review, cue placement and final mix qualification remain outstanding. The audio mixer shares the clinic/Deferred buffer and still caps simultaneous creature voices at three.

The original **Surround Me.mp3** title recording is restored using one streaming deck. Browsers that block autoplay show a background-click sound hint. The deck pauses in a hidden tab and releases on entering the game. Begin/hover/focus states remain transparent, with a visible keyboard outline.

## Town scale and rendering

Building scale now follows semantic height families instead of lot width/depth. House and shop variants share three small frontage bands; complete sprites retain their aspect ratio. Depth no longer enlarges a building's floors. Cached geometry and tight visible bounds preserve roof tips while removing offscreen work.

| Native cache measure | Before | After |
| --- | ---: | ---: |
| Building raster entries | 59 | 18 |
| Building raster bytes | 66,203,188 | 29,394,992 |
| Ground raster count | 495 | 170 |
| Ground raster bytes | 162,869,032 | 82,915,848 |
| Market-view visible structures | 31 | 9 |

Ground stages are composited in their original paint order within disjoint eight-tile regions. Coverage proofs still use the original opaque base cells. Street materials, whole-building art, fog and flashlight optics are retained. Twelve staged district views showed no additional ground, building or street-prop bakes after warmup.

The small software Canvas/readback comparison was mixed: median 274.58 → 232.28 ms, p95 353.84 → 466.33 ms. These are diagnostic native timings, **not browser FPS**, and the tail did not improve. An experimental fog cache measured slower and was reverted. One concurrent native probe was killed with exit 137; subsequent checks were run separately. This is not evidence that target-device frame drops are resolved.

## Validation and remaining qualification

- 294 automated tests cover existing progression, routes, saves, surfaces, audio lifecycle and the new combat/arena models.
- A scripted native campaign solves the institutional mechanisms, clears all five boss phases using the actual attack queue, verifies reward gates, re-entry and resource persistence, and continues through waterworks, rail, Warden and the current chapter ending. Positions are deliberately staged; this is not uninterrupted human play or a combat-balance certification.
- Native arena renders inspect all five warning/strike states under the real flashlight. Shared floor baking remains capped at two floors and the measured interior shell stays within the existing 96 MiB ceiling, including the new atlases.
- Outdoor input checks measure a 3.2978-tile dodge, delayed ammunition consumption, satchel selection and arsenal serialization.
- Title/intro checks cover sound lifecycle, options, replay and Begin behavior. Town traversal checks preserve all 144 structures and clear institution approaches.

Next qualification: sustained Firefox/Chromium performance on the target laptop, an uninterrupted human chapter playthrough, boss/resource tuning under normal movement, headphone review, full voice coverage and final presentation checks. The existing ending still leaves Iris missing and points toward the next day; it is a chapter ending, not a completed standalone resolution.
