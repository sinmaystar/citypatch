# 林木 · Xi’an trees

[The city survey](../sources/README.md) supplies land use, roads, water, walls and terrain. The regional extract dated 19 December 2026 is © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The land cover and summer colours contain modified Copernicus Sentinel data 2025. Individual tree heights, ages, spacing and species are estimates. Coordinates below are metres east (X) and south (Z) of the city origin.

## Street trees

The pavement in [this Xi’an street photograph](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/buildings/Old_apartment_building_-_panoramio.jpg)
has an open earth square at the foot of the street tree. Similar wells
follow the road direction on hard paving in the game. Their width follows
trunk size and their stone edge follows the slope. The individual positions,
rim dimensions and litter are inferred. The well is low enough to step across.

At the [Baliu West Road stop](../chanba/README.md#ba-river), look towards Line 3. Ginkgos along the sidewalk have clusters of fan-shaped leaves. The shorter scholar trees in the median carry paired leaflets along a central stalk. Across the road, look for the palmate leaves and mottled bark of plane trees. The back rows rise towards the underside of the bridge, with a broken strip of shrubs in their shade.

Each bent mesh carries a small branch with several leaves. The middle mesh keeps the main forks and broadens the remaining shoots. In a low flight, the overhead view of each crown takes over sooner. The side views still show the trunk beneath it.

Roadside rows carry weathered lime wash on roughly the lowest 1.2 m of the trunk. It brightens towards winter with the game calendar. The height and renewal cycle are estimates. Trees in parks and forests keep exposed bark.

## Checking crown light

Use the [two views of Beiyuanmen](../quarter/README.md) to judge light under a crown and the [view across the moat](../ramparts/README.md) to check the top and shaded sides at distance. Wet leaves receive more diffuse light from the sky. Side views at distance keep an unlit core below the sunlit tips.

The Xi’an camera samples 15 patches of the existing bloom pyramid. A geometric mean with bounded highlights keeps a small patch of sky or a bright sign from controlling the entire exposure. The additional gain fades away on open ground and after twilight. For a repeatable check, rotate slowly past a lit sign into a dark frontage and then look out over the square. Compare fixed surfaces across the overlapping parts of the images.

## Forest and park

At [Tianchi](../cuihua/README.md#ground-photographs), compare the broken line of the ridge, shaded shoreline and patches of sun on the crowns in photographs 4 and 10. The 32 m summer land cover helps distinguish continuous woods, clearings and rock. The model uses mixed broad crowns and pines, with more conifers at altitude. The choice of forms draws on [Qinling forest stands](https://doi.org/10.5846/stxb201509151898). Higher ground greens later and loses leaves earlier, following [the regional spring and autumn trends](https://github.com/DreamBlooms/ChinaXiv-201601-to-202209/blob/b13a740d2705c884af43414b8399202fbc996858/md/ChinaXiv-202108.00076V1.md). Exact thresholds and proportions are artistic choices.

The [Lintong hillside](https://github.com/niushuai/blog/blob/89863e6d601b949c2d8d0fc0fd949e9e8f4ccc25/image/xian14.jpg) informed the mix of dark evergreen silhouettes, thin branches and several layers of foliage. The [Lishanyuan grounds](https://www.openstreetmap.org/way/378143131) use open grass and groups of trees around the more densely wooded [burial mound](https://www.openstreetmap.org/way/257071487).

## Orchard calendar

The [orchard layer](../sources/README.md#orchard-plots-and-planted-rows) places 16 m cells inside mapped plots. In the regional extract, the orchard ways lack crop and tree tags. Seasonal details in [year.js](year.js) are **inferences for growing districts**. The model varies flowering and ripening across each stand and with altitude. The date presets cannot reproduce a particular year's weather or harvest.

* **Late March** · The [Baqiao flower guide](https://github.com/VcrTing/Scrapy_BackUp/blob/12963cccabcd3d51d66f94711c71f8908a16f281/05Sugar/NewWave/newave/newave/data/地方站/陕西/%5B2018-04-03%2010:17:38.295344%5D【灞桥•最美城区】春满中国•醉西安%20%7C%20花香满东城%20春日醉灞桥.txt) describes cherries on the north slope of 白鹿原 and around 洪庆山. Look near X 18381, Z 4542 or X 21211, Z −2456 for creamy clusters among young leaves.
* **September and October** · [A Shaanxi account of Lintong pomegranates](https://github.com/txtcn/data/blob/01779c64c4bc5e7aac827b0a24de0f37345c5276/mt.sohu.com/陕西新闻网/18565) places orchards on the lower 骊山 slopes around 400–1,000 m. [Xi’an Daily](https://github.com/txtcn/data/blob/01779c64c4bc5e7aac827b0a24de0f37345c5276/mt.sohu.com/西安日报/18552) describes the red fruit in October. Look under the branches near X 26408, Z −10909.

Near Dongcun the median orientation of the minimum enclosing rectangles for a sample of 39 orchard ways was 25.87° clockwise from east, reduced modulo 90°. The eastern rows use 25°, with some missing stems and wider access lanes. [Plots 1469847882](https://www.openstreetmap.org/way/1469847882) and [1469847883](https://www.openstreetmap.org/way/1469847883) are examples. The actual alignment and crop of any one farm remain unknown.

## Rebuilding

The comparisons use photographs only as visual references. [brush.js](brush.js) draws leaves, twigs, flowers and grasses. [crowns.js](crowns.js) projects the procedural meshes from [model.js](model.js) into the distant summer and winter views. Run `node cities/xian/canopy/bake.mjs` from the repository root with the pinned Playwright browser to recreate both images and [their checksums](MEDIA.json). Run `node test/xian-canopy.mjs` to check placement, silhouettes, bark brightness, calendar changes and low flight. Run `node test/xian-chanba.mjs` to check road and sidewalk clearances at the Ba River.
