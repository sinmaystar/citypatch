# Symphony Lake

## Sub-features

- `lake`. Walk at Symphony Stage and visit Swan Lake. Capture daylight and night.
- `air`. Use boost and glide over Symphony Stage, then land.

## How to get to it (user POV)

In the Simplified Chinese atlas, travel to Symphony Stage. Open the weather menu and choose a fixed time with a clear sky. Walk along the lawn and through the shallows, or launch and glide. Visit Swan Lake on foot.

## Driving it with Playwright

Preconditions:

- Singapore is installed and selected in this edition.
- Check the available entries with `npm run verify -- list`.

Run the whole feature with `npm run verify -- run botanic`. For an existing `tour01` session, use `npm run verify -- drive tour01 botanic` or select one entry.

- `npm run verify -- drive tour01 botanic/lake`
- `npm run verify -- drive tour01 botanic/air`

After cleanup, run `npm run verify -- evidence tour01 botanic` to check whole-feature coverage for that edition.

## Gotchas

- Both entries require climate. The air entry also requires glider.
- Set `CITYPATCH_MOTION=1` to retain the lake approach or the boost and glide. Inspect water, stage and lawn in the frames.
