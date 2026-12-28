# Dive at Bedok Jetty and Victoria Harbour

## Sub-features

Open the Bedok dive marker, enter the water, read the initial depth and air, descend, send a sonar pulse, see the recorder echo, and surface. The touch route checks that the standard movement and surface controls return after surfacing.

## How to get to it (user POV)

Start in Singapore and open the city map. Select 潜水 · 勿洛栈桥 and use 快速抵达. Press Z or tap 潜水. When submerged, use WASD or the stick to swim, hold Z or 下潜 to descend, and press Q or tap 声呐 to find the recorder. Hold Space or 上浮 until the game confirms 回到水面.

## Driving it with Playwright

Preconditions:

Use a fresh profile. Run `npm run verify -- run diving` for all installed entries. For a manual session run `npm run verify -- doctor tour01`, then `npm run verify -- drive tour01 diving` or one of the entries below.

- Run `npm run verify -- drive tour01 diving/desktop` for keyboard entry, forward and downward swimming, sonar and ascent.
- Run `npm run verify -- drive tour01 diving/touch` for tap entry, held descent, sonar and held ascent.
- Run `npm run verify -- drive tour01 diving/harbour-keyboard` in English. Travel to **Dive · Harbour buoy**, press Z, descend, send a pulse with Q and hold Space to surface.
- Run `npm run verify -- drive tour01 diving/harbour-touch` in Traditional Chinese. Travel to the 維港浮標 marker, tap 潛水, hold 下潛, tap 聲納 and hold 上浮.

Run `npm run verify -- cleanup tour01`. After cleanup run `npm run verify -- evidence tour01 diving`. Inspect the entry, intro, deeper view, recorder echo and surfaced frames. The trace records depth, remaining air, echo distance and the return to surface controls.

## Gotchas

Use the pulse and recorder echo for the sonar check. The first automatic pulse can be seen in the intro. The script listens for the short outgoing signal before it triggers a fresh pulse with Q or 声呐. Recorder recovery, saved photographs, boat entry, forced surfacing and physical touchscreen play need separate player journeys. Run `npm run test:plugin -- diving` for isolated plugin rules and SDK contracts.
