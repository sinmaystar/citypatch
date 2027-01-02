# Ordinary buildings · 西安街区

枫林绿洲可复查高层住宅的窗列能否随行驶保持连续。陈家庄可对照店招和橱窗，高新区可观察玻璃反光。西大附中浐灞中学有一张 2020 年的俯视照可与校舍逐栋对照。窗格、材料、商铺陈列和屋面设备的位置仍有推测成分。下文列出照片、数据来源、测试和复验机位。

The [Xi’an survey](../sources/README.md) and [regional infill](../sources/README.md#building-profiles-and-infill) supply building outlines. Several outlines can belong to one building. Some heights come from floor counts or the spacing between rows of flats. Where available, BMAT wall classes and 10 m Sentinel-2 roof samples guide the choice of materials. These data cannot locate a particular window, shop door or roof vent. The school coordinates and dimensions come from the survey, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See the survey credits for the regional datasets.

## Reading the scenery

The photographs below are visual references. The game draws its own [wall panels](atlas.js) and [shop interiors](interiors.js). No photographs or third-party building models are packaged in this layer.

- **Apartment towers.** [Xu Jia Zhai](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/buildings/Xu_Jia_Zhai_Village_xi_an_China_-_panoramio.jpg) shows a warm masonry base, pale frames and long banks of recessed windows. The [residential walls](homes.js) use two or three podium floors and columns of balconies, stairwells and louvres. Some stacks have smaller service windows. An enclosed corner can have a glazed side panel. Its curtains and lighting follow the room behind the front window. Neighbouring towers can share a finish. These details are estimates. On exposed walls of three or more storeys, detail level 0 flattens the balcony sides but keeps the upper window and stairwell grid of levels 1 and 2. The same applies to walk-ups and residential lanes. At this distance, their upper windows repeat in place of the ground-floor doors and shops.
- **Long views.** In the [Yunba photograph near 时代广场](https://github.com/kirklandwaterbot/metro-memory/blob/b99b6310797eab11522fcab559e68455c85f1939/public/images/asia/china/xian-byd/opengraph-image.jpg), narrow end walls have large areas of uninterrupted masonry. Longer façades have brighter vertical strips alongside shadowed balconies. The [distant skyline](../terrain/massing.js) uses the same [building classification](layout.js), [wall colours and deck finishes](cladding.js) as nearby blocks of flats. The sunward wall gets wider balcony windows. Other long walls have stairwells. Narrow ends usually have only a slim column of windows. An explicit `f.wallTone` sets the base colour in both views as a 24-bit sRGB value. Lighting, balcony panels and glass still vary.
- **Older flats.** The [old apartment building](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/buildings/Old_apartment_building_-_panoramio.jpg) has exposed brick, concrete beams and cables above the shops. A [Damaishi Street view](https://github.com/Thysrael/Thysrael.github.io/blob/f6177389641ea3ff90e48eb6a2ac10b843611833/source/_posts/%E5%90%83%E5%96%9D%E7%8E%A9%E4%B9%90-%E6%B5%81%E6%B5%AA%E9%95%BF%E5%AE%89/%E5%A4%A7%E9%BA%A6%E5%B8%82%E8%A1%97%E6%99%AF4.webp) also shows stains below concrete ledges and different surfaces on adjoining walls. Some brick walk-ups have a flat front with narrow, dark casements. Others have projecting balconies. On an exposed wall, [brick courses](cladding.js) repeat every 25 cm horizontally and 6.5 cm vertically, with the joints staggered by half a brick. The joints stop at the concrete beams and window frames. Look for runoff below the sills. The [nearby fittings](fittings.js) include grilles, cable and air conditioners. Look under a condenser for two sloping brackets and a narrow gap between the casing and the wall. Lower units show a side vent in full detail. Their positions are estimates. They drop out at a distance.
- **Window depth.** The [painted frames](rooms.js) and [recessed glazing](reveals.js) share their opening dimensions. A typical bay is about 3.38 m wide and a storey about 3.1 m high. Against that scale the glass sits roughly 14 cm back in old brick, 9 cm in a plastered lane wall and 11.5 cm in service openings and tower windows. These are estimates from the visible side walls of the openings, not measurements of a particular address. The shader projects the line of sight through the opening. The effect fades from 22 to 76 m. Balcony returns and nearby ground-floor grilles have their own geometry.
- **Street shops.** [Day](https://github.com/RZY631/Xi-an-Travel-Tips-Website/blob/744b3e63b7006d995de56136abb5659c04ae336f/WebRoot/images/shopping3.jpg) and [night](https://github.com/RZY631/Xi-an-Travel-Tips-Website/blob/744b3e63b7006d995de56136abb5659c04ae336f/WebRoot/images/shopping2.jpg) street views show painted fascia boards, gold trim and projecting signs. Exact addresses in these photos are unknown. [Sign placement](letters.js) uses selected nearby place names. Other signs use [local trade names](inscriptions.json) chosen for the neighbourhood. The sign text determines whether the window shows produce crates, repair tools, café cups or a meal counter. Several trades still share the same general store displays. Shop locations, displays and opening hours are estimates. These shops have no playable interiors.
- **西大附中浐灞中学.** [Liu Boyou’s September 2020 aerial](https://commons.wikimedia.org/wiki/File:%E8%A5%BF%E5%A4%A7%E9%99%84%E4%B8%AD%E6%B5%90%E7%81%9E%E4%B8%AD%E5%AD%A6%EF%BC%88%E4%BF%AF%E8%A7%86%E5%9B%BE%EF%BC%89.jpg) shows six classroom blocks on the west side, three on the east side and two curved buildings. Their [wall and roof finishes](chanba-school.js) use the matching survey outlines. Look for ivory piers and bands, greenish roofs with pale borders, a grey roof on the southernmost east block and glass around the curved walls. The window counts and paint colours are estimates. The shared [campus panels](atlas.js) also appear on some shops and galleries. The school-specific colours apply only to the eleven matching buildings.
- **Flat roofs.** The school view and [A Chinese ID’s 2023 Xiaozhai aerial](https://commons.wikimedia.org/wiki/File:Aerial_View_of_Xiaozhai_Crossings,_Sep_17_2023.jpg) show equipment grouped on grey roof decks. The [roof panels](roofs.js) show inferred joints and repairs. Nearly rectangular decks also have drainage lines and staining along the edges. Some flat roofs on broad towers, offices and campuses have groups of vent covers rising 0.22 m above the deck. They avoid existing plant rooms and skip buildings with a tagged height or storey count, a raised base or inner rings. Compact rendering also gives some older flats simplified vents in place of the detailed rooftop fittings. The new covers add no collision surfaces.
- **Office glass.** [Derxxxxx’s 2023 CBD skyline](https://commons.wikimedia.org/wiki/File:Skyline_of_Xi%27an_CBD.jpg) shows towers breaking up the reflected sky. In daylight, nearby windows sample the [roof and tree height field](../render/roofs.js) six times along the reflected ray. The effect fades out when the camera reaches 222 m from the glass or 306 m above the ground. The reflected windows are generated. Thin buildings can fall between samples.
- **Night lighting.** Compare [homes near the Second Ring Road](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/buildings/Xi_an_erhuan_southeast.JPG) with [lit office floors](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/buildings/Buildings_in_Xi_an_3.jpg). Look for individual warm and cool windows in housing and longer runs of lit windows in offices. The [glazing shader](glass.js) varies them by time and location. Night and distant reflections use a simpler skyline.

### Paired roofline estimate

The [morning view](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/skyline/cbd_morning.jpg) and [night view](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/skyline/cbd_district.jpg) share the sloping stairwell glazing in the foreground and the Greenland towers beyond. The gap between the two front slabs is consistent with the survey at 新里仕嘉公寓 A 区. The two nearest roofs alone mostly constrain relative height. On the left, [one neighbouring slab](https://www.openstreetmap.org/way/333373635) and [the other](https://www.openstreetmap.org/way/333373636) have 24 mapped storeys. Including their silhouettes in a joint camera fit gives a roof estimate around 71 m. The normal [housing estimate](rows.js) gives 71.4 m here, within about five vertical pixels of both neighbours on the 1280 × 960 night view. Lowering both foreground slabs to 49 m shifts those silhouettes by more than 80 pixels. These are estimated heights, subject to survey corrections and the assumed match to the two neighbouring blocks.

### Looking west from the south wall

Three nearly level roofs stand above the lanterns in [the view towards Zhuque](https://github.com/GZ-Metal-Cell/GZ-Metal-Cell.github.io/blob/2359da215bbe735eaab04b166031f323db418784/posts/Diary-%E6%AF%95%E4%B8%9A%E6%9C%80%E5%90%8E%E7%96%AF%E7%8B%82%E4%B9%8B%E8%A5%BF%E4%BA%AC%E8%A5%BF%E4%BA%AC%EF%BC%81%EF%BC%88%E8%A5%BF%E5%AE%89%E5%9F%8E%E7%AF%87%EF%BC%89/121537.webp). At 1280 × 960, the main parapets sit near row 403, centred on columns 656, 742 and 836. The equipment outlines on the roof reach rows 402, 396 and 401 respectively. Only the middle one stands clearly above the parapet. The same approximate dimensions feed the roof collision, close model and skyline. The photograph does not resolve the equipment’s depth or use. The angular widths and gaps are consistent with the [south](https://www.openstreetmap.org/way/1262715403), [middle](https://www.openstreetmap.org/way/1262714770) and [north](https://www.openstreetmap.org/way/1262714638) footprints west of [解家村路](https://www.openstreetmap.org/way/247807448), about 2 km from the camera.

Fitting the poles, walls and tower spacing together gives an estimated eye at (−538.87, 424.07, 840.63), yaw −91.367°, pitch 0.876° and vertical field of view 20.183°. The [projection check](../../../test/xian-infill.mjs) uses that camera to test the roof edges and both gaps. The fitted height of about 102 m is sensitive to pitch and the choice of buildings. The outlines have no surveyed height. The lower block between the northern pair retains its own estimate. A future explicit height takes precedence.

Sky shows through the middle and right roofs at rows 407–408. The upper beams stay at 102.4 m. The estimated decks sit at 96.5 m, with a low sill, open bays and a beam above. The lift rooms follow the recesses in the mapped footprints. The [screen plan](xiejiacun.js) supplies the same openings to the collision and camera queries, the street model and the distant buildings. The view constrains the visible spacing. The unseen returns, beam thickness and rear piers are estimates.

A shorter wing peeks out on the right of the middle tower. Its top runs across columns 770–785 at row 431. The [next block to the west](https://www.openstreetmap.org/way/1262714689) projects to column 788 at the right edge and overlaps its neighbour on the left. This gives a height estimate of 83.5 m. A taller connecting structure directly between the first three footprints would close the gap all the way to column 825.

In the same photograph the upper edges of two nearer façades step down to the right, near rows 421 and 449. Their widths and overlap fit [one frontage](https://www.openstreetmap.org/way/1283835986) and [the next](https://www.openstreetmap.org/way/1283836154) along 环城南路西段. The height estimates are about 37 m and 35 m. The camera position, rooftop plant and the partial view at the left edge introduce uncertainty. [Article 37 of the historic city protection ordinance](https://github.com/LawRefBook/Laws/blob/8d57497a5ccc2961de01be76bde61f8a34dd3589/DLC/%E9%99%95%E8%A5%BF%E5%9C%B0%E6%96%B9%E6%B3%95%E8%A7%84/%E5%9C%B0%E6%96%B9%E6%80%A7%E6%B3%95%E8%A7%84/%E9%99%95%E8%A5%BF/%E8%A5%BF%E5%AE%89%E5%8E%86%E5%8F%B2%E6%96%87%E5%8C%96%E5%90%8D%E5%9F%8E%E4%BF%9D%E6%8A%A4%E6%9D%A1%E4%BE%8B%282025-11-28%29.md) describes stepped heights outside the ring road. The planning bands do not establish the height of an existing building, so they are not used to cap other roofs.

On a clear afternoon the east faces of the three towers are in shade. In the 1280 × 960 reference, a sample of the middle tower at columns 724–760 and rows 407–433 has median sRGB (60, 77, 106). The lower sky directly above it is about (183, 197, 213). These are photographic checks on backlighting. Haze, cloud cover, camera exposure and the season can all change them.

The [visibility test](../../../test/xian-visibility.mjs) sends pairs of black and white surfaces through both atmospheric passes every 25 m. It checks how much contrast reaches the camera across the plain and how smoothly it falls off towards the foothills. The test holds aerosol density constant while changing sunlight and cloud cover.

## Skyline data

The [skyline renderer](../terrain/massing.js) estimates floor and bay counts from building dimensions. It can split a bent tower into several boxes. Along the sunward front of each box, the balcony columns follow a matching wall of the original building. The match depends on length of overlap and distance. It must account for at least half the combined weight of the candidate walls. Windows can still shift near corners.

Each instance carries two `details` values.

| Part | First value | Second value |
| --- | --- | --- |
| Ordinary wall | 0 | 0 for masonry, 1 for office glass |
| Flats | 0, or the negative offset in window bays on a split tower, down to −4 | 2 plus a fraction identifying the estate palette |
| Plant room | Positive height above the main deck, in metres | 0 |

The [room footprint](../terrain/volumes.js) must fit the box or boxes under it. The skyline omits plant rooms on buildings below 23 m and fades the remaining rooms out at long range. The smaller vent covers belong to nearby decks only.

## Recheck

Run the focused tests from the repository root after installing the project dependencies.

```sh
node test/xian-facades.mjs
node test/xian-blocks.mjs
node test/xian-courtyards.mjs
node test/xian-roofs.mjs
node test/xian-visibility.mjs
node test/regional/xian-terrain.test.mjs
```

The [façade test](../../../test/xian-facades.mjs) checks window alignment and ground-floor coverage on towers, walk-ups and lanes, balcony lighting coordinates, clearance along blank end walls, condenser casings and supports, wall and roof colours at distance, lift room heights, vent covers, shop displays and school roofs. The [courtyard](../courtyards/README.md) and block tests check entrances, balcony sides, roof profiles and collision clearances.

### Fixed views

For the table below, use a 704 × 396 frame in September with the clock paused and clear weather. Keep the renderer settings the same between captures. Coordinates are local metres east and south of the [survey origin](../sources/README.md). Sample the ground with an upper limit of 1 m above terrain, then add the camera height. Yaw and pitch use radians, with north at zero yaw and positive pitch upward. Field of view is vertical, in degrees.

| View | East, south | Height | Yaw, pitch | FOV | Local time |
| --- | --- | ---: | --- | ---: | --- |
| 131号家属院 brickwork | 335.69, 3803.75 | 1.62 | −2.46, 0.24 | 63 | 14:00 |
| 131号家属院 window returns | 336.70, 3812.15 | 1.62 | −2.47, 0.42 | 62 | 14:00 |
| 东八里小区 windows | 99.70, 5590.16 | 33 | −0.47, −0.09 | 50 | 14:00 |
| 枫林绿洲 street | −4570, 5055 | 1.65 | −1.02, 0.36 | 64 | 11:00 |
| 枫林绿洲 windows | −4613, 5052 | 32.5 | −0.68, −0.11 | 49 | 14:00 |
| 枫林绿洲 decks | −4560, 5166 | 108 | −0.53, −0.43 | 51 | 16:42 |
| 陈家庄 produce shop | −6442.43, 2652.04 | 1.66 | 2.84, 0.26 | 65 | 10:00 |
| 陈家庄 repair shop | −6452.1, 2652.49 | 1.69 | −0.242, 0.036 | 63 | 20:18 |
| 南窑头东区 plaster | −5860.1, 4572.2 | 1.61 | −0.24, 0.182 | 62 | 17:24 |
| 西大附中浐灞中学 | 5785, −6717.5 | 147 | 0.02963, −0.47478 | 37.38 | 13:00 |
| 高新区 office glass | −4016, 3426 | 28 | −1.47, 0.058 | 61 | 14:00 |
| 禾盛京广中心 at dusk and night | −5154, 3310 | 72 | −1.53, 0.089 | 53 | 18:06 and 20:42 |

- At 131号家属院, inspect the lower windows beside the entrance. Each grille should frame one window. Move sideways in front of a brick opening. The visible side of the recess should switch as you cross the centre, with the pane sliding behind the edge. At 东八里小区, look along a stack of enclosed balconies. Check that the side pane lights up with its front window after dark.
- At 南窑头东区, inspect the gaps between the ground-floor grilles. The plaster should have uninterrupted joints and runoff marks. Move along the wall to check that reversing the order of the panes does not leave dotted seams.
- At 陈家庄, look for produce crates behind 蔬菜水果 and tools behind 修鞋配钥匙. Both are generated shops.
- At 西大附中浐灞中学, the survey marks a school at 5843.25, −7080.5. Try both clear weather and cloud at this north-facing camera. The view is an approximation from 24 corresponding points on the roofs in the photograph and the map. Building heights come from the map. The sports field, grounds, trees and neighbouring housing can differ substantially from the photograph.
- At the Gaoxin offices, switch the weather from `clear` to `cloud` and `squall`. Check that the reflected sky still darkens behind the outlines of nearby buildings.

### Moving away from 枫林绿洲

To check streaming in the compact renderer, set the camera height to 154 m and move south along east coordinate −4480. Start at south 5424, then visit 5485 and 5495 in that order. At each south coordinate `z`, set yaw to `atan2(-71, z - 5080)` and pitch to `atan2(-106, z - 5080)`. Use a 16° field of view at 14:00. Compare the window columns on D2-1/2/3 and F5-1/2/3/4 with the nearer D2-5/6/7/8 row. The [streaming plan](../render/plan.js) retains previous detail near a threshold, so loading only the last two views can miss the transition. Match the complete camera sequence when comparing submitted triangles and draw calls.

To check the switch to the skyline model, use a 765 × 510 frame in compact mode. Keep the same east coordinate and time. Set the camera height to 232 m and visit south coordinates 5705, 5783 and 5794 in order. Use `atan2(-71, z - 5080)` for yaw and `atan2(-169, z - 5080)` for pitch, with a field of view of 11.8°. Compare the same three façades. The simpler outlines can shift windows on the angled F5 walls.

### Long views at 时代广场

Use a 765 × 510 frame in compact mode. Set the camera directly to `(-7425.39, 463.77, 10299.24)` in east, elevation, south order, with yaw 1.388, pitch 0.016, vertical FOV 11.51° and clear skies in June at 16:48. Look at the apartment towers behind 时代广场. To check for shimmer, add `atan(2 * p * tan(11.51 * π / 360) / 510)` to the original yaw for `p = 0.5` and `p = 1`. These yaw offsets shift the centre of the frame by half a pixel and a pixel. Check the thin window frames for flicker. Zoom in on the stairwells with elevation 455.77 m, yaw 1.309, pitch 0.026 and FOV 6.23°. The window columns should run continuously down each wall.

### Walk-up entrances

A [西安晚报 report](https://lianhu.xiancity.cn/system/2024/12/17/031176094.shtml) describes a cement approach to an older unit entrance in 北关街道. [华商报](https://m.sohu.com/a/1019929217_119659) describes how individual high steps in 陕汽万寿小区 gave way to ramps and smaller steps. The [landing](landing.js) represents a low, worn concrete tread. Its dimensions and finish are estimates. It extends 1.2 m beyond the threshold wherever the grade and clearance permit. Wall and road clearance checks include footpaths. The 27–46 mm finish follows the ground, which remains the walking surface.

At 131号家属院, look towards the third entrance from (330.1875, 3810.02), 1.62 m above ground, with yaw 3.036276, pitch −0.166 and a vertical field of view of 56°. Use 608 × 456, clear September weather at 14:00 and 20:24. The cement should be brighter down the middle, with fine grooves near the outer edge. The [façade test](../../../test/xian-facades.mjs) checks the fit on sloping ground and the response to an adjacent wall or footpath.

### Comparing the historical window rows

In the [2010 brick walk-up](https://commons.wikimedia.org/wiki/File:Old_apartment_building_-_panoramio.jpg), the openings near the right corner are about 46–54 pixels wide in a 960 × 720 copy. They are about 74–80 pixels tall, with a little over 130 pixels from one storey to the next. The game gives these timber casements 37.5% of the bay width and about 59% of the storey height. Look for the transom and an occasional open leaf above the sill. The projecting leaf appears only on the nearby lower storeys. The screen behind it stays visible at a distance and lets light through at night.

Across a continuous upper row of casements or utility windows, [the room selector](reveals.js) keeps identical painted panels out of neighbouring bays. The panel also changes from one floor to the next. Expect some of the same curtains to reappear farther along the wall.

In the [2011 Xujiazhai photograph](https://commons.wikimedia.org/wiki/File%3AXu_Jia_Zhai_Village%2Cxi%27an_%2CChina_-_panoramio.jpg), compare the narrow utility openings with the white projecting window banks. Several openings midway up the central wall measure about 18–21 pixels across in a 960 × 1280 copy. The nearby projecting stacks are several times wider. The game uses about 34% of a bay and 41% of a storey for those narrow windows. Look for grey pairs of panels along the enclosed balconies and dark horizontal louvres below the neighbouring sashes.

The image metadata place the two cameras near 尚俭路 and 南长安街 respectively. Both photographs predate the current survey by many years. A plausible row on 尚俭路 has an extra floor in the game. The closest 南长安街 tower has a surveyed height estimate of about 34 m, too short for the roughly twenty visible storeys. Use the photos as proportion checks. They do not identify the surveyed window rows.

### 绿地世纪城新里仕嘉公寓 A 区

The [low cloud](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/skyline/cbd_district.jpg) and [low sun](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/skyline/cbd_morning.jpg) photographs show sloping glazed stair enclosures with dark red tiled sides above a pale parapet. The likely match is the north wall of 40 seen from the east end of 39. The two stair axes and four distant towers constrain the view. The camera position, dimensions, colours and repetition on similar slabs 39, 41 and 42 are estimates. The photos give no direct evidence for the rear elevations.

On the north wall, look for two narrow stair landings below each glazed head. Four enclosed corner stacks alternate with vertical louvres. The pale shelf over each group and the dark tile strips beside the stairs should meet the roof above. The rectangular survey outline does not capture every recess. The more distant corner windows and louvres sit too far left in the morning comparison. The [test](../../../test/xian-shijia.mjs) casts rays at the stair, corner glass and louvres at every block detail level.

The [roof plan](shijia-plan.js) places each stair above an entrance, inside the surveyed building outline. The glazing rises about 4.4 m above the deck. The rear enclosure rises another 0.6 m. [Collision checks](../../../test/xian-shijia.mjs) cover both winding orders, the clear walk behind the stairs, parapets and sloping windows. Ground follows the incline. Ray tests approximate it with twelve steps, within 4 cm along the wall normal and 17 cm vertically at the pane centres. The height table must be rebuilt to register the new roofs in the survey.

To compare, stand 1.62 m above the deck of 39 at east −6744.144 and south 7065.660. The 71.4 m estimate places this eye at elevation 483.209 m. The 34 cm player radius leaves about 9 cm to the parapet. With overcast weather at 21:00 in December, use a 4∶3 view, yaw 1.989632, pitch 0.116964 and vertical field of view 55.91°. With clear skies at 08:44 in February, try a 2∶3 view at yaw 1.982371, pitch −0.019276 and field of view 54.66°. The outer edge of the parapet enters the bottom right corner. These clock and month settings approximate the light. The simulated sun falls a little above and to the left of the bright patch in the photograph. The capture dates are unverified.

For a clear view over the parapet, try a camera 1.80 m above the same roof at east −6744.152 and south 7065.623. The corresponding night and morning values for yaw, pitch and field of view are (1.990141, 0.114742, 56.13°) and (1.982844, −0.022305, 54.93°). This is another plausible photographic position. The dark railing at the foot of the morning image remains unidentified.
