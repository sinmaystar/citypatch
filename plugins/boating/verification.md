# Verify boating

## Sub-features

Board at the berth, call a boat, steer under power, stop, leave and recover walking controls.

## How to get to it (user POV)

In Singapore, open the map and choose the Marina berth **快艇**. Approach the helm, press E to board, hold W to accelerate, brake with Space and leave with E. On touch, call a second boat from 载具, use the stick to accelerate, and hold 制动 before stepping out.

Run `npm run test:plugins -- singapore boating` from a committed tree to verify omission, then boarding and returning to dry ground from the same quay with boating as the sole installed activity. The atlas must omit the two offshore berths unless another package supplies water locomotion.

## Driving it with Playwright

Preconditions:

Launch the production build with Singapore installed. Run `npm run verify -- doctor tour01`. Use `npm run verify -- drive tour01 boating` or an individual entry.

- `npm run verify -- drive tour01 boating/berth` follows the keyboard route at the original berth.
- `npm run verify -- drive tour01 boating/dispatch` calls a boat with 0 before boarding.
- `npm run verify -- drive tour01 boating/touch` uses the dispatch sheet, stick and brake.

For an art comparison, run `node test/sg-whitewater-browser.mjs tour01 wake-after` against a live production session. Use a different label for the baseline. Check the aft and side sequences at native size. Follow the raised water beside the wetted hull and the bubbles from each propeller as they spread and merge behind the boat. Inspect the bent trail after the turn, the brief spray and the reflections alongside. After braking, the trail should stay where it was laid down and disappear as the water settles. This driver keeps its captures under `test/output/whitewater/<label>/`.

After cleanup run `npm run verify -- evidence tour01 boating`. Inspect the frames at the helm, underway, stopped and after leaving. Check the driver's hands, planing trim, wake, and restored controls. The recorded speed must rise and return to zero. Run `node test/sg-people-contact.mjs` for an independent check of rendered shoes against the deck and `node test/sg-people-rig.mjs` for animated helm contact.

## Gotchas

Calling the boat changes the nearest available seat. Verify the approach prompt before boarding. The logic tests use a controlled coastline to cover hull contact, blocked exits, surveyed harbour exits, deck transfers, shallow water, and wash cleanup. Near the Singapore berth, the Merlion is a city landmark. Its jet and impact continue after this plugin is disabled.
