# Faces in the Fog

## Enemy identity

| Family | Behaviour | Presentation and Foley |
| --- | --- | --- |
| Lingering | Hesitant pursuit; indoors it almost stops while held in the torch cone, then resumes when unobserved | Head-led anticipation, reaching follow-through, hollow breath and shoe drag |
| Rehearsed | Warns, commits to a short straight lunge, then recovers; moving away from its committed aim evades it | Backward anticipation followed by forward body and shoulder thrust; precise clicks |
| Deferred | Short awareness range and a close, wider ambush; stays rooted outdoors | Fold, straighten and spread; leather and buckle tension |
| Drifting | Circles before closing; its indoor circling side changes with restraint | Asymmetric shoulder motion, sideways scrape |
| Remembered | Indoors follows a short history of Aliza's position; outdoors retains its gated echo hazard | Delayed head bend and spectral overlap; repeated breath and late rustle |
| Watchful | Remains rooted, warns and fires down a clear outdoor sightline | Lifted head and pointing side; glass and dry ticking textures |
| Huddled | Nearby visible allies share an investigation; compulsion encourages flanking | Bodies compress and spread; layered fabric |
| Burdened | Heavy close sweep with long recovery | Upper-body lift and downward follow-through; chain and weight |
| Hollow Warden | Retains its three-phase slam, charge and void pattern | Heavy sweep and weight shift; chain texture |

Interior Rehearsed and Deferred tell timing follows the existing family Greyline matrix. Outdoor timing now follows that same matrix: restraint accelerates Rehearsed while prolonging Deferred; compulsion reverses those tendencies. The opening retains its generous authored warning. Existing health, equipment damage bonuses and reinforcement protections remain intact.

## Transformations and animation

Greyline forms use separate entry and exit thresholds, a 1.2-second dwell and a seven-second transition lock. Forms blend for 1.8 seconds through a continuous shared-vertex sprite deformation, without detached rectangular body pieces. Restraint folds the silhouette; compulsion overlaps it with the emerging form. The modern artwork is reused, with family-specific anticipation, impact and recovery motion. These are textured sprite deformations, not newly illustrated frame sheets.

Only two nearby actors may transform simultaneously. Distant changes synchronise without playing an unseen transition. Death keeps the form the actor had reached. Transformations do not refill health or inflate damage.

Ordinary movement uses one image draw. Active attack poses use twelve clipped texture triangles; an old/new form blend uses at most twenty-four. No canvas, filter, pixel readback or image decode is added per game frame. The existing interior source-sprite cache remains capped. No new floor, fog or flashlight surfaces are introduced.

## Sound and pacing

An original eighteen-second nonmusical Foley reel supplies material families: breath and shoe drag; leather, buckles and joints; chain, skids and weight. Named cue windows, form-dependent playback rate, distance attenuation, stereo placement and wall low-pass filtering connect these sounds to nearby actors. This is a material-based sound palette rather than spoken enemy dialogue.

One buffer is decoded after a user gesture. At 48 kHz mono its PCM size is approximately 3.46 MB; the MP3 transfer is approximately 148 KiB. At most three enemy sources play together, with a global rate limit and per-actor presence cooldown. Attack tells take priority over incidental presence sounds. Hidden tabs, pause and mute stop active enemy sources; dialogue ducks them. The ambience briefly thins after an attack/transition and periodically recedes for four to eight seconds. Random environmental accents pause during these quiet stretches. Essential enemy tells remain audible.

The source and continuation recordings are retained privately. The shipped recording was decoded and measured for duration, peaks and cue bounds. A subjective listening and browser-speaker mix review remains outstanding.

## Research basis

In [WIRED's 2007 interview](https://www.wired.com/2007/10/interview-silen/), Akira Yamaoka describes mixing silence and softness with stronger sounds to avoid a predictable pattern. In [Xbox Wire's 2023 interview](https://news.xbox.com/en-us/2023/07/11/stray-souls-akira-yamaoka-interview/), he discusses small incongruities that make a listener feel something is wrong. Our application is contrast, uncertain intervals and environmental material sounds tied to Aliza's state. The effects and artwork used here belong to Surround Me; no Silent Hill recording or musical passage is used.

## Verification scope

Tests cover threshold chatter, state/stat separation, bounded concurrent transformations, actual behaviour distinctions, committed lunges and cover/refuge safety, pose work bounds, Foley placement/filtering, decode-once behaviour, voice limits, mute and visibility. The native pose gallery covers all nine families in quiet, anticipation, impact and both transitions. The pressure fixture uses actual input hooks and verifies the durable clinic enemy, warned reinforcements, pursuit and surface budget.

The native test driver now flushes a one-pixel region instead of allocating a full-screen readback every frame; screenshots still export the full surface. Consequently, its new timing measurements are not directly comparable with the preceding release. Browser/GPU frame rates remain unverified. Campaign fixtures use controlled setup and are not a manual playthrough.
