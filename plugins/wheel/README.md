# Verify the observation wheel

Enable the plugin in the city settings. Supply a `wheel` scenery layer with the wheel's dimensions, platform transforms, cabin position, and angular pose. Put the venue name, guided views, and landmark coordinates in the plugin settings. The plugin adds a boarding destination to the atlas.

1. Open the atlas in a production session and choose **摩天轮登舱站**. Board from the ticket hall with E or the interaction button.
2. Press Q to speed up boarding. Watch the avatar approach the cabin and the doors close. Check the level horizon and the cabin number.
3. Press the right arrow key four times, with one second between sections. Check the height and look across the bay. Use WASD or the touch stick to walk around the bench.
4. Press F or **地标** to show landmarks. Press C or **界面** to hide the ride HUD.
5. Press J or **拍照** in the cabin. Open the collection after exiting and download the cabin photograph. Reload the same profile and open the same print.
6. Press E or **返回** to return to the lobby. Check that the exit fade clears, the avatar is visible and can walk, and the ride controls disappear. Repeat from the upper platform.

Run the plugin and the Singapore model and collision tests with:

```sh
npm run test:plugin -- wheel test/sg-build-wheel.mjs
```

The geometry test checks the boarding corridor, door activation, camera pose, all four rates, section changes, and a full rotation. The plugin test checks photo persistence, touch labels, and the session boundary against SDK doubles. Keep those results separate from production browser proof. Follow the [verification controller](../../.agents/skills/verify-citypatch/SKILL.md) for production proof.

Run `npm run verify -- run wheel` for the [production player journeys](verification.md).
