# Residential courts · 西安家属院

CityPatch infers a small set of planted seats, electric scooter shelters, parked cars and guard booths from clear space beside apartment buildings. These are fictional scenery. The placements do not identify a particular household, parking space or charger in Xi’an.

`sites.json` is derived from the [Xi’an survey](../sources/README.md), © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See that source note for terrain and regional credits. No photographs or externally sourced models are bundled.

## Rebuild

From the repository root with the project's Node dependencies installed, use the checked-in Xi’an survey and region files. No network is required.

```sh
node cities/xian/courtyards/bake.mjs
node cities/xian/courtyards/bake.mjs --check
node test/xian-courtyards.mjs
```

Regenerate the list after changes to the survey, reserved footprints, approach routes or apartment entrances. The first command can also start without a sites file. It temporarily empties the list in memory before loading the city, so the previous placements cannot block the next pass. The check compares a new pass byte for byte. Normal play just loads the list.

Each row stores the building index, first footprint vertex in eighths of a metre east and south, signed edge number, distance along the edge in centimetres, and fixture kind. For cars a final centimetre offset levels the parking pad just above the highest corner. Edges are numbered from one by their **ending vertex** in the source ring. A negative sign reverses travel along the edge. Runtime placement uses the same oriented edge and dimensions for the mesh and collision probes. Removed buildings and mismatched first vertices are skipped.

The bake tests streets, station approaches, crossings, entrances, walls, shore and slope. It limits each 256 m **building tile** to ten fixtures in the central area and five elsewhere. Fixtures may extend over a tile edge. The rendering batch follows the parent building. Nearby scooter equipment, mirrors and plants are made when a player approaches.

院内绿化、车棚、车辆及门卫室根据测绘轮廓与游戏中的通行范围推算。模型用于营造生活场景，不表示实地存在这些设施。
