# Stamp walks

Enable with `{"enabled":true}` in the city's `plugins/trail.json`. Place named stops in `map.json` and translate them with the city. A player can arrive on foot or use a map stop. Press E or tap the action within 2.25 metres to collect a stamp. The atlas marks the visit. Each new stamp pays 10 coins and the last pays 50.

Stamps use stop IDs. Reordering a walk, changing language or temporarily taking a stop out of the map preserves visits. Use a new ID when replacing a place. Test with `npm run test:plugin -- trail` and follow the [production walk](verification.md).
