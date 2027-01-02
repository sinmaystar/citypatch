# Ride the Singapore Flyer

## Sub-features

Board from the ticket hall, ascend, take a window photograph, and return to the lobby. Reload and reopen the photograph.

## How to get to it (user POV)

Find the Flyer boarding stop on the atlas and choose **Fast travel**. Press E or tap the interaction control in the ticket hall. Use Q or the speed control to speed up boarding. Enable landmarks with F or the sights control and take a photo with J or the photo control. Press R or tap **Bay view** to travel to the west overlook, then photograph the skyline again. The cabin keeps its window print even with the photography plugin disabled. Return with E or the exit control and open the collection after reload.

## Driving it with Playwright

Preconditions:

- Install Singapore and enable the wheel plugin. Start with an empty browser profile.
- Run `npm run verify -- doctor tour01 singapore` for the named session.

Run `npm run verify -- run wheel`. The driver covers `en-keyboard`, `en-touch`, `zh-cn-keyboard`, `zh-cn-touch`, `zh-tw-keyboard`, and `zh-tw-touch`. Compare the boarding, moving capsule, lobby, and collection frames with their accessible text and action trace. The collection must display the same photo after reload.

Use `npm run verify -- drive tour01 wheel` to drive all entries in the named session. Use the following commands to run individual entries.

- `npm run verify -- drive tour01 wheel/en-keyboard`
- `npm run verify -- drive tour01 wheel/en-touch`
- `npm run verify -- drive tour01 wheel/zh-cn-keyboard`
- `npm run verify -- drive tour01 wheel/zh-cn-touch`
- `npm run verify -- drive tour01 wheel/zh-tw-keyboard`
- `npm run verify -- drive tour01 wheel/zh-tw-touch`

After cleanup, run `npm run verify -- evidence tour01 wheel` to review whole-feature coverage.

From a local commit run `npm run test:plugins -- singapore wheel`. Open the ordinary **Singapore Flyer** map stop in the disabled edition. Check that the rotor, empty capsule exteriors, and terminal remain visible. Check the edition report for the absent ride geometry, packet requests, and boarding destination.

The same command builds a wheel-only city. In all three languages, inspect the empty collection message, board, take a window photograph and open the same JPEG after reload. The walking photography package must be absent and its storage untouched. The ride owns its shutter, artwork and album item even when the player has no free camera.

## Gotchas

The first use of the speed control accelerates boarding. On touch, wait for the photo button and tap Speed again for 12× rotation. Check the height rises from 17 m into the 19–22 m range, then wait for the localized East ascent label. The evidence covers emulated touch.
