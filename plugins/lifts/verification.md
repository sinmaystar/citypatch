# Ride the National Library lift

## Sub-features

Take lift 7 from the ground floor to The Pod. Return to the library, then reload and check that the lift is available again.

## How to get to it (user POV)

Open the atlas and travel to **National Library Building**. Press E or tap the interaction control beside lift 7. Look for the floor 16 landing and The Pod gallery, then use the same control to return to floor 1.

## Driving it with Playwright

Preconditions:

- Install Singapore and enable the lifts plugin. Start with an empty browser profile.
- Run `npm run verify -- doctor tour01 singapore` for the named session.

Run `npm run verify -- run lifts`. The driver covers `en-keyboard`, `en-touch`, `zh-cn-keyboard`, `zh-cn-touch`, `zh-tw-keyboard`, and `zh-tw-touch`. Check the prompt, floor panel, destination and release of walking controls. After reload, travel to the library again and check the boarding prompt.

Use `npm run verify -- drive tour01 lifts` to drive all entries in the named session. Use the following commands to run individual entries.

- `npm run verify -- drive tour01 lifts/en-keyboard`
- `npm run verify -- drive tour01 lifts/en-touch`
- `npm run verify -- drive tour01 lifts/zh-cn-keyboard`
- `npm run verify -- drive tour01 lifts/zh-cn-touch`
- `npm run verify -- drive tour01 lifts/zh-tw-keyboard`
- `npm run verify -- drive tour01 lifts/zh-tw-touch`

After cleanup, run `npm run verify -- evidence tour01 lifts` to review whole-feature coverage.

## Gotchas

The lift trip is temporary. The plugin has no saved trip record. This journey covers the library's two-stop lift. Check floor selection at a Pinnacle tower separately when changing the multi-stop controller.

### Check moving floors and the unpowered edition

Run `npm run test:singapore -- landmarks mobility people` for tread registration at 24, 60 and 120 Hz, unpowered walk-throughs, 18 public lanes and paired sliding leaves. Run `npm run simulate -- sg-build-transfer` to inspect airport passengers passing in both directions. Keep these separate from real-input evidence.

Run `node plugins/lifts/verify-editions.mjs singapore` on the committed revision. Check both control schemes at the National Library and Jewel. The public spaces must remain accessible, without a lift prompt, control, save, scenery layer or request for a lift-only script.
