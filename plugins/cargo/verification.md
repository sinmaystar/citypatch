# Cargo Shuffle

## Sub-features

Operate a tabletop crane in two ports. Check the empty and full bay warnings, lift, drop, undo, interrupt, restart, clear each load, read the three best counts after reload and walk past the cabinet. A separate round trip uses the same profile for both cities.

## How to get to it (user POV)

Choose Cargo Shuffle at Merlion Park in Singapore or Tsim Sha Tsui in Hong Kong on the map. Confirm travel if offered. Beside the yellow crane press E or tap Use. Lift the top box with J, move with A and D, and press J again to drop it. On a touchscreen tap the source and destination bays directly or use the deck. Match the symbols on the quay. The last bay must end empty. K or Undo cancels a lift or reverses a move. R or Reset restores the load. After sorting, use J or Next. Use E or Exit to return to the promenade.

## Driving it with Playwright

Preconditions:

Start with an empty browser profile for each entry and the selected city's cargo settings. The isolation entry needs both cities. Run `npm run verify -- run cargo` or start a named production session, run Doctor and use `npm run verify -- drive tour01 cargo`. To diagnose one entry, use the matching command below.

- `npm run verify -- drive tour01 cargo/singapore-en-keyboard`
- `npm run verify -- drive tour01 cargo/singapore-en-touch`
- `npm run verify -- drive tour01 cargo/singapore-zh-cn-keyboard`
- `npm run verify -- drive tour01 cargo/singapore-zh-cn-touch`
- `npm run verify -- drive tour01 cargo/singapore-zh-tw-keyboard`
- `npm run verify -- drive tour01 cargo/singapore-zh-tw-touch`
- `npm run verify -- drive tour01 cargo/hong-kong-en-keyboard`
- `npm run verify -- drive tour01 cargo/hong-kong-en-touch`
- `npm run verify -- drive tour01 cargo/hong-kong-zh-cn-keyboard`
- `npm run verify -- drive tour01 cargo/hong-kong-zh-cn-touch`
- `npm run verify -- drive tour01 cargo/hong-kong-zh-tw-keyboard`
- `npm run verify -- drive tour01 cargo/hong-kong-zh-tw-touch`
- `npm run verify -- drive tour01 cargo/isolation`

After cleanup run `npm run verify -- evidence tour01 cargo`. Inspect the localized map entry, the lift and spare bay frames, all three sorted boards and the cabinet lights. Expect 3, 6, 10 moves at dawn and 3, 7, 10 at dusk. On the round trip, compare Singapore's three moves with Hong Kong's five. Check the restored walking controls and the money and camera settings in each report.

## Gotchas

Outside the crane, J can start a different activity. In a disabled edition inspect the street shortcut frame for any trace of Cargo Shuffle. If another activity takes focus, use E to leave it and confirm walking resumes.

On phones and software rendering, the waterfront should remain still behind the board while the crane and cargo move. Verify the street resumes on exit.

The pointer journey finds the four bays from the steel strip below the stacks. A changed palette or an obscured board can break that measurement. Inspect the failure frame. Traditional Chinese touch uses landscape, the other touch routes use portrait. Browser emulation cannot establish physical touch accuracy. Save failure and retry are covered in the package tests. From a local commit run `npm run test:plugins -- singapore cargo` and `npm run test:plugins -- hong-kong cargo` for disabled builds and a full touch game with only this activity enabled.
