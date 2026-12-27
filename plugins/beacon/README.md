# Harbour lights · 港湾引灯 · 港灣引燈

Walk to the striped brass lantern on the waterfront. Turn the mirrors on a pocket chart until the beam passes through each diamond buoy and reaches the ferry. A successful signal adds a glowing band to the physical lantern. Try to solve each chart with fewer turns.

## Add a shore

This package needs a flat, clear approach on foot. Enable it in one city with a JSON setting like this, using measured local coordinates.

```json
{
  "enabled": true,
  "config": {"reflect": true},
  "sites": [
    {"id": "signal", "name": "Harbour lights", "x": 12, "y": 0, "z": 8, "yaw": 0}
  ]
}
```

The site marks where the player stands. The lamp is 1.48 m forward and 0.74 m to the right. Leave at least 0.27 m around its base and room for a visitor to walk past. The build and runtime share the same solid in [stand.js](stand.js). A missing elevation, empty site list or mismatched ground fails the build. Look at the actual camera approach to check overhead structures or distant obstructions.

Supply the name at `sites.signal.name` in all three city catalogs for this plugin. Set `reflect` to flip every chart north to south. This swaps the mirror slopes as well, so both configurations admit the same minimum turn counts. No map name or geographic condition is embedded in the game.

## Rules and records

The three hand-authored charts occupy seven columns and five rows. Coordinates in the accessible description start at one in the top left. A slash redirects an incoming eastward beam north. A backslash sends it south. Each buoy counts once, even if the light crosses it twice. A ray may return to a mirror from a different direction. Chart two demonstrates why the first encounter with the ship can be premature.

Choose a mirror with A and D or the arrow keys. Press J or Space to turn it. A direct tap or mouse click rotates a mirror in place. Dragging away cancels. R restarts a chart. After a win, J advances. Leave with E or Escape. A phone has dedicated controls for every step.

The save document contains a three-element `best` array in chart order. Zero marks an unsolved chart. Each successful write lights the corresponding band on the 3D stand. A failed write keeps the solved board open and offers another attempt. Leaving discards an unfinished chart. Reopening starts at the first unsolved chart, returning to the first after the whole log is filled. The plugin has no wallet transactions, shared events or other plugin dependencies. Geometry, charts, light and short effects are created locally in code.

## Verify

Run `npm run test:plugin -- beacon` for exhaustive chart solutions, interrupted play, failed saves, replays and footprint checks. Use the [production recipe](verification.md) for keyboard, mouse, touch, same-profile city isolation, independent installations and removal checks. The touch route uses the visible gold highlight on the first chart. Update the pixel target if the highlight colour changes.
