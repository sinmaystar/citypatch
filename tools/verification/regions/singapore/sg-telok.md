# Telok Ayer and Cecil Court

## Sub-features

- `telok-ayer`. Approach from the corner of Telok Ayer.
- `cecil-court`. Approach the Cecil Court streetscape.

## How to get to it (user POV)

In the English atlas search for `1.2803523, 103.8474316` or `1.2809869, 103.8487805`. Confirm the displayed coordinate. Travel, approach the frontage, turn sideways and walk clear.

## Driving it with Playwright

Preconditions:

- Singapore is installed and selected in this edition.
- Check the available entries with `npm run verify -- list`.

Run the whole feature with `npm run verify -- run sg-telok`. For an existing `tour01` session, use `npm run verify -- drive tour01 sg-telok` or select one entry.

- `npm run verify -- drive tour01 sg-telok/telok-ayer`
- `npm run verify -- drive tour01 sg-telok/cecil-court`

After cleanup, run `npm run verify -- evidence tour01 sg-telok` to check whole-feature coverage for that edition.

## Gotchas

- Use `CITYPATCH_MOTION=1` to capture the approach. Compare the arrival, approach, side and clear frames at native size.
