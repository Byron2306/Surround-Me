# The Listening Town

The encounter director estimates agitation from movement reversals, rushed attacks and dodges. It does not measure a person's fear. Greyline now updates from Aliza's local position and actions indoors, and its state selects the form of new encounters. Existing enemies retain their authored profiles.

An encounter starts with footsteps and a caption, followed by 2.8 seconds of warning. A reachable, unseen position at least 5.5 world units away is required and checked again before spawning. New enemies investigate the triggering position. Failed placement cancels the encounter. Prolonged quiet exploration can also attract a rare patrol.

The opening walk, refuge, reading, paused game, nearby boss, low health and crowded fights suppress reinforcements. There is a 95-second spawn cooldown, at most two living reactive actors in a scene and at most two additional encounters per interior floor. Floor allowances survive saves. Killing an additional actor relieves pressure without granting XP, gold, loot or burden reduction. Distant expired outdoor reinforcements are removed.

Interior profiles now have distinct health, movement, damage, windup and recovery. Rehearsed begin at 100 HP, Deferred at 128, Drifting at 84, Remembered at 108 and Lingering at 92, with eight additional HP per floor. A basic gunshot deals 28: the clinic guard survives at 72/100. Equipment bonuses remain effective. Poise breaks produce short staggers; a two-second resistance window prevents every hit from restarting a committed attack. Aimed shots require a suitable target and clear line of sight. Pursuers remember the last seen position and use bounded navigation around corners.

Encounter placement uses one bounded flood fill per proposal, with retries limited to three seconds. Interior enemies use a prewarmed 204×270 sprite cache, above their maximum displayed size, capped at 24 entries. Cache bytes are included in the existing surface budget. Fog and flashlight rendering remain intact.

Validation: 190 tests pass. Native engine fixtures exercise actual movement and attack hooks, warned outdoor and clinic reinforcements, pursuit, save allowances, reward exclusion, clinic damage and indoor Greyline updates. The reactive scene uses 23,904,704 accounted surface bytes. A scripted campaign check completes all five interiors and their puzzles; its log predates the final sprite-cache and reinforcement-investigation adjustments, which the final pressure fixture covers. These fixtures use controlled setup and are not a manual playthrough. Native render timings do not establish browser/GPU frame rates; audible mix review remains pending.

Evidence: `evidence/town/reactive-encounters/`.
