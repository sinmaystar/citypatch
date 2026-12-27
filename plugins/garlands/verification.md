# Thread flowers at Campbell Lane

## Sub-features

Choose a pattern and flower, thread a bloom, undo it, and finish the Morning Market garland. Reopen the saved row and verify that a repeated completion earns no extra coins.

## How to get to it (user POV)

Choose the Campbell Lane Flower Stall in the Singapore atlas. Approach the bench and choose the garland interaction with E or the touch control. Use A and D or **Flower**, then J or **Add**. Use K or **Undo** to remove a bloom. Use R or **Pattern** to change the sample. Use E or **Leave** to return to the lane.

## Driving it with Playwright

Preconditions:

Enable Garlands and the Campbell Lane workbench in Singapore. Each profile starts with no saved garland.

Run `npm run verify -- doctor tour01` and `npm run verify -- drive tour01 garlands`. To select an individual entry, use its named command.

Run `npm run verify -- run garlands`. The recipe discovers six entries for English, simplified Chinese and traditional Chinese using keyboard and portrait touch. Run `npm run verify -- run garlands/en-touch` for the English portrait path.

Inspect the pattern switch, the undo, the midpoint row, the completed row and the restored bench after reload. The receipt records the exact eight flowers and the first 60-coin reward. Repeat the pattern and confirm the same saved row and coin balance.

- `npm run verify -- drive tour01 garlands/en-keyboard`
- `npm run verify -- drive tour01 garlands/en-touch`
- `npm run verify -- drive tour01 garlands/zh-cn-keyboard`
- `npm run verify -- drive tour01 garlands/zh-cn-touch`
- `npm run verify -- drive tour01 garlands/zh-tw-keyboard`
- `npm run verify -- drive tour01 garlands/zh-tw-touch`

After cleanup run `npm run verify -- evidence tour01 garlands` to verify every retained receipt.

## Gotchas

Wait for the hand to thread each bloom before moving to the next flower. Use the rendered row and progress status. An empty bench or missed bonus is a player failure. The recipe completes Morning Market and previews the other patterns.

Run `npm run test:plugin -- garlands` for storage errors. The completed row stays on the bench if either write fails. Use J or **Retry save** to save the same row. The first Morning Market reward and completion appear together after recovery and persist once after reload.
