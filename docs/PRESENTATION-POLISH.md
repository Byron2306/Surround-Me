# Closer rooms, rendered vehicles and a varied soundscape

Indoor scenes previously drew at an unscaled 32×16 world projection even on a wide desktop viewport. They now start at 185%. The scene scales around Aliza; the HUD and notes remain in screen space. Use [ / ] (or - / =) to adjust between 140% and 240%; 0 restores 185%. The choice carries between rooms during the session, but is not written into journey progression. Outdoor camera settings are unchanged.

Props cache at 192×192 instead of 112×112, preserving more detail when enlarged. View culling uses the zoom-adjusted viewport. Floor/wall LRU stays at two, with the same combined 64 MiB test guard. A related bug is fixed: the root character's invulnerability blink timer now follows the interior damage timer, instead of carrying an outdoor value that never counted down indoors.

## Street art

Fifteen parked vehicles now use an original transparent atlas: burgundy sedan, blue estate and pale delivery van in both road orientations. They use distinct rendered views, not a rotated flat image. Three-times-resolution cached sprites retain detail at the outdoor camera scale. Existing anchors, parking positions, collision rectangles, depth sorting and routes remain. A geometric fallback remains for missing art; the town asset loader supplies the new atlas during normal play.

New 512×512 asphalt, sidewalk and curb materials replace the town's old surface inputs. Authored ground previously blended its texture at 12% opacity; the new material set contributes 84%, with continuous world-space mapping. Joints, kerb edges, drainage and lane markings still come from the layout. Other review scenes without the new curb texture retain their former material blend. Ground uses the existing prewarmed raster cache; no per-frame texture generation was introduced.

## Sound

Three new environmental beds cover streets, clinic/civic interiors and school. They are original non-musical recordings, prepared as roughly 30-second circular crossfades. Eight environmental cues provide intended pipe strain, fluorescent sputter, trolley squeal, school bell, chair drag, basin drops, latch rattle and window gust/paper movement. Captions and room-entry beats remain; appropriate beats trigger a matching cue. Card collection no longer creates an unrelated knock. Incorrect puzzle answers may still receive a deliberate knock response.

The automatic repeated-knock timer is removed. Location palettes exclude knocks, avoid immediate cue repeats and wait 18–42 seconds between scheduled events after a scene-entry delay. Notes pause that schedule. Building changes crossfade the beds; speech ducks the environmental mix. Environmental cues follow ambient volume, weapons/interface effects follow SFX. Gestures, mute and visibility controls remain. Playback is bounded to three beds, two effect players and one reused voice player, with no whole-cast preload or new full-screen render buffers.

One chair slot was near digital silence (about -81 dBFS peak) and was discarded. A single focused replacement was generated; the exported replacement has a meaningful signal at about -17 dBFS source peak. Some other quiet cue sources required substantial gain. All exports decode, but listening is unavailable here: intended source identity, perceived noise, loop seams and the final mix remain provisional. Gain and duration checks do not establish audible quality. Original WAV/continuation pairs remain private. No new music or speech was generated in this pass, and no protected game's audio was fetched or reconstructed.

Current evidence and measurements: `evidence/town/presentation/qualification.md`. Previous school/clinic qualification remains historical evidence, not a claim about this camera's frame rate.

January follow-up: see `NIGHT-WALK.md` for darkness, the flashlight, new evidence and Foley, and the current performance qualification limits.
