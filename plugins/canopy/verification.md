# Start the Hedge Maze and solve the Seed plaque

## Sub-features

Start the timed round, walk the hedge corridors, open the first brass plaque, request a hint and reset the tracer. Solve the plaque, return to the path and confirm that reloading discards the unfinished round.

## How to get to it (user POV)

Choose **Hedge Maze** in the Singapore map and quick travel to the fifth floor of Jewel. Start the timer with E or Interact. Follow the hedge to the **Seed** plaque and interact again. Press F for a hint or R to reset. Use the direction keys or the touch stick to reach the green ring. The plaque closes after the stamp.

## Driving it with Playwright

Preconditions:
- Use a fresh production session with Singapore installed. Check `npm run verify -- doctor tour01`.
Run `npm run verify -- drive tour01 canopy`. The `npm run verify -- drive tour01 canopy/english` and `npm run verify -- drive tour01 canopy/simplified` routes use keyboard movement and arrow inputs. The `npm run verify -- drive tour01 canopy/traditional` route uses the stick and touch controls. Inspect the maze, the hint on the plaque and the returned walking view with one stamp. After named-session cleanup, run `npm run verify -- evidence tour01 canopy`.

## Gotchas

This route covers the first plaque and one stamp. The New Leaf and Bloom plaques, the central tower and saving a full round require additional player journeys. The package logic tests run a full timed round with controlled states.

Run `node plugins/canopy/verify-editions.mjs` from a committed checkout to compare enabled and disabled production builds. It visits the ordinary Canopy Bridge with mouse and touch, verifies that the puzzle assets and atlas entry are absent, and retains both request logs.

Run `npm run test:plugin -- canopy` to test failure of the plugin and wallet writes separately after solving all three plaques. Stay at the tower and interact again to save the finished round. The first attempt fixes the elapsed time. The result and first reward appear together after recovery, and a second round pays no first bonus.
