# Intact town art · 2 January 2027

The previous polish pass still sliced building images into two facades, stretched those facades to arbitrary footprints and reconstructed roofs. In particular, the two 3.6 × 1 ticket/collection parcels south of the Holdfast became thin, slab-like buildings. Replacing selected assets did not remove that live rendering path.

The town now draws each ordinary building as one complete alpha cutout. A single uniform scale applies to both axes; no facade shear, source slicing or reconstructed roof runs in the live town renderer. Six new detailed residential/commercial assets include complete roofs, upper floors and storefronts. The clinic, school, police station and firehouse receive four distinct institution facades using the same intact renderer. Their original collision rectangles, identities, progression and entrance coordinates remain; measured entrance steps are anchored to the existing interaction points. Art silhouettes no longer deform to exactly trace collision rectangles. Natural proportions and source perspective are retained; this is sprite presentation, not a new 3D building model.

All 132 ordinary town buildings use that path. The remaining seven warehouse/boarding atlas buildings retain their native source-cell dimensions and uniform scale. The atlas's real row boundary is below the nominal midpoint; cropping at the midpoint previously included detached upper-building foundations above the six warehouses. Correct source ownership removes those floating fragments. The five remaining civic landmarks retain their complete native artwork.

Street dressing no longer falls back to the procedural colored-box painter. Sixteen detailed cutouts cover bins, planters, chairs, barriers, desks, workbenches, suitcases, letters, tickets, boots, mailboxes, tables, benches, milk crates, washing and prams. Existing noticeboards, shelters and vehicle art use trimmed native proportions rather than forced rectangular dimensions. The Holdfast gate piers use a detailed dressed-stone cutout in place of the cuboid pier presentation. Ground, fog, flashlight, music and enemy behavior are unchanged.

## Rendering and access checks

- 279 unit tests pass. New tests exercise the actual draw calls: one complete image, identical horizontal/vertical scale, no shear or clipping, complete silhouette bounds, colour-state grading without reprojection, complete street-prop coverage, existing institution-door coordinates and atlas extraction without source reshaping or foundation bleed.
- A six-page catalog renders every one of the initialized world's 144 buildings independently of fog. All pages were inspected. A separate before/after sheet compares the old renderer at commit `d0719d3` with the replacement on the two thin parcels, Cedar Records and a Cedar house. Those comparison thumbnails are fitted independently for silhouette inspection, not a same-zoom gameplay comparison.
- Fog-free district views cover CBD, north link, Rail Ward, quarry verge and hospital link. Fog suppression and the wider camera are QA-harness options only. Gameplay retains its existing fog and camera.
- Twelve normal-fog gameplay views cover the Holdfast exit, both ticket/collection parcels, a gate home, West Market, the four institution entrances, CBD, Rail Ward and western ground. The existing camera, fog and foreground fading remain enabled in these images.
- Static art is prepared before entry. The district run retained 59 architecture cache entries (66,203,188 accounted bytes) and 25 prop frames (13,518,848 accounted bytes); neither increased during the tested district changes. Ground stayed at 495 bakes and 162,869,032 accounted bytes. Architecture surfaces are prepared at twice logical resolution and bounded by an 80 MiB / 80-entry cache. These counts exclude source images, other surfaces and browser/GPU overhead. No hardware FPS improvement is claimed.
- The initialized opening route and all five interior entrances pass. A fresh staged campaign completes all five investigations, the ending, death recovery and separate-save isolation without engine errors. This is integration automation, not a continuous manual playthrough.

Evidence is in `evidence/town/intact-art/`. The world map reflects the same 144 occupied lots and shared road plan.

Build tag: `20270102-intact-town-1`.
