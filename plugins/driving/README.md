# City driving

Driving owns vehicle sessions, street deliveries, the garage, parking challenges, sound state, and the driver's camera. Use Shift+8 to open the garage and 8 to call the favourite. Enter a nearby car with E. Drive with W, A, S, and D. Use Space to brake, Q to apply the handbrake, and F or V to change the view. Hold K for the rear view, J for the horn, and Shift for boost.

On touch, use the vehicle sheet and tap Use to board. Use the left stick to steer, push it forward to accelerate, or pull it back to reverse. You can also hold the right **Throttle** pedal while steering. Use the wider **Brake** pedal to stop. **Handbrake** and **Boost** sit above the pedals. Hold **Rear view** above the stick to look back, then release it to return. Tap **View** in the toolbar to cycle cameras. Tap **Get out** in the upper left to leave the car.

## City settings

Enable the plugin in the city's plugin directory. In the `vehicles` array in `cities/<city>/plugins/driving.json`, set `kind` to `car`, supply the location and heading, and set `fleet` to a model ID. Use `strait` for the locally built open-top utility vehicle. It can be driven from the map and has no repaint or delivery variant. The garage includes the road models in the city's placements. For a site with only a Strait, the delivery desk starts with `altis`. Use `config.fleet` to add selected models, or set it to `"all"` to include the full surveyed catalogue. Use `config.platePrefix` to choose the fictional plate prefix.

Set `config.driverSide` to `"left"` for a left-hand-drive road fleet. The default is `"right"`. The setting applies to placed, delivered and borrowed road cars and their garage previews. The open-top Strait keeps its own right-hand-drive rig. Road traffic rules belong to the city.

Model assets are packed for the edition at build time. The same loader supports individual model archives and the full catalogue. The plugin decodes its own archive and does not share live geometry-loader state with city traffic.

A city can declare parking bays under `sites`. Add an ID, name, position, heading, width, and length in metres. Position the bay over a marked space with room to manoeuvre. A city with a large mapped parking inventory can also supply the optional `driving-scene` geometry layer. Use that layer to return bay coordinates, parked surface information, shelter, and local light or contact-shadow art. For a non-fixed slot, `variant` can supply a non-negative model index into the local pool. The index wraps at the pool length. The size checks and compact-car fallback still apply. An optional `gates()` can return a list of entrances with a stable `id`, `x`, `z`, `yaw`, number of `spaces` and optional `name` and `code`. Driving creates the destination identifiers, labels, search aliases and zoomed-in pins. The scenery can keep its physical markings when driving is disabled.

The save slot stores the favourite, saved paint, best score per bay, and completed trip mileage. Short inputs, model poses, and camera state belong to the current session.

## Verify the player journey

- Run `npm run test:plugin -- driving` for the lifecycle, steering, independent saves, park geometry, and dispatch contracts.
- Run `npm run verify -- run driving` to exercise Singapore, Hong Kong and Xi’an in a production build. Compare the saved model and distance against live status. Inspect the driver's hands and mirrors, booking and exit clearance, and the saved paint in the reopened garage.
- For a parking change, drive to an empty marked bay. Stop square to it after moving more than one car length. Check the alignment guide and scored result. Leave and reload. Offer a car from an occupied bay when testing borrowing, then verify the parked mesh and its collision leave that bay on entry.
