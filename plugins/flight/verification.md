# Open-world flight

## Sub-features

Board at a city airfield or start from the title. Fly without weapons, mark a destination from the air, land and walk away. Opt into patrol, shoot down a target, end combat in flight and check the saved record.

## How to get to it (user POV)

Choose **Free flight** on the title screen. Alternatively, use the map to reach **South Cape Carrier** in Singapore or **Kai Tak Runway** in Hong Kong. Approach the aircraft and press **E** or tap **Use**.

Press **W** or push the stick forward. **C** switches views. Open the map with **M** and choose **Navigate** beside a destination. **L** lands on nearby open ground. **E** returns to base in flight or exits when parked. Walk away or board the parked aircraft again.

For air combat, press **X** or tap **Patrol**. Hold **K** or **MSL** to fire a missile. Press **X** again or tap **Free** to resume sightseeing.

On a Singapore patrol in external view, hold **G** or **Drop** to follow one bomb. Confirm the splash or blast in the impact view. Release to resume the chase view, then end the patrol. A tap also releases a bomb and keeps the chase camera. Kai Tak has no drop control.

## Driving it with Playwright

Preconditions:

Use fresh profiles and a production session with Singapore and Hong Kong. Run `npm run verify -- doctor tour01` before driving. Use `npm run verify -- drive tour01 flight` for all installed entries.

- `npm run verify -- drive tour01 flight/preview` boards at Kai Tak in English, lands nearby, exits and reboards. Take off again, return to Kai Tak and walk away.
- `npm run verify -- drive tour01 flight/touch` uses Simplified Chinese touch controls at Kai Tak to start and stop a patrol.
- `npm run verify -- drive tour01 flight/carrier` boards on the Singapore deck with the keyboard in Simplified Chinese. Verify the impact and resumed frames, the saved kill after reload and the separate Hong Kong slot in the same profile.
- `npm run verify -- drive tour01 flight/title` launches in English, climbs above Singapore at speed, marks the carrier on the map and returns.
- `npm run verify -- drive tour01 flight/runway-touch` uses the Traditional Chinese title shortcut at Kai Tak, lands locally and boards again by touch.
- `npm run verify -- drive tour01 flight/deck-touch` flies from the Singapore deck, holds Drop on patrol, resumes the chase view and returns by touch in Traditional Chinese.

After cleanup run `npm run verify -- evidence tour01 flight`. Compare the free flight, patrol and ceasefire frames. Only patrol should show weapons, targets and health. Check the parked cockpit for a visible instrument panel below the windshield, particularly at Kai Tak on software WebGL. Inspect the camera, heading, altitude, landing, foot placement and nearby aircraft. Check the live labels and compare `effects.flight` with the record after reload.

## Gotchas

A field landing needs flat, dry ground away from obstacles. Use the runway route for this check. The patrol journeys cover the first target. Run `npm run test:plugin -- flight` and `node plugins/flight/survey-check.mjs singapore hong-kong` to simulate all waves. Check seat contacts separately with `node test/sg-people-airframe.mjs`.

Run `npm run test:plugins -- hong-kong flight` or substitute `singapore` to check that disabling flight removes its controls and requests.
