# Flight test

## Sub-features

Visit the flight deck, board, inspect the cockpit, take off, and hold missile guidance until the first patrol target is down. Return and dismount. Reload and inspect the saved kill in the same city.

## How to get to it (user POV)

In Singapore, choose **南岬飞行甲板** in the atlas, or choose **战机出击** on the title screen. In Hong Kong, choose **啟德跑道 · 飛行預覽** in the atlas.

Use **E** to board and **C** for the cockpit. Use **W** or the stick to take off. Hold **K** or **导弹** to track and fire. Use the interaction to return. Use it again after parking to leave the aircraft, then step backward with **S** or the stick until the boarding prompt disappears.

## Driving it with Playwright

Preconditions:

Run `npm run verify -- doctor tour01` on a session with both playable cities installed. Use a fresh profile for each flight.

Run `npm run verify -- drive tour01 flight` or select one entry.

- `npm run verify -- drive tour01 flight/carrier` boards 红隼 07 from the Singapore flight deck using keyboard input.
- `npm run verify -- drive tour01 flight/title` starts the same aircraft from **战机出击**.
- `npm run verify -- drive tour01 flight/preview` boards 红隼 12 from Kai Tak using keyboard input.
- `npm run verify -- drive tour01 flight/touch` boards at Kai Tak and flies using the stick and touch controls.

After cleanup run `npm run verify -- evidence tour01 flight`. Review `effects.flight` for one saved kill. Compare the parked, cockpit, airborne, returning, and dismounted frames. Check the pilot, instrument readability, out-the-window visibility, and the walk back off the aircraft. The cockpit still waits for the camera transition before capture. The dismount still follows a real walking input. Confirm that the other city's flight slot stays empty and that reload restores the current city's record.

For localization, use fresh `en`, `zh-CN` and `zh-TW` browser profiles in each city. Open the sortie with `[data-launch="sortie"]` or use the atlas stop ID, then observe the language of the interaction prompt, touch controls and live status. Capture the cockpit after its camera transition to inspect the panel lettering. Check that Kai Tak describes a runway and the Singapore deck describes a carrier.

Verify seat contact separately with `node test/sg-people-airframe.mjs`. It animates the actual controls in all three aircraft at 20, 30, 60 and 120 Hz and measures both palms and boot positions in the seat frame through the production avatar and walker. The lifecycle tests also board, switch aircraft, dismount and check pilot equipment and scene isolation.

Run `npm run test:plugins -- hong-kong flight` or use `singapore` to compare an isolated enabled build with flight disabled. Check the absence of the title entry, atlas stop, dispatch label, aircraft controls and network requests for flight modules or media in the desktop and touch traces.

## Gotchas

The proof covers the first patrol target. Run the plugin tests and survey replay to exercise all waves, launch pads, field landing, ejection, and terrain protection. These simulation results are separate from the browser proof.
