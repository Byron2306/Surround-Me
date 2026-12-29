# The Unfinished Circuit

The town entry now starts a first playable chapter instead of the Samsarra review scene.

## Play

On the `codex/occupied-suburb-market-street` branch, serve the repository:

```bash
python3 -m http.server 8080
```

Open `http://127.0.0.1:8080/?district=town`, choose Begin, and dismiss the controls. Aliza starts at the Holdfast field desk.

- WASD: movement. Shift: crouch. Left/right mouse: knife/gun.
- E: examine a nearby field note/objective or rest at an established field point; otherwise the existing NPC/snare interaction applies.
- J: journal. It pauses the game and lists completed, active and locked field notes. The active objective also shows distance and screen-compass direction.
- P: spend skill points. C: use a potion if carried.

Read the Keeper’s note at the gate, then recover clinic supplies and read the school register in either order. Both notes open the Waterworks objective. Restore the bypass, restore the rail signal, confront the Hollow Warden at the old crossing, and return to the Holdfast. The memorial ledger is optional.

Threats nearby prevent a safe examination or rest. Objectives do not require clearing every enemy: drawing a patrol away and creating space is valid. After both field notes, revisiting the clinic or school station without nearby danger restores health/stamina and records that point as the death/reload checkpoint. Rest has a 20-second cooldown.

## Town and encounters

The expansion adds eight homes to the previous 22, for 30 homes outside the Holdfast. East Ash Street and East Avenue connect the clinic, school and workshop, memorial garden, Waterworks access and the old crossing. Existing Civic Loop landmarks remain.

There are 27 unique encounter placements including the Warden. They are placed outside the safe hub and solid objects. Later groups enter as objectives are completed. Defeated encounter IDs are saved, so reloads do not farm the same encounter repeatedly.

Enemy patrols use sightlines, short investigations, local alerts, collision-aware navigation, home leashes, committed attack warnings and recovery windows. Greyline changes their timing, flanking and feints. Higher rank adds a delayed Remembered echo hazard rather than multiplying base enemy health or damage. The existing rank-driven Greyline volatility remains active.

The Warden now has a dedicated controller: a committed slam, a sampled collision-aware charge, and warned void zones. The attacks rotate, and its existing health phases change their sequence. The journal HUD shows its health near the crossing.

## Saves

The browser slot `surround-me:unfinished-circuit:v1` records objectives, defeated encounters, checkpoint, rank/insight, skill and passive upgrades, inventory/equipment, currency and potion count. It is separate from audio settings. Progress saves after milestones, kills and upgrades, periodically during play, and when the page hides.

Reload returns to the last rest point, not an arbitrary combat position. Uncollected ground drops and temporary combat effects are not saved. A malformed or unavailable save displays a message and starts a session at the Holdfast. Unreadable data is backed up before saving the new session; if that backup cannot be written, the original slot is preserved. No existing browser saves are automatically deleted.

## Verification and limits

120 Node tests pass. A native Canvas + lightweight DOM smoke driver loads the actual game modules and assets, presses E for the briefing, clears nearby encounters via the normal damage/death hooks, completes each objective, buys a skill upgrade, executes all three Warden patterns, checks death recovery, and reloads the saved chapter.

The smoke driver is a controlled integration check, not an automated player or a difficulty/balance playthrough. External artwork and audio playback are disabled/stubbed in that driver. It does not validate browser layout, GPU behavior or audio. A real interactive browser playtest is still needed; the available Chromium could not launch in this environment.

Run the unit suite with `node --test tests/*.test.mjs`. The optional engine driver is `tools/check-town-engine.cjs`; it requires `linkedom` and `@napi-rs/canvas` and runs with `node --experimental-vm-modules tools/check-town-engine.cjs`. Its save fixture is `/tmp/surround-chapter-save.json`; use `TOWN_SAVE_PATH` for the reload check.

New landmark exteriors reuse the current candidate art family. This chapter does not add building interiors or confer canonical Phase A art approval.
