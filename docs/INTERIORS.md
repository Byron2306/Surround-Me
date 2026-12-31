Current indoor framing and sound: [PRESENTATION-POLISH.md](PRESENTATION-POLISH.md).

Current bespoke interiors: [school](SCHOOL.md) and [clinic](CLINIC.md). Shared architecture: [WALL-POLISH.md](WALL-POLISH.md). The sections below record the first interior pass.

# Buildings with a way inside

The clinic supplies and school register now live inside their buildings. Press E at their existing quest points to enter. Old completed quests remain completed, and their new interiors can still be explored. Shift+E retains field rest at clinic/school once both supplies and records have been recovered. The optional police, firehouse and office investigations each award 25 insight once through the existing progression/reward code.

| Building | Playable floors | Street entrance |
| --- | ---: | --- |
| Eastbank Clinic | 3 | Existing East Avenue clinic quest point |
| Municipal School | 3 | Existing School Road register point |
| West Gate Police Station | 2 | West Gate Road, southwest of the start |
| South Row Firehouse | 2 | West end of South Row, south of the police station |
| Meridian House | 4 | North side of East Ash Street |

Each floor has six furnished rooms and a connecting corridor. Examine cards across floors, read the institution's ordering riddle, and arrange the entries at the final cabinet. A wrong answer does not consume cards. The starting staircase/exit remains available without solving the puzzle. Clinic, school, police, firehouse and office have distinct materials, furniture and room notes, but still share the same basic floor plan and ordering mechanism. More bespoke topology and different puzzle mechanics remain future work. Meridian's upper exterior storeys are not all authored interiors.

## Controls and progression

WASD or arrows move in screen directions. Shift slows/crouches. E examines, uses stairs and exits. Space or left click uses the knife; right click fires; R reloads; C uses a potion. I opens the field satchel, P the upgrades, Escape closes notes or opens settings. Inventory, notes and settings pause interior actors. Equipment damage/defence bonuses, ammunition, health, stamina and purchased movement speed apply inside.

Cards, completed investigations and last visited floors save inside the existing journey JSON. Re-entry starts at that floor's stairwell. Death returns to the existing exterior recovery point while retaining copied cards. New demo clears the nested interior progress with its demo journey; the main chapter slot remains separate. Exterior actors and hazards pause while indoors and resume outside.

## The occupied town

The opening now admits eleven neighbourhood encounters rather than only the distant Lingering. Market threats arrive at the market turn; the clinic encounter remains threshold gated. Three new patrols cover Roxy and South Row. Existing defeated IDs stay defeated. There is no infinite ambient spawning.

A police station and firehouse occupy the west edge, with a new road extension. Two office blocks replace a small northern housing cluster. The school now has its own facade. Smaller houses have a minimum 96-pixel wall height and shops a 128-pixel minimum, while larger existing buildings retain their size. Footprints and the town's overall 100-by-100 world grid remain unchanged. Nearby foreground buildings fade when they would hide Aliza. New areas are exempt from the wilderness boundary damage.

## Sound

Eighteen generated Aliza lines cover the chapter and clinic discoveries; three Keeper lines cover his relevant conversations. The other residents and Aliza's NPC replies remain captioned. The same local clips accompany the existing portrait cards. Original Sound-generated street wind and clinic room tone crossfade with the location; the existing score is attenuated. Door/pipe cues are included, and interior footsteps reuse the established footstep effect. Audio follows master, ambient, SFX and mute controls and stops on page hiding. There is no new music.

The catalogue previews were omitted by this environment, so eligible voices were selected without claiming an audition. Generated recordings decode and have measured levels, but neither the performances nor the foley have been listened to here. They remain provisional; in particular the effects source has a long quiet ending. There is no lip sync. Original WAV/continuation pairs remain private; runtime MP3s are in assets/audio.

## Validation and performance

154 unit tests cover floor reachability, furniture collision, clue distribution, riddle order, save validation, civic footprint clearance, building scale and foreground fading. The native actual-engine driver exercises every entrance, all five interiors, movement, gun ammunition/damage, melee, inventory pause, wrong/correct answers, exterior pause, the chapter ending, all 25 investigations/four connections, save separation, restart and reload.

Exterior rapid traversal before the visibility/history experiment: median 62.64 ms, p95 94.31 ms, maximum 202.56 ms, zero first-use ground builds. The attempted afterimage change was reverted after a native test process was killed. The restored path completes 221 measured frames: median 64.95 ms, p95 95.54 ms, maximum 138.07 ms, zero first-use ground builds, peak native RSS about 1.81 GiB. The previous portrait-pass sample was 60.67 / 91.37 / 112.78 ms; this pass does not establish an exterior performance improvement.

Each interior retains at most two cached floor canvases (about 16 MiB combined) and skips exterior painting/simulation. Native interior samples are retained in the engine log. These measurements use a software Canvas harness with browser media stubbed; they establish neither browser FPS, GPU/audio cost nor browser memory use. Exterior performance still needs work and real-device profiling.

Evidence is in evidence/town/interiors. Native screenshots show Canvas gameplay, not browser DOM layout.

Current native interior samples (median / p95 ms): clinic 27.84 / 29.17, school 10.78 / 11.56, police 8.06 / 10.4, firehouse 8.55 / 9.97, cbd 8.28 / 9.78.
