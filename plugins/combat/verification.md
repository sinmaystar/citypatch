# Ground tactics

## Sub-features

Equipment selection, firing and reload, restoring walking controls, the offshore relay station and free-roam damage to pedestrians and vehicles.

## How to get to it (user POV)

Start at the Bell Tower roundabout in Xi’an or on the Singapore waterfront. Press B or tap 取出装备 to equip the carbine. Fire with the left mouse button or the 射击 touch control. Check the round count, reload, switch to the rifle with 2 or 换装 → 狙击枪. Hold K and Z to aim low on a keyboard. On touch, tap 瞄准 once, hold 屏息 to steady the lens and fire a shot. Release the keys or tap 收镜, roll with Q or 翻滚, then select the blade and strike. Switch to unarmed and kick, then stow the gear. Look for restoration of normal walking controls and removal of the touch fire button.

In Singapore, open the map, select 17 号演训场 and arrive on the offshore deck. Check the three relay objectives and return to the waterfront via the map. On the deck the player can damage the relays or use E to disable them from close range. After closing them, the tower offers 回收演训记录. Reopening the city restores completed runs and the best time.

## Driving it with Playwright

Preconditions:

Use a fresh profile in the city under test. Run `npm run verify -- doctor tour01`. Run `npm run verify -- drive tour01 combat` or select an entry.

- Run `npm run verify -- drive tour01 combat/keyboard` for the carbine, reload, rifle sight, evasion, blade strike, and unarmed kick with key and mouse events.
- Run `npm run verify -- drive tour01 combat/touch` for the same flow and removal of the touch controls after exiting.
- Run `npm run verify -- drive tour01 combat/compact` for English at 320 × 568. Check that the scope readouts, health, rounds and action centres stay clear of fingers.
- Run `npm run verify -- drive tour01 combat/landscape` for Traditional Chinese at 844 × 390. Inspect the 4× and 6× glass, then check the return to walking.
- Run `npm run verify -- drive tour01 combat/station` for the authored station arrival, objectives and return. The first arrival can encounter roaming guards.
- Run `npm run verify -- drive tour01 combat/xian-keyboard` or `npm run verify -- drive tour01 combat/xian-touch` for practice on foot without the offshore base. Stow the gear, reload and check walking, money, food stamps and training progress. The Simplified Chinese keyboard route also opens Singapore in the same profile when installed.
- Repeat with `npm run verify -- drive tour01 combat/xian-en-keyboard`, `npm run verify -- drive tour01 combat/xian-en-touch`, `npm run verify -- drive tour01 combat/xian-zh-tw-keyboard` and `npm run verify -- drive tour01 combat/xian-zh-tw-touch` for the other two languages.

After cleanup run `npm run verify -- evidence tour01 combat`.

Run `npm run verify -- drive tour01 combat/street` in Singapore with driving enabled.
Use a fresh keyboard profile. At Merlion Park, equip the rifle, aim at the person
posing near the bicycle and fire. Check the hit announcement, the fall and the
other visitors' reactions. Stow the rifle. Travel to the Hyundai IONIQ 5,
draw the carbine and fire into the body until it catches fire. Wait for the
explosion, stow the weapon and check the wreck. The driving prompt must be gone.
Inspect the before and after frames as well as the live status in the report.

## Gotchas

Run `npm run test:plugin -- combat` for isolated combat logic with Three.js poses and real collision shapes. These checks cover projectile cover, timed parries, the rifle lens, grenades, tank shell timing, objectives and the saved run. The rig checks also measure opponent scale, visible detail at distance and foot clearance after knockdowns from four directions. They use a test range and do not establish full offshore completion through player inputs.

Keep the screenshots, accessible text and request logs produced by the verification controller. Check the rifle geometry and the deck beneath the player. Report tower completion and tank targeting separately when those routes receive real input coverage.

Run `npm run test:plugins -- singapore combat` and `npm run test:plugins -- xian combat` against a local commit. The Singapore exercise also disables dependent tank combat. Press B while walking and check that the loadout cannot open, the touch button is gone and weapon rig assets were never requested.
