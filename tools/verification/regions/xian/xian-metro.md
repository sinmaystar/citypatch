# Xi’an Metro

## Sub-features

Transfer between Lines 1 and 2 at Beidajie, reverse direction, take a train to the Bell Tower and check the ride after reloading. Walk away from the Bell Tower entrance. Cross the Line 8 ring join, check the transfer to the airport line and ride between terminals. Ride the full southbound leg to Yongningmen and wait for the doors.

## How to get to it (user POV)

Choose the metro layer in the atlas. Search for 121 and travel to Beidajie. Press E to enter, R to change to Line 2, then V twice to try both directions. Take the southbound service with E. Once moving, press E to go to the next stop. Press Space to leave the station. On touch devices use the corresponding interaction, transfer, reverse and exit buttons. For a continuous trip, start at 213 instead, board the southbound train and wait for the doors at Yongningmen before pressing E.

For the ring journey, enter 837 at TV Tower and board toward Dongyilu. For the airport journey, start at Xi’an North 203. Change twice with R and reverse once with V. Check the destination toward Airport West. Return to the street. Fast travel to 1401, enter and board for T5.

## Driving it with Playwright

Preconditions:

- Install Xi’an and enable the rail plugin.
- Check the edition with `npm run verify -- list`.

Run all six entries with `npm run verify -- run xian-metro`. In a named session, run `npm run verify -- drive tour01 xian-metro` or select an entry.

- `npm run verify -- drive tour01 xian-metro/transfer`
- `npm run verify -- drive tour01 xian-metro/en-touch`
- `npm run verify -- drive tour01 xian-metro/zh-tw-touch`
- `npm run verify -- drive tour01 xian-metro/ring`
- `npm run verify -- drive tour01 xian-metro/airport`
- `npm run verify -- drive tour01 xian-metro/south`

After cleanup, run `npm run verify -- evidence tour01 xian-metro`.

## Gotchas

Only the southbound journey waits for the train to cover the whole leg. The other entries count travel before the skip. The airport check visits Xi’an North and Airport West separately. Inspect the station name, platform clock, passenger position, door openings and first frame after leaving the station. The tests check the current profile but do not visit another city.
