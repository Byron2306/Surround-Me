# Superseded: street perspective attempt

The 2 January column-projection attempt below was rejected after in-game review: it distorted roof geometry and only validated authored lots, leaving rendered foundations over roads. It is retained as historical context, not a description of the current renderer. See `RIGID-TOWN.md` for the replacement.

# Street perspective — 2 January 2027

Several source images use a shallow, asymmetric camera angle while Eastbank's roads use a 2:1 isometric projection. Increasing building scale made that mismatch easier to see.

The renderer now calibrates the visible ground directions for thirteen house/shop/institution/tower families, the city-atlas variants and the older Roxy, town hall, pump house and rail gantry art. Complete source pixels use a continuous vertical-column projection, with both visible ground directions calibrated to the street diagonals. Roofs use the same map as the walls. Vertical walls remain upright; widths, vertical storey lengths, source scale and the existing height-family constants are preserved. The screen silhouette can extend farther upward because the visible roof depth now follows the steeper camera angle. The multi-object amusement-park panorama retains its original geometry.

Institution entrance pixels are anchored through the corrected projection to the existing interaction coordinates. Building placements, footprints, roads and collisions are unchanged. Prepared culling and foreground-fade bounds include the corrected roof extents.

The projection is rasterized during loading. A moving frame draws one cached image per building. The seventeen-view native traversal reported no additional ground, building or street-prop bakes after warmup. The unified architecture cache contains 25 entries / 44,493,104 bytes, within its 80 MiB ceiling. This includes the newly cached civic and atlas buildings; it costs about 14.4 MiB more than the previous primary-building-only raster cache. Ground caches remain 170 / 82,915,848 bytes. These are cache measurements, not browser FPS qualification.

Validation: 295 automated tests pass, including calibrated ground vectors, unchanged vertical wall lengths/widths, entrance anchoring, complete source crops, family scale, roof bounds, progression and combat regressions. Native traversal checks all institution approaches and the Holdfast-to-clinic route, renders seventeen town views and confirms the warmed-cache invariant. Fog-free street views and before/after grid plates provide direct visual comparison.

Evidence: `evidence/town/street-perspective/`.
