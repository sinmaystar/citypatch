# City journal

Press Shift+M during play, or open **城市行程** from the map, controls guide, or collection. Choose a route and a stop. **在地图上看** previews the stop. **导航到这里** follows it without moving the player. **快速抵达** moves the player to the same arrival point. Open the journal again and choose **结束引导** to cancel the route.

Complete every stop to download a 2048 × 1360 JPEG postcard. It combines the route cover with contact prints from the photography collection. The gallery keeps the camera originals.

## Configure a city

1. Add `cities/<id>/plugins/journal.json` and enable the plugin. Set `config.walks` using [the schema](schema.json).
2. Give each route and stop a stable ID. For a stop, supply an authored arrival `point` or a registered photography subject in `photo`. When both are present, the route uses the supplied point and the postcard uses the photo.
3. Set each stop's public `progress.topic`, such as `photography.record`. Use a field path and one of the record tests, or declare a distance or height threshold for a travel mode. A stop needs a public record provider to appear in the journal. Only stops offered in the installed edition count toward the stamp. If a selected provider is temporarily unavailable, that stop still counts. A shortened route uses the localized short itinerary heading.
4. For an illustrated route, put `<cover>.jpg` in `cities/<id>/design/trips/`. List its basename in `cover`. Use `align: "top"` if the crop needs to keep the top of the image. The cover files load when the player opens the journal. Routes without a cover use the same layout with a plain background.
5. Set optional keyboard and touch hints on the stop when entering the activity needs a specific input. For a hint that refers to an optional touch menu, list its owners under `touchRequires`. An edition without that menu keeps the stop and the ordinary nearby interaction hint.

The journal listens to `travel.distance` for metres actually travelled and `travel.ride` to flush partial distance. Ride totals never add a second copy of the same metres. `travel.height` can earn an altitude stamp. The journal owns route focus, distance, height and a set of earned stop keys for each finished route in its city-scoped save. Keep keys stable across languages and give a replacement task a new key. Changing the enabled activities cannot award the missing stops. Activity progress and photographs stay in the providers' saves.

## Verify

Run `npm run test:plugin -- journal test/sg-mileage.mjs` for progress, navigation, disabled providers and Singapore's configured thresholds. The plugin tests use SDK doubles and run without a city pack. The mileage test needs Singapore and simulates seven frame rates.

Use [the journal recipe](verification.md) for keyboard and touch verification of its entries, guidance, airport ride, and saved stamps. When changing route completion, finish every stop and inspect the downloaded postcard JPEG. Check the activity recipes when changing their published record or travel events.
