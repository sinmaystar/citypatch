# Verify street encounters

## Sub-features

Walk from the Chinatown atlas arrival to the fruit stall and speak to the seller across the counter. The named reply follows the seller on screen and is announced by the play status. Advance three replies, move the camera during a reply, leave the market, then reload in the same profile. The reload starts a new conversation with the same seller.

## How to get to it (user POV)

In Singapore open the city atlas and choose Chinatown. Follow Pagoda Street toward the lanterns with the stalls to your left. Look for the green Fresh Fruit sign. Approach the display from the street so the seller stands facing you behind the crates. Press E or tap the interaction button when the game offers to chat. Use the atlas to return to Merlion Park.

## Driving it with Playwright

Preconditions:

Launch a local production build with Singapore installed and use a fresh browser profile per entry. The desktop path uses V for the eye-height view, W to walk, mouse drag to look and E to interact. The portrait touch path uses the movement stick, a swipe on the world and the on-screen interaction button.

Run `npm run verify -- run encounters` for all six entries. In a named session run `npm run verify -- doctor tour01 singapore`, then `npm run verify -- drive tour01 encounters` or one of these entries.

- `npm run verify -- drive tour01 encounters/en-keyboard`
- `npm run verify -- drive tour01 encounters/en-touch`
- `npm run verify -- drive tour01 encounters/zh-cn-keyboard`
- `npm run verify -- drive tour01 encounters/zh-cn-touch`
- `npm run verify -- drive tour01 encounters/zh-tw-keyboard`
- `npm run verify -- drive tour01 encounters/zh-tw-touch`

Finish a named session with `npm run verify -- cleanup tour01` and `npm run verify -- evidence tour01 encounters`.

Set `CITYPATCH_MOTION=1` for a brief recording of the first reply. In the PNGs and corresponding ARIA snapshots check the seller's position behind the crates, eye line, hands, legibility, rail-free walkway and the speaker pin as the camera moves. The clip records the browser's frames and depends on renderer cadence.

Use `npm run test:plugin -- encounters` for facing, range, and variant selection. The group test enables two sets of rules for one rendered collection through configuration. Use `LANG=zh_CN.UTF-8 LC_ALL=zh_CN.UTF-8 node test/sg-people-market.mjs` to inspect the live seller response and detached actor samples in the Singapore scenery. The market test uses checked-in survey data and city art with a simulated wallet.

From a local commit, run `npm run test:plugins -- singapore encounters`. In the disabled edition, back away from the gift counter until the interaction disappears. Walk back and check it returns. Use this visible change to time the turn on slower machines. The disabled edition leaves the stall and seller on the street, omits the dialogue code and prompts, and can still open the letterpress. The encounters-only edition drives the same fruit seller journey without the other activities installed.

## Gotchas

The browser entries cover the fruit seller and conversation. Repeat a reply with a real input and check that no funds or plugin records changed. The food purchase requires an injured player with coins and is covered by the simulation. Airport, library and court spectators have separate journeys. Portrait touch starts in the default follow camera and moves closer during a reply without taking away look controls. No emulated run proves physical touchscreen timing.
