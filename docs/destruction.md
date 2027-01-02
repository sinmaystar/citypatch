# Destructible streets and buildings

CityPatch keeps physical damage in the current city's survey. Walk or travel away from a damaged block and come back to see it again. Reload the game for a fresh survey. There is no save migration or dependency on a particular weapon plugin.

## Follow a shot

1. Use the [damage service](activities.md) after the weapon has resolved the nearest hit. Deliver a direct actor hit to its owner. For a surface hit call `damage.strike` once with the final position, direction, total distance, kind, base damage and impulse. The service applies range falloff. When the result is true the surface owns the mark, so a weapon should omit its own decal.
2. Use `damage.blast` once at the point of detonation. The [dispatcher](../src/engine/damage.js) checks exposure of actors against the cover present at impact, then passes the explosion to scenery. Secondary blasts share the same queue and tick budget.
3. The [session controller](../src/client/destruction.js) resolves a direct hit against street fixtures, structures or the road. An explosion can affect all three. Keep transient debris and sound in [the effects layer](../src/models/destruction/impacts.js).
4. Call `advance(dt, p)` on each fixed step after weapons fire. This moves the physical pieces and resolves secondary impacts before the next shot or camera query. Call `present(p)` once with the final camera in place, including the first view after fast travel. Several catch-up steps can share one building and road rebuild. A single-step diagnostic can use `step(dt, p)` to do both.

## Keep geometry and queries together

| Event | Persistent changes during play | Work near the player |
| --- | --- | --- |
| Surface hit | The footprint stores local marks and accumulated damage per bay or pane. | The original building batch stays intact while scars are the only change. |
| Breach | Replace the affected prism with surviving panels, piers and floor fragments. | Rebuild the original building batch for that tile. Draw the exposed interior and torn edges close up. |
| Failure | Load on lower walls and piers, height, footprint and direction of impact determine when and how the structure leans. | Split the floors and walls into groups, rotate and drop them, and replace landed groups with debris in stages. |
| Ruin | Store solid rubble including tilted slabs. Leave a traversable path at the entrance. The ground slab of a level site stays fixed, including any holes, through tilt, collapse and streaming. | Release falling geometry, fragments and smoke. Keep a simpler silhouette at a distance. |
| Fixture hit | Remember cumulative damage and the final pose by tile, kind and base position. | Move just the broken fixture, then bake it back into the street batch. Update its oriented body and switch off broken lights. Check support again when another hit cuts the road under it or the tile returns. |
| Road impact | Record the depression and settled fragments in the affected 16 m cells. | Render the new bed and mask the original grade from a moving 24 by 24 cell texture directory. |

Blast stains share one procedural [soot texture](../src/models/destruction/scorch.js). Clip each stain to the surviving wall, shop trim or floor triangles, preserving its coordinates on the original plane. This keeps the aggregate and hairline cracks in place when a later shot opens a hole nearby. Only the underlying structure participates in collision.

The first landing emits one collapse event. Outside the building the shock starts at the leading edge and respects cover. For occupants inside the footprint between the lowest occupied level and the roof, the load comes from just overhead. A single dispatch prevents a person or vehicle under the falling wall from taking both hits. The event can knock over nearby fixtures, damage adjacent structures and trigger vehicle explosions.

Use the distance to the farthest corner along the fall direction to limit the lean of a wide hall. As the floors separate, long sections turn more slowly than small panels. On very large sites, space the remaining wall stubs farther apart and bound each rubble pile locally. Aircraft use the envelope of the surviving parts for advance clearance, including after a breach. The envelope is cached only for the lifetime of that set of solids.

Model up to 44 interior slabs per building. In a tower, preserve the lobby ceiling and the landing immediately below the roof. Group intermediate storeys to limit geometry and collision work. A hole in the roof still drops the player just one storey until the next slab also breaks.

The [solid index](../src/engine/destruction/solids.js) serves foot movement, headroom, suspension, chassis overlap and weapon traces. It stores only affected structures, debris and mounted street furniture. Standing fixtures intercept shots. Fallen fixtures also block passage. A roof hit can open a building without giving its ground floor a street exit. Keep ambient spawns and map arrivals outside until the ground floor has an entrance.

Each leaning building or falling group shares its current transform with the solid index. Update cell membership only when its bounds cross a cell edge or a group lands. Transform shots and vertical probes into the original piece's coordinates. For a pedestrian or a car, clip the prism to the occupied height before testing its outline. This leaves room under the raised end of a wall.

When another crater cuts into a ruin, sample the ground under nearby pieces again. Keep the plates in a pile together and count a surviving foundation as support. Redirect sections still in flight and let newly unsupported wreckage fall from its current height. Rebuild the stationary mesh and collision shapes once those pieces settle.

For a pitched terrace roof, use the same eaves, ridge and diagonals as the original building. Singapore supplies `data.roofProfile` for intact roof hits and ground probes. It skips rays below the eaves or above the ridge and caches up to 1,024 recently queried plans. Each triangle becomes a sloped slab when the building opens. When a cut changes its center, translate the height along the same plane. Keep the original eave and texture gradient on every fragment so the tiles line up across the cut. On a flat roof, measure texture coordinates from the first corner of the original footprint. During collapse rotate the plane normal with the slab.

The [road field](../src/engine/destruction/asphalt.js) samples at 25 cm spacing. Adjacent cells share their boundary heights. The road mesh, height query and ray test use the same triangle diagonal. The mesh ends at the depth contour used to cut the original road. A short vertical face seals the edge where a kerb changes the grade. Rays crossing a damaged cell test each triangle they cross, including when its mesh is unloaded. Sample the undamaged surface while writing a crater so a second hit does not read its own new depth. Leave elevated road decks, tunnels and authored platforms alone.

In Singapore, walkers and traffic follow the same broken grade as the player. Deep depressions turn walkers back. The [street network](../cities/singapore/layers/street-network.js) checks the lane swept by each approaching vehicle against deep holes and fallen solids. A blocked bus or taxi waits on its assigned route. It does not plan a detour.

Keep the height field independent of the loose material. In a 16 m cell, new strikes can displace the smallest piles once the cell has 32 impact sites, 128 solid pieces or 512 small chips. The underlying depressions remain. Recalculate supports only for pieces close enough to overlap the new depression, including pieces from an adjacent cell.

## Extend a city

- Standard survey blocks use [the shared facade](../src/models/survey/blocks.js). A custom renderer can install `data.destructionBuildingStyle(f)` to supply material, floor and window spacing, roof shape and a panel painter. Return null for a bespoke structure that needs its own collision model. Singapore's painter lives in `cities/singapore/places/buildings/index.js`.
- Draw each tile's building batch with [buildingLayer](../src/models/survey/building-layer.js). Keep the source survey rings intact. A dirty tile can then replace just its buildings while streets and other layers remain mounted.
- Use [streetFixtureLayer](../src/models/destruction/streets.js) with [local boxes and rods](../src/engine/destruction/street-parts.js) for a lamp, signal, rail or sign. Keep its base position stable across detail levels. Call `finish()` before the stream attaches the tile.
- Provide `data.destructionStreetFixtures(tile, layer)` for blasts beyond the current view. Reuse the same layout and `layer.add` descriptions as the renderer. Filter candidates with `layer.near(x, z, reach)` before allocating parts. A distant hit stores the damage and pose without mounting the tile or building its meshes.
- Wrap the terrain and road materials with [asphaltMaterial](../src/models/destruction/asphalt-mask.js). On a mixed mesh, pass `'tagged'` and label the at-grade vertices with `asphaltGrade`. Apply the same mask to any custom depth pass. A new city without a survey continues to use its existing geometry.

## Verify

Run the fast checks from a complete checkout.

```sh
node --test test/contracts/{asphalt,collapse,damage,destruction-solids,destruction-world,streets,structures}.test.mjs
npm run test:plugin -- flight
```

For player evidence follow [the Singapore street and tank routes](../tools/verification/regions/singapore/destruction.md) and [the Hong Kong aerial pass](../tools/verification/regions/hong-kong/hk-destruction.md). When flight is installed, see `plugins/flight/verification.md` for patrols. Compare the wall before damage, after travel and in a fresh session. Keep browser evidence separate from the two fixed-step workloads below.

```sh
node test/destruction-load.mjs 5 street
node test/destruction-load.mjs 5 district
```

The street exercise drops a grenade and fires three shells 1.5 seconds apart. The district exercise detonates one bomb per tick for 96 ticks across 24 lots. Both check the shock count, effect budgets, cleanup and the same ground height after returning. Discard run zero as warmup. Each result reports wall time and main-thread CPU time in milliseconds. The workload includes Three.js geometry, transforms and collision queries. Measure frame delivery in a browser separately.

## Xi’an

[The Xi’an adapter](../cities/xian/destruction/buildings.js) shares the local wall finish, bay spacing, storey heights and roof palette with the intact street. Ordinary survey blocks and rectangular gables can break. A replacement hides the original roof equipment, refreshes the street batch and invalidates the cached skyline. A decoded Overture house uses its stable record number as its structure key. Other cities continue to use feature identity. A return trip restores the same damaged hull even after eviction from both survey caches.

Hand-built landmarks, open arcades, roofs over inner courtyards and irregular pitched roofs that cannot be represented by the fracture geometry stay intact. The damaged shell uses the shared fracture artwork. Attached shop lettering and local balcony details do not survive the batch replacement. Street fixtures include freestanding stop signs, lantern posts, traffic signals and trees with a physical trunk. Large passenger shelters stay fixed.

At ground level, apply the crater height after the roundabout and local paving. Bridge decks and railway underpasses keep their separate grades. Deep cuts and fallen pieces affect traffic on the corresponding level. Select a tank with **9** on a clear road. Flight starts peaceful. Use **X** for patrol and **G** for a bomb.

Moving street traffic and the 611 and Y1 buses use the shared vehicle damage model. If a bus fails, passengers leave on a safe side or return to their boarding stop if both sides are obstructed. An emergency exit does not count as a completed trip. Moving pedestrians react to impacts, collisions and blasts. Seated couriers, stallholders and passengers do not use the pedestrian hit boxes.

Use the [alley route](../tools/verification/regions/xian/xian-destruction.md) for a visual check. Run `node test/xian-destruction.mjs` to test a real survey block, a gable, an evicted house and the rooftop screens near Xiejiacun. Run `node --test test/xian-fixture-damage.mjs test/xian-road-damage.mjs` for the smaller fixture and traffic cases.
