# Ride the 611 across the Bell Tower roundabout

## Sub-features

Board a city bus, change seats, ring the stop bell, skip ahead, and get off. Check the ride count in the atlas after a reload.

## How to get to it (user POV)

In Xi’an, open the map with M or the Map button. Find **611 · Bell Tower West eastbound** and travel there. Face the bus alongside the shelter. Press E or tap the interaction button to board. If the coach has left, use the same control to wait, then board when it stops.

Look out the front window. Press Space or tap **Window** for the left window. Press F or tap **Stop bell**. Wait for the bus to serve Bell Tower East or use E or **Arrive now** to skip the rest of this leg. Open the map and check for **1 bus ride**. Reload to check it again.

## Driving it with Playwright

Preconditions:

- Install Xi’an with the urban-roads layer and road-transit enabled. Start in a fresh profile.
- Run `npm run verify -- doctor tour01 xian` in a named session.

Use `npm run verify -- run road-transit` for a new session or `npm run verify -- drive tour01 road-transit` for the whole group in an existing one.

- `npm run verify -- drive tour01 road-transit/zh-cn-keyboard`
- `npm run verify -- drive tour01 road-transit/zh-cn-touch`
- `npm run verify -- drive tour01 road-transit/zh-tw-touch`
- `npm run verify -- drive tour01 road-transit/en-touch`

After cleanup, run `npm run verify -- evidence tour01 road-transit`. Check the first curbside frame, the moving dashboard, the stop request, and the destination. Run `npm run test:plugins -- xian road-transit` against a local commit to inspect the disabled edition.

## Gotchas

The driver uses the express action after a real departure. It does not prove an uninterrupted crossing. The unit tests exercise automatic alighting after the bell, interrupted rides, and an obstructed landing. A moving player's vehicle can hold up traffic. Clear the stop before retrying. Phone emulation does not measure physical device performance.
