# Pour afternoon tea at Raffles

## Sub-features

Select jasmine tea, hold the kettle to pour, release and wait for the last drops, then sip and read the score. Reopen the blend record after reload.

## How to get to it (user POV)

Choose **Afternoon tea** in the Singapore atlas to arrive beside a Raffles Lobby tea table. Use E or the touch interaction. Use D or **Tea** to select jasmine. Hold J or **Pour**. Release when the cup is near the target and wait for the white prediction dot to settle. Use Space or **Sip** to taste, and E or **Leave** to return to the lobby.

## Driving it with Playwright

Preconditions:

Enable Afternoon Tea and the four seats in Singapore's tea settings. Each profile starts with no saved blend score.

Run `npm run verify -- doctor tour01` and `npm run verify -- drive tour01 tea`. To select an individual entry, use its named command.

Run `npm run verify -- run tea` or one entry such as `npm run verify -- run tea/en-touch`. Every language has desktop keyboard and portrait touch entries. The touch entry holds a real touch contact on **Pour**, then releases it. It never sets the volume or advances time.

Inspect the blend and target, the active stream, the settled cup, the sip and score, and the restored blend record. Check that walking controls return on exit and that only the jasmine record was updated.

- `npm run verify -- drive tour01 tea/en-keyboard`
- `npm run verify -- drive tour01 tea/en-touch`
- `npm run verify -- drive tour01 tea/zh-cn-keyboard`
- `npm run verify -- drive tour01 tea/zh-cn-touch`
- `npm run verify -- drive tour01 tea/zh-tw-keyboard`
- `npm run verify -- drive tour01 tea/zh-tw-touch`

After cleanup run `npm run verify -- evidence tour01 tea` to verify every retained receipt.

From a local commit run `npm run test:plugins -- singapore tea`. This builds an edition with tea disabled, drives the lobby on desktop and touch, and checks the production graph and network log for absent tea code and art.

For a new venue, inspect the atlas approach from the seating side before the first pour. Check the kettle on the table, the rim and visible hands while pouring, and the walkable exit point. Repeat on the entrance level and check that the prompt stays absent directly above and below it.

## Gotchas

The live pour rate and input timing can change the score. The run requires a positive jasmine score, the same visible best after reload, and a separate save entry from Pagoda House milk tea. Perfect scores and physical-device touch timing remain outside this recipe.

Run `npm run test:plugin -- tea` for storage errors. For a first score of 92 or more, the tests reject the plugin write and the wallet write separately. The score remains visible, with no coin cue or saved best. Use J or **Retry save** on the result. The same cup receives its reward when the write recovers. Sipping again after reload earns no extra first bonus.
