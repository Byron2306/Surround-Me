# Town consistency · 2 January 2027

The four legacy A-series houses outside the Holdfast now use the same calibrated brick/plaster building renderer as the rest of the suburb. Their occupied world rectangles and world-space door approaches are preserved. Conversion happens after block admission so it cannot accidentally remove a legacy house during early preparation.

Meridian House, Meridian Exchange and the smaller western records tower use new original office/apartment art. Measured facade contacts align both ground edges with the 2:1 projection; independent storey heights retain tall vertical proportions. Cache and culling bounds include the taller silhouettes. The two shallow Market parcels, Morrow Bakery and Cedar Records, now use the calibrated commercial renderer rather than oversized atlas architecture on tiny-depth lots. Other warehouse and boarding-house atlas assets remain.

New detailed dead-grass/leaf-litter and damp-soil textures replace the coarse ground materials. Previously unauthored land outside the central forest receives the same ground cover. Lot fills now declare soil/grass materials rather than painting plain green slabs. The existing forest, fog, flashlight, darkness, fractures and atmosphere systems remain.

Town ground is composed once from the union of admitted streets. District foundations, verges and paths are cut out where that union owns the surface; final asphalt, curb, gutter and pavement tiles replace conflicting overlaps. The missing western Roxy Parade connection is explicit. Urban approaches and the full-width Civic Loop join the union, and the school connector retains a continuous carriageway through the eastern junction. The old residential test-road stub no longer shows through South Row houses. The world map uses the shared civic/urban street definitions rather than maintaining narrower copies.

The composer merges slabs into one cache per stage and eight-tile chunk. All clipping and texture work occurs during preparation. No new road/grass geometry or texture generation occurs on moving frames. The final six-view run held the ground bake count constant at 495, with 162,869,032 accounted static-ground bytes (about 155 MiB). This excludes other render surfaces and browser/GPU overhead; it is not a hardware FPS qualification.

## Validation

- 274 unit tests passed. New cases cover exact house bounds/door preservation, ground subtraction, final road ownership, textured lots, tall facade contacts/cache extents, silhouette culling and continuous full-width Parade.
- Initialized world retains 144 buildings. Opening route, all five interior entrances and all nine map destinations pass; 26,122 half-tile sampled positions are reachable.
- Title Options, four-scene intro controls and media release passed in the DOM engine harness.
- Six final normal-fog views cover the Holdfast exit, legacy-house vicinity, Bakery, Records, south-east junction and western ground. Before/after images are in `evidence/town/town-unified/`.
- Two additional architecture inspection images suppress fog and use a wider camera **only in the QA harness**, to expose facade proportions. They are not representative gameplay screenshots or production setting changes.
- Fresh campaign integration is checked separately using staged investigation/reward actions; see `campaign.log` in the evidence folder. These are automated checks, not a continuous manual playthrough.

Build tag: `20270102-town-unified-1`.
