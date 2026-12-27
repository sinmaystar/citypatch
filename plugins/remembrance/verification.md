# Lay an orchid at Kranji

## Sub-features

Carry a white orchid to the memorial, set it on the stone, stand and return after a reload.

## How to get to it (user POV)

Open the Singapore map, choose **Kranji War Memorial** and use **Quick travel**. Walk up the stairs and approach the wall until the invitation to lay a white orchid appears. Press E or tap Interact. Wait for the flower to reach the stone, then leave with E or the **Leave** control. Return to the memorial after reloading and select **Reflect at the memorial wall**.

## Driving it with Playwright

Preconditions:
- Use a fresh production session with Singapore installed. Check `npm run verify -- doctor tour01`.
Run `npm run verify -- drive tour01 remembrance` with Singapore installed. Use `npm run verify -- drive tour01 remembrance/english`, `npm run verify -- drive tour01 remembrance/simplified` or `npm run verify -- drive tour01 remembrance/traditional` to narrow a run. The English and Simplified Chinese journeys use the keyboard. Traditional Chinese uses portrait touch emulation.

Inspect the approach, offering, laid flower and revisit. Confirm the animation reaches the stone, the revisit retains the orchid and exiting restores walking. After named-session cleanup, run `npm run verify -- evidence tour01 remembrance`.

## Gotchas

The starting map pin is down the stairs from the memorial. Each visit uses normal movement to reach the wall. Browser emulation does not cover a physical touchscreen.
