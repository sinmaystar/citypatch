# Bicycle and motorcycle

Enable this plugin in a city's plugin settings. Add at least one `bike` or `moto` to the `vehicles` array in `cities/<city>/plugins/cycling.json`. Put each vehicle on dry, traversable ground with space beside the saddle. The atlas uses the stable vehicle ID for its `ride-N` marker.

Set `config.dispatch` to `true` to offer both vehicle types in the vehicle menu. **6** calls a motorcycle and **7** calls a bicycle. The plugin searches nearby ground for a parking spot and reuses the last summoned vehicle of each type. Cities can tune `mountDistance` and `mountHeight` in metres for their authored parking spaces. The defaults are 2.64 m and 1.24 m.

## Verify a ride

1. Start the city and open the atlas. Choose **自行车** or **摩托车**. Check that you arrive beside the parked vehicle. Singapore also offers **呼叫载具** and the **6** and **7** shortcuts.
2. Press **E**, or tap **互动** on touch. Check the seat pose, grip and foot placement before you move.
3. Hold **W**, or push the stick forwards. Steer with **A** and **D** or the stick. Check the speed, tilt, wheel spin and the bicycle's pedals. With enough room, hold **Shift** or **加速**.
4. Release the throttle and use **Space** or **刹车**. Check that the speed falls to zero. Use **E** or **下车** and walk away. If the surroundings block the exit, the prompt asks you to move into open space first.
5. Reopen the atlas and check the mileage in the saved summary. Reload the city and check it again. Start another city in the same profile and confirm its mileage belongs to rides taken there.

Run `npm run verify -- run cycling` for Singapore, Hong Kong and Quayside. See [the ride recipes](verification.md) for individual routes and evidence. For plugin behavior and build hooks use `npm run test:plugin -- cycling`. Those tests use the public interfaces with a controlled flat surface.

Each vehicle type keeps its own distance, completed trips and longest completed trip. Distance comes from movement through the world. Calling a vehicle, reaching it on foot or using a map arrival adds no riding distance.
