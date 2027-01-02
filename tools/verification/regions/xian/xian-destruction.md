# Xi’an street damage

## Sub-features

The Simplified Chinese keyboard route checks the initial Bell Tower view and an ordinary streamed house southeast of the roundabout. It uses the issued rifle, returns to walking, crosses the centre and comes back to the same camera. It compares the centre of the wall and checks unrelated food and Singapore combat records.

## How to get to it (user POV)

Start in Xi’an. Open the map with M and enter `34.2590222,108.9462991`. Travel to the point and leave the camera facing north. Press B and 2 to select the rifle. Keep the default shoulder view. Fire with J, wait for the recoil to settle, fire a second round and stow the rifle with E. Inspect the opening. Travel to `34.2647274,108.9428466` and then back to the first address. The wall should still be damaged.

## Driving it with Playwright

Preconditions:

Use the production Xi’an edition with combat enabled. Start in Simplified Chinese with a fresh profile.

Run `npm run verify -- run xian-destruction`. In an existing session, use `npm run verify -- drive tour01 xian-destruction` or repeat `npm run verify -- drive tour01 xian-destruction/alley`. After cleanup, use `npm run verify -- evidence tour01 xian-destruction`. Compare the intact, impact, opening and returned frames. The rifle counter drops from six rounds to four. Check for daylight through the breach and for any intact surface covering it on the return trip.

## Gotchas

Damage lives for the current play session. Reloading the page resets it. Travel alone does not guarantee eviction of the decoded survey pages. The regional test `test/xian-destruction.mjs` also displaces both the building cache and its collision cells before repeating a ray through the opening.
