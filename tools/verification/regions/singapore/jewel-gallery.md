# Jewel galleries

## Sub-features

- `desktop`. Use the keyboard in a 1920 × 1080 window. Check eye-level view before and after travel.
- `touch`. Use a simulated 852 × 393 landscape touch viewport. Open and close the photography viewfinder. Walk with the touch stick and choose eye-level view with the View button.

## How to get to it (user POV)

In the atlas, search for 星耀樟宜. Travel to the L1 arrival, then walk toward the basin. Travel to 雨漩涡水幕 and follow the B2 acrylic gallery. Visit 星耀樟宜天悬桥 on L5.

If your edition has a weather menu, set a clear midday sky. Search for 星耀樟宜东侧观景处 and check the Rain Vortex and Skytrain caption. Travel to the lookout and use eye-level view. Check that the cascade and basin are visible and that the guideway extends to their right. Walk down the first few treads, move sideways against the left rail, then back up to the L5 landing. Return to L1 using the atlas.

## Driving it with Playwright

Preconditions:

- Singapore is installed and selected in this edition.
- Check the available entries with `npm run verify -- list`.

Run the whole feature with `npm run verify -- run jewel-gallery`. For an existing `tour01` session, use `npm run verify -- drive tour01 jewel-gallery` or select one entry.

- `npm run verify -- drive tour01 jewel-gallery/desktop`
- `npm run verify -- drive tour01 jewel-gallery/touch`

After cleanup, run `npm run verify -- evidence tour01 jewel-gallery` to check whole-feature coverage for that edition.

## Gotchas

- Both entries use Simplified Chinese. The touch entry requires the photography plugin. Editions without the climate plugin use the default sky.
- Set `CITYPATCH_MOTION=1` to retain one clip with both the L1 approach and B2 promenade. The atlas transition stays in the clip. Read its timing alongside the recorded inputs and the labeled frames.
- The browser frame interval sample is available on hardware-rendered runs.
- Travel uses the public atlas. The walk samples the upper end of the east Forest Valley stairs. The journey does not descend the full flight.
