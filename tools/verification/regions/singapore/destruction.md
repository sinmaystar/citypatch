# Destructible streets in Singapore

## Sub-features

- `street` uses the Simplified Chinese keyboard controls at Jalan Molek.
- `collapse` continues the same attack with a grenade and tank rounds, then returns on foot to the rubble.
- `keyboard` repeats the route in English at a second desktop resolution.
- `touch` uses the Traditional Chinese action deck, equipment selector and movement stick in landscape.
- `bombing` dispatches the Singapore VTOL from the Padang in Simplified Chinese, bombs the North Bridge Road corridor and buildings with impact camera tracking, returns to the carrier and revisits the persistent craters and damage on foot.
- `fixtures` uses English controls and the weather menu at North Bridge Road to compare daytime and night-time street lamps, signs and street trees before and after tank destruction.
- `crater-traffic` tests Simplified Chinese driving over a shallow grenade crater, blasting a deep tank crater on North Bridge Road and observing oncoming traffic halting and pedestrians avoiding the pit.
- `chain-melee` uses Traditional Chinese controls at Jalan Molek to shatter a ground-floor window with melee, park a car beside the facade and trigger chain collapse across neighbouring blocks.

## How to get to it (user POV)

Open the Singapore map and search for `1.3115176,103.8827559`. Travel to the result and face the low building across the pavement. Leave the view centered. Equip the Shortfin with B, hold K to aim and fire once with J. Release K. Switch to the Peregrine with 2 and fire again. On touch, tap the sight button before and after the first shot. Use the kit selector to change weapons. The first round marks the sill and the second opens the wall. A low shot from the hip can leave too little headroom. Stow with E or the corresponding deck button.

Travel to `1.3216957,103.8180915` and back to the first address. The same opening should be visible. The sight is over the right shoulder. Turn slightly right to line up the player with the centre of the gap, then walk through using W or the movement stick. Reload the page and return to the first address. A fresh session starts with the wall intact.

For `collapse`, return to the first address after stowing the rifle. Press B again, aim left of the hole at the adjacent ground-floor window and throw a grenade with G. Stow the weapon and travel to `1.3113910,103.8827559`. Call a tank with 9. Wait for the drive prompt and climb in with E. Turn the turret north using the middle mouse button. Fire J low to the right of the opening. When the gun is ready, shoot the remaining low wall to its left. Watch the upper floors come down, exit the tank and visit the park. Return to the same street and walk between the fallen slabs.

## Driving it with Playwright

Preconditions:

- Install Singapore and enable the combat plugin in that city.
- Enable the tank plugin for `collapse`. Confirm installed entries with `npm run verify -- list`.

Run `npm run verify -- run destruction`. In an existing session, use `npm run verify -- drive tour01 destruction` for all installed routes or select a single entry.

- `npm run verify -- drive tour01 destruction/street`
- `npm run verify -- drive tour01 destruction/collapse`
- `npm run verify -- drive tour01 destruction/keyboard`
- `npm run verify -- drive tour01 destruction/touch`
- `npm run verify -- drive tour01 destruction/bombing`
- `npm run verify -- drive tour01 destruction/fixtures`
- `npm run verify -- drive tour01 destruction/crater-traffic`
- `npm run verify -- drive tour01 destruction/chain-melee`

After cleanup run `npm run verify -- evidence tour01 destruction`.

Set `CITYPATCH_MOTION=1` to retain composited browser frames during the shots. The collapse route records both shells through the landing. Other entries record the window and the first breach. Each frame checks that the upper storeys stay visible when the ground floor opens. Review the frames in `motion/` and check their timestamps in the report. Capture adds overhead on software WebGL. Run timing samples separately with capture off.

## Gotchas

Keep the default camera behind the player. The driver compares the lower wall at the center of three unarmed frames with matching sight lines. Inspect the window, the edges of the hole and the ceiling in the interior frame as well. The two map distances in `effects.passage` should put the player between the front and rear walls. Reaching the edge of the opening is insufficient. Verify that neither driving progress nor the other city's profile changes. Flight in Hong Kong has no ordnance in the standard edition.

The tank route measures how much of the upper facade gives way to daylight from the same unarmed viewpoint. Use the default daylight and 1280 × 720 viewport for this route. Check both reload cues, the surviving blocks beside the collapse, the debris on return and the walking space between slabs.
