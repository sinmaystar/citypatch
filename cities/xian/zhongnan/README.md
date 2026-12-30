# Nanwutai · 终南山南五台

The [Xi’an survey](../sources/README.md) uses metres east (X) and south (Z) from 108.943°E, 34.261°N. Way and node numbers refer to the December 19, 2026 regional extract, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Input records and hashes](../geo/inputs.json) identify the extract, the NASA SRTMGL1 elevation tiles and the regional building survey. The latter combines OSM, Overture Maps Foundation and the other layers credited in the city survey.

## Ground control

| Control | How it constrains the model |
| --- | --- |
| [Peak 10313079757](https://www.openstreetmap.org/node/10313079757) | Guanyin summit at X 2919.36, Z 30062.43. The tagged 1688 m spot height is about 48 m above the interpolated 32 m height field. |
| [Ridge 835738485](https://www.openstreetmap.org/way/835738485) | The 5.342 km path from X 3191.5, Z 30372 to X 5168.75, Z 27680.25 retains all 335 survey vertices, including the return bends. Recheck station numbers in [ridge.js](ridge.js) if the source split points change. |
| [Terrace 293254238](https://www.openstreetmap.org/way/293254238) and [1471685612](https://www.openstreetmap.org/way/1471685612) | The north-facing compound at Lingying and the path along its eastern edge. The narrow, high shoulder on the western side is inferred from views across the saddle. |
| [293254237](https://www.openstreetmap.org/way/293254237) and [582092610](https://www.openstreetmap.org/way/582092610) | Compound and parking court. The nineteen imported footprints 479211671–679 and 479211681–690 keep their survey collision outlines. Local retaining courses, earthworks, roof and façade styles, storeys and openings are estimates. |
| Regional building survey | Projected footprints near X 2914.4, Z 30062.5, X 2903.0, Z 30087.1 and X 2869.2, Z 30082.8 locate the summit group. The long rectangle at X 2970.7, Z 29978.9 sets the axis of the intermediate terrace. |

The footpath between the upper parking court and the summit trail has no surveyed centreline in this extract. A [2021 trip account](https://github.com/wang1212/wang1212.github.io/blob/1487379469571150e14c3fed6d318a60f7c3bb9e/src/content/docs/blog/life/tourism/2021-04-08-tourism-nanwutai.md) and [visitor descriptions](https://github.com/GigaBin-y/Gigabin-travel-agent/blob/2ce23777b6e7673a7aaeec153f593e4388ffbf09/data/scenic_spots/spot_307/all_reviews.json) describe the road approach and split at Zizhulin. The model takes the left branch to the saddle below Lingying and the right branch to the west ridge below Guanyin. Both alignments, the exact fork location, gradients, landings, rails and tread counts are gameplay estimates.

## Zizhulin

View 4_7 shows the vertical red inscription 紫竹林 on a round-headed stone against a fractured face. The characters use hand-drawn centre strokes. The smaller writing behind them was too indistinct to transcribe. View 4_8 shows a row of lotus basins, octagonal stands and small lions on a carved stone rail. The photographs do not establish how close these subjects are. Their position together at the branch point, the six basins, dimensions, glaze motif, individual rocks and planting are interpretations. The painted mountains, trees, bridge, pagoda and geometric edging on the porcelain are original motifs. The route test crosses this landing in three directions and passes between the basins and the stone.

## Lingying

The exterior follows the summit photographs from the forecourt to the highest hall. The marble gateway, successive stairs and small pavilions, open side balconies and glazed roof are modelled separately. The entrance and gallery heights are estimates. The gateway lions use carved manes, paws and small stone reliefs on their pedestals. The shapes are interpreted from the visible silhouettes. The front view and 0_1 show a pale lintel on the gateway. No text could be resolved there, so the central panel carries no name. A visitor describes an internal spiral stair. Its 2.03 m centreline radius, the opening in the first gallery and the three-quarter turn are inferred to fit the photographed envelope. The frame below the outside of the forecourt has no public connection in the model. Rendered terraces, the stairwell opening and its headroom remain in the collision and shelter queries when a tile unloads.

[exposures.json](exposures.json) contains four polygons from the OSM extract (ways 1471685610, 1471685611, 1471685677 and 1471687745), projected as alternating X,Z coordinates, rounded to 0.1 m with implicit closure. This derivative database is available under ODbL 1.0. These polygons constrain broken rock north and east of the ridge. The prominent pale cliff immediately beneath Lingying is inferred separately from the photographs. Its one-metre triangles share elevations with the physical surface. Strata, individual fractures, slope planting and tree heights are artistic estimates.

## Wenshu and the saddle

The building footprint around X 2970.7, Z 29978.9 fixes the intermediate terrace axis. The view from the north-east (1_3) shows a gold roof, a dark plaque above the columns, two red side buildings with rounded roof profiles and a smaller roof above the entry. The steps lead between the wings to a terrace around the main hall. The pale pavilion farther down the ridge straddles the meeting of three routes. It can be crossed in all three directions.

Oblique views from both ends of the ridge (2_5, 4_4, 8_3, 9_1) constrain the vertical order and angles between roof lines. Their photo positions and focal lengths are unknown. The estimated 1654.65 m platform and 1631.35 m saddle use the projected building centres, a fitted viewing direction and common candidate roof heights across the four views. They are model levels. In 1_3 the lower pair of eaves face the camera like the main hall. Fitting that view puts the entrance near the centre line with the lower wings flanking it. The path therefore turns through the forecourt at 1649.58 m and climbs between the wings at 1651.34 m. The forest edge below the terrace, main summit and west roof is lower where the views show those roofs above the crowns. The layout of the courts, number of pillars, finishes, ornamental patterns and foot access are inferred.

## Guanyin and Yuanguang

The summit terrace is level at the tagged peak height of 1688 m. The main hall follows the 19.5 × 10.4 m roof outline. Views 2_5, 5_6 and 8_3 place a tall lattice mast near the end of the red roof. The 19.68 m height, lattice divisions, panels, wall colours and ornament are estimates. A second group of weathered tile roofs occupies the L-shaped footprint on the shelf to the south. The intervening steps, retaining courses and cuts into the slope are inferred. The round stone posts, chains and folded red wishing bands follow view 5_7. The gold stitching on some bands is an original decorative pattern. The free ends move with the wind.

[Node 7800593688](https://www.openstreetmap.org/node/7800593688) identifies Yuanguang Temple at X 2859.3, Z 30101.5, near the back of the modelled compound. The long wing follows the nearby footprint. The entrance on the ridge side has the brick buttresses, swept gables, pierced opening, dark plaque and studded door leaves visible in 9_0. The exact position of that gate, the steps, the walls around the court and the rear hall are estimates. The plaque reads from right to left. No attempt was made to transcribe illegible side lettering.

## Western shoulder and outer trails

Views 2_5 and 8_3 show an orange roof on the shoulder farther west. View 7_2 shows its gable and red posts above the treetops. [Clearing 1471687752](https://www.openstreetmap.org/way/1471687752) bounds a likely footprint. The polygon is tagged as a farmyard. The identification, platform height, roof, columns and short approach from the ridge are inferences. The game leaves this structure unnamed.

The outer trails follow [835738488](https://www.openstreetmap.org/way/835738488) back to the southern junction of [835738485](https://www.openstreetmap.org/way/835738485), [835738487](https://www.openstreetmap.org/way/835738487) around the southern loop and [835738486](https://www.openstreetmap.org/way/835738486) to the end of the mapped spur. The four paths together measure 8.081 km horizontally. Landings at the junctions share elevations. Widths, weathered treads on steep ground and the way the track is cut into the slope are estimated.

## Shengshou

[Node 5380926773](https://www.openstreetmap.org/node/5380926773) places the pagoda at X 1445.26, Z 28108.05. [Node 7800765412](https://www.openstreetmap.org/node/7800765412) puts the compound gate on the 325 m [footway](https://www.openstreetmap.org/way/835738482) down to the service lane. The western approach follows [835738471](https://www.openstreetmap.org/way/835738471) around the north and east sides of the tower via the level court. [835738472](https://www.openstreetmap.org/way/835738472) leads back to the pass.

The [Nanwutai description](https://github.com/hongtaolee/shanshui18/blob/273cb502ec4ac48108bc14fcf033a23ca5f25c9d/app/views/fun/index.html.erb) and the [Xi’an attraction list](https://github.com/Diraw/Data-Collection-Process-for-the-2024-Huashu-Cup-C-Problem/blob/6061ddfdad052974622843b6bc29b975f6033a09/附件/西安.csv) describe a square seven-storey tower 23 m tall. These accounts share wording. There was no clear close-up in the reference set. Taper, corbel courses, openings, finial, brick colour, the timber gate and its plaque are interpretations. Four nearby survey footprints set the positions and axes of the other buildings. Their roles, levels, finishes, entrances, cut slopes and access stairs are estimated.

## Northern approach

The 2.175 km [west route](https://www.openstreetmap.org/way/835738470) from Shengshou reaches the road at Mituo Temple. It includes the junction of the short [north-west spur](https://www.openstreetmap.org/way/835738469). The [eastern track](https://www.openstreetmap.org/way/835738473) passes Fashan Temple and Baiyi Hall and ends on the lane to Shengshou. At X 1511.375, Z 27509.875 two closely spaced bends share a single level step. These lengths use survey coordinates rounded to 0.125 m.

| Site | Location and interpretation |
| --- | --- |
| [Mituo Temple](https://www.openstreetmap.org/node/7800765368) | The temple point is in the forecourt. A 21 × 7.5 m footprint east of the point sets the roof span. |
| [Fashan Temple](https://www.openstreetmap.org/node/7800765369) | The point falls inside the long roof next to the surveyed path. Six roof spans follow surrounding footprints within [clearing 1471685634](https://www.openstreetmap.org/way/1471685634). One irregular northern outline is simplified to its main span. |
| [Baiyi Hall](https://www.openstreetmap.org/node/7800765370) | Only the mapped building point and [clearing 1471687756](https://www.openstreetmap.org/way/1471687756) fix the position. Its size is estimated. The orientation follows the clearing. |

The two clearings are tagged as farmyards. The associations of nearby buildings with named sites, courtyard extents, access, heights and architecture are inferences. The three plaques identify the places using the OSM names. Their scripts, reading direction and placement are estimates.

## Shuttle road

[293253927](https://www.openstreetmap.org/way/293253927) and [582092611](https://www.openstreetmap.org/way/582092611) form a 9.285 km approach with a 243 m [service branch](https://www.openstreetmap.org/way/293254236). All 192 survey vertices remain on the live alignment. The original chords change heading by up to 157° in a single point. The live road rounds changes of at least 36° with paired cubics. The three largest bends (over 100°) use 5.78 m radius arcs with smooth returns to the approaching and departing lines. The new centreline measures 9.339 km and keeps the 5.7 m pavement width. Lane radii, cross sections and heights are estimates. Recutting the survey splits in straights keeps the shared road renderer’s mitres continuous even at the final turn into the car park. The survey itself remains accessible on `data.ways`.

Roads occupy only part of a DEM cell. The raw elevation rises nearly 7 m across the final 9 m into the car park. The roadbed uses a distance-weighted profile over 106 m either side of each point, anchored at the two through junctions, entrance and car park. Grade limits of 15.1% along the approach and 22.4% on the last 689 m and branch are simulation constraints. They allow for short, level transitions across the tightest bends. The upper stretch still climbs steeply.

The 449 m [Shengshou service lane](https://www.openstreetmap.org/way/835738484) and its 220 m [side spur](https://www.openstreetmap.org/way/835738483) keep their 4 m width. A shared grade at the junction avoids a step across the wheel tracks. The 118° turn on the side spur uses an estimated 4.16 m radius. The 297 m [lower lane](https://www.openstreetmap.org/way/835738474) keeps its original 4 m width past Mituo. The narrow service roads share short level landings with their connecting paths.

Shoulders, retaining walls, safety barriers and stalls are estimates derived from grades and pavement widths. No change to road access or directional rules is implied.

The drive test uses the driving plug-in’s SUV motor and full hull. A pure pursuit controller follows the live centreline on an empty road under throttle and braking. It checks for open shoulder seams, then tests continuous turns and tyre contact up the dry road and down the wet one. The four service lanes are driven in both directions with a shorter steering lookahead and a target bend speed of 2.4 m/s. The driven distance differs from the surveyed length because the rear axle rounds the bends.

Each 50 ms step checks the four tyre centres against the nearest pavement. The reported tyre margin is the remaining distance from a wheel centre to the nominal edge of that pavement. It excludes tyre width. The test estimates the rear axle turn radius from its chord and heading change. It estimates bends from bearings either side of a point so the driver can slow down before reaching a smooth arc.

Approaches to both uphill branches are tested in motion. The two northern arms of the Shengshou fork run nearly parallel, only about 5.7 m apart. Turning directly from one to the other sends the SUV off the road. The test uses a three-point turn with two stops and reverse steering on the level part of the Y, in both directions. This is a game simulation on an empty road.

## Slope and foundations

The close view uses two triangles per 4 m terrain cell. A narrow road cut or a tread can run above a triangle even when its ends meet the underlying height field. Stair walls and road shoulders extend below the triangle surface. The last hairpin needs more than 2 m of extra footing where the adjacent cut approaches. The geometry check sampled the bottom edges at changes of terrain triangle. Distant levels use a coarser ground mesh and omit minor detail.

## Visual checks

- The [south-facing view of Lingying](https://github.com/Campus-Copilots/Qwen-app_Student_Work/blob/3349381e7d4c654f271bfbeca48e5ed97058d694/images/西安/南五台（终南山）/西安_南五台终南山_山景_001.jpg) shows the successive platforms. Matching the horizon to rays over the SRTM field gives a viewing azimuth near 165°. The [reverse view](https://github.com/Zhangyi-cn/toursim/blob/35a004c0256cfa76da8e7d332c029cc7dad5cdb3/tourism-server/static/images/attractions/20250320_c100e7ff.jpg) shows the summit above the exposed face.
- The [Nanwutai visitor photographs](https://github.com/xxy1103/spots/tree/5ec111c39bf5793fdeda8993c7713c3e50ded560/data/scenic_spots/spot_307/images) show the long axis in both directions (8_3, 9_1), Lingying from the side and front (0_1, 0_2, 0_5, 5_6), the Wenshu complex (1_3), the Zizhulin marker (4_7), the Yuanguang gate (9_0), exposed rock (3_2, 4_0, 4_4) and canopy composition (4_3, 8_3). Viewpoints, reconstructed dimensions and relative levels are approximate.
- The photographs and accounts are comparison references only. No pixels, recordings or review text are included. Geometry and surface patterns are procedural and use the existing Xi’an brushwork and licensed project materials.

Run `node test/xian-zhongnan.mjs` from the repository root. It walks the survey route and both ascents in each direction against the game’s movement and height queries, then drives the approach and all four service lanes in both directions.

Run `node test/xian-zhongnan.mjs --circuit` to add a continuous 2.6 km loop from the car park via Guanyin, Wenshu, the spiral and the upper gallery of Lingying. The test feeds forward and sprint controls to the on-foot controller and steers at waypoints. It traverses the loop in both directions at a 50 ms step using the game's stair assistance, acceleration and gravity. This is an offline motion diagnostic. It excludes dynamic plug-in contacts, the browser input layer and audiovisual effects.

山脊采用原测绘路径，观音台顶高程取自山峰节点。停车场至紫竹林及两侧上山路的具体走向、各台之间的高差、局部崖面、寺院细节和进出方式均按地形、照片与游记推估。此模型仅用于游戏，不能作为实地导航或通行依据。
