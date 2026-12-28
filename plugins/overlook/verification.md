# Take a seat at a viewpoint

## Sub-features

Sit on Henderson Waves or at Jewel's Rain Vortex. Change the view, look around, and stand on the walkway. Revisit a seat after reloading.

## How to get to it (user POV)

Travel to **Jewel Forest Valley Benches** or **Henderson Waves** in the Singapore map. Approach a seat from the walkway. Press E or tap **Interact** when you see the offer. Drag or swipe to look around. Press Space or tap **View** to turn towards another part of the scene. Press E or tap **Stand** to walk again.

On touch, ease the stick toward the bench and release when the sitting prompt appears. Check that the prompt stays available after stopping.

## Driving it with Playwright

Preconditions:
- Launch a fresh production session with Singapore and the overlook plugin installed. Check `npm run verify -- doctor tour01`.

Run `npm run verify -- drive tour01 overlook` to cover both sites. The bridge entries exercise the viewing directions and return to the wooden deck.

- `npm run verify -- drive tour01 overlook/english`
- `npm run verify -- drive tour01 overlook/simplified`
- `npm run verify -- drive tour01 overlook/traditional`

The Jewel entries approach the B2 seats, look up the Rain Vortex, pan by dragging or swiping, then walk away and revisit after reload. English and Simplified Chinese use desktop input. Traditional Chinese uses portrait touch emulation.

- `npm run verify -- drive tour01 overlook/jewel-english`
- `npm run verify -- drive tour01 overlook/jewel-simplified`
- `npm run verify -- drive tour01 overlook/jewel-traditional`

After cleanup run `npm run verify -- evidence tour01 overlook`. For motion evidence, set `CITYPATCH_MOTION=1` before the drive. Inspect the approach, lower eye height, changed direction, and standing position. Run `npm run test:plugins -- singapore overlook` from a local commit to prove the optional controls and code are removed while the public scenery remains.

## Gotchas

Use the promenade side of a pebble seat. The seat blocks walking through it. Browser emulation does not cover a physical touchscreen. Viewing sessions are ephemeral and create no save record.
