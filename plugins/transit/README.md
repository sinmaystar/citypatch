# Ride a ferry

Open the atlas and search for **鱼尾狮公园** or **滨海南码头** in Singapore. In Hong Kong, choose **尖沙咀码头** or **中环码头** under the Victoria Harbour ferry. Use the ferry listing to arrive at its boarding area.

Press E or tap the interaction button when you see **候船** or **搭乘**. A boat boards you automatically after it ties up. Press the same control while you wait to cancel. Look around from the deck by dragging or using the arrow keys. Press E or tap **到站** underway to advance to the next stop. If you ride the full leg, press E or tap **下船** after the boat docks.

The ferry returns you to the boarding area at the arrival pier. Reopen the atlas after reloading to check the crossing count. Each city keeps its own count.

## Add an authored service

Enable `transit` in your city's plugin settings. Add the route to `config.routes` in the city's `plugins/transit.json`. List the channel points in sailing order with the first berth at index zero. Use an open-water hull centre for each berth and a separate dry arrival point for each pier. Give the route and each stop a stable ID. See the example in `cities/hong-kong/plugins/transit.json` for two surveyed piers and a two-boat loop.

Run `npm run check:cities`. The map check samples both sides of the hull along the loop and checks clearance at the piers. To disable the service, set `enabled` to `false` and rebuild. The atlas and pier interaction should disappear.

Use `config.moorings` for stationary ships, `config.routes` for both passenger and background services. A reviewed harbour layer supplies only model geometry and guest appearance. Mark an already modelled stop with `builtIn: true` to avoid adding a second deck. The plugin runs vessel motion, wake timing, boarding, observation, collisions, exits, and crossing history for both chart sources. See `cities/singapore/layers/harbour.js` for terminal art, and that city's `plugins/transit.json` for its service chart.

## Verify a change

Run `npm run test:plugin -- transit` for the crossing, contact, and surveyed Hong Kong contracts. Where the Singapore package is installed, run `node test/sg-marine.mjs` to exercise six surveyed boarding areas and scan eight sailing loops.

For player proof, follow [Verify CityPatch](../../.agents/skills/verify-citypatch/SKILL.md) to build and open an isolated production session. On both routes use the map and the live boarding controls. Capture the pier, waiting or boarding prompt, moving deck with a readable next stop, and restored on-foot controls at the arrival pier. Check the saved count after reloading. Repeat with touch controls and inspect the requests from a build with transit disabled.
