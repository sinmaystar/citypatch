# Hong Kong aerial damage

## Sub-features

- `patrol` uses Simplified Chinese and keyboard controls.
- `english` repeats the same pass at a second desktop size.
- `touch` uses Traditional Chinese, the vehicle panel, the movement stick and touch controls.

## How to get to it (user POV)

Use the Hong Kong atlas to search for `瀝源廣場`. Face the upper floors of the long residential block. The target is the window immediately to the right of the projecting wall. Press C to open the camera, hold K to zoom, then close the camera.

Search for `沙田賽馬會游泳池`. Face northwest across Yuen Wo Road, call the VTOL with Y or the vehicle panel, and walk up to board it. Check for 309° on the Kestrel 12 display. Enable patrol with X, push forward to launch and fire the cannon with J or the trigger as the jet levels off. Cease fire, press E to return to Kai Tak, and leave the aircraft after landing.

Travel back to the first viewpoint. The window has a dark opening where the glass used to be. Other floors remain intact. Reload and return to the same spot to check for an intact facade.

## Driving it with Playwright

Preconditions:

- Install Hong Kong with flight and photography enabled. Keep the VTOL dispatch and patrol options on.
- For `touch`, enable ride-picker and driving as well. Check available entries with `npm run verify -- list`.

Run `npm run verify -- run hk-destruction`. In an existing session, use `npm run verify -- drive tour01 hk-destruction` for the whole group or select one entry.

- `npm run verify -- drive tour01 hk-destruction/patrol`
- `npm run verify -- drive tour01 hk-destruction/english`
- `npm run verify -- drive tour01 hk-destruction/touch`

After cleanup run `npm run verify -- evidence tour01 hk-destruction`. Inspect the intact, broken and fresh camera views, then the delivery, heading, firing pass, return and walk-away frames. The driver compares a patch inside the viewfinder against the two intact views. Check the matching building and adjacent panes by eye. Singapore progress, driving and photographs must stay unchanged.

## Gotchas

Search for the original map names in every language. The atlas chooses a safe arrival and initial heading for each place. The drags assume the default sensitivity. If the map changes, check both arrivals, the heading and the adjacent wall before adjusting the route. Hong Kong supports cannon fire in patrol mode. Bombs are enabled in Singapore.
