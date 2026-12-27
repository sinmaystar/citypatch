# Explore a surveyed city

## Sub-features

- A data-only survey with real elevations, a street network, buildings, authored places and optional activities.
- A full city overview, zoom to the player's street, long-distance jumps and a second visit after reloading.
- Shared atlas layers, itineraries, nearby HUD markers and directions from the surveyed streets.
- The current city's open-data archive, source note, checksum list and reader.

## How to get to it (user POV)

Open a preview or other city using the standard survey renderer. In 切换城市 or 城市资料, expand 当前城市与模型来源. Return to the title and start. Press V and M to inspect the streets and directory. Try a marked stop with E and the offered rides, fishing spots, walks and buildings. Reload. Open the map, press 定位 and ＋, return to 全图 and choose another stop. Open the city list and download this map's data. Use the Navigate button beside a standard atlas destination to mark it. Walk or board a vehicle and follow the route. The walking HUD and driving dashboard show the current leg. Open the atlas and clear the route when finished.

## Driving it with Playwright

Preconditions:

- A playable data-only survey in the edition, Python 3 and room for a map ZIP. Start with a fresh browser. Use `npm run verify -- drive tour01 geography` or choose `npm run verify -- drive tour01 geography/<city-id>`, for example `npm run verify -- drive tour01 geography/hong-kong`.
- Inspect `ready`, `credits`, `directory`, and the saved first-person setting after `restored`. Each model with a declared forward entrance gets a walking check, including its promised lamp if enabled. Compare the overview with `neighbourhood` and `streets`. Look at each `arrive-*` for a clear landing, varied terrain, tile seams, camera obstruction and a plausible local scale. Follow up on a wall hiding the view even if the marker appears.
- Locate the downloaded ZIP beside the report. The driver verifies the full hash, ordered parts, CRC and per-file list and matches the embedded map to `survey.json`. Review `effects.survey`. After cleanup run `npm run verify -- evidence tour01 geography`.

Use [the atlas and road recipe](atlas-platform.md) to check contributed HUD markers, routes and the zero-activity edition.

## Gotchas

Only installed, playable survey packages using the standard renderer count here. Region-specific interfaces register their own journeys. The standard visit tests one example per model and activity kind, and the destinations the author explicitly exposed. It cannot verify all surveyed objects, every possible search result, coverage outside the grid, or a complete fishing or driving session. Check the enabled driving plugin’s verification recipe separately. For a new city try a local name in the search box, zoom into the result and confirm a safe street arrival.
