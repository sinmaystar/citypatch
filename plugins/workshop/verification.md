# Earn and install a workshop upgrade

## Sub-features

Open the equipment workshop, check an unaffordable upgrade, earn coins in play and spend them on body armour. Close the workshop, walk again and verify the upgrade survives a reload. In English, also open the game in a second tab before buying, turn sound off in that older tab and reload each. Inspect the companion canvas and its renderer at first load and after reload. Both workshops must retain level one and the 20-coin balance. Sound must stay off.

## How to get to it (user POV)

Press U or choose **Upgrades** from the Singapore map. Body armour costs 250 coins for the first level. Earn 270 coins by visiting and photographing the Raffles lobby chandelier, Marina Bay Sands and Helix Bridge from the photo book. Open the workshop again and buy the first level of body armour.

## Driving it with Playwright

Preconditions:
- Use a fresh production session with Singapore installed. Check `npm run verify -- doctor tour01`.
Run `npm run verify -- drive tour01 workshop`. The `npm run verify -- drive tour01 workshop/english` and `npm run verify -- drive tour01 workshop/simplified` routes use keyboard shortcuts and click the purchase control. The `npm run verify -- drive tour01 workshop/traditional` route opens the menus and takes photos by touch. Check the disabled purchase, balance change from 270 to 20, level change from 0 to 1, restored movement and the saved level. In the full edition, open the equipment HUD and check 100 HP before the purchase, then 140 HP after purchase and reload. After named-session cleanup run `npm run verify -- evidence tour01 workshop`.

## Gotchas

This route uses the Singapore photography plugin to earn an actual balance. Repeat photographs of an already collected landmark will not fund the upgrade. Testing each other attribute requires a separate purchase. A touch camera close can return through the atlas. The journey records that route and closes the atlas before continuing.

### Reduced edition

From a local commit, run `node plugins/workshop/verify-editions.mjs`. The script exports that commit's Singapore edition to disposable scratch, builds a full positive control and a production edition without glider, combat or the dependent tank. It checks the release metadata, the build's dependency graph, and the removal of nozzle and ammunition entries and translations. It then plays the armour purchase and reload in all three languages, including touch in Traditional Chinese, and checks network requests against the full edition's removed assets. It reports `RETAINED` with the proof location below `test/output/verification/` after cleanup. Commit any workshop changes locally before running it, since the export uses HEAD.
