# Fish from a city shore

## Sub-features

Cast at a named shore, swap and jig lures, cancel without taking a catch, set the hook, manage line tension, photograph a landed fish, and release it. Reopen the collection after a reload and download the original print. A city switch in the same browser profile keeps the catch in the city where it was earned.

## How to get to it (user POV)

In Quayside, open the map and select 灯影外堤 or 西岸礁滩. You can also walk from 帆影堤岸 to 灯影外堤. In Singapore select 勿洛码头垂钓, and in Hong Kong select 维港海旁. Choose 抛竿, swap bait, jig, then cancel once. Cast again and wait for 咬钩. Lift the rod and alternate holding and releasing the reel to control tension. Take a picture when the net rises, then release the catch. Reload and reopen the map. Find 渔获图鉴 under the destinations or open 图鉴 from the map and download the original.

## Driving it with Playwright

Preconditions:

Use a fresh production verification session. Run `npm run verify -- doctor tour01 quayside`, `npm run verify -- doctor tour01 singapore`, and `npm run verify -- doctor tour01 hong-kong` for the cities installed in the edition. Run `npm run verify -- drive tour01 fishing` to exercise all installed entries.

- Run `npm run verify -- drive tour01 fishing/keyboard` to walk from 帆影堤岸 and cast using J, K and E.
- Run `npm run verify -- drive tour01 fishing/pointer` to click the Quayside shore prompt and 收竿 button, then work and land the fish with the left and right mouse buttons.
- Run `npm run verify -- drive tour01 fishing/touch` to fish the west reef using taps and held touch contacts.
- Run `npm run verify -- drive tour01 fishing/singapore-desktop` or `npm run verify -- drive tour01 fishing/singapore-touch` to cast from Bedok Jetty with keyboard or touch controls.
- Run `npm run verify -- drive tour01 fishing/hong-kong-desktop` or `npm run verify -- drive tour01 fishing/hong-kong-touch` to cast from Victoria Harbour with mouse or touch controls.

After cleanup run `npm run verify -- evidence tour01 fishing`. Read the jig, cancellation and release status in `report.json`, then inspect the cancellation, landing, walking and collection frames and the downloaded `catch.jpg`. Check the line tension trace, uncredited cancellation, restored walking controls, count, catch site, personal best and reward. In a build that includes both survey cities, the desktop routes also reopen the other city's empty fishing collection through the city chooser.

The desktop and touch catch entries above cover Simplified Chinese. Run the language entries to cast, swap lures, stop and reload without landing a fish.

- `npm run verify -- drive tour01 fishing/singapore-en`
- `npm run verify -- drive tour01 fishing/singapore-zh-tw`
- `npm run verify -- drive tour01 fishing/hong-kong-en`
- `npm run verify -- drive tour01 fishing/hong-kong-zh-tw`

Check the localized lure, gear-change prompt, restored walking prompt and the unchanged fishing record in the other city. The report includes the cast status captured immediately after the lure change and after reload. Inspect underwater depth and units on screen during a manual cast. A logged catch stores its coordinates, habitat and optional site ID. The collection resolves its displayed name in the current language.

## Gotchas

The fish, bite and force vary. On touch, watch for the new lure prompt and the reachable 逗饵 button before tapping. Looking up the button in a later frame can miss the jig window. The driver records the live accessible status before taking time to capture a screenshot. Seeing 抛竿 again also occurs after a missed bite, so require 已收竿 for cancellation and 已放流 for release. The first peck can be a feint. Release pressure before the line snaps. The net holds the fish in view until you choose 放流 or leave. Keep failed evidence as well as passes. The production routes cover the authored shores and Quayside's walking approach. Test fishing from the deck of a boat and physical touchscreen handling separately.

Run `npm run test:plugins -- hong-kong fishing` or `npm run test:plugins -- singapore fishing` to compare enabled, disabled, dangling and removed installations from the last local commit. The script drives both keyboard and touch, checks the compiled area and catch table, inspects network requests, and plays a surviving plugin. Inspect the Bedok pier frames in both editions. The disabled edition preserves the railings, lifesaving rings, paving, and diving. Fishing rods, tackle boxes, and anglers appear in the enabled edition.

Both texture resolutions belong in the build when sand and basalt are used. Check `compact` in the desktop and simulated iPhone request traces. Each must fetch exactly one size per scan. The desktop requests full size and the phone requests the small variant. Neither may fetch the other tier.

Read each edition’s `graph`, `water.consumers`, `water.graph` and `water.surfaces` alongside the player request trace. The hook camera and its close seabed must belong to this plugin alone. A remaining dive can still draw the shared water, shoals, sand and basalt. The additional Hong Kong `unclaimed` run disables the other users of the underwater model after removing fishing. In that edition the shared fish meshes, sand and basalt must disappear from both the build and the network while a walking stamp still works.
