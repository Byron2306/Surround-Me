# The Last Admission

Two original instrumental cues, **The Last Admission** and **A Shift Without End**, bring sparse acoustic-piano melancholy and restrained industrial material textures to the town. Each exported piece runs 120.024 seconds including MP3 encoder padding. Source WAVs and matching continuations are retained privately; the playable MP3s total approximately 4.37 MB.

The town now streams these two pieces through reusable media players, crossfading between street and interior, preserving playback positions, ducking under dialogue and leaving 16–32 seconds between repeats. These are evolving two-minute compositions rather than short loops. Music and room tone have independent controls. The old town procedural melodies and Sonoris stem playback are suppressed; they do not layer over this score. Title playback uses the new piano cue. Pause, hidden tabs, mute, delayed playback promises and failed-file retry limits are handled. No multi-minute soundtrack buffers are decoded into Web Audio.

Audio exports were decoded and measured. The score targets -22 LUFS with a -3 dBTP ceiling and gentle edge fades. Clinic bed RMS was approximately -23.3 dB before game gain; the piano cue approximately -26 dB. Ambient beds are reduced beneath the score, while creature tells retain their separate effects gain. These are level checks, not a subjective listening assessment. Instrument realism and the final speaker/headphone mix still need listening confirmation.

## Aliza's casebook

The title, satchel, trade, notes, conversations, controls and listening room share an original clinical-record palette, typography and framing. The canvas HUD uses compact integrity/stamina charts, a continuous Greyline trace and six original technique glyphs. Keyboard-accessible close buttons and a field-record navigation dock accompany the existing shortcuts. Old redundant skill/potion DOM elements are hidden in the town. The listening room presents master, score, voices/effects and room-tone controls plus steady lamps; legacy engine tuning is hidden there.

The insight page has three branches: **Instinct**, **Witness**, and **Integration**. Eighteen upgrade nodes use rank gates, prior tiers and authored cross-technique dependencies. Seventeen visible connector paths follow the actual prerequisite graph. Select a node to inspect its benefit and requirements; investment is a separate action. Four repeatable passive foundations retain their five-level limits. Every purchase uses existing skill points and save fields. Already-owned upgrades in older saves remain owned even if they predate the new graph. Base techniques remain usable; the tree improves them.

All six techniques now read their upgrade level during outdoor execution. Depending on the technique, each tier adds 15% cumulative duration/reach or radius and 10% cumulative cooldown-recovery rate. Descriptions state those actual effects rather than previously unimplemented named promises. Resilience now contributes its stated three-percent damage reduction per level. Equipment bonuses remain effective.

## Indoor techniques

Number keys 1–6 now have local-floor implementations with shared player cooldowns and stamina costs:

| Technique | Indoor action |
| --- | --- |
| Motion | Short sampled dash; solid walls and furniture stop it |
| Snare | Local mark weakens an enemy once and slows it while it remains nearby |
| Reclamation | Temporary local recovery zone, bounded by line of sight and maximum health |
| Attunement | Temporary damage bonus and local weakness marking |
| Burden Shift | Temporary guard, followed by a local release attack |
| Shadow | Brief damage boost with a health cost; refused at unsafe low health |

Upgrade radius, duration/reach and recovery apply here too. Techniques record Greyline/behaviour actions and share cooldowns across entry/exit. Zones and particles are local to the floor and removed on scene changes. They cannot target outdoor enemies while Aliza is indoors.

## Lamps and particles

At most four physical desk fixtures per floor supply small light pools clipped to their own rooms. Slow, restrained electrical dips and low-amplitude variation run at ten update ticks per second. A steady-lamps setting and reduced-motion preference remove flicker and dust movement. Fixtures sit on their supporting desk/cabinet height. Twenty-four reused dust motes and at most forty-eight technique motes accompany up to three active technique zones.

The lamps reuse the existing full-resolution darkness mask. There are no additional lighting canvases, screen-wide bloom passes or per-frame particle texture allocations. Torch aim and occlusion remain intact. The native clinic fixture accounts for 21,487,424 bytes of interior surfaces plus torch mask and optics; lamp extra-surface bytes are zero. This is an accounted surface budget, not total process memory.

## Verification

The 218-test unit suite covers the graph, rank/prerequisite gates, old-save ownership, real upgrade multipliers, the actual outdoor Reclamation/Burden/Shadow methods in their Greyline states, local skills, costs, shared cooldowns, thin blockers, healing limits, cover, local kills, bounded effects, steady lighting and score lifecycle. The native engine opens the actual insight page, invests through its DOM button, verifies a locked node, casts Reclamation through input, checks healing and exports the lit clinic. The scripted campaign completes all five interiors and their puzzles, 25 observations, four connections and all Warden patterns. Controlled setup, teleports and probe kills are used in that regression; it is not a manual playthrough.

Evidence is under `evidence/town/casebook/`. A live desktop browser check confirmed the three-branch tree, node details, navigation and listening-room controls. It caught a journal/menu layering issue, corrected in the follow-up CSS. Browser/GPU performance, mobile layout and subjective listening remain unqualified until checked on the corresponding device. Native render timings do not establish browser frame rates.
