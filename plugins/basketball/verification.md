# Five-station drill

## Sub-features

Switch from free play through one-on-one to a five-station drill. Check the final scoreboard, bonus and saved result.

## How to get to it (user POV)

In 屿湾, travel to the basketball court from the map. Press E and cycle modes twice with F. Hold J to gather, release to shoot, wait for the next possession and repeat for 15 attempts. Press E to leave.

## Driving it with Playwright

Preconditions:
- Install the city you are testing and use a fresh production profile. Run `npm run verify -- doctor tour01 quayside` for Quayside or `npm run verify -- doctor tour01 singapore` for Singapore.
- Allow the entire drill to run in real time, especially with software WebGL.

Use `npm run verify -- drive tour01 basketball` for all installed entries. Inspect each numbered PNG together with its accessible text and action trace.

The locale entries use the atlas destination and input codes to enter the court. Check the selected language's prompts, score and controls. After exiting, check that walking controls return and that an unfinished session leaves no result after reload.

- `npm run verify -- drive tour01 basketball/keyboard` plays all attempts, compares the score with the saved best, verifies twice that many coins and reloads the same court.
- `npm run verify -- drive tour01 basketball/quayside-en` plays Quayside in English with a keyboard.
- `npm run verify -- drive tour01 basketball/quayside-zh-cn` plays Quayside in Simplified Chinese with a keyboard.
- `npm run verify -- drive tour01 basketball/quayside-zh-tw` plays Quayside in Traditional Chinese with touch.
- `npm run verify -- drive tour01 basketball/singapore-en` plays Singapore in English with touch.
- `npm run verify -- drive tour01 basketball/singapore-zh-cn` plays Singapore in Simplified Chinese with a keyboard.
- `npm run verify -- drive tour01 basketball/singapore-zh-tw` plays Singapore in Traditional Chinese with touch.
- `npm run verify -- drive tour01 basketball/xian-campus` plays on the outdoor court beside Yunfan Sports Hall in Simplified Chinese with a keyboard.
- `npm run verify -- drive tour01 basketball/xian-en` plays in the Olympic Centre arena in English with a keyboard.
- `npm run verify -- drive tour01 basketball/xian-zh-cn` plays in the arena in Simplified Chinese with a keyboard.
- `npm run verify -- drive tour01 basketball/xian-zh-tw` plays in the arena in Traditional Chinese with touch.

After cleanup, run `npm run verify -- evidence tour01 basketball`. Keep the receipts for the claimed entries.

## Gotchas

A miss counts as an attempt. Do not skip a possession by advancing the clock. Inspect the player, ball and target, then confirm that the result survives a visit to the court after reload.

The focused native test checks that a made shot drives the correct basket net and that an exited court returns to rest. From a local commit, run `npm run test:bare -- quayside`, `npm run test:bare -- singapore` and `npm run test:bare -- xian` to visit the courts with every activity disabled. Check the static rim and net in the retained frames, the missing pickup prompt and the absence of basketball code in the release graph.
