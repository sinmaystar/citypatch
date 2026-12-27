# Pinnacle and Southern Ridges

## Sub-features

- `pinnacle`. Ride the lift to floors 50, 26, 3 and 1. Walk along the rooftop terrace afterward.
- `henderson`. Use a bench at Henderson Waves and walk beyond its alcove.

## How to get to it (user POV)

In English, use the atlas to reach The Pinnacle@Duxton or Henderson Waves. Use the lift controls or sit, change the view and stand. Walk on the terrace or footbridge.

## Driving it with Playwright

Preconditions:

- Singapore is installed and selected in this edition.
- Check the available entries with `npm run verify -- list`.

Run the whole feature with `npm run verify -- run ridge-play`. For an existing `tour01` session, use `npm run verify -- drive tour01 ridge-play` or select one entry.

- `npm run verify -- drive tour01 ridge-play/pinnacle`
- `npm run verify -- drive tour01 ridge-play/henderson`

After cleanup, run `npm run verify -- evidence tour01 ridge-play` to check whole-feature coverage for that edition.

## Gotchas

- Pinnacle requires the lifts plugin. Henderson requires the overlook plugin. Use the plugin recipes for full gameplay coverage.
- Set `CITYPATCH_MOTION=1` to retain the roof or bridge walk. Inspect the edge and railing as the player moves.
