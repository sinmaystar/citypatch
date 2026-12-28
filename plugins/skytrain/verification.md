# Ride the Changi Airport Skytrain

## Sub-features

Travel from Terminal 3 to Terminal 2, photograph the Rain Vortex, and return to Terminal 3. Reload and open the same print.

## How to get to it (user POV)

Choose **Changi Airport Terminal 3 · Level 2 · Skytrain** in the atlas. Press E or use the interaction control to board. Set the speed and select the window view with Q and F, or their labeled touch controls. Take a photograph when the Rain Vortex photo cue appears. If cruising at 3×, press Q or tap **Speed** once more while the Rain Vortex cue is visible after saving the print. At 6×, leave the speed unchanged. Stay aboard until Terminal 2, then board in the reverse direction and use E or **Skip** to return.

## Driving it with Playwright

Preconditions:

- Install Singapore and enable the skytrain plugin. Start with an empty browser profile.
- Run `npm run verify -- doctor tour01 singapore` for the named session.

Run `npm run verify -- run skytrain`. The ride driver covers `en-keyboard`, `en-touch`, `zh-cn-keyboard`, `zh-cn-touch`, `zh-tw-keyboard`, and `zh-tw-touch`. Compare both terminal prompts, the moving cabin and the waterfall print. Verify the visible collection after reloading. Check the recorded distance accrued during the outbound trip.

Use `npm run verify -- drive tour01 skytrain` to drive all entries in the named session. Use the following commands to run individual entries.

- `npm run verify -- drive tour01 skytrain/en-keyboard`
- `npm run verify -- drive tour01 skytrain/en-touch`
- `npm run verify -- drive tour01 skytrain/zh-cn-keyboard`
- `npm run verify -- drive tour01 skytrain/zh-cn-touch`
- `npm run verify -- drive tour01 skytrain/zh-tw-keyboard`
- `npm run verify -- drive tour01 skytrain/zh-tw-touch`
- `npm run verify -- drive tour01 skytrain/climate-keyboard`
- `npm run verify -- drive tour01 skytrain/climate-touch`

The climate journeys board in daylight and open the weather menu from the moving train. Set a squall at 23:59. Confirm the cabin remains active when the menu closes, then use **Skip** to return to the terminal. Compare the cabin and terminal frames. The report records the stored time and weather. Use a WebGL renderer with hardware acceleration to inspect the cabin bounce in the post-processing pass.

After cleanup, run `npm run verify -- evidence tour01 skytrain` to review whole-feature coverage.

## Gotchas

The outbound leg runs through the waterfall rather than using a section shortcut. On software renderers, select 6× cruise with two presses of Q or two taps of Speed before the approach. The train automatically slows at the waterfall. Wait for the photo cue, then shoot before the waterfall leaves the window. The return leg uses the player's built-in skip. The touch journey uses Chromium emulation.

Run `npm run test:plugins -- singapore skytrain` from a committed checkout to compare enabled and disabled production builds. The driver visits the Terminal 3 hall, the Rain Vortex, and the Canopy Bridge with keyboard and touch. It checks that the ride entry, optional light receiver and Skytrain code and art requests are absent. It captures the waterfall in daylight and in rain at 23:59, then records the physical guideway from the bridge.

Run `node test/sg-build-audio.mjs` for the separate Offline Web Audio proof. Its WAV and JSON files in `test/output/sound/` cover the stereo waterfall without a motor, the plugin's cabin bed, the motor pitch at two speeds, and the fade on pause.

For a stock-art change, launch Blender with `--factory-startup`. The Skytrain study script opens an editable cabin, renders three matched views, and accepts `--refresh` to write only the four optional packed coach meshes.

```sh
blender -b --factory-startup -t 6 --python-exit-code 1   -P cities/singapore/art/sg-resort/skytrain_study.py -- --refresh
```

Retain the studio renders under `test/sg-build-output/resort/`. In a production visit, use the Jewel Canopy Bridge atlas stop, switch to first person and capture adjacent frames of the nose, roof and guideway as the train passes Rain Vortex. Board at Terminal 3 and check the carry-on, folded map held by a seated traveller and the view through the side glass. Capture the view as the train enters and leaves the waterfall window. Compare still frames with the same camera and daylight before and after an art change, then run the keyboard, touch and disabled-edition journeys separately.
