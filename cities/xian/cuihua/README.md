# 翠华山 · Mount Cuihua

Positions are metres east (X) and south (Z) of the Xi’an origin. The [city survey and regional terrain](../sources/README.md) supply the plan, ground and water outlines. The way and node references below refer to the 19 December 2026 regional extract, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Recheck the joins in [climbs.js](climbs.js) and [retaining.js](retaining.js) after any update that changes the split points.

## Where the paths go

| Place | Survey anchors | Interpretation |
| --- | --- | --- |
| 碧山湖 · Bishan Lake | Reservoir 292818833, dam 835713692, bypass 408666166 | The crest joins the ridge stair at its southeast end. A second route passes below the dam. The ledge at X 5478, Z 29812 keeps the fishing site clear. Steps at X 5388, Z 29952 lead into the water. |
| 天池 · Tianchi | Outer way 292818834, island 691019470, west path 408666180 | Both ends of the west path reach the road by stairs. An inferred shore walk and eight spans connect the far shore to the island. The six-sided pavilion stands on the road above the south point. |
| 翠华峰 · Cuihua Peak | Steps 408666167, spur 408666175, node 3995724828 at 1,414 m | Both climbs end on the same summit platform. The posted counts are 3,333 steps from Dragon Ridge and 1,088 from Ice and Wind Cave. In the model these share the last seven steps, giving 4,414 distinct risers. The approach from the dam adds a separate flight. |
| 十八盘 · Eighteen Coils | Path 408666158, gully 835713676 | The two walks join above the reservoir. A lower loop links the dam, the outlet overlook and the valley road. |
| 冰风洞 · Ice and Wind Cave | Loop 408666177, access 835713683, return 835720712 | The loop at the foot of the eastern descent passes under two sets of fallen blocks. The gaps, chambers and locations along the loop are estimates. |
| South approach | Buildings 835713684–835713688 | Five original outlines support stepped foundations, porches and red roofs on two terraces. The houses have exterior models. |

## Ground photographs

The comparisons use [urlyy’s 翠华山游玩 photo sequence](https://github.com/urlyy/urlyy.github.io/tree/669282a4e43208395c23b34c8801843de8e4ab1f/article_images/翠华山游玩). All scenery and lettering are generated locally. No source photographs or crops are shipped.

* **4** shows the northwest shore, a low wall and weeping willows, yellow pedal craft between red passenger launches, a farther group of white boats, the pavilion and a long pale line at the base of the far slope. Compare from X 6115.7, Z 30666.2, looking southeast. The far railing, span count, boat sizes, number of craft, moorings, pier layout and lights are estimates.
* **6 and 8** show the passage between angular boulders and the geology sign. The panel here gives a short explanation of collapse and cave formation. The stone, ground clearance and rain cover come from the modelled blocks. Individual fractures, debris and rock fields have no measured positions.
* **9 and 15** show the rough stair flights, branching handrails and descent. The path centreline and elevation samples determine the flights. Individual tread positions, landing widths and rail openings are fitted to the turns.
* **10** looks across the lake from the high path. Compare near X 5448.5, Z 31019.875, facing east-northeast. It informed the narrow fins of exposed rock, the projecting cliff, the wooded slope and roof colours. Distant tree cover, the mountain skyline and haze remain approximate.
* **12** shows the summit marker, mesh, ties and directions. The five boards use locally typeset Chinese text. The lower arrow quotes Wang Anshi’s public-domain poem *登飞来峰*. The step, floor and food equivalents reproduce the board’s claims.

## Movement and clearances

The map has two separate water levels, about 932 m and 1,152 m. Both, and the channel grades at their ends, are gameplay estimates. At the south end of Tianchi, stream 292818835 shares its last node with the lake outline. A short channel along the last mapped segment reconnects the water where a 4 m raster row left a dry gap. The lake shader samples the opposite bank and ridge from each pool’s own datum. It approximates canopy colour and off-screen relief. Water depth, fishing, boat access and swimming in the game establish no real-world permission or safety conditions.

The upper pontoon is 0.64 m above Tianchi. The north face has a 9 m opening for a launch at X 6133, Z 30756.9 heading east. The landing is on its starboard side. The stairs into the water lie to the south of the departure line. The ten pedal craft and nine white canopy launches are moored scenery. Their hulls move a few centimetres within fixed collision boundaries. Pedestrians can walk from the pier through the two red cabins, which are secured to the pontoon. The separate boating plugin controls playable craft.

For the island circuit, leave the pier heading east, then turn south in open water. Slow down as the lake narrows. Aim southeast under the span at X 6359.5, Z 31222.5. A clockwise turn around the island passes through two narrow channels, near X 6371.5, Z 31279 on the east and X 6288, Z 31256 on the west. Approach the pier heading west and disembark to port.

On roads 292818831 and 292818838 each pair of split ways shares a single longitudinal grade. A 48 m taper smooths the noisy terrain samples along the route. Near the ends it blends back into the city road profile. The uphill side cuts into the slope. The lake side follows the kerb with retaining courses and a steel barrier over exposed drops. Raising the whole bank here would bury the lower footpath.

Run `node test/xian-cuihua.mjs` to check the connected walks in both directions, access to the terraces and cabins, clearance under both rock galleries, the fishing site, island circuit and crossfall at the road bends.
