# Shajingcun

## Street plan and dates

The project [survey](../sources/README.md) places [Shajingcun](https://www.openstreetmap.org/way/929222935) between Kechuang Road and Keji 2nd Road. The local grid follows the 162 m straight stretch of [the north–south street](https://www.openstreetmap.org/way/235002633). Its origin is [the crossing](https://www.openstreetmap.org/way/245405180) at 108.904899° E, 34.223865° N. One world unit is a metre.

The 19 December 2026 OpenStreetMap extract contains the residential area, a connected street network and closely spaced building rows. The area was last edited in April 2024, the building outlines used for the lane in July 2025, and the east–west street in February 2026. These are map edit dates. They do not establish which stalls, dwellings or structures survived redevelopment. This scene combines the mapped street plan with an earlier view of the market. It cannot confirm present-day access.

The [north](https://www.openstreetmap.org/way/1413302372) and [south](https://www.openstreetmap.org/way/1413302390) edges of a gap between the blocks suggest a walking route just east of the north–south street. The gap continues between [this building](https://www.openstreetmap.org/way/1413302371) and the south row towards [the next street](https://www.openstreetmap.org/way/279074007). The game places the covered market in this gap to leave both mapped carriageways open. The canopy's position and orientation, individual house plots, open passages, shop interiors, signs and hours are estimates.

## Buildings

Each row of `blocks.json` contains an OpenStreetMap way ID, the first vertex in the packed survey in east and south metres, and an estimated storey count. Where the packed road width cuts into a building, the fifth item gives its trimmed ring in centimetres relative to that vertex. A quarter metre nominal margin keeps the walls clear of vehicles. The string `market` marks the building groups subdivided in the detailed plan.

The [building relations](https://www.openstreetmap.org/relation/19335526) often include small interior light wells. The packed survey retained the outside of each block. In `wells.json`, each row gives the outer way ID, inner way ID and alternating east/south centimetres relative to the first packed vertex of the outer way. We projected 12 inner rings from the same extract into the six affected blocks outside the market. The roof and the collision volume use the same triangulation. The [two](https://www.openstreetmap.org/way/1413302370) [wells](https://www.openstreetmap.org/way/1413302369) behind the shops and [one](https://www.openstreetmap.org/way/1413302364) west of the north–south street inform the more detailed plan. The model widens some gaps for pedestrian access.

The 83 outlines include whole terraces drawn as single buildings. The unmodified game assigned dozens of them heights of 80–104 m. For a scale check, we projected the project's [secondary building survey](../geo/inputs.json) (`xian-survey-2026.parquet`) onto the same grid. For each block, we averaged the available height estimates, weighted by overlapping area. The median was about 15 m. Storeys assume about 3.1 m each with a higher shop floor and parapet. Individual units vary. The data cannot resolve each adjoining roof or private courtyard.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and the project’s [building sources](../sources/README.md), including CBMF v2 and East Asian Buildings with CNBH-10m. The adapted map data in `blocks.json` and `wells.json` is available under the [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

## Street photograph

A [2017 account of renting in Xi’an](https://github.com/ityouknow/ityouknow.github.io/blob/1b30c7618a6330eecf54f3338ec3261ebf2c9c0f/_posts/2017/2017-04-21-house-rented.md) identifies [this view of the market](https://github.com/ityouknow/ityouknow.github.io/blob/1b30c7618a6330eecf54f3338ec3261ebf2c9c0f/assets/images/2017/life/shajingcun.jpg). The fascia reads 沙井村商业街. The view shows a shallow barrel roof, repeated exposed trusses on a single row of round columns, signs projecting from the upper floors, bundles of sagging cables, fabric shades and brightly lit carts. The photographer, camera position and capture date are unknown. The photograph has a strong colour cast. We used the relative brightness and placement of features, with the game's daylight and weather. All lettering and surfaces are drawn in the game. No photograph is included.

## Living and working here

The same account describes self-built rental rooms of roughly 15–40 m² in Xi’an. The stair behind the market leads to a furnished example on the first landing and continues to a shared drying roof. The furniture, floor plan, roof access and placement of collectors and stair heads are interpretations. No room is tied to a named tenant or street address. The mapped blocks outside the market retain their estimated storeys. Their roof finishes use the survey colour where available. The model places stair heads and solar water heaters inside the roof edges, clear of the light wells.

A [2020 food guide from 西安扑通](http://www.sohu.com/a/415127164_348928) ([archived text](https://github.com/txtcn/data/blob/01779c64c4bc5e7aac827b0a24de0f37345c5276/mt.sohu.com/西安扑通/18501)) lists 葫芦头泡馍 at 科技二路沙井村付1号. The model includes a soup counter in a row of four shops along [Keji 2nd Road](https://www.openstreetmap.org/way/1413302487). The dish and street are documented. The shopfront, neighbouring businesses and exact location are estimates. The pavement runs between the entrances and the [stairs](https://www.openstreetmap.org/way/1005916254) to the [footbridge](https://www.openstreetmap.org/way/1004713783).
