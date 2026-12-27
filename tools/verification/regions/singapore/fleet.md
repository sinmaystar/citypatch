# Singapore car fleet

## Sub-features

- `gallery`. Inspect front and rear three-quarter views of six cars.
- `day`. Observe traffic at Cecil Street and drive six cars during daylight.
- `night`. Observe nighttime traffic and drive the IONIQ 5 and Alphard.

## How to get to it (user POV)

In Simplified Chinese, open the car gallery with Shift+8. Inspect the Corolla Altis, IONIQ 5, Alphard, Prius, RAV4 and GR86. For street views set the time in the weather menu, visit Cecil Street, then call each car from the starting point. Board, accelerate, brake, switch to the cockpit and get out.

## Driving it with Playwright

Preconditions:

- Singapore is installed and selected in this edition.
- Check the available entries with `npm run verify -- list`.

Run the whole feature with `npm run verify -- run fleet`. For an existing `tour01` session, use `npm run verify -- drive tour01 fleet` or select one entry.

- `npm run verify -- drive tour01 fleet/gallery`
- `npm run verify -- drive tour01 fleet/day`
- `npm run verify -- drive tour01 fleet/night`

After cleanup, run `npm run verify -- evidence tour01 fleet` to check whole-feature coverage for that edition.

## Gotchas

- All routes require driving. The street routes also require climate and traffic.
- Examine the 1920 × 1080 frames and exit trace. Traffic and cockpit art need a separate visual read.
