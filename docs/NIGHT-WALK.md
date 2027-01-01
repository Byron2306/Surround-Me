# Night walk · 1 January 2027

Historical release notes. The later Fogbound Town update replaces the half-size light mask, fixes independent mouse aiming and adds town boundaries and depth fog: see `FOGBOUND-TOWN.md`.

F toggles Aliza’s starter flashlight indoors. Aim with the mouse; without pointer input it follows movement. The light comes charged, uses no consumable battery, and its on/off setting is saved. All five interiors use actual darkness with a narrow beam and a small nearby halo. Rays stop at solid floor-plan cells; doors and corridors admit light. HUD, notes and puzzle controls remain readable. The darkness mask caches until position, aim, floor, zoom or viewport changes, uses half-size pixels, and retains one canvas. It adds 829,440 bytes at the 1152×720 test viewport. Floor/wall LRU remains two, with a combined shell-plus-mask 64 MiB guard.

Six original loose evidence objects can be collected with E: the Keeper’s torch note, tagged courier key, Roxy cassette, school route map, broken radio and unfinished garden letter. Their original cutout atlas also supplies the sealed delivery parcel, interior record cards, register and carried torch. These are journal evidence; they do not consume equipment slots. Each reading remains available in J after collection and reload. Unread site observations take priority, then their loose collectible, then repeat readings. Main objectives retain priority. The key, cassette and map form the optional “copied collection” case; returning them to the Keeper gives 15 insight once. It never gates the clinic, school or finale. Old saves default safely to no collected evidence and a charged light.

Original environmental Foley adds approaching corridor footsteps and electrical failure to the location palettes. Paper handling accompanies evidence collection and copied interior cards. The emergency-power switch uses the electrical cue; F uses a trimmed single switch transient. The original street, clinic and school beds and prior cue set remain. Scheduled cues avoid immediate repetition and pause with notes. Playback still uses three loop players, two effect players and one voice player, with gesture/mute/visibility controls. Original WAV and continuation files remain private; only compressed exports are shipped. Decoding, signal levels and fades were checked. Listening was unavailable, so the perceived mix remains unreviewed. No music or new speech was generated in this pass.

## Town rendering

Opaque terrain coverage is compiled once into a 10,000-byte mask instead of building coordinate strings and probing four Sets for each candidate tile each frame. It preserves the old four-neighbour rule at edges and holes. Visibility filtering now compacts the existing renderable list in one stable pass rather than splicing it repeatedly. Generous building/sprite extents and the final depth sort are unchanged. CSS saturation/contrast changes are quantized at 0.005 and applied only when the resulting grade changes (maximum channel-factor error 0.0025). Texture resolution, geometry, density, enemy simulation, haze, grain and full-resolution every-frame ghost history are retained.

The native renderer does **not** establish a frame-time improvement: its 221-frame full-readback traversal had median 162.60 ms / p95 625.69 ms versus a separate baseline’s 153.59 / 312.55 ms. These software-canvas timings include forced readback and varied substantially; they are not browser FPS. Both runs had zero first-visit ground bakes, with the same 139,101,412-byte prepared ground cache. The frame-drop problem is therefore not qualified as solved. A browser/GPU route trace on the target machine is still needed. Chromium installation was blocked in this environment; no alternate download was attempted.

The rejected history-copy shortcut and speculative chunk cropping are absent from the shipped renderer. No texture downgrade, scene-density reduction or weaker enemy update rate is used to obtain a favourable timing.

## Verification

Run `node --test tests/*.test.mjs` (173 tests with the optional native-canvas pixel test available). The pixel test uses `@napi-rs/canvas`; without it that one test is explicitly skipped. The engine driver also requires `linkedom` and native canvas:

```
TOWN_NIGHT=1 TOWN_ARTIFACT_DIR=/tmp/night-check node --experimental-vm-modules tools/check-town-engine.cjs
TOWN_INTERIORS=1 TOWN_STORIES=1 TOWN_PRESENTATION=1 node --experimental-vm-modules tools/check-town-engine.cjs
TOWN_TRAVERSE=1 node --experimental-vm-modules tools/check-town-engine.cjs
```

Native engine captures and measurements are in `evidence/town/night-walk/`. The driver now consumes the entire output frame, avoiding the previous one-pixel readback’s deferred-render timing ambiguity. Historical evidence uses its historical harness and is not directly interchangeable with these measurements.
