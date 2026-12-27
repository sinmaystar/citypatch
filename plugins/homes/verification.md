# Enter a community home

## Sub-features

Follow an authored doorway route on foot, switch a lamp, visit the neighbouring copy, check persistence, and switch maps from both the title and pause screens. The same Blender geometry has independent switches in Quayside and Singapore.

## How to get to it (user POV)

Open `/quayside/` directly or use 切换城市 on the Singapore title or pause screen. Start 漫游屿湾. Walk straight ahead into the centre house. Alternatively press M or tap 地图 and choose 潮汐小筑. Continue forward through the open gate and the first doorway. Stand by the lamp, press E or tap 互动. Use the next door to reach the rear garden. In Singapore open the island map, search for Tide House and choose 快速抵达. The search result explicitly labels the community addition as fictional.

## Driving it with Playwright

Preconditions:

- A fresh build with both city packs, five Quayside placements and the East Coast workshop. A profile with no previous progress for each entry. The desktop and touch paths need no location service or Blender.
- Run `npm run verify -- doctor tour01 quayside` before diagnosing the district and `npm run verify -- doctor tour01 singapore` for the island.

Run `npm run verify -- drive tour01 homes` for the feature. For a focused diagnosis use these entries.

| Command | Proof |
| --- | --- |
| `npm run verify -- drive tour01 homes/street` | Hold W from the street, switch the lamp, verify the neighbour starts dark, operate its switch separately, reload and walk through to the rear garden. |
| `npm run verify -- drive tour01 homes/atlas` | Use M and the destination list. Walk inside, switch, reload and revisit through the menu. |
| `npm run verify -- drive tour01 homes/touch` | Tap the map and destination. Drag the labelled stick, tap the E control, reopen and confirm the lamp state. |
| `npm run verify -- drive tour01 homes/singapore` | Confirm the East Coast model is absent from waterfront requests, search the production atlas, travel, confirm one GLB request, walk in and switch. Use both cities' pause and title pickers. Read the two city slots and confirm the second workshop still offers 开灯. |

Inspect the exterior, interior, lit and reloaded frames together. Require the visible action to change from 开灯 to 关灯, the saved switch on the correct placement and the opposite state on the neighbouring copy. Open the material and lamp areas at full resolution. The report records how much of the area away from the HUD acquired warm light and a bright shade. An unchanged picture with a correct save fails. Inspect changes in framing or occlusion before adjusting these thresholds.

For a motion-sensitive change run `CITYPATCH_MOTION=1 npm run verify -- run places` on macOS or Linux. Look under each entry's `motion/` directory. The report identifies the largest change in luminance and longest interval between captures. Inspect frames on both sides and at the threshold. The recording follows the browser compositor and can drop frames. It cannot measure hardware frame rate.

After all entries and cleanup, check coverage with `npm run verify -- evidence tour01 homes`.

## Gotchas

Running `npm run build` then `npm run test:loading` separately delays the Singapore module and simulates one HTTP 503 in Quayside. It also returns a 503 for the community house and holds the next request while the player closes the atlas. Check the mobile early switch, desktop reload, retry, cancelled travel, explicit arrival and lit frames under `test/output/loading/`. This injected delivery failure cannot establish production network behaviour or replace any entry here.

The travel action stops outdoors. A screenshot at the gate proves arrival only. Walk the remainder with player controls. The driver uses Chromium touch events on the movement stick measured from its DOM box. This does not verify a physical touchscreen. Keep the route blocked if an entry is missing, if the lamp cannot be approached, or if reloading changes its state. A private preview or a survey-only offline edition cannot prove these cross-city entries.
