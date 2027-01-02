# Swim at a timed pool or on the coast

## Sub-features

Enter the Raffles pool, arm and cancel a timer, sprint across, earn the first-finish reward and find the personal best after a reload. Enter the SkyPark pool or Victoria Harbour for untimed swimming, then return to dry ground. In disabled editions, verify that the water and shore remain accessible and the swimming controls and timer disappear.

## How to get to it (user POV)

In Xi’an choose **Olympic Centre Aquatics Hall** and walk straight to the 50 m start. For an untimed swim choose **Ba River East Bank** and walk west into the river.

Choose **Raffles Timed Swim** on the Singapore map. Walk straight into the pool. On touch, use half the stick travel on approach and release it while the 20 m timer prompt is still visible. Press E or tap Interact at the timed wall. The timer starts when you leave the wall. Hold Shift or the Sprint button while swimming across. Press E or Cancel Swim to cancel. For untimed swimming choose **SkyPark Infinity Pool** and walk into the pool. In Hong Kong start at Tsim Sha Tsui and walk straight towards the harbour. Reverse the input to return to shore.

## Driving it with Playwright

Preconditions:
- Start a fresh production session with Singapore, Xi’an and Hong Kong enabled. Run `npm run verify -- doctor tour01 singapore`, `npm run verify -- doctor tour01 xian` and `npm run verify -- doctor tour01 hong-kong`.

Run `npm run verify -- run swimming` using the [production controller](../../.agents/skills/verify-citypatch/SKILL.md) or `npm run verify -- drive tour01 swimming` in a live session. Use a single route for diagnosis.

| Route | Check |
| --- | --- |
| `npm run verify -- drive tour01 swimming/aoti-en` | Xi’an 50 m, English, keyboard |
| `npm run verify -- drive tour01 swimming/aoti-zh-cn` | Xi’an 50 m, Simplified Chinese, keyboard |
| `npm run verify -- drive tour01 swimming/aoti-zh-tw` | Xi’an 50 m, Traditional Chinese, touch |
| `npm run verify -- drive tour01 swimming/bahe` | Ba River, free swim and bank exit |
| `npm run verify -- drive tour01 swimming/english` | Raffles timer, keyboard |
| `npm run verify -- drive tour01 swimming/simplified` | Raffles timer, keyboard |
| `npm run verify -- drive tour01 swimming/traditional` | Raffles timer, touch |
| `npm run verify -- drive tour01 swimming/skypark` | Free swim and shore exit, keyboard |
| `npm run verify -- drive tour01 swimming/harbour` | Free swim and shore exit, keyboard |
| `npm run verify -- drive tour01 swimming/harbour-touch` | Free swim and shore exit, touch |

Inspect the successive frames and accessibility snapshots. Check the timer at Raffles and at the Olympic Centre. The harbour and river swims should leave no timed result. After named-session cleanup run `npm run verify -- evidence tour01 swimming`.

Run `npm run test:plugins -- singapore swimming`, `npm run test:plugins -- xian swimming` and `npm run test:plugins -- hong-kong swimming` with committed source. These fixtures create a city-only production build, toggle swimming off in an isolated copy, verify the browser network and map entries, and approach the same water with keyboard and touch controls. Inspect the shore notice and retained screenshots. Check that holding forward stops at the edge, reversing still works and the water remains visible. Singapore keeps its city-owned scenic SkyPark pin.

## Gotchas

The Raffles scenic terrace pin leads to a route beside the planters. The timed pin starts beside the short wall. The SkyPark route above covers a free swim. Use `npm run simulate -- sg-swim` for additional motion, spray, reflection and full-length SkyPark diagnostics. Keep simulation evidence separate. Touch input uses Chromium events and does not certify hardware.
