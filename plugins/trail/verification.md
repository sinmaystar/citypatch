# Walking stamps

## Sub-features

Collect each stop once, earn the completion bonus, reload and check for duplicate rewards.

## How to get to it (user POV)

In 屿湾, tap 地图. Visit 帆影堤岸, 花树小径 and 港口茶亭 in turn. At each stop, tap 互动. Reopen the map to inspect the stamps and coins.

## Driving it with Playwright

Preconditions:
- Use a clean profile in the production build with Quayside installed. Check `npm run verify -- doctor tour01 quayside` first.

Use `npm run verify -- drive tour01 trail` for all installed entries. Inspect each numbered PNG together with its accessible text and action trace.

- `npm run verify -- drive tour01 trail/touch` visits all three stops through the map, checks 70 coins and returns to the last stop after reload.

After cleanup, run `npm run verify -- evidence tour01 trail`. Keep the receipts for the claimed entries.

## Gotchas

These are destination visits using emulated taps. Walking the full route and playing on a phone are separate checks.
