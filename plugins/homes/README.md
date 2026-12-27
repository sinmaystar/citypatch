# Walk-in homes

Enable with `{"enabled":true}` in the city's `plugins/homes.json` and place a public or private walk-in model with lamp anchors. The engine provides nearby streamed places and the model handles. This plugin finds the nearest indoor switch within 2.35 metres. Press E or tap the action to toggle it.

Each placement remembers lights by ID in this city's plugin save. Reusing a model on another street leaves the original switches alone. Keep placement and lamp IDs stable across art updates. Use `npm run test:plugin -- homes` for the rules, the [model guide](../../docs/blender.md) for authoring and the [production walk](verification.md) for the entrance and switches.
