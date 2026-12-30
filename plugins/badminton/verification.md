# Singles on the public court

## Sub-features

Enter a match, take control of footwork, serve, score a point and step off the court.

## How to get to it (user POV)

Open 地图 in 屿湾, travel to the badminton court and tap 互动. Tap the footwork control and serve long. Wait for a rally to end, then pick 退场.

## Driving it with Playwright

Preconditions:
- Install the city you are testing and use a fresh production profile. Run `npm run verify -- doctor tour01 quayside` for Quayside or `npm run verify -- doctor tour01 singapore` for Singapore.
- Leave the page visible while the point plays out. The runner opens the desktop or touch profile listed for each entry.

Use `npm run verify -- drive tour01 badminton` for all installed entries. Inspect each numbered PNG together with its accessible text and action trace.

The locale entries use the atlas destination and input codes to enter the court. Check the selected language's prompts, score and controls. After exiting, check that walking controls return and that an unfinished session leaves no result after reload.

- `npm run verify -- drive tour01 badminton/touch` records the initial 0–0 scoreboard, first serve, exchange, first result and restored walking controls.
- `npm run verify -- drive tour01 badminton/quayside-en` plays Quayside in English with touch.
- `npm run verify -- drive tour01 badminton/quayside-zh-tw` plays Quayside in Traditional Chinese with touch.
- `npm run verify -- drive tour01 badminton/singapore-en` plays Singapore in English with touch.
- `npm run verify -- drive tour01 badminton/singapore-zh-cn` plays Singapore in Simplified Chinese with a keyboard.
- `npm run verify -- drive tour01 badminton/singapore-zh-tw` plays Singapore in Traditional Chinese with touch.
- `npm run verify -- drive tour01 badminton/xian-en` plays at Yunfan Sports Hall in English with touch.
- `npm run verify -- drive tour01 badminton/xian-zh-cn` plays at Yunfan Sports Hall in Simplified Chinese with a keyboard.
- `npm run verify -- drive tour01 badminton/xian-zh-tw` plays at Yunfan Sports Hall in Traditional Chinese with touch.

After cleanup, run `npm run verify -- evidence tour01 badminton`. Keep the receipts for the claimed entries.

## Gotchas

Either side may win. A point does not prove a complete match. Check that both players clear the net visually and that the shot controls disappear.

The focused native test drives a rally through a net contact, checks the ripple origin and verifies that the empty court settles after exit. From a local commit, run `npm run test:bare -- quayside` and `npm run test:bare -- singapore` to visit the courts with every activity disabled. Check the static posts and tape in the retained frames, the missing singles prompt and the absence of badminton code in the release graph.
