For current camera, cache resolution and ambience, see [PRESENTATION-POLISH.md](PRESENTATION-POLISH.md). The guide below records the authored building slice.

# Municipal School: the uncollected class

Three bespoke school floors replace the repeated six-room template. Their 15 rooms connect the timetable, roll and final collection; clinical geometry and school geometry remain separate authored models.

| Floor | Services | Deduction |
| --- | --- | --- |
| Admissions & the last timetable | School office, staff room, welfare, cloakroom, closed canteen, caretaker | Consult the timetable and release the teaching stair with the correct first bell |
| Classrooms & the missing place | Roll-call classroom, art/seating drawing, library, music practice, substitute's desk | Compare the unnamed coat peg with the blue spare place; reserve it without counting it as occupied |
| Assembly & the uncollected register | Headteacher, attendance archive, assembly hall, projection/dispatch | Recover the final routine card and return the day to bell, lesson, home |

The two deduction stations offer different answers; wrong answers consume nothing. Doors downstairs and the ground exit remain usable before solving. After correcting the spare place, return to the unnumbered coat peg for the blue-ribbon secret. The unsent staff letter upstairs reveals Harren's role in the corrections. Both can be reread without farming rewards. Stages, copied secrets, cards and visited floor save in the existing journey. Completed older school saves retain access; partial saves keep their cards and can solve the new stations.

Six original school cutouts add desks, chalkboards, music stands/cases, coat pegs, projector and lunch trolley. The blue spare-place marking and worn service lines bake with the floor. Six room-entry caption/knock beats occur once per visit. They are narrative cues, not new object animation or a new school ambience recording.

## Voices

All five town NPCs now have voice keys for every current town conversation variant: Sable, Oren, Harren and Mara each have two new clips; Keeper gains his missing ending line, for four total. Existing Aliza reactions remain at 18 clips. The extra Aliza conversational reply batch was blocked by Sound; it was not retried or substituted. Her conversational replies remain captioned. Captions and recorded NPC keys are mapped together by `npcExchange`; `assets/audio/dialogue-lines.json` records the intended words.

Four distinct read-only catalog voices were selected for the open roles. Catalog preview playback and actual listening are unavailable in this environment. The nine new exports decode, preserve their planned intervals and have peak gain adjusted to about -3 dBFS before MP3 encoding. Several source takes were very quiet, and amplification may reveal noise: tone, words, pacing, noise and perceived mix remain unverified. No extra take was generated to resolve that uncertainty. The original WAV/continuation pairs are kept privately; only runtime MP3s and cast/script metadata are in Git.

Playback reuses one non-preloaded voice element rather than allocating one for each line. It follows the existing gesture unlock, SFX/master/mute, dialogue dismissal and page visibility controls. The ambient and effect system is retained. No new music was generated.

## Performance

Existing two-floor LRU, viewport culling and display-sized prop caching apply. Three prop atlases now have at most 24 possible 112×112 sprite bitmaps (~1.15 MiB). The per-room native guard checks combined floor/wall/prop surfaces below 64 MiB. There are no new full-screen effects or dynamic lights.

The town profiler now separates static/post-effect work from the finish stage containing history copy. This is diagnostic instrumentation, not a previous-frame/history optimization. Native Canvas timings can include deferred rendering work and do not establish a GPU bottleneck. See `evidence/town/school/qualification.md` for measured moving runs and test limits.
