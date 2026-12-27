# Cargo Shuffle · 码头移箱 · 碼頭移箱

Find the yellow tabletop crane in the atlas at Merlion Park or Tsim Sha Tsui. The two ports have different shifts, sky colours and puzzles. Each shift has three loads. Sort the boxes in as few moves as possible.

## Play

From the left, the marked bays take circles, triangles and diamonds. Use the spare bay for temporary stacks. Any bay can hold up to three boxes, including mixed loads. Only the top box can move. To finish, match every symbol to its bay and empty the spare. On the first load try moving the top box on the left to the spare, then find the circle that belongs in its place.

| Action | Keyboard | Touch or mouse |
| --- | --- | --- |
| Start or leave | E | Use or Exit on touch |
| Select a bay | A and D or left and right arrows | Left and Right on touch |
| Lift or drop | J or Space | Tap or click a bay, or use Lift and Drop on touch |
| Cancel a lift | K | Undo or drop back on the original stack |
| Reverse the last transfer | K | Undo on touch |
| Replay the current load | R | Reset on touch |
| Continue after a win | J | Next or Replay on touch |

Escape also leaves. A drop on a full stack keeps the box on the hook. The move counter advances on a completed transfer. Undo removes that transfer. You can finish above the target, then reset the load to try for a better count.

## Installation and records

Enable `cargo` with a `config.shift` of `dawn` or `dusk` and at least one site. Provide an ID, translated name, x, z, ground height y and viewing yaw. Place the landing on a flat promenade with a clear sightline. The cabinet sits 1.45 m ahead and 1.05 m to the right. The build and runtime use the [same footprint](plinth.js). Allow space for the camera and for walking past. Translate each `sites.<id>.name` in the three city catalogs for this plugin. Choose coordinates away from other offers and the starting prompt.

Only successful loads write the city-local document `{shift, best: [first, second, third]}`. Zero denotes an unfinished load. Each saved load lights one window on the cabinet. A failed write keeps the solved board open for retry. If the record changed in another tab, reload before trying again. A visit starts with the first unfinished load, or the first after completing the shift. Leaving drops the unfinished attempt. Changing the configured shift starts a different set of scores. There are no wallet changes or plugin dependencies. All geometry, artwork and short sound effects are generated locally by this package.

Run `npm run test:plugin -- cargo` for the search that checks each target, play rules, lifecycle, save retries and input tests. Follow the [browser recipe](verification.md) for full production play, same-profile travel and removal checks.
