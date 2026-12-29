# Xi’an Metro

## Sub-features

Transfer between Lines 1 and 2 at Beidajie, reverse direction, take a train to the Bell Tower and check the ride after reloading. Ride the full southbound leg to Yongningmen and wait for the doors.

## How to get to it (user POV)

Choose the metro layer in the atlas. Search for 121 and travel to Beidajie. Press E to enter, R to change to Line 2, then V twice to try both directions. Take the southbound service with E. Once moving, press E to go to the next stop. Press Space to leave the station. On touch devices use the corresponding interaction, transfer, reverse and exit buttons. For a continuous trip, start at 213 instead, board the southbound train and wait for the doors at Yongningmen before pressing E.

## Driving it with Playwright

Preconditions:

- Install Xi’an and enable the rail plugin.
- Check the edition with `npm run verify -- list`.

Run all four entries with `npm run verify -- run xian-metro`. In a named session, run `npm run verify -- drive tour01 xian-metro` or select an entry.

- `npm run verify -- drive tour01 xian-metro/transfer`
- `npm run verify -- drive tour01 xian-metro/en-touch`
- `npm run verify -- drive tour01 xian-metro/zh-tw-touch`
- `npm run verify -- drive tour01 xian-metro/south`

After cleanup, run `npm run verify -- evidence tour01 xian-metro`.

## Gotchas

Only the southbound journey waits for the train to cover the whole leg. The transfer journeys count travel before the skip. Inspect the station name, platform clock, passenger position, door openings and first frame after leaving the station. The tests check the current profile but do not visit another city.
