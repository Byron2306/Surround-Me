# West Gate polish · 2 January 2027

The title retains Begin and an understated Options action. Continue-demo/reset/replay rows and the legacy sound/debug widgets no longer sit over the artwork. Options contains New Demo and prologue replay, accessible from the title with Escape. Reset retains the existing confirmation and separate-save behavior.

The Return now has four narration clips using Aliza’s established actor. One speech element is reused across slides; advancing stops the previous line, Previous restarts the selected scene, Pause stops speech and music, and Skip/finish releases both media sources. Hidden tabs pause playback. Music is lowered beneath narration and restored when a clip ends. Lamp glow, window light and fog glints animate slowly as separate compositor layers; Pause, reduced-motion and steady-lamp preferences are respected. Captions and player-paced advancement remain.

Original WAV/continuation pairs are preserved privately. MP3s decode completely, last approximately 18–24 seconds, and peak below -7 dBFS after limiting/resampling/codec-headroom attenuation. Scene three had a measured 6.9-second quiet gap; 6.1 seconds inside that interval were removed without cutting detected speech. Listening and word-for-word pronunciation review were unavailable, so performance quality is unverified. `assets/audio/intro-narration.json` records the exact script and technical checks.

Nineteen narrow frontages are broadened where a larger physical footprint fits. Candidate changes must preserve neighbouring structures, road clearance, story/evidence positions and other buildings’ access paths. Existing door sockets are retained and collision bounds are updated. No buildings are removed: the town still has 144. Façade transforms now use the same eave height as their roofs; wider houses and commercial blocks retain more substantial vertical proportions instead of independently stretching walls and roofs.

New original asphalt, jointed pavement, granite curb and brick/service-court materials replace the previous ground textures. Static baked details add chipped joints, curb noses, dark gutter edges and western forecourts. Six western junctions are resurfaced from the road-set union so overlapping layouts do not close one another with sidewalk caps. The quarry-side verge has a deliberate service strip before the existing fracture boundary. No new movement blockers are introduced by these surface details. Static texture baking, fog, flashlight and world boundaries retain their existing mechanisms; the ground bake resolution was not increased.

## Validation

- 267 unit tests passed, including protected frontage expansion, constrained-lot rejection, roof/eave consistency and road-safe court surfaces.
- All nine map destinations remain reachable across 26,077 sampled half-tile positions. Opening route and all five interior entrances pass with the initialized world.
- Fresh staged campaign passes all five investigations, the ending, death recovery and separate save isolation; no engine errors. This is integration automation, not a continuous manual playthrough.
- Six western before/after views cover residential frontage, Cedar edge, West Market, police, firehouse and compact commercial frontage.
- Title Options, prologue navigation, speech pause/release and replay are checked in the engine DOM harness.
- Hardware frame pacing and subjective listening remain unqualified. No FPS gain is claimed.

Evidence: `evidence/town/west-gate/`.
