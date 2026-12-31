# Building lifts

The city configures each lift's venue, floor names, prompts, and landing coordinates and orientation. For a fixed prompt, set `button` at each stop. For a changing destination, give the bank a localized `name` and omit the buttons. Each authored stop needs its door coordinates as well as the player’s arrival point. To include buildings with surveyed lift shafts, use the optional `lift-landings` scenery layer together with `config.layer` for its venue, labels and camera pitch. Omit both for a standalone authored building. The same timed trip runs in either direction. Banks with more than two stops offer a floor-selection action. The plugin moves the avatar during the closed-door portion of the trip and releases controls when the doors reopen.

Run `npm run test:plugin -- lifts` for the simulated trip, cooldown and destination checks. For visual and input proof, use the repository's production verification procedure. In Singapore visit lift 7 at the National Library. Take it to The Pod and back. Check the floor panel and arrival prompt, then walk out of the landing. At a Pinnacle tower landing use R or **换层**, confirm that it changes the destination and ride to the selected floor.

Run `npm run verify -- run lifts` for the [production player journeys](verification.md).

The optional layer can supply surveyed sliding leaves, escalator profiles and travelator lanes alongside the stops. The physics hook only carries grounded pedestrians, checks height and phase, and passes a one-frame sole offset to the walker. A passenger may stand, climb against the belt or walk off the comb plate. The static structure, stairs, guard rails and public passage belong to the city. Removing this plugin leaves the passage walkable with stationary treads and closed doors.
