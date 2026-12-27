# Study hoofprints and photograph wildlife

## Sub-features

Identify hoofprints at Bukit Timah, photograph a wild subject, close the viewfinder and check the field notes after a reload.

## How to get to it (user POV)

Quick travel to **Bukit Timah** from the Singapore map. Use E or Interact to study the hoofprints. Open the camera with C or its touch control and line up the animal. Use J or the shutter button. Close the camera and leave the forest. Open the map to see the field notes after reloading.

## Driving it with Playwright

Preconditions:
- Use a fresh production session with Singapore installed. Check `npm run verify -- doctor tour01`.
Run `npm run verify -- drive tour01 wildlife`. Use `npm run verify -- drive tour01 wildlife/english` or `npm run verify -- drive tour01 wildlife/simplified` for keyboard input and `npm run verify -- drive tour01 wildlife/traditional` for portrait touch emulation. Check the identified hoofprint, animal in the viewfinder, photograph confirmation and field notes. The report records the wildlife save and checks that its image belongs to the photography save. After named-session cleanup use `npm run verify -- evidence tour01 wildlife`.

## Gotchas

Animals respond to movement, noise and time. Bring up the camera promptly after studying tracks. This route uses photography and does not exercise the tagging simulation.
