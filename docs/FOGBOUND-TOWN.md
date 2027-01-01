# Fogbound Town · 1 January 2027

## Independent, higher-definition light

The full-screen UI overlay intercepted mouse movement before it reached the canvas. Pointer movement now maps through a capture listener, retaining the canvas’s actual CSS bounds and scale. It does not intercept UI clicks. A remembered pointer has priority over movement direction, including when walking backwards or sideways; keyboard-only movement remains the fallback until a pointer is supplied. F keeps its indoor flashlight toggle and outdoor skill binding.

The indoor darkness mask now uses the full logical output resolution, with 97 occlusion rays at two-pixel steps. A precomputed 640×640 optical texture supplies a bright core, soft radial falloff and feathered sides. It is rotated independently of Aliza’s stride and clipped against the room walls. Optics are prepared during startup, then reused across every floor. At 1152×720 the mask and optics total 4,956,160 bytes; they remain within the existing 64 MiB combined interior cache guard. This sharpens the effect without raising the entire game’s render resolution.

## Finished lots and legible limits

Seven new premises use the existing calibrated masonry, facade and continuous-roof renderer: three Reservoir Mews homes, three Birch Cottages and the larger West Gate Lodgings. Their approaches were checked in the actual engine, including player body clearance and parked-car collisions. Additional bins and courtyard details come from the existing town dressing system.

A painted section of East Birch Street previously crossed the closed Holdfast perimeter. The eastern street now starts beyond the wall; road-ending signs make that closure deliberate. Birch Provisions and Birch Repair Shop use paved service access from Ash Street. New reservoir access goes around the parked estate car. The Holdfast wall, original buildings, quest positions and the opening route are retained.

The town now has four continuous, visible outer closures: reservoir parapet to the north, the old quarry wall to the west, a cemetery/wooded retaining ridge to the east, and a severed railway cutting to the south. Collision limits are west 1.6, east 98.3, north 4.2 and south 98.3. All existing investigations, dungeon entrances and crossing objectives remain inside them. Terrain continues beyond the closures; it does not terminate at black tile edges.

An original transparent eight-sprite atlas supplies bare trees, pines, cemetery brush, poplars, quarry rock, rail ballast, reservoir reeds and concrete closures. It is placed outside the playable edge and depth sorted normally. Sprites and masonry are prepared before the first playable frame, preserving the previous vehicles, pavement, architecture and enemy art.

## Depth fog and its budget

The existing ground haze remains. A new foreground field fades buildings and enemies with distance, with slow world-anchored banks that drift across streets rather than following the camera. Nearby interactions remain clear. The close outdoor camera is accounted for: ordinary visibility begins dissolving beyond roughly 1.8 world units and reaches dense fog around six; the Holdfast has a wider clear area. The field is painted before the HUD and never used inside buildings.

Fog uses one reusable canvas capped at 256×160 (163,840 bytes), a small precomputed noise lattice and a 12 Hz refresh. A padded world-space field is translated between refreshes; viewport escape or a teleport triggers a rebuild. Smooth scaling is appropriate for this low-frequency effect. No per-frame full-resolution noise texture, growing particle pool, extra physics or enemy update reduction is introduced.

The native 221-frame moving route reported no cold ground bakes and a prepared ground cache of 142,624,052 bytes, about 3.4 MiB above the prior town. It measured median 174.23 ms and p95 334.10 ms with forced full-frame readback; these software-canvas results are not browser/GPU frame rates. An isolated warmed fog-field CPU check measured about 4.34 ms median / 9.14 ms p95 per rebuild on this environment, excluding actual drawing. Neither number proves the earlier browser stutter eliminated. The effect is bounded and the native route completes, while target-browser performance verification remains outstanding.

## Checks

`node --test tests/*.test.mjs` includes pointer mapping, independent aim fallback, smooth beam optics, wall occlusion, fog density/cache reuse and layout clearance. The engine driver additionally provides:

```
TOWN_NIGHT=1 node --experimental-vm-modules tools/check-town-engine.cjs
TOWN_FINISH=1 node --experimental-vm-modules tools/check-town-engine.cjs
TOWN_STORIES=1 TOWN_PRESENTATION=1 node --experimental-vm-modules tools/check-town-engine.cjs
TOWN_TRAVERSE=1 node --experimental-vm-modules tools/check-town-engine.cjs
```

The native driver requires linkedom and @napi-rs/canvas. It checks real pointer events over the UI overlay, movement without aim rotation, backward aiming, F hold/release, seven new door approaches and two repaired shop approaches, continuous perimeter collision, all original opening-route samples, campaign completion and evidence. Captures and logs are in `evidence/town/fog-city/`.
