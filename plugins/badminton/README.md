# Play badminton singles

1. Open the atlas and find a badminton court. In Quayside, choose 海风羽球场. Walk onto the court until **羽毛球 · 单打** appears.
2. Press E or tap the entry control. Check the two players, shuttle, service marker, and scorecard. Press F or tap the movement mode control to switch automatic positioning off or back on. Use WASD or the touch movement control to move and aim.
3. Use J, the left mouse button, or **长发** to start a rally. Use K, the right mouse button, or **短发** for a short serve. During a rally, use the same controls for a clear or drop. Use Space or **扣杀** to smash. Use the projected marker to time the return.
4. Finish the match to record the score and longest rally. Press E or tap **退场** and check that you can walk away from your original position. Reload to check the completed match record.

Run `npm run test:plugin -- badminton` to drive service, scoring, and exit with a contract double. It checks the projected markers with a Three.js camera in a portrait viewport. For production browser evidence, use `npm run verify -- run badminton` and follow the [activities recipe](verification.md).

To enable the plugin in a city pack, provide a badminton court and enable `badminton` in the city's plugin settings. See the [activity guide](../../docs/activities.md).

An optional `courtside` layer can bind a `follow(read)` callback. During a rally `read()` returns measured court bounds, the world position of the ball or shuttle, and elapsed reaction time in seconds. It returns no value outside a match. The layer manages its own seats, expressions, motion and cleanup.
