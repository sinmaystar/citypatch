# Harbour lights

## Sub-features

Guide light through mirrors, illuminate each buoy and reach the ferry on all three charts. Track each best turn count and the three bands on the shore lantern.

## How to get to it (user POV)

Visit Harbour lights at Marina Bay or Victoria Harbour in the atlas. Select Travel when offered. Stand beside the miniature lighthouse and press E or tap Use. Select mirrors with A and D, rotate with J and reset with R. On touch use the labelled deck buttons or tap the mirrors directly. When all buoys and the ferry light up, J or Sail on starts the next chart. E or Exit returns you to the promenade.

## Driving it with Playwright

Preconditions:

Use a fresh profile in the production build with beacon enabled. The isolation entry needs both cities in one edition. Run `npm run verify -- run beacon` for automatic setup and cleanup. In a named session use `npm run verify -- drive tour01 beacon` or one of the following.

- `npm run verify -- drive tour01 beacon/singapore-en-keyboard`
- `npm run verify -- drive tour01 beacon/singapore-en-touch`
- `npm run verify -- drive tour01 beacon/singapore-zh-cn-keyboard`
- `npm run verify -- drive tour01 beacon/singapore-zh-cn-touch`
- `npm run verify -- drive tour01 beacon/singapore-zh-tw-keyboard`
- `npm run verify -- drive tour01 beacon/singapore-zh-tw-touch`
- `npm run verify -- drive tour01 beacon/hong-kong-en-keyboard`
- `npm run verify -- drive tour01 beacon/hong-kong-en-touch`
- `npm run verify -- drive tour01 beacon/hong-kong-zh-cn-keyboard`
- `npm run verify -- drive tour01 beacon/hong-kong-zh-cn-touch`
- `npm run verify -- drive tour01 beacon/hong-kong-zh-tw-keyboard`
- `npm run verify -- drive tour01 beacon/hong-kong-zh-tw-touch`
- `npm run verify -- drive tour01 beacon/isolation`

After cleanup run `npm run verify -- evidence tour01 beacon`. Check the initial mouse click or finger tap on the highlighted mirror, followed by reset and a zeroed counter. Inspect the three saved results, route through the second chart, visible lamp bands after leaving, translated controls and restored log. For separate disabled and standalone editions run `npm run test:plugins -- singapore beacon` and `npm run test:plugins -- hong-kong beacon` on a local commit.

## Gotchas

On phones and software rendering, the harbour behind the puzzle stays still while lights, turns and highlights continue. After exit, check that the view follows the player again.

Chart two starts with the ship already lit. Check that the incomplete buoy path does not score. A failed save must offer a retry. A re-entry starts on the first unsolved chart, or chart one after completing all three. Touch runs use browser emulation. Check the real device separately. The keyboard exit also requires the lantern prompt to disappear after walking away. It observes each rendered frame and uses the software-renderer watchdog.

For the disabled build, run `node plugins/beacon/verify-editions.mjs <city-id>`. The street may assign J to an installed activity. Inspect `street-shortcut` and the recorded status, then check the return to walking. No harbour board, action, record or exclusive download may remain. The separate single-plugin run must still complete a chart.
