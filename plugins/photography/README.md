# City photography

Photography owns the viewfinder, consent for visitor portraits, landmark scoring, and photo book cards. It stores scores and thumbnails in its city-scoped save. The media service retains the full JPEG for downloads. The latest free shot, wildlife shots, and the best landmark and portrait prints use separate media keys.

## Configure a city

Enable photography in the city's plugin settings. A configuration with no landmarks provides the viewfinder and a free photo card. Supply a title and landmarks to build a local photo book. Each landmark defines its visible centre and size in metres and a suggested place to stand. Use `meter.mode: "curtain"` for a transparent subject such as falling water. The optional meter dimensions describe the area sampled on shutter release. For a curtain, `meter.margin` is the distance from the centre to the nearest edge of the curtain. An object closer than that edge blocks the view. Set the viewpoint's `y` for a spot on a particular floor, or use `maxY` to search for a suitable surface below that height.

A portrait pairs the visitor dialogue and framing marks in configuration with a matching rig from the optional `photo-art` layer. The rig supplies world positions, subject dimensions and pose animation. The plugin controls invitations, composition and rewards. The same layer can supply exhibit plates, bystander bounds and named scene light levels.

An observation ride owns its window print and declares its viewing profile. Add the profile to the city's photography configuration to allow regular landmark credit from that ride. Use a subject's profile settings to specify where the window makes it possible to aim. The score uses the full subject bounds to measure clipping, and takes depth in front of a transparent subject into account. An identifiable view can earn landmark credit through the window. A fuller, clearer composition scores higher. Previously earned scores and photographs remain in the book until a higher score replaces the print. The ride queries `camera.frame`, emits `camera.shutter` after its frame renders, and reads the result from `camera.caption`. The journal can query `photography.destination` for an authored viewpoint and `photography.record` for saved photographs. Pass `{summary:true}` to read scores and times without thumbnails.

A vehicle can open a camera from a seat by exposing a `ride` or `deck` platform with a finite `eyeHeight` in metres above the player origin and a signed `speed` in metres per second. Stop before shooting. The camera rejects movement faster than 0.5 m/s to tolerate very slow drift. The vehicle holds its position in `suspend()`. Closing the camera restores the seat and direction of view.

## Verify

Run `npm run test:plugin -- photography` to check scoring, portrait permissions, observation profiles, and save isolation without a city installation.

Use [the photography recipe](verification.md) for the hotel chandelier and the Rain Vortex from Forest Valley. When Skytrain is installed, use `plugins/skytrain/verification.md` for the window view. The train ride and the photo book retain their own prints.

For a portrait, open the photo book and choose **去取景** on **初见滨海湾**. Approach the pair, say hello, and accept the phone. Open the camera and try a shot too close to the pair. The viewfinder should ask you to step back. Include both visitors and the Merlion from the footprint marker. The first accepted shot should earn 105 coins. Close the viewfinder, reopen the photo book, and download the portrait. Repeat in the same profile to check that the first-shot reward stays earned.
