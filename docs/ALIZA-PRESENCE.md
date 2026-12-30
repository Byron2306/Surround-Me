Current voice coverage and listening limitations: [SCHOOL.md](SCHOOL.md). All five town NPCs now have recorded town lines; Aliza's additional conversational replies remain captioned after Sound blocked that recording.

Current interior/recorded-voice update: see [INTERIORS.md](INTERIORS.md). This document records the earlier portrait pass.

# Aliza and the modern town cast

Aliza now answers people, recognises the delivery mystery and responds to the evidence she chooses to investigate. Thirteen chapter reactions and eleven first-discovery observation responses appear in a portrait card after reading, without adding a forced stop in combat. The card waits behind notes, conversations and panels, can be dismissed and does not repeat in the current session. Existing observations do not replay when a saved game resumes.

Three portrait expressions preserve the supplied character identity: brown hair, rectangular glasses, grey shirt. Portraits use a single local atlas and a slow brightness animation, disabled by reduced-motion preference. That portrait pass had no recorded speech. The current interior update adds Aliza and Keeper recordings; listening review and lip sync remain outstanding. No browser speech substitute or new music was added.

The Keeper, Sable, Oren, Harren and Mara have local modern civilian sprites. Each has two short exchanges with Aliza; the Keeper also changes his first exchange after the clinic return and demo ending. Sable opens trade after the exchange. Escape leaves a conversation directly. Mouse continuation belongs to the dialogue panel to avoid dismissing both lines on one click. Dialogue pauses simulation on its opening frame.

The field satchel has 24 new equipment/evidence icons, a first-aid icon, an assignment paper and trade-token art. Old saved healing items still resolve to the first-aid icon without changing their effects or quantities. Inventory stats, prices and progression remain compatible.

Seven remaining families have ordinary/restraint/compulsion silhouettes: Huddled, Rehearsed, Burdened, Drifting, Deferred, Remembered and Hollow Warden. They use the existing Samsarra form selection, death presentation and movement/attack transforms. These are new form illustrations, not new directional frame animations. The existing Lingering and Watchful motion atlases remain. Runtime cells were isolated to remove adjacent atlas fragments. All modern bindings apply after legacy civic aliases and load before play.

## Validation

147 unit tests pass. The actual native engine driver checks all 54 local modern bindings decode, all five conversations lead to Aliza replies, dialogue pauses simulation and Sable trade remains reachable. The opening, 25 observations, four notebook connections, chapter completion, death recovery, save separation, restart isolation and saved-game reload pass. The native contact sheet is evidence/town/presence/runtime-art.webp. These checks do not emulate browser CSS layout, GPU upload or audible dialogue.

Runtime art is under 1 MiB on disk, with roughly 11 MiB of uncompressed surfaces. The prewarmed ground cache remains about 133 MiB. Native moving-camera measurements and their limitations are retained in evidence/town/presence; they are not browser FPS claims. Ground first-use builds remain zero during traversal.

Final traversal: 221 frames; median 60.67 ms, p95 91.37 ms, max 112.78 ms; 0 first-use ground builds. The prior city-entry final sample was 61.25 / 82.79 / 125.60 ms. Shared-host variance prevents attributing a speedup to these art changes.
