# Choose and drive a car

## Sub-features

Find a car in the garage, preview paint and cabin, save or discard a favourite, and call the car. Drive a garage car in Singapore and parked cars in Hong Kong and Xi’an. Use the driver's seat and alternate cameras, stop with the brake, step out, and reload.

## How to get to it (user POV)

Start in Singapore at Merlion Park. Open the garage with Shift+8, the map's 车库 tab, or the phone's 载具 menu. Search for Toyota GR86, try two paint colours, and open the driver's door. Inspect the right-hand-drive cabin. Save the orange paint as a favourite and call the car with 8 or 常用汽车, or call it directly from the garage.

In Hong Kong or Xi’an select Hyundai IONIQ 5 on the map and confirm travel. Press E or tap 互动 to sit. Use W, the touch stick, or the **Throttle** pedal to accelerate. Pull the stick back to reverse. Use F, V, or **View** in the toolbar to change cameras. Hold Space or **Brake** until stopped. Tap **Get out** in the upper left, then reload. Reopen the garage in Singapore or check the atlas for saved mileage in Hong Kong or Xi’an.

## Driving it with Playwright

Preconditions:

Use fresh browser profiles. Run `npm run verify -- doctor tour01` for Singapore, `npm run verify -- doctor tour01 hong-kong` for Hong Kong and `npm run verify -- doctor tour01 xian` for Xi’an. Run `npm run verify -- drive tour01 driving` for all entries.

- Run `npm run verify -- drive tour01 driving/garage-shortcut` to enter with the keyboard, browse with arrows, test a failed search with repeated Enter, and call the selected car with E.
- Run `npm run verify -- drive tour01 driving/garage-atlas` to enter through the map, filter by 跑车, save a favourite, cancel a paint change, and call with 8.
- Run `npm run verify -- drive tour01 driving/garage-dispatch` to enter through 载具, save a favourite, and check the model name and orange preview on the vehicle sheet.
- Run `npm run verify -- drive tour01 driving/garage-landscape` for the map route at 852 × 393. Run `npm run verify -- drive tour01 driving/garage-compact` for the vehicle sheet at 320 × 568.
- Run `npm run verify -- drive tour01 driving/road-bay` to accelerate and brake in the GR86 and reopen the garage after reload.
- Run `npm run verify -- drive tour01 driving/utility` and `npm run verify -- drive tour01 driving/utility-touch` to find the open-top Off-roader in the Singapore atlas. Board from the kerb. Cycle through the driver and hood cameras, hold rear view and release, drive, brake and leave. Inspect wheel grip, the windscreen frame and the restored walking view.
- Run `npm run verify -- drive tour01 driving/itinerary` to start the Bedok Jetty route on foot, mount a pedal bike and check its bearing-only guidance, and request the same destination from a motorcycle to see driving guidance. Start the itinerary from the parked car and check its dashboard, turn guidance, exit and map clear. Use `npm run test:bare -- singapore` for a journey with all motor providers removed.
- Run `npm run verify -- drive tour01 driving/road-street` to take the parked EV along Nathan Road with the keyboard.
- Run `npm run verify -- drive tour01 driving/road-xian` for the first IONIQ 5 on the Xi’an map, in the car park west of South Street. Press E to board and V to reach 驾驶席 · 左舵. Check that the wheel, hands and cluster are on the left and the map is on the right. Compare the rear-view mirror with the row of bays behind you. Use W and Space to drive and stop, cycle the hood and chase views with V, then press E to exit. Reload and check the distance in the atlas.
- Run `npm run verify -- drive tour01 driving/road-touch` for the same Hong Kong route at 845 × 390 using the stick and brake pedal. Run `npm run verify -- drive tour01 driving/road-mini-landscape-en` at 568 × 320 in English.
- Run `npm run verify -- drive tour01 driving/road-compact-en` in Hong Kong at 320 × 568 in English.
- Run `npm run verify -- drive tour01 driving/road-compact-zh-cn` in Singapore at 320 × 568 in Simplified Chinese.
- Run `npm run verify -- drive tour01 driving/road-compact-zh-tw` in Hong Kong at 320 × 568 in Traditional Chinese.

- `npm run verify -- drive tour01 driving/road-bay-en` verifies English on Singapore's landscape touch layout.
- `npm run verify -- drive tour01 driving/road-bay-zh-tw` verifies Traditional Chinese in Singapore with keyboard controls.
- `npm run verify -- drive tour01 driving/road-street-en` verifies English in Hong Kong with keyboard controls.
- `npm run verify -- drive tour01 driving/road-street-zh-tw` verifies Traditional Chinese on Hong Kong's landscape touch layout.

Each compact route holds the throttle and starts capturing the moving car. As soon as the speed reaches at least 34 km/h, apply the handbrake with a second finger without waiting for the screenshot to finish. Check the live speed drops to 13–18 km/h while both pedals are held, then use the foot brake to stop. Read the two speed samples in the report since the screenshot may show a later frame. Hold the rear camera while exiting. Release the fingers over the walking layout, reboard with neutral controls, then step out and walk out of range. The trip record must stay the same.

The itinerary also searches for `parking-` in the map. Confirm a row owned by driving has a local name and a count of spaces, then return to the street before choosing the route.

The road entries in all three cities cover Simplified Chinese. Each localized road journey starts with a fresh browser context. It sends the boarding action and a held reverse input together. The report records speed only while the localized boarding label is active and requires a sample with reverse held. The journey then checks acceleration, camera labels, the exit prompt, and the saved trip. Touch journeys check a single **View** button, 44 px targets, localized labels, unobstructed tap centres, and removal of the driving layout on exit. Singapore also checks accessible labels, search, and paint controls in the garage.

After cleanup run `npm run verify -- evidence tour01 driving`. Inspect `catalogue`, `no-match`, `blue`, `orange`, `open-door`, `right-hand-drive`, `favourite-sheet`, and `restored`. For the road entries compare `driver`, `moving` or `throttle-held`, `stopped`, and `pavement`. Inspect the compact `handbrake-held` and `rear-view-held` frames. Check `reboard-neutral` and `walking-away` for restored controls. Add `CITYPATCH_MOTION=1` to a road journey to capture consecutive browser frames from acceleration through braking. Inspect the hands, instrument cluster, rear feed, glass, and walking clearance. Check the measured speed and the completed trip in the report.

For a separate manual check in Xi’an, return to the first IONIQ 5. Drive east along the aisle for about 80 metres. Slow down before the exit, yield to crossing traffic, then turn right onto the southbound service road. With the second IONIQ 5, pull forward about two metres before turning right into the aisle. Check tyre contact and clearance from the neighbouring cars.

For a close inspection at Merlion Park, call the Corolla Altis from the starting viewpoint. In chase view, hold S and D together after boarding. The car should reverse toward the terraced seating and stop at the first riser while S is held. Release both keys, drag the chase camera to the side, and check the rear tyre and the lowest tread. Hold W to confirm you can leave the riser, then brake and step out. Keep the approach, the held stop, and the departure frames. In Hong Kong, take the IONIQ 5 on Nathan Road and steer right across the kerb at the median. Capture the tyre on approach and again after it crosses. The focused `npm run test:plugin -- driving` check covers delivery, a blocked riser, a low kerb, and a continuous ramp.

## Gotchas

The paint check samples the car body away from the swatches. The control check detects blocked or off-screen buttons before the browser scrolls. Make sure the empty search disables both actions and a cancelled paint preview preserves the favourite. Summoning requires open curb space. A road trip must reach at least 34 km/h, stop at zero, and record at least six metres in the active city's driving slot. The journeys cover the authored starts and selected vehicles. Inspect other parking spaces and models separately. Browser touch emulation does not measure physical-phone performance.

For a separate motion simulation, run `npm run simulate -- sg-cars-play boarding 920 ioniq5 road-early-player-assert 6`. It records the car position, door angle, and entry pose every six simulation steps. Compare adjacent frames and confirm the first vehicle motion follows the last entry pose. Keep these captures separate from Playwright player proof.
