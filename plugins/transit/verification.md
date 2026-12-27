# Ride between piers

## Sub-features

Find a boarding point, take a scheduled boat, look around, reach the next pier and check the log after reload.

## How to get to it (user POV)

In Hong Kong choose 尖沙咀码头 from the map. In Singapore choose 鱼尾狮公园 · 乘船 and 快速抵达. Use E or 互动 to wait or board. Once the vessel moves, drag or use the arrows to look across the water. Use 直接到站 or 到站 and check the destination. Reload, re-enter the game and open the map.

## Driving it with Playwright

Preconditions:
- Install the relevant city and enable its passenger route. Begin with an empty profile.
- Use `npm run verify -- doctor tour01 hong-kong` or `npm run verify -- doctor tour01 singapore` for the chosen city.

Use `npm run verify -- drive tour01 transit` for all installed entries. Inspect each numbered PNG together with its accessible text and action trace.

- `npm run verify -- drive tour01 transit/harbour` boards the Victoria Harbour ferry and reaches Central using the keyboard.
- `npm run verify -- drive tour01 transit/harbour-touch` boards at Tsim Sha Tsui and uses touch to turn and disembark.
- `npm run verify -- drive tour01 transit/bay` takes the bay launch to Clifford Pier using the keyboard.
- `npm run verify -- drive tour01 transit/bay-touch` takes the same leg with touch controls.

- `npm run verify -- drive tour01 transit/harbour-en` crosses Victoria Harbour in English with keyboard controls.
- `npm run verify -- drive tour01 transit/harbour-zh-tw` crosses Victoria Harbour in Traditional Chinese with touch controls.
- `npm run verify -- drive tour01 transit/bay-en` takes the Marina Bay launch in English with touch controls.
- `npm run verify -- drive tour01 transit/bay-zh-tw` takes the Marina Bay launch in Traditional Chinese with keyboard controls.

The original entries cover Simplified Chinese. Each has matching boarding, approach and arrival messages, and checks the trip count after reload. The saved trip records route and pier IDs.

After cleanup, run `npm run verify -- evidence tour01 transit`. Keep the receipts for the claimed entries.

## Gotchas

The boat may be moored or approaching. A trip is credited only at a different pier. The express control is intentional. This does not prove a full-duration crossing. The route tests cover the full course separately. Chromium touch emulation does not cover physical devices.
