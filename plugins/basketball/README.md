# Play a basketball drill

1. Open the atlas and find a basketball court. In Quayside, choose 榕树篮球场. Walk onto the court until **篮球 · 半场** appears.
2. Press E or tap the entry control. The player starts in free shooting with the court camera and a scorecard.
3. Press F twice or tap the mode control twice to reach **五点投篮**. Hold J, the left mouse button, or **投篮**. Release in the green section of the shot meter. Take three shots at each of the five stations.
4. Check the results after the fifteenth attempt. A new court record shows the score and its coin award.
5. Press E or tap **退场**. Check that you are back at the spot where you entered and can walk away. Reload to check the recorded drill and coin balance.

Press F once from free shooting for an eleven-point duel. Use WASD or the touch movement control to move. Use Shift to sprint, K or the right mouse button to change hands or steal, Space to jump for blocks and rebounds, and R to switch between camera views. On touch, use the buttons displayed for the current phase.

Run `npm run test:plugin -- basketball` to drive a raised court and complete the drill with a contract double. It checks the projected floor ring with a Three.js camera and checks the saved record and reward. For production browser evidence, use `npm run verify -- run basketball` and follow the [activities recipe](verification.md).

To enable the plugin in a city pack, provide a basketball court and enable `basketball` in the city's plugin settings. See the [activity guide](../../docs/activities.md).

An optional `courtside` layer can bind a `follow(read)` callback. During a rally `read()` returns measured court bounds, the world position of the ball or shuttle, and elapsed reaction time in seconds. It returns no value outside a match. The layer manages its own seats, expressions, motion and cleanup.
