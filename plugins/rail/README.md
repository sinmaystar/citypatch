# Ride the city railway

Use **地铁线路** in the atlas to see the stations and preview an itinerary. Choose **乘地铁** to follow it. On the street, look for the **进站** prompt beside the station entrance.

Press E or the touch interaction button to enter, wait, board, and disembark. Use WASD or the touch stick to move inside the train. Press Space to sit or stand on board, or to leave the station from the platform. Use V to change direction and F to change train service where the controls appear. Use R to switch lines at an interchange or to select another exit at a station with a choice of exits. Touch play shows the same actions as labeled buttons.

## Configure a city

Enable `rail` in the city's plugin settings. Supply a layer named `rail` with alignment samplers, station frames, gates and the `halfLength` of each walkable platform in metres. The plugin resolves entry and boarding by position and elevation. Mark duplicate gates `shared` and interchanges that use another station’s deck `inner`. The layer may supply a figure factory for station and carriage crowds and a station lighting control for local scenery. The alignment provides route chainage and tunnel spans. Each station names its transfer peer by code. A station can supply `signMounts` with world position,
yaw, width, height, direction and camera layer. The plugin draws a departure board at each mount from
the active train service. The city can keep its fixed station name, exit markers and architecture. The plugin runs trains, places riders, and plans journeys from this data.

Set `branches` only for lines with overlapping circular and end-to-end services. Each entry identifies the first loop station and the final branch station. The first loop station must sit at the alignment’s mapped loop start. Use `exits` to list gate references that the player can select at a station. The entry gate determines the initial selection.

The rail save contains completed rides, metres traveled during those rides, and the last station. Platform transfers and distance skipped by **到下一站** do not add metres. The SDK scopes the record to the current city and plugin.

Singapore keeps its track and station architecture with the survey. The rolling stock, screen doors, cabin displays, and sounds load with the plugin. Blender's `cities/singapore/art/sg-rail/build.py` writes the city and plugin mesh bundles from the same source.

## Verify an edit

Run `npm run test:plugin -- rail` for SDK lifecycle, ride progress, touch exit selection, and atlas guidance. Run `node test/sg-rail.mjs` for Singapore survey geometry, interchange coverage, branch service changes, and smooth arrival at 60 Hz. These commands use simulations.

For production play, launch a clean build and check its ownership with the [verification controller](../../.agents/skills/verify-citypatch/SKILL.md). In a fresh profile, open **地铁线路** and choose two stations on different lines. Check the colored route and transfer directions. Navigate to the entry, board, watch the distance and door state change, and disembark. Transfer and leave through a station exit. Check that the street camera and controls return. Repeat using touch controls, then reload the same profile and inspect the stored ride through the SDK record. Keep production input evidence separate from simulations.

Run `npm run verify -- run rail` for the [production player journeys](verification.md).
