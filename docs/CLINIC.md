For current camera, cache resolution and ambience, see [PRESENTATION-POLISH.md](PRESENTATION-POLISH.md). The guide below records the authored building slice.

# Eastbank: the night discharge

The clinic has three bespoke plans inside the existing bounded shell. This replaces its earlier repeated six-room layout; the other four destinations retain their original plans.

| Floor | Rooms and purpose | Progression |
| --- | --- | --- |
| Admissions & emergency | Broad public waiting hall, reception/triage, consulting, emergency treatment, patient records | Read the crash sheet, restore the safe emergency supply, open the ward stair |
| Night wards & observation | Two-bed ward, nursing station, isolation, observation, day room, hydrotherapy, chart release | Compare the bed charts with the call-bell register and release the entry without a bed |
| Archive & sealed dispensary | Closed archive, plant/sterilisation, staff changing, large dispensary | Recover the final shift card and arrange the ward's routine to retrieve the medicine |

Wrong puzzle answers consume nothing. Notes and puzzle panels pause interior simulation. Downstairs and the street exit remain available before solving anything. The carbon-drawer secret in ground-floor records becomes accessible after the night discharge: return downstairs to copy it. It adds an optional piece of Aliza's admission history, not a repeatable currency reward. E reopens the copied carbon on later visits. Floor notes, shift cards, mechanisms, secret and completed recovery save with the journey. Old completed clinic saves retain access; partial old saves keep their cards and gain the new mechanisms.

Six new original hospital props dress the rooms: privacy screen, wheelchair, IV/chart stand, washbasin, covered gurney and medicine trolley. Their source atlas is 3 columns by 2 rows. Existing beds, desks, cabinets and fuse-box props remain. Room-specific records, abandoned appointments, trolley tracks and service markings establish the interrupted routine. Six room-entry caption/knock beats occur at most once per visit; they are not new voice recordings or physical object animations.

## Sound status

The existing 18 Aliza and three Keeper recorded clips remain wired, including the five clinic lines. Other NPC dialogue remains captioned. Street wind, clinic room tone, door and knock cues follow the existing audio controls. New room-entry reactions are captions with a knock cue. No additional music or voices were generated in this slice. Recordings decode but have not been listened to in this environment; performance and mix are provisional.

## Resource limits and validation

Floor surfaces and static markings bake once. Visible props are cached at their 112-pixel display size (18 possible sprites across the two atlases, under 0.9 MiB). Floors and wall bitmaps share a two-floor LRU. The native harness checks their combined storage, including prop sprites, against 64 MiB after touring each floor. No new full-screen buffers, dynamic lights or ambient spawning were added. Outdoor simulation still pauses while inside.

See `evidence/town/clinic/qualification.md` for final run results and limitations. The native Canvas harness exercises the actual runtime, but does not establish browser/GPU frame rate, CSS behaviour, or audible quality. The ground floor remains the performance concern; warm upper-floor timings must not be presented as a whole-game frame-rate claim.
