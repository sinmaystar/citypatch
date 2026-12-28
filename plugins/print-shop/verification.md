# Work the Pagoda House counters

## Sub-features

Use both letterpress alignment axes and lift a postcard, pack a matching two-tin gift with its ribbon, and brew and mix a milk tea. Restore the print result after reloading and visit the tea seat to see the card.

## How to get to it (user POV)

Open the atlas and choose the Pagoda House letterpress, tea gifts tea bar or five-foot way tea seat. Use E or the touch interaction at each counter. Use D or the matching selector to change an option. Use Space or the labelled action to work. Exit with E or **Leave**.

## Driving it with Playwright

Preconditions:

Enable Print Shop and the Pagoda House counters in Singapore. Each profile starts with no card or order record.

Run `npm run verify -- doctor tour01` and `npm run verify -- drive tour01 print-shop`. To select an individual entry, use its named command.

Run `npm run verify -- run print-shop`. The controller discovers keyboard and portrait touch for all three languages, plus English landscape touch. Run `npm run verify -- run print-shop/en-landscape` for the shorter screen.

At the press, confirm both alignment directions, the localized caption and a saved card. At the gift bench, match both tins and the ribbon and verify 100 points. At the tea bar, switch orders, return to jasmine milk tea, brew to the first target and add milk to the second. Verify three completed orders in the same shop record. Reload and wait for the Singapore title and usable renderer before re-entering the letterpress. Compare the visible best score against the restored record. Visit the tea seat from the atlas, use **Print** to look at the saved postcard, sip and stand up.

- `npm run verify -- drive tour01 print-shop/en-keyboard`
- `npm run verify -- drive tour01 print-shop/en-touch`
- `npm run verify -- drive tour01 print-shop/zh-cn-keyboard`
- `npm run verify -- drive tour01 print-shop/zh-cn-touch`
- `npm run verify -- drive tour01 print-shop/zh-tw-keyboard`
- `npm run verify -- drive tour01 print-shop/zh-tw-touch`
- `npm run verify -- drive tour01 print-shop/en-landscape`

After cleanup run `npm run verify -- evidence tour01 print-shop` to verify every retained receipt.

## Gotchas

Read the volume target and check that the button has changed to close the valve before tapping it. Start counting real paint intervals as soon as the target prompt appears. The driver allows for the opening frame and delivery of the closing input on software renderers. During a pour the live volume appears on the canvas only. It must still reach the milk prompt, serve the drink, record all three scores and restore the postcard after reload.

Alignment and tea scores vary with real timing. The captions, directions, style of the postcard and completed drink are checked in the rendered frames. Review the English landscape HUD and action deck for obstruction. Unfinished orders never count as saved cards or completed work.

Run `npm run test:plugin -- print-shop` for storage errors. A failed first print shows its score while the album and order count stay unchanged. Use Space or **Retry save** to keep the same design and score. After recovery its card, result and first bonus persist together. A repeated print earns no extra bonus.
