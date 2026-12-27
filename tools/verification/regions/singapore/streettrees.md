# Botanic Gardens and Orchard Road trees

## Sub-features

- `park`. Walk in the Botanic Gardens under clear and overcast skies, then visit Swan Lake.
- `street`. Walk and ride on Orchard Road to view street trees at different speeds.

## How to get to it (user POV)

Open the Simplified Chinese atlas and travel to the Botanic Gardens or Orchard Road. Change the sky from clear to overcast in the weather menu. On Orchard Road, return to clear conditions, ride a bicycle and dismount.

## Driving it with Playwright

Preconditions:

- Singapore is installed and selected in this edition.
- Check the available entries with `npm run verify -- list`.

Run the whole feature with `npm run verify -- run streettrees`. For an existing `tour01` session, use `npm run verify -- drive tour01 streettrees` or select one entry.

- `npm run verify -- drive tour01 streettrees/park`
- `npm run verify -- drive tour01 streettrees/street`

After cleanup, run `npm run verify -- evidence tour01 streettrees` to check whole-feature coverage for that edition.

## Gotchas

- The climate plugin supplies the weather controls. The Orchard Road route also requires cycling.
- Use `CITYPATCH_MOTION=1` to inspect foliage while walking or riding.
