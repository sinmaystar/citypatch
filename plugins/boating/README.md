# Boating

Open the atlas and choose **快艇** to visit a berth. Press **E** or tap the interaction button to board. Steer with **W A S D** or the stick. Use **Space** to brake, **Shift** to boost, and **E** or **离开快艇** to leave. The hull coasts after you step off. If both sides are blocked, move the boat and try again. In a city without a water gait, a berth appears only when there is a dry or wadeable landing beside the hull. Steer up to the bank before leaving.

Where dispatch is enabled, press **0** or choose **快艇** in **呼叫载具** near open water. You can cast from a stopped boat or dive from a slow boat when the city enables those plugins. Diving releases the boat. Closing a fishing session returns control to the helm.

Enable `boating` in your city and add a `kind: "boat"` row to the `vehicles` array in `cities/<city>/plugins/boating.json` at each berth. Point each hull into clear water. Put a dry approach within boarding range when the shoreline permits. The venue must provide water. Set `dispatch` to offer boat calls. Set `registrationPrefix` and `sternLabel` to supply local hull markings. The defaults are `CP` and `R E E F    1 8`.

The original Reef hull and outboard meshes are in `models/hull-mesh.js`. Regenerate them with `blender -b --factory-startup --disable-autoexec -P test/sg-people-motors.py` from the checkout root.

Run `npm run test:plugin -- boating` for controls, hull contact, dismount, deck transfers, and water effects. Use the [production routes](verification.md) for browser proof.
