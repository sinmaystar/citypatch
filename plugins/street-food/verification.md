# Street food in Xi’an

## Sub-features

Meet a vendor during trading hours. Inspect the two dishes, try an order without funds, take a complimentary sample and collect a stamp. Send a full portion back before payment. Pay for an order, return to the street and reopen the same stall after reload. Check the restored stamp, order count and wallet.

## How to get to it (user POV)

Start in Xi’an, open the atlas with M or the map button and visit a street food stall. Beiyuanmen has a beef pie cart and a date cake cart. Other carts serve South Street, Shuyuanmen, Qujiang, University Town, XISU’s west gate and Shajingcun. The rose rice cake cart is by the northeastern stairs at Xiaozhai, on the pavement near SAGA.

At the counter press E or tap the interaction button. Use A or D or tap **Next dish**. With an empty wallet, **Order** (J) offers a free sample. Choose **Sample** (K) and then **Taste** (J). Return with **Menu** (J). Choose **Order** and inspect the price, then **Back** (K) to cancel or **Pay & eat** (J) to finish. Leave with E or **Leave**.

## Driving it with Playwright

Preconditions:

Use Xi’an with its crowd layer and seven street food sites. Start with a fresh profile per entry during the default afternoon. Each route reuses its own profile on reload.

Run `npm run verify -- run street-food` or use `npm run verify -- doctor tour01 xian` and `npm run verify -- drive tour01 street-food` in a live session. Each locale has two routes.

- `npm run verify -- drive tour01 street-food/xiaozhai` visits the rice cake cart. Look for the round white cake, two bamboo picks and a layer of rose jam.
- `npm run verify -- drive tour01 street-food/zh-cn-keyboard` visits the beef pie cart.
- `npm run verify -- drive tour01 street-food/zh-cn-touch` visits South Street.
- `npm run verify -- drive tour01 street-food/zh-tw-keyboard` visits the date cake cart.
- `npm run verify -- drive tour01 street-food/zh-tw-touch` visits Qujiang in landscape.
- `npm run verify -- drive tour01 street-food/en-keyboard` visits University Town.
- `npm run verify -- drive tour01 street-food/en-touch` visits Shuyuanmen in portrait.

After cleanup run `npm run verify -- evidence tour01 street-food` and review the stall, close views, restored stamp and order count.

## Gotchas

An off-centre approach can offer the vendor’s conversation. Stand at the centre of the counter to order. The cart closes at the displayed local hour. Reopen the map after leaving a menu. A failed save does not settle the payment. Retain failed runs and check retry behaviour with `npm run test:plugin -- street-food`. Inspect the hand, plate and menu in the captured frames. The tests do not measure hardware speed or guarantee that every animation frame is visible on a software renderer.
