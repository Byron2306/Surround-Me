# The Fractured Town — 2 January 2027

The playable exterior now contains 144 structures (27 added in this pass), six named districts and five visibly broken outbound roads. This is the complete enclosed footprint for the current demo, not a claim that every facade is an enterable dungeon or that all future chapters are finished.

## City and boundaries

Reservoir Road adds a north-side connection. West Market joins the residential streets to West Gate Road, Hospital Row fills the clinic-side service quarter, and Rail Ward has a workshop/depot frontage. Meridian has substantial office, apartment and boarding-house silhouettes. Six new exterior architectural designs share one atlas; cropped sprites are prepared during loading, not on a moving frame. Existing quest routes, old door approaches, parked-car solids and story/evidence sockets are reserved during placement. Scene dressing inside new footprints is removed rather than left clipping through walls.

The reservoir, quarry, east outbound road and two southern crossings terminate in deep missing-ground bands. Their jagged lip is shared between collision, rendering and the map. Broken reinforcement and cliff faces sit beneath the existing HD ground materials. Old floating outskirts scenery was removed from the void; fog remains unchanged. The chasms form the demo perimeter and do not introduce new fall deaths or erase saves.

## Inspectable map

Press **M**, or use **Map** in the field-record navigation. The map pauses combat indoors and outdoors, supports zoom and optional building names, and shows Aliza outdoors. The separate `world-map.html` inspector includes search, footprint details, quest order, printing and PNG/SVG downloads. Exported map data comes from the initialized engine's actual structures and the same fracture profile, rather than an illustrative plan. North is up. Numbered markers show quest order, not a walk-through-walls navigation line. Interior floors remain separate layouts.

## Location music

| Environment | Original recording | Duration |
| --- | --- | --- |
| Town / title | Under the Skin — existing piano and melancholic guitar | Retained |
| Clinic | The Last Admission — existing piano | Retained |
| School | After the Last Bell | 90 seconds |
| Police station | Names in the Static | 90 seconds |
| Firehouse | The Engine That Never Came | 90 seconds |
| Lantern Pier | One Ticket Left | 90 seconds |

The four new instrumental compositions were generated with Sound from original briefs for flowing piano, clean guitar, subdued pulse and a developed melancholy theme. No soundtrack was downloaded or recreated. Original WAVs and matching continuation files are preserved privately. Runtime MP3s have gentle boundary fades and technical decode/level checks. Subjective listening and seam quality remain unverified.

All six locations share **two** reusable streaming decks. Scene changes crossfade; rapid changes invalidate stale play promises per deck. The music still follows Greyline pitch and low-pass colour, supports mute, dialogue ducking and hidden-tab suspension, and does not decode full music tracks into game RAM. This follows the media-element/full-track versus short-buffer distinction in [MDN's Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices).

## Institution monsters

| Area | Family | Tactic | Recorded sound identity |
| --- | --- | --- | --- |
| School | The Absentee | Falters in the beam, advances when unobserved; stronger response to movement | Paper breath and chalk scrape |
| Police | The Redactor | Leads a moving target and slows when the target stops | Paper-masked rasp, ink suction and stamp snaps |
| Firehouse | The Backdraft | Slow approach, long warning and committed hose-like lunge | Bellows wheeze, valve groan and hot-air roar |
| Park | The Usher | Circles the target, changes circling side with state, then commits a short charge | Porcelain jaw, ticket punch and thin harmonic breath |

Each family has its own generated eight-second Foley recording and eight authored sprite frames: idle, two walk poses, two anticipation poses, attack, recoil and collapse. These are adult original creatures. No spoken dialogue is synthesized for the monsters. The frame atlas is about 6 MiB decoded. New creatures also replace generic dynamic spawns in their own institutions; the existing pressure warning, safe zones, cap, visibility rejection and health protection remain in force.

Gun hits do not kill a fresh institutional enemy in one shot. Poise, committed aim, collision stepping and recovery windows still apply. State changes stretch/contract the new silhouettes and alter voice rate without changing health. Hurt frames and hurt cues are connected to actual hits. Animated silhouettes participate in the existing ordered flashlight mask, including frame/movement invalidation while Aliza stands still; no new lighting canvas is allocated.

## Evidence and limits

- 253 unit/regression tests passed, including human-readable map district labels.
- A native initialized-world check reached all nine quest markers from the Holdfast on a half-tile grid with body-clearance samples; new facade approaches were checked independently.
- The scripted campaign completed all five quest institutions, their mechanisms/cards, the Warden's three patterns, ending and death recovery, with zero recorded engine errors. It uses staged positioning and is not an uninterrupted manual playthrough.
- Indoor/outdoor map pause, distinct monster families, actual attack frames and surface budgets were checked in the native engine.
- A 66-frame moving-town sample recorded zero cold ground bakes. Prepared ground surfaces account for about 151 MiB. Native offscreen rendering/readbacks and host RSS are not browser/GPU frame-rate or real-device memory qualification; timings are retained in the evidence rather than described as a steady 60 fps result.
- Indoor accounted surfaces remain under the existing 96 MiB cap. Fog stays at 256 × 160; the existing 32 wall-light / 24 sprite-light caps remain. Monster sounds have at most three active voices and decode in batches of three.
- Browser/device soak, subjective music/Foley review and final visual approval remain outstanding. The exported world map makes the current extent explicit for review.
