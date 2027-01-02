# Intact buildings and street clearance — 2 January 2027

The previous projection changed roof shapes, and the enlarged images were wider than several original collision lots. Testing only the road vectors and old lots missed both problems.

Nineteen replacement building families are authored as complete camera-aligned cutouts. The runtime draws each whole image with uniform scaling and translation. It never splits, shears, rotates or reassembles a roof. Existing height-family constants remain in place; oversized frontages move to wider plots instead of shrinking. All 144 exterior structures remain.

Source-image foundation contours determine physical footprints. Admission checks those polygons against the 2,131 compiled asphalt cells, other foundations, entrances, quest points and the opening walking route. Collision, draw order, foreground fade, culling and the world map use the fitted positions. Moved decorative entrances receive connected footpaths. The amusement-park panorama keeps its original geometry.

The automated foundation audit reports source-footprint clearance, not a promise that an elevated roof will never visually occlude a street behind it in an isometric view. Scripted native rendering is also not browser GPU performance qualification. Human review remains valuable for painterly perspective, scale and atmosphere.

Validation: 299 automated tests pass. The native seventeen-view traversal passes all institutional entrances and the opening route, with zero reported foundation/road overlaps, zero inter-building foundation overlaps, zero failed placements and 48 rerouted approaches. An independent check samples 49,981 bottom opaque source pixels across 143 sprites against the compiled asphalt; none intrudes into the road interior. The park remains the 144th structure. Fog-free views expose the actual silhouettes and pavement edges.

All town surfaces are warmed before play. Traversal creates no further ground, building or prop bakes. The 25-entry architecture raster cache is 32,156,684 bytes (previous attempt: 44,493,104); ground caches are 170 / 83,033,412 bytes. Authored setbacks are validated directly at loading; the planner remains a fallback for changed authoring.

Evidence: `evidence/town/rigid-town/`. The standalone map has been regenerated from the fitted runtime world.

The scripted native campaign completes all five institution interiors and bosses, the crossing encounter, chapter return, death recovery and 25 story investigations. This exercises real interaction and combat wiring with deliberately placed test positions; it is not an uninterrupted manual playthrough or a human balance assessment.

Follow-up: `STREET-LIFE.md` documents the expanded 25-family collection, reduced street clutter and environmental effects.
