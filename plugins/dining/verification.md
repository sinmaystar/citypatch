# Dine on the Singapore River

## Sub-features

Select a dish, cancel while service is in progress, change seats, taste a paid meal and return to walking. Confirm a cancelled order costs nothing and the paid deduction survives reload.

## How to get to it (user POV)

Choose **Riverside dining** in the atlas. The pin takes you to an open riverside table and choose **Sit by the river · Free iced tea**. Use A and D or **Dishes** to select food. Use J or **Order** to pay when the plate arrives, then J or **Eat** to taste it. Use Space or **Swap** to change seats. Press E or tap **Leave** to stand up.

## Driving it with Playwright

Preconditions:

Enable Dining and City Photography in Singapore. Each profile starts with an empty purse.

Run `npm run verify -- doctor tour01` and `npm run verify -- drive tour01 dining`. To select an individual entry, use its named command.

Run `npm run verify -- run dining` to exercise the three browser languages with keyboard and portrait touch. To select one entry run `npm run verify -- run dining/en-touch`.

The driver first earns 90 coins through normal landmark photography at the Raffles lobby chandelier. It selects laksa, cancels before the plate lands, and verifies the full balance. It opens the table again, changes seats, orders chicken rice, tastes it and verifies the six-coin debit. Compare the selected dish, delivered plate, tasting, and walking screenshots with the receipt. After reloading, the balance must retain the debit and the table must reopen with the fresh menu. Dining uses the city balance and has no separate plugin save.

- `npm run verify -- drive tour01 dining/en-keyboard`
- `npm run verify -- drive tour01 dining/en-touch`
- `npm run verify -- drive tour01 dining/zh-cn-keyboard`
- `npm run verify -- drive tour01 dining/zh-cn-touch`
- `npm run verify -- drive tour01 dining/zh-tw-keyboard`
- `npm run verify -- drive tour01 dining/zh-tw-touch`

After cleanup run `npm run verify -- evidence tour01 dining` to verify every retained receipt.

## Gotchas

The cancellation window ends when the plate arrives. The tray takes 1.65 seconds to arrive. On touch, observe the cancellation cue and the visible Cancel button together, then tap its centre before the tray arrives and Swap takes its place. Watch the assessed balance and the localized cancellation message together. Landmark photography and an enabled riverside dining plugin are preconditions for the funded route.
