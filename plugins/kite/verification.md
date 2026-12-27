# Fly a kite at Marina Barrage

## Sub-features

Take a spool, pay out line, follow the kite with the camera, reel in and return to the same patch of lawn.

## How to get to it (user POV)

In Singapore, open Marina Kite Lawn in the map and quick travel to the lawn. Interact with the spool. Hold W and S or push the stick up and down to change line length. Press Space or tap **Follow** to follow the sail, then press E or tap **Return** to leave.

## Driving it with Playwright

Preconditions:
- Use a fresh production session with Singapore installed. Check `npm run verify -- doctor tour01`.
Run `npm run verify -- drive tour01 kite`. The `npm run verify -- drive tour01 kite/english` and `npm run verify -- drive tour01 kite/simplified` entries use keyboard controls. The `npm run verify -- drive tour01 kite/traditional` entry uses portrait touch emulation. Check the reported line lengths, camera change and restored walking view. For a named session run `npm run verify -- evidence tour01 kite` after cleanup.

From a local commit run `npm run test:plugins -- singapore kite`. Open **Marina Barrage Green Roof** in the disabled edition. Check the public lawn and picnic visitors in the frames and the absence of the kite destination, reels, handlers, sails, and controls in the edition report.

## Gotchas

Wind continues moving the kite when line input stops. The camera follows the sail gradually. Each spool session starts a new challenge. Reaching all three challenge heights and physical touch are separate checks.
