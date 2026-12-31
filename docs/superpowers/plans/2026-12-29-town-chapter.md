# Town Chapter: The Unfinished Circuit

Goal: Extend the existing town into a complete first exploration chapter with authored encounters and saved progression.

Design: Follow the supplied Runtime Spec: progression expands choices and encounter complexity; Greyline modifies tactics and telegraph timing. Avoid HP/damage inflation. Preserve the existing town artwork, roof correction, Holdfast safety and explicit legacy review URLs.

- [x] Extend Ash Street east with eight homes, a connected eastern avenue, clinic, school, memorial garden and crossing. Validate building/road and access clearance.
- [x] Implement objective dependency graph: Holdfast briefing → clinic supplies + school records → Waterworks → rail signal → Hollow Warden → return. Add journal, markers, rest/checkpoints and validated local saves.
- [x] Place deterministic mixed encounters outside the safe hub. Implement patrol, LOS detection, investigation, navigation, leash, committed telegraphs/recovery, Greyline-responsive tactics, bounded alerts and Warden slam/charge/hazard patterns.
- [x] Integrate with the live Enemy, damage, player input, rank/skill points, render and death paths. Make the town entry actual gameplay rather than a Samsarra review scene.
- [x] Test progression/reload/death/idempotency, blocker-safe encounters, mixed tactics, timing and hub protection; run existing suite and engine smoke checks. Save a rendered overview and update the existing branch/PR.

Save contract: Chapter objectives, unique defeated encounter IDs, checkpoints and rank/skill/currency are saved in a separate versioned browser slot. Inventory/equipment and potions are included; arbitrary uncollected world drops are not saved. Corrupt saves fall back to a new journey with a visible message. No automatic browser save reset.

Qualification: 120 tests pass; actual-engine chapter completion, three Warden patterns, skill purchase, death and saved reload pass. Interactive browser launch is unavailable; see docs/TOWN-CHAPTER.md for the precise smoke-test limits.
