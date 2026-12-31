# Continuous architecture

All five interior types now use continuous plaster/brick wall runs on all four sides of their rooms and corridors. The old individual tile panel outlines are removed. A shared structural foundation fills the former black gaps between room islands, and rooms align into a rectangular shell. Framed, open doorways retain the existing two-cell passages. Front walls near Aliza lower as an isometric cutaway; rear walls and distant rooms remain full height. Walls participate in depth sorting with furniture and actors.

The Holdfast perimeter now has textured inner and outer masonry faces, visible thickness, weathered coping and damp contact shading. Adjacent segments share a smooth coping profile and texture phase. Original random-number consumption is retained so this visual change does not alter later generated placements. Gate pillars use the same masonry/coping materials. The gap, perimeter collision, authored street routes and gate positions remain unchanged. Existing building facade art is retained; this pass replaces the geometric wall presentation.

## Cost and cache policy

Static perimeter surfaces prepare before play. Interior wall bitmaps cache only full/cutaway variants and evict with their floor; the floor LRU remains capped at two entries. Wall bounds are culled before rasterization and drawing. The native engine visits every room on every authored floor and verifies the combined retained floor/wall surface budget stays below 64 MiB. Observed two-floor cache at the beginning of later cases was about 31.9 MiB. No new postprocess buffers, lights or audio were added.

Full walls add paint work: current native interior medians are around 16 ms, compared with roughly 8–10 ms in the earlier open-wall pass. These are software Canvas measurements, not browser FPS. The clinic sample and p95/outliers are retained in evidence/town/wall-polish/engine.log. No performance improvement is claimed.

Current exterior rapid traversal: median 67.71 ms, p95 92.22 ms, maximum 143.87 ms; zero first-use ground builds, peak native RSS about 1.85 GiB. Previous restored sample was 64.95 / 95.54 / 138.07 ms. Shared-host variance and software rendering prevent attributing these differences to the wall change. Browser GPU/media cost remains unverified, and exterior performance still requires work.

## Validation

157 unit tests pass. Boundary tests prove each solid edge is covered exactly once, long runs replace unit panels, all four sides are present, door apertures remain traversable, and only foreground walls near the player lower. Actual-engine checks pass for the original opening route, all five entrances/interiors, movement/combat/inventory pause, wrong/correct puzzle answers, every room/floor render, chapter completion, all 25 observations/four connections, save separation/restart and reload. Old interior progress resumes at the same stairwell. Native gameplay screenshots are in evidence/town/wall-polish.
