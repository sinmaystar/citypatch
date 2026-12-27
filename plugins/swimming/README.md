# Swimming

Enable `swimming` in a city with the water capability. Walk into open water and use the ordinary movement controls. Hold Shift or the touch Sprint button to pick up speed. Turn back and step ashore to resume walking.

List timed lanes in `config.basins` when a city has pools for racing. Each lane needs an ID, local display name, axis, and first-finish reward. Supply the geometry in the optional `pool-basins` scenery layer or include `origin`, `water`, `rotationY`, and `sections` in the basin record. A section contains the longitudinal position and its left and right limits in metres. Use increasing section positions. The city's collision and scenery supply the basin and water level. Omit `basins` for untimed swimming.

Approach either timed wall and press E or tap Interact. Time starts off the wall. Reach the opposite end to finish. Cancel with E or Cancel Swim. Leaving the pool ends the attempt. Return to either end after a reload to see that city's saved personal best.

The plugin registers its stroke and optional outfit with `avatar.locomotion`. Only its own movement hook can select the registered poses. It reads named hand and foot anchors for pool spray. City water art can receive world-space ripple impulses and expose its lighting through the optional layer. The `buoyancy(x,z)` hook advertises water support even to a boat approaching the shore. The movement hook supplies the pace, pose and distance mode in deep water. Without it, the pool remains visible and pedestrians stop at the bank. A deep landing restores the last supported point without reporting the recovery as travel.

Run `npm run test:plugin -- swimming` for controls, scoring, save, scope and shoreline tests. See [the player verification recipe](verification.md) for production routes and edition checks.
