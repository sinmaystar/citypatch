# Xi’an · 西安

The base survey covers a 40.96 × 32.768 km local window centred at 108.943°E, 34.261°N. The geographic centre is a reference point. The game places the player on the southwest pavement of the Bell Tower roundabout. It smooths the surface model for street travel, opens the inner city within the outer wall ring and corrects selected destination labels. The original building and road records remain in this archive.

Derived from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), via [OpenStreetMap France](https://download.openstreetmap.fr/extracts/asia/china/), shaanxi, 2026-12-27T00:38:02Z. See region.json for the source hash. Lines are clipped by discarding segments outside the window and cutting long roads. Outdoor building rings are quantised at 0.125 m. Heights come from tags, storeys or heuristics. Statistics in stats.json count parts, not unique addresses.

Elevation is based on [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), including NASA SRTM. See [data sources](https://github.com/tilezen/joerd/blob/master/docs/data-sources.md) and [credits](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Terrain is filtered and quantised. Tile hashes are in terrain.json. This preview database is unsuitable for navigation.

西安可在游戏内探索。基础测绘覆盖主城区的矩形窗口。街道、建筑与地形是不同来源和精度的数据，部分高度、道路宽度与可达性需要后续校准。

## Bell Tower avenues · 钟楼东西两翼

The December 2026 extract marks three one-way lanes on each side of East Avenue (ways [28484384](https://www.openstreetmap.org/way/28484384), [969449155](https://www.openstreetmap.org/way/969449155)) and two on West Avenue ([257224673](https://www.openstreetmap.org/way/257224673), [28296475](https://www.openstreetmap.org/way/28296475)). Near Juhuayuan the imported eastbound and westbound axes run only 6.6 m apart. The play surface fits the lanes to the available space and keeps the shared junctions. The frontage roads, including ways 1244571877 and 1244571878, use one estimated 3.65 m lane each. Their lane count is absent from the extract. The original survey remains available separately.

东大街双向各三车道，西大街双向各两车道。主路中心线、辅路宽度及分隔设施在个别路段按街区净宽、路口连接和公交转弯空间推定。沿线店铺和建筑位置保留原有坐标。调整记录见 `geo/avenues.js`。此处的厘米级数字表示游戏内的间距，实地尺寸仍待复核。

## Guanzhong and the Qinling foothills

The regional supplement expands the terrain to **81.92 × 81.92 km** in the same local projection. Six 8 m cells are reserved at each edge for movement and camera checks. The survey above remains unchanged. The more distant 163.84 km square is only a relief backdrop.

- Ground elevations outside the city use [NASA JPL SRTMGL1](https://doi.org/10.5067/MEaSUREs/SRTM/SRTMGL1.003), one arc-second samples, via the [SRTM mirror](https://github.com/fafa1899/SRTM/tree/baefbef74e73d091ef94505492ca3b84526a9aa1/SRTM-GL1/Eurasia). The four tiles share their border samples. The importer projects them into a 32 m grid for the region and a 256 m grid for the distant ridges. It suppresses roof and tree returns more strongly on the plain, rounds to half metres and stores row differences. The street elevation field blends into the regional one over 896 m at the inside of the original survey boundary. These are processed radar elevations. The game makes no survey-grade or current-height claim.
- Supplemental vector data are derived from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), via Geofabrik Shaanxi and [Overture Maps Foundation](https://docs.overturemaps.org/attribution/), September 2026. The [public vector extracts](https://github.com/Shad0w23333/xian3d/tree/ff6f9a51898eddcb337280a87924064c40b7c1a8/public/data) supply geographic observations. The importer undoes the scaled Web Mercator projection around 108.9423419° E, 34.2610119° N, applies this survey's metre axes and rasterises the land uses at 16 m. It uses no photographic imagery, elevation values or models from that repository. CityPatch distributes the modified geographic database under ODbL 1.0.
- The regional database, input hashes, corrections and a standard-library reader accompany the core download in the `geo/` folder. Run `python3 geo/read_region.py --at 109.27 34.39` after extracting the ZIP. The displayed elevation is the regional grid sample before the runtime changes to streets, riverbanks and terraces. To rebuild in the source checkout use the [survey dependencies](../../../tools/survey/requirements.txt), Python osmium 4.4 and `python3 cities/xian/geo/region.py INPUT_FOLDER --fetch`. Omit the fetch flag when the pinned input files are present. Neither build nor play downloads geographic data.

区域扩展保留原有主城区测绘。地形覆盖平原、骊山与秦岭北麓，远景山脊只作背景。水位、地表材质和楼层推断属于游戏中的估计，无法据此精确定位住户。扩展数据库与原测绘包一起提供下载。


### Night sky

`geo/radiance.json` is a crop of the 2025 annual [NASA Black Marble VJ146A4](https://landweb.modaps.eosdis.nasa.gov/data/userguide/BlackMarbleUserGuide_Collection2.0_20241203.pdf#page=6) observations from VIIRS on NOAA-20. We use the numerical aggregate published by [MZqk](https://github.com/MZqk/nightlights-china/tree/5fbdd497e2b6b6afb1445ede92bbe118ab831ecb) via lightpollutionmap.info. Each integer approximates the mean of the nonzero samples in a 120 arcsecond cell, in nW cm⁻² sr⁻¹. At the survey origin those cells span about 3.07 km east and 3.70 km south. Coordinates start at the northwest corner. Rows run south.

The satellite measures upward light. We use relative intensity to weight scattered light along the view direction, so the glow over the plain can be visible from the mountains. The air profile, hue and cloud response are artistic estimates. This layer has no per-building lighting or hour-by-hour readings.

Overcast winter nights bring the lowest simulated cloud closer to the taller buildings. See the [airport winter inversion study, 2021–25](https://www.hanspub.org/journal/paperinformation?paperid=153515) and the [Guanzhong haze study from December 2013](https://www.casb.org.cn/CN/abstract/abstract19486.shtml) for the seasonal context. Neither study supplies cloud heights over individual buildings. We use [a night view of the Greenland towers](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/skyline/cbd_district.jpg) to judge how the skyline can disappear into the cloud. Its date and exposure are uncertain.

A separate local field averages the road and building lights from the flight overview into 128 m cells. It also estimates the contribution from tall façades, keeping only the strongest projected source per cell to limit overlaps. Office lights change by hour and floor. The result represents plausible occupied floors and cloud reflections, with no measured operating schedule or individual window data.

To verify the crop in the source checkout, install Pillow and pass the pinned repository's `output/中国夜间灯光变化地图.html` to `python3 cities/xian/geo/radiance.py PATH --check`. The extractor verifies the SHA-256 of the 2025 numerical layer before reading any cells. No basemap, labels or artwork are included.

### Surface cover

Contains modified Copernicus Sentinel data 2025. The six [Sentinel-2 L2A](https://registry.opendata.aws/sentinel-2-l2a-cogs/) scenes from 16 June (48SYC, 48SYD, 49SBT, 49SBU, 49SCT and 49SCU) cover the plain and the surrounding ridges. The regional importer uses the [rectified observations](https://github.com/XX888QM/xian-3d-city-sandbox/tree/c1107f3ca7ce6a3f04229509507aba188ac4ae4a/src/xian) via Kyrie’s AI Lab. Field boundaries derived from 2024 and 2025 data are credited to Taylor Geospatial, [Fields of The World Global Data 2nd Edition](https://source.coop/ftw/global-data-2e), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The importer projects field outlines onto the survey grid and combines land use, slope, visible-band colour ratios, brightness and local contrast. The resulting 16 surface classes approximate summer cover. Five value bands per class guide the flight overview. A dark area can represent relief shadow or dense canopy. The game supplies its own colours, parcel patterns, tree placements and seasonal change. It cannot identify a farm’s crop or claim a particular garden exists.

The `biomes` block stores two row-major grids, west to east and north to south. Each byte holds two 4-bit classes with the lower nibble first. The first grid uses 32 m cells, followed by a 128 m grid for the distant scenery. See `biomes.classes` in `geo/region.json` and query the detailed grid with `python3 geo/read_region.py --at 108.943 34.261`.

地表分类融合 2025 年 6 月的卫星观测、地势、地块轮廓和用地数据。近地分辨率为 32 米。地表色彩、田垄、树种和四季变化由游戏生成，不能据此判断真实作物或逐树位置。机场的补充支路和人行道截到场界，场内优先采用已分层的航站楼与连廊。

### Grain fields on the Wei plain

The flight and ground views use the same `fields` block. A two-byte record covers 64 × 64 m. Byte one gives the row axis modulo 180° in 32 steps clockwise from north. Byte two gives a weight from 0 to 255. Zero suppresses the field pattern. The grid shares the origin, extent and row order of `biomes`. See `python3 geo/read_region.py --at 109.14428 34.49019` for a northern example.

The importer measures edges on the original June mosaic. Parallel and perpendicular edges vote for one set of axes over neighbourhoods of about 620 and 1,400 m. The stronger direction selects the long side. Neighbouring grid cells share an orientation across likely cropland until a road, settlement or weak response separates them. The 1,084 available field outlines have median bounding dimensions of 52 × 128 m. Of 630 outlines at least 85 m long with aspect ratio above 1.65, about 78% have long axes within 10° of the model and 94% match either axis. Most lie to the north. The outlines also inform land classification. This is a local consistency check. The game estimates boundaries, headlands and furrows throughout the region.

The cycle follows the [local wheat harvest](https://nyncj.xa.gov.cn/xwdt/zhxw/1930193391453855746.html), [summer maize planting on Shenheyuan](https://esb.sxdaily.com.cn/pc/content/202606/25/content_2049216.html) and [autumn sowing in Gaoling](https://www.xa.gov.cn/gk/xczx/zcwj/1972468643025985537.html). Actual crop species, colours and dates can vary. Mapped orchards have their own seasonal canopy.

渭河平原田垄方向按六月卫星观测中的边缘推算，步行和飞行采用同一组方向。北部样本的地块中位宽度约 52 米、长度约 128 米。地界、田埂、作物和轮作日期为估计值。样本分布偏北，局部吻合率无法代表全域精度。

### Inner city from the air

The [four-scene June observation](https://github.com/XX888QM/xian-3d-city-sandbox/blob/c1107f3ca7ce6a3f04229509507aba188ac4ae4a/src/xian/ground-ortho.jpg) covers about 22.5 × 21.5 km. Contains modified Copernicus Sentinel data 2025. The scale follows a fit to the larger mosaic. In 39 areas where edges matched well, the median shift of bright returns relative to building footprints was about 9 m to the east. The classifier in `geo/canopy.py` corrects the sample by 8 m. The difference can include parallax, projection and survey errors. Individual buildings retain their vector coordinates.

The `cityCover` grid starts at X −11,000, Z −11,440. It has 2,240 columns and 2,140 rows of 10 m cells. The lower four bits of a byte come first. Each value is one of 16 estimated classes. A dark return with a strong green response suggests canopy. Bright roofs can resemble concrete yards and greens can include lawns or low shrubs. The surveyed shore takes precedence over colour. See `cityCover.classes` in `geo/region.json`. The flight view assigns a diffuse material to each class and blends the perimeter into the regional layer.

城区上空以 10 米网格区分树冠、硬地、深浅屋面和水面，远处与 32 米分区逐渐过渡。判读依据是 2025 年 6 月 16 日的地表观测。屋顶和院落的用途、树木品种及冬季外观仍有推测成分。

### Orchard plots and planted rows

The land-use layer also includes small orchards derived from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The source is the [19 December 2026 regional extract](https://github.com/XX888QM/xian-3d-city-sandbox/tree/c1107f3ca7ce6a3f04229509507aba188ac4ae4a/data) via Kyrie’s AI Lab. The `districts` entry in `geo/inputs.json` pins the PBF and its SHA-256. The regional build calls `geo/orchards.py` after classifying the terrain, before making the flight overview. To regenerate the layer in a source checkout, run `python3 cities/xian/geo/region.py INPUT_FOLDER` with the inputs and packages described above.

A 16 m cell qualifies when its centre is inside a closed way marked `landuse=orchard`. The supplementary pass only fills unclassified ground. It keeps existing farmland, parks, settlements and water, excludes hard surfaces and water identified in the core, and requires a regional surface class from 1 through 10. Small or narrow plots may miss every cell centre. Missing nodes and relations without tagged closed ways are skipped. The imagery and mapped boundaries have different dates. Rows, growth stages, crown shapes and species mixes are estimates for the simulation.

The `orchards` entry in `geo/region.json` counts valid closed ways in the input, ways with a cell centre in the region, distinct candidate cells, previous orchard matches, additions and the final orchard-cell total. From the extracted ZIP, run `python3 geo/orchards.py --out orchards.csv` to export all orchard cells in the final layer. Each row describes a run of adjoining cells by its north-west corner, width and depth in local metres, with x increasing east and z increasing south. The same ODbL licence applies to the export.

### Supplemental survey vectors

`geo/region.json` records the counts of added parts. The `routes` block follows the same v1 vector schema as the core, with its own name table and no leading grids. It adds these ODbL observations from the credited public extracts.

- Footprints use the XBLD v2 origin and decimetre outline coordinates plus names. CityPatch discards the source’s height and appearance fields. The importer keeps valid single rings of at least 10 m² clear of core buildings, other new buildings, road centrelines and mapped water. These additional heights are estimates. The building count includes multiple parts of large structures.
- The supplementary roads, railways, paths and civil airport runways are clipped to the outer region. Matching core nodes replace clipped endpoints only along observed lines. The matching tolerance is 2.65 m, allowing for local projection differences and rounding. Widths are mostly inferred from lane counts. Roads without a matching approach remain open-ended. Routes, particularly in the mountains, have incomplete coverage.
- The outer belt also includes secondary roads, residential streets, paths, marked crossings, signals and stop locations from the [19 December 2026 OpenStreetMap extract](https://github.com/XX888QM/xian-3d-city-sandbox/tree/c1107f3ca7ce6a3f04229509507aba188ac4ae4a/data), via Kyrie’s AI Lab, © OpenStreetMap contributors, ODbL 1.0. Inputs and checksums are in `geo/inputs.json`. Road samples must match both the direction and the position of an existing line to count as overlapping. If a side street shares a node with one of these matched sections, the main line can receive a junction at the projected node. Bridges and tunnels are excluded from that projection. The additional length includes parallel carriageways and paths. It is not a measure of unique street length.
- Export the mapped bus stops with `python3 geo/read_region.py --platforms stops.geojson`. The optional name filter also works on stops. A null shelter field means that no yes/no value was available. Listed route references come from this extract and may be incomplete or obsolete. The game moves stop furniture to a nearby clear kerb, omits unsafe placements, and estimates the structure from tags, street width and district. `geo/read_infill.py` exposes those placements in the `stations` block as JSON rows. Each row contains a zero-based stop index, local x and z in sixteenths of a metre, angle along the kerb in units of 1/4096 radian and structure (0 pole, 1 board, 2 shelter). Only the signed routes in the road-transit activity provide rides.
- Named places supply search results and local context. The original core names take precedence, then the corrections in `geo/labels.json`. Search points can represent the centre of a venue. They do not locate an entrance or a residence.
- After extracting the data archive, run `python3 geo/read_region.py --name 兵马俑 --out pits.geojson --places places.json` to export matching geometry in WGS84 and the full place table in local metres. The same licence applies to both exports.

补充建筑只读取地理轮廓和名称，楼高全部估算。保留原始主城数据，外围的部分道路与铁路无法接续。搜索位置可能是景点中心，不能当作精确出入口。

### Courtyards

The core vector file carries only exterior rings. A second pass over the pinned 19 December 2026 OpenStreetMap extract matches the entire undirected perimeter at ⅛ m resolution. It retains 1,036 inner rings on 724 matched building parts. Individually modelled sites keep their dedicated layouts. These are horizontal observations. Interior elevations, trim, roof pitches and doorway positions are estimates.

Run `python3 cities/xian/geo/footprints.py INPUT_FOLDER` with the exact file listed under `courtSurvey` in `geo/inputs.json`. Each record in `geo/courts.json` gives the zero-based building index in the core file, the OSM relation ID and one or more rings. A ring stores alternating east and south offsets from the building's first vertex in eighths of a metre, with implicit closure. For example, relation 17351237 preserves the courtyard at the south end of Beiguangji Street.

### Da Ci’en and Dayan South Square

[Da Ci’en](https://www.openstreetmap.org/way/1416050971), [the square](https://www.openstreetmap.org/way/1416050964), [the pond](https://www.openstreetmap.org/relation/19371178) and their internal paths, beds and enclosure in `geo/precinct.json` derive from © OpenStreetMap contributors, ODbL 1.0. This layer uses the same `courtSurvey` source and projection as the building courts above. Rebuild with `python3 cities/xian/geo/precinct.py INPUT_FOLDER` or append `--check` to compare without writing. Each pair of integers gives east and south offsets from `origin` in units of `pitch` metres. Each plot starts with an exterior, followed by its interior rings. Walls are open lines. The three small bridge decks follow their mapped polygons.

Explicit islands divide the water surface. Walking widths on unmeasured links and the paved strips between the temple gate and the square are estimates. The water depth, outside wall height and individual planting positions apart from [the marked scholar tree](https://www.openstreetmap.org/node/13013430642) are reconstructed. [Model notes](../heritage/CIEN.md) distinguish the roof forms and give a repeatable view.

### Passages, lanes and ground-floor limits

Run `python3 cities/xian/geo/clearance.py INPUT_FOLDER` after the two surveys and courtyard import. The same core OSM extract identifies 74 streets and paths tagged as building passages. They stay on the surface, including the short city-gate sections. Short rail underpasses are treated separately below. Other tunnels retain their underground flag. A perpendicular survey between opposite rows estimates the alignment of residential streets. The correction moves shared vertices together. At Chenjiazhuang and Nanyaotou the measured intervals between staggered façades constrain each leg separately. The alignment and width estimates affect 882 way sections. Of these, 348 include vertex changes. The [Ba River approach](../chanba/README.md#ba-river) keeps the original centre line. Eight sections along Haojing 1st Road, Yunfei Lane, Guang’an Road and Qiyuan 3rd Road include estimated median flares or width adjustments at tunnel mouths. The remaining corrections bound road width by repeated observations of a near wall, a gate opening, a stair landing or another physical limit. Repeated observations of a corridor cannot establish lane markings or ownership.

`geo/lane_fit.json` rows give way index in the concatenated core and regional surveys before removal of the old barbican walkway, width in metres, and triples of vertex index and corrected east/south metres. `geo/clearance.json` starts with the surface passage way indices. Other rows give building index, treatment, estimated minimum clearance and surviving sections. The first ring of a section faces out and further rings delimit courtyards. Coordinates alternate east and south in 1/32 m increments from the first original vertex. Building and way indices are independent and count from zero. Supplemental buildings follow the core sequence.

The game retains the upper levels over short passages supported on both sides and crossings with explicit evidence of overhead construction. Long alleys can divide one survey footprint into several wings. Where an unnamed unmeasured footprint lies almost entirely in a traffic corridor, the game omits its remaining slivers. All original outlines remain available in the source layers. A road through a group of buildings can be outdated, so these adjustments are interpretive.

Gate widths describe the asphalt through a single opening. At [Heping Gate](https://www.openstreetmap.org/way/447556688) and [Yuxiang Gate](https://www.openstreetmap.org/way/447556697) the approaches carry more lanes than an individual arch permits. The traffic layer uses the narrower width there. On [Dianzi 5th Road](https://www.openstreetmap.org/way/245404537) and [Dianzi 6th Road](https://www.openstreetmap.org/way/1333752200), both marked 15 m and two lanes, we allocate 7.17 m of the width to two running lanes. The remaining margin accommodates the existing frontage, including [this building](https://www.openstreetmap.org/way/1413082694). These are estimates of usable space. They do not give surveyed kerb locations.

### Building profiles and infill

The additional building database in `geo/infill.gz` is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Its WGS84 outline layers and accompanying numerical classifications come from the [Xi’an data archive of Kyrie’s AI Lab](https://github.com/XX888QM/xian-3d-city-sandbox/tree/c1107f3ca7ce6a3f04229509507aba188ac4ae4a/data). The inputs, hashes and revision are in `geo/inputs.json`. [Original credits and transformation history](https://github.com/XX888QM/xian-3d-city-sandbox/blob/c1107f3ca7ce6a3f04229509507aba188ac4ae4a/THIRD_PARTY_NOTICES.md). No source software, artwork or rendered imagery from that project is included.

- The administrative clip uses © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), Xi’an relation 3226004, 19 December 2026. Additional outlines use © [Overture Maps Foundation](https://overturemaps.org/), Buildings 2026-12-16.0. Both databases are credited under ODbL 1.0.
- Yue Zheng, Xucai Zhang, Geng Liu, Yangzi Che, Youli Zeng, Yan Yi, Caigang Zhuang and Xiaoping Liu (2026), [CBMF v2](https://doi.org/10.5281/zenodo.18595960). Building use, outlines and height estimates from [3D-GloBFP](https://doi.org/10.5281/zenodo.11397014).
- Qian Shi and colleagues (2023), [East Asian Buildings](https://doi.org/10.5281/zenodo.8174931) via Overture. Heights where available use Wanben Wu (2023), [CNBH-10 m](https://doi.org/10.5281/zenodo.7923866), 2020 building height estimates.
- Zhen Zhang, Xin Huang and Jiayi Li (2026), [Two-tier functional atlas of buildings in China](https://doi.org/10.5281/zenodo.20466219), with [PDLC 2021](https://doi.org/10.5281/zenodo.17231974) and [district data](https://doi.org/10.5281/zenodo.23589882) by Longxu Yan.
- Hanyu Yin (2026), [BMAT v2](https://doi.org/10.6084/m9.figshare.31569370.v2). Wall material classes inferred from 2014–2022 streetside observations. No photographs are included. The academic datasets above retain their respective authors’ [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) notices.
- Contains modified Copernicus Sentinel data 2026. Roof classes are based on [Sentinel-2 L2A](https://registry.opendata.aws/sentinel-2-l2a-cogs/) observations from 30 August, 6 October and 28 November, using at least two usable scenes per sample at 10 m resolution.

- Martino Pesaresi and Panagiotis Politis, European Commission, Joint Research Centre, [GHS-BUILT-H R2023A](https://data.jrc.ec.europa.eu/dataset/85005901-3a49-48dd-9d19-6261354f56fe). The net mean building heights represent 2018. The 100 m grid was sampled over the third ring area by Kyrie’s AI Lab. The [distributor’s notice](https://github.com/XX888QM/xian-3d-city-sandbox/blob/c1107f3ca7ce6a3f04229509507aba188ac4ae4a/THIRD_PARTY_NOTICES.md) identifies the source of the file named `cnbh-grid.bin`. CityPatch transforms the grid axes to survey metres and interpolates between nonzero cell centres. The 10 m CNBH product listed above is a separate input.

CityPatch clips whole valid rings to the game area, projects to the same local metres as the base map and matches material and roof observations before registration. Only unambiguous near-coincident centroids receive these fields. Building attributes can also transfer to one existing outline with intersection over union above 60%. A direct material observation wins. For local registration, similar outlines vote on a translation within a 256 m cell and its immediate surroundings. A cluster needs at least ten consistent ties and two thirds of local votes. Existing geometry stays fixed. The projected additions use one-eighth metre coordinates. The importer rejects courtyards with holes, water, steep sites, conflicts with existing buildings, roads, authored structures, pedestrian reserves and access points. This rejects some real structures. The surviving outlines can still be incomplete, displaced or out of date.

The flight map blends new roof colours and night illumination into 32 m cells, weighted by the area of each intersecting footprint. On the ground, clusters of buildings can replace generic grass with pavement in unclassified or agricultural cells. Yard surfaces and the light levels of all windows are estimates. The two spatial layers in the data download are `addresses` (little-endian 32-bit words, lower 23 bits give the row-major flight cell, bit 23 indicates a yard) and `rgba` (sRGB and a lamp intensity byte in address order).

The additional OSM pass matches complete buildings in the 19 December 2026 regional extract by shape. It requires centroids within a metre and at least 92% intersection over union, with a single match on each side. It adds 10,936 use codes and 149 missing height records, of which 20 give metres and 129 give floor counts. Individual heights for these counts use 3.08 m per floor for general buildings or 3.6 m for commercial ones, plus 0.55 m. Mapped building parts, canopies and existing heights are excluded from height transfer.

Read the counts with `python3 geo/read_infill.py`. Export additional rings intersecting a local window with `python3 geo/read_infill.py --at 24440 -11395 --radius 750 --out lintong.geojson`. Use `--original 1200` for a zero-based profile in building order, core then regional. The `estimate` field contains the upstream model height. The `osmWay`, `height_m` and `levels` fields identify supplementary map tags. A missing value stays null. The game separately fits floor counts, parapets and roof forms. It prioritises authored landmarks, tagged heights and row spacing. The material colours, seams and maintenance state are visual approximations.

In a full source checkout, rebuild the regional layer and [metro entrances](../metro/README.md) first. Run `python3 cities/xian/geo/infill.py /path/to/input-folder --fetch` with the project Node runtime, dependencies and Python packages for the regional importer plus PyArrow. Omit `--fetch` for local inputs. The neighbourhood file uses a little-endian XAI4 header, per-tile building and vertex offsets, per-bin coverage, roof and yard mosaic, original and additional profile words, local vertex deltas, ring lengths, bus stop placements and an unsigned byte per block height cell in row-major order. The upper seven bits of a profile index the OSM use table. Supplementary heights in the header are tuples of original index, OSM way ID, metres and floors, with zero for missing values. The standalone reader needs only the Python standard library.

新增轮廓来自多期公开地理数据。原始图层、投影、匹配、筛选和再发布许可见本节。记录数包括建筑分部。另有 149 条 OSM 高度或楼层记录来自一对一轮廓匹配。2018 年平均净楼高栅格只表示街区尺度的分布，无法反映此后新建的小区。原楼高标签优先，推算高度、年份不同的街景材质类别和十米分辨率屋顶色系均存在误差。无法由此确定每栋楼的门牌、入口或内部结构。运行 `python3 geo/read_infill.py` 查看统计量和提取方法。

Unverified footprints in a narrow reservation between opposing one-way roads are excluded from both outer buildings and infill. The filter measures headings, the offsets of the footprint centroid and the gap after subtracting road widths. This keeps West Street open at Qiaozikou. It could also remove a real kiosk on a centre island. The importer records this count for regional outlines under `survey.dividers`.

### Inland waters

The importer rasterises vector shores, islands and watercourses on a four-metre grid, filling gaps with the original cover outside a 16 m buffer. A signed distance field extends approximately 32 m into each bank. Each sparse 64 m patch in the `shore` block has a little-endian uint32 row-major address, 16 × 16 signed int8 quarter-metre distances (negative in water), then 4 × 4 little-endian uint16 body codes. Codes 1 and 2 are channels and moat. Other bodies index the `lakes` table from 3. The data reader reports the nearest distance and the northwestern code in its 16 m cell.

Open-water elevation and depth are gameplay estimates. Each lake’s surface uses a lower quantile of local ground heights, with an allowance for the bank. Channels follow the terrain. Regional streams and reservoirs can differ substantially from present-day conditions. There are no tide, gauge or bathymetric observations. Water use in the game does not imply public access or permission to fish.

地理数据提供水岸轮廓。水位、水深、护坡、部分渠道宽度及桥面净空依据地形和通行需求估计。

For the moat, code 2 in the water body grid selects the optics in `terrain/moat-light.js`. The [south gate aerial view](https://github.com/66SHUN66/china-anime-pilgrimage-map/blob/bc04a2e405992c28894214f9617f4e4a3f4b1248/assets/img/bld_xian_real.jpg) shows a deep green reflection between the road bridges, with sky on both outer reaches. The [southwest corner](https://github.com/RZY631/Xi-an-Travel-Tips-Website/blob/744b3e63b7006d995de56136abb5659c04ae336f/WebRoot/images/park2.png) shows the wall and promenade reflected across most of the channel. The game estimates sky exposure from the two deck sections and silhouettes. Local reflections use the current camera image and lose detail at the frame edges. Water clarity, cloud cover, the height of the trees and the camera lenses are estimates. Both photographs were used for comparison only.

#### Sediment and the Jing–Wei confluence

The [Gaoling county gazetteer](https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/xas_16198/201405/P020240923619020709431.pdf#page=91) describes a July–September flood season and a December–March low stage. The Jing can run clearer than the Wei and vice versa. See the [April 2021 hydrologist interview](https://sx.sina.com.cn/news/b/2021-04-11/detail-ikmyaawa8976079.shtml), [February aerial](https://www.chinaqw.com/qx/hd2011/2019/02-03/30171.shtml) and a [discussion of changing river conditions](https://www.china.com.cn/cppcc/2017-08/03/content_41338997.htm). These are seasonal tendencies. The relative turbidity and length of the mixing zone can vary on any day.

The [alluvium importer](../geo/alluvium.py) uses the Jing, Wei, Ba, Chan and Feng polygons together with the four-metre water grid. It classifies sandy returns from the June mosaic only in groups that reach a mapped channel. In the fork, the divide runs from the southern lip of the Jing to the first full section of the Wei. It follows the north bank east through the bend. The first few kilometres of mixing, local wetness, fine relief and sediment streaks are inferred. Changes of month do not move fishing spots, crossings or the shoreline.

Each `alluvium` slot covers 256 m. Two little-endian address bytes in RG select a one-based slot after the index. Zero means no data. One 16 m guard cell surrounds the 16 × 16 interior. R holds the fraction of wet channel samples. G estimates exposed or shallow sediment. B estimates silt in the water and distance from the channel on exposed sand. A encodes the contribution from the Jing (64–255 in the Wei system, 12 in the other three rivers). Values are relative weights, without units of concentration.

泾渭汇流口的清浊、滩面和树木随地表分类和季节变化。卫星观测只能说明当日地表的颜色特征。水色、混合带宽度和沙洲浅沟是估算，不能作为实测水情或涉水依据。

### Height corrections

The original archive records 800 m on a 56 × 48 m research institute footprint at −6537, 4950. A [separate height audit](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/audit/heights_report.md#L423) flags both the 800 m and 330 m labels. Its point projects to −6537.69, 4949.61 and the area also matches. We use the reported 12.6 m low-rise estimate. The correction in `geo/labels.json` matches the name, first vertex and original height together. This height still needs field verification.

西安公路研究院的原始高度标记存在矛盾。将位置、名称和建筑面积与另一份高度审计比对后，游戏采用 12.6 米的估计值。

For untagged residential buildings, `blocks/rows.js` searches for similarly oriented neighbours of comparable depth and frontage. Only a source height or a height derived from source levels can transfer to a close match. The gap between parallel façades, spacing, use and the 2018 mean help distinguish walk-ups from high-rise estates. Numbered buildings in newer estates often have a narrow profile and an open court. Their layout can outweigh the older height grid.

To calibrate these rules, we masked the heights of 973 ordinary buildings together, including their neighbours. `node test/xian-infill.mjs` repeats this check. Mean absolute error fell from 18.7 m to 15.3 m. The number of buildings below 33 m predicted above 50 m fell from 50 to four. The reverse error still affected 90 buildings above 50 m. A separate calibration sample compared 483 numbered outlines with [published storey counts compiled by Kyrie’s AI Lab](https://github.com/XX888QM/xian-3d-city-sandbox/blob/c1107f3ca7ce6a3f04229509507aba188ac4ae4a/data/xian-residential-levels.json). Using the same residential storey conversion, the mean absolute difference fell from 44.8 m to 14.2 m. The second sample concentrates on new estates in southwest Xi’an. Its floor counts were used only for comparison. Neither sample measures citywide accuracy. The playable version retains the available height tags.

无楼高标注的住宅结合相邻建筑的进深、开间、朝向、排距、用途和 2018 年街区平均净楼高来估算。两组校准样本都存在选择偏差，尤其是带大裙楼的高层和近年新建小区。用于校准的高度样本有限，同一小区内也可能有明显误差。原有高度及按底图层数换算的楼高优先。

### Flight overview

`geo/aerial.py` rasterises the credited building, transport, land-use and shoreline observations over the same 81,920 m square as the regional grade. The `overview` block contains 2,560 × 2,560 row-major cells, west to east and north to south. Each cell contains three bytes of estimated sRGB colour and one byte for relative artificial light. The colours represent land use. This raster contains no satellite photographs or measured illumination.

Above street level a local 4 m grid refines that overview using the same street polylines and buildings as the ground view. The renderer streams 512 m squares around the camera. Its road shoulders, projected shadows and roof edges are approximations. The grid does not change ground access or collision geometry.

航拍远景是根据道路、建筑轮廓、地表分类及水岸推导的示意图层。色彩、夜间亮度及林地分布按游戏需要估算。

### Xianyang Airport

`geo/airside.json` contains the four civil runway axes, four apron polygons and numbered gate points derived from the credited regional aeroway extract. Rebuild it with `python3 cities/xian/geo/airside.py INPUT_FOLDER`. The [OurAirports public domain runway list](https://github.com/davidmegginson/ourairports-data/blob/a842d5b3fb0ae15b061d5e20289322974134a499/runways.csv) supplies elevations in feet for both ends of 05L, 06L and 06R. The game converts these to metres and fits smooth profiles. The middle apron and the missing profile for 05R are estimates. The list gives 12,467 ft for 05R without coordinates. The mapped line that joins the taxiways is about 3,003 m long and sets the in-game length. Flight operations, parking and lighting are fictional. This reconstruction is unsuitable for navigation.

The same extract supplies the outlines of terminals 1, 2, 3 and 5 and 104 gate locations. The importer uses Shapely 2.1 or newer. It sets u along 05L from the southwest end and v perpendicular to the southeast, in metres. The file retains the outlines in this frame. Simplified pier walls, openings below the links and gate normals estimate the shapes of the concourses and boarding bridges. The playable parts of T3 and T5, vaulted roofs, entrances, signs and parked jets are interpretations. Five further footprints opposite T3 and T5 supply the boundaries of the transport hub and neighbouring blocks. Parking uses, storeys, sheltered walks, and landscaping are inferred. The departure displays show invented services tied to the in-game clock. Security areas are outside the playable halls.

咸阳机场按四条民航跑道及滑行道的开放地图线位制作。05R 在公开跑道表中长约 3,800 米，缺端点坐标。游戏依照有端点、能衔接滑行道的约 3,003 米线位。四座航站楼轮廓与 104 个登机口位置来自同批地图。T3、T5 可走动的公共大厅、屋面、门位、连廊、机位、05R 高程、停机区、照明和飞行活动均有推定或虚构成分。楼前接驳区与停车楼参考了五座楼体的轮廓，具体用途、层数、雨棚和绿化为估算，屏幕班次为虚构。请勿用于现实飞行。

### Metro and bridge grades

The game fits supports to the deck profiles and nearby obstacles. [Pier choices](../geo/PIERS.md) explains the derived estimates, their storage in `geo/piers.gz` and how to verify them. In the survey archive, open `geo/PIERS.md`.

The street entrances and railway alignments derive from the same OpenStreetMap and regional transport data credited above. Editions with rail travel include the alignments and an exporter. In these editions run `python3 metro/read_metro.py --name 钟楼 --out bell.geojson` from this archive to export selected alignments, platform centres and entrance reference points. Omit `--name` to export all of them. All editions retain the entrance structures in the street scene. In `metro/gates.json`, x and z are local metres at a gate, and yaw is a bearing in radians from north towards east. An M marks an estimated entrance. The game offsets access points for walkability. It estimates platform depths, places above-ground sections underground and simulates departures.

Bridges use the horizontal survey geometry. A nominal deck rise of 6.08 m at road crossings allows for the depth of the bridge and vehicle clearance. The ramps extend along connecting ways. Stair rise, pier positions, railings, junction grades and the connection to the second floor of SEG are modelling estimates. Do not use these data for real-world navigation or height restrictions.

地铁线路及出入口根据上述开放地图数据整理。出入口会为通行空间避让，标记 M 的为估算位置。站台深度、列车班次、桥面标高、楼梯及桥墩位置均为模拟。现实中的地面和高架地铁区段在游戏中也按地下运行处理。此数据不用于现实导航或车辆限高判断。

The browser reads the solved road and viaduct profiles from `geo/roadbeds.gz`. To reproduce them in a source checkout with the same survey, region, infill and alignments, run `node cities/xian/geo/bake-roadbeds.mjs` from the project root. Add `--check` to compare every offset, landing, station datum and the decompressed file without rewriting it. Construction happens before the districts replace individual segments.

In this archive run `python3 geo/read_roadbeds.py` for totals or add `--all` for JSON lines. `--way` selects a zero-based way index at construction time, independent of the OpenStreetMap ID. The little-endian XRB1 records store platform levels in metres as binary64, endpoints in eighths of a metre and binary32 offsets above local ground in metres. Each `starts` entry gives the sample at an original vertex. The samples between consecutive vertices are evenly spaced. Landing arms link that vertex to a way and two coordinate offsets (x slots in its alternating x,z array).

高架站台标高及桥面起伏沿用上述估算。可用 `python3 geo/read_roadbeds.py --all` 逐行导出。道路编号为建模时的数组序号，与开放街图的编号不同。端点坐标和相对地面的高差输出单位均为米。

### Estimated building heights

Run `python3 blocks/read_levels.py --all` to inspect the estimates by footprint
index. A null height leaves the input or the site's own model in control.
An estimate is the game height in metres before extra roof volumes. The index
follows the core and regional footprints at the start of the height fit.
Separate infill rows do not use this table.

The little-endian XBL1 header contains the four-byte tag, footprint count,
footprint order check and secondary roof count as 32-bit words. It precedes
one unsigned 16-bit height in decimetres per footprint (zero means unchanged)
and the 32-bit indices of additional roof shapes in collision order. In a
source checkout, run `node cities/xian/blocks/bake-levels.mjs --check` to
repeat the fit and compare heights, roof slopes and mechanical rooms. Omit
`--check` to regenerate the table.

用 `python3 blocks/read_levels.py --all` 可导出建筑估算高度。单位为米。
空值表示该项沿用原始记录或独立模型。序号是估算前主城与区域建筑轮廓的
排列顺序。另行补建的街坊不在这张表中。估算高度不能当作实测数据使用。

### Bell Tower pedestrian passage

`geo/passage.json` records the below-grade boundary, corridor lines, lower and upper stair positions, half widths and metro access axes in local metres. Positive x is east and positive z is south. The source lines are from the same OpenStreetMap survey. The measurements for widths, turns, interior depth, finishes and the terminal walls by the train entrances are modelling assumptions. Eight flights follow surveyed steps. In the west the corridor ends by the square without a mapped stair. In the northwest a tunnel segment joins a level footpath. Both exits use fitted flights. No continuous loop was assumed across the unsurveyed northwest gap.

Run `python3 cities/xian/geo/passage.py` in a full source checkout with Shapely 2 to derive the file. The ten numbers on the passage plans identify steps within the game. They do not match official street exit numbers. In the game, metro entrances C and J connect to this hall. For each interior entrance, `metro/gates.json` records the approach level as y in metres.

钟楼地下通道平面来自同一批开放地图测绘线。八处楼梯沿用已有线位，西侧广场和西北两处连接段为推定。通道宽度、净高、装修、地铁接驳位置及示意图编号仅用于游戏，不能用于现实导航。

### Yongningmen pedestrian passage

`yongning/survey.json` contains the east–west spine, stair endpoints, half widths, fitted wall outline and a link to the station. Coordinates are local metres east and south. The spine follows way 1411195178 in the 19 December 2026 core extract by © OpenStreetMap contributors. See `courtSurvey` in `geo/inputs.json`. The walls, sections, station approach and finishes are estimates. Rebuild in the source checkout with `python3 cities/xian/yongning/survey.py /path/to/region-inputs`, osmium and Shapely 2.

永宁门地下通道采用开放街图的四组楼梯、两条支线和东西向主通道。模型中的净高、宽度、墙体和站厅入口是估算值，仅供游戏使用。

### Bell Tower and Drum Tower

The local centres and axes use the original survey. The [architectural description](https://github.com/MarshalW/my-jupyter-notebook/blob/b787fa711f5b32d7836b33adc057c31b5f17657b/llm/llama_index/tree-index/data/钟鼓楼.txt) places the winding stair in the southeast of the Bell Tower and the timber stair on the west of the Drum Tower. Both have two occupied levels. The Bell Tower has a 35.5 m square masonry platform, 8.6 m high, a 36 m crown, an open colonnade, painted ceiling coffers and exposed corner beams upstairs. The [west elevation](https://github.com/lidaimor/html-css-demo/blob/5de8f9a09d23d98965defb81a35fed81ffb93994/07_西安网站/img/z10.jpg), [oblique view](https://github.com/lidaimor/html-css-demo/blob/5de8f9a09d23d98965defb81a35fed81ffb93994/07_西安网站/img/p3.jpg) and [night detail](https://github.com/TinySnow/GithubImageHosting/blob/45efbb3bb1b75e5c4a947f3e332ee76661889a74/blog/articles/literature/20240923183607.png) inform the masonry joints, drain, column boards and lacquer. Photographs served as references only.

To compare the silhouettes, align the platform corners, the spring of the arch and the top of the finial first. The [Bell Tower section](../heritage/bell-section.js) places the three drip lines 13.78, 20.77 and 24.06 m above grade at midspan. Their corners rise by about 0.60, 0.62 and 1.04 m. These estimates keep the gallery doors clear. On the west face, look for recessed stone frets around the arch and gilt scrollwork on a red ground under the upper railing. The model uses the same two patterns on the other sides.

钟楼三道檐口按西面和西南面两张照片推算。对照时先找台基转角、拱脚和宝顶，再看每层檐口中心和翼角。石券刻回纹，二层栏板下用红底金色卷草。纹样和色彩为近似复原，阴天的琉璃瓦与暖灰砖面取色参考西面照片。

Both towers use four inferred flights of twelve steps. Heights above the lower deck, stair widths, timber joints and furniture are estimates. The paired texts include original lines and reconstructions of partially legible characters. The Bell Tower’s doors open as the player approaches either gallery. The game keeps the central passage open. The same access may be closed in the real city.

The description identifies 64 carved scenes. The game uses original interpretations of six named subjects and imagined landscape and figure compositions for the remaining panels. Their positions are conjectural. The [night view from the northwest](https://github.com/GZ-Metal-Cell/GZ-Metal-Cell.github.io/blob/2359da215bbe735eaab04b166031f323db418784/posts/Diary-%E6%AF%95%E4%B8%9A%E6%9C%80%E5%90%8E%E7%96%AF%E7%8B%82%E4%B9%8B%E8%A5%BF%E4%BA%AC%E8%A5%BF%E4%BA%AC%EF%BC%81%EF%BC%88%E8%A5%BF%E5%AE%89%E5%9F%8E%E7%AF%87%EF%BC%89/122019.webp) and a [close view of the doors](https://github.com/TinySnow/GithubImageHosting/blob/45efbb3bb1b75e5c4a947f3e332ee76661889a74/blog/articles/literature/20240923183607.png) informed the lighting. Exposure, season and fixtures can differ.

钟楼一层东南角、鼓楼一层西侧可登楼。每座楼的四跑木梯、楼板高程、彩画与陈设按建筑描述和照片推算。楹联部分文字为创作补配。游戏保留钟楼四面券洞通行，门扇、围挡及参观范围和实景有差别。

钟楼门扇共做了 64 幅木刻，其中 6 幅取材于有文字记录的故事，包括木兰从军、嫦娥奔月、西厢听琴、伯乐相马、柳毅传书、八仙过海。其余 58 幅为原创山水和人物，构图、排序及所在门扇均为推演。

The west and southwest photographs show 24 posts across the uninterrupted front, including both corners. The model fits 23 intervals over the 35.14 m between the end post axes. It uses the same interval on the other uninterrupted sides and fits a whole number of shorter panels at the stairs. The clear spans around the door are estimated from the column positions in both photographs. [The bell and the stone screen at night](https://github.com/TinySnow/GithubImageHosting/blob/45efbb3bb1b75e5c4a947f3e332ee76661889a74/blog/articles/literature/20240923183648.png) show the long red beam facing west. The model places the replica in the northwest corner. The six curves at the mouth, 2.47 m casting height and 1.65 m diameter follow a [secondary description of the original at Beilin](https://github.com/tsb-19/Chinese-Museum/blob/e2dce079afd0322c275017ff2423850d85d22452/museum/xian-beilin.html). The 1997 copy may differ. The contours, metalwork and finish are approximations.

两张西面照片中连续一面的石栏可辨认出含两端在内的 24 根望柱，模型按 23 个开间排布。另两面连续石栏沿用此间距。楼梯分段、抱柱楹联位置及景云钟复制品的尺寸由照片与原钟资料推算。

The [night close-up](https://github.com/TinySnow/GithubImageHosting/blob/45efbb3bb1b75e5c4a947f3e332ee76661889a74/blog/articles/literature/20240923183607.png) shows a continuous run of brackets and paired curved supports by the columns. Comparing the spacing with the west elevation gives about fifteen intervals across the lower eave. The [rafter ends](https://github.com/TinySnow/GithubImageHosting/blob/45efbb3bb1b75e5c4a947f3e332ee76661889a74/blog/articles/literature/20240923183546.png) show staggered rows below the tiles. The interlocking laths, carved metal, flower studs and worn bricks here are interpretations drawn for this model.

A [festival view from the southwest](https://github.com/RZY631/Xi-an-Travel-Tips-Website/blob/744b3e63b7006d995de56136abb5659c04ae336f/WebRoot/images/spot1.png) shows cream and purple flower beds with freestanding displays. The [daytime view](https://github.com/Zhangyi-cn/toursim/blob/35a004c0256cfa76da8e7d332c029cc7dad5cdb3/tourism-server/static/images/attractions/20250320_b9b0d270.jpg) shows lanterns at the corners and flags by the stone rail. The continuous western bed is also visible in [a view toward South Street](https://github.com/Zhangyi-cn/toursim/blob/35a004c0256cfa76da8e7d332c029cc7dad5cdb3/tourism-server/static/images/attractions/20250320_e7433cea.jpg). The game keeps access from the north, south and east. The positions of the four visible displays are estimated from the festival view. The other two, the planting schedule, the light patterns and the greetings are original designs. February and October are game settings for showing the decorations. The photographs do not establish the current schedule.

据西面日景和檐下夜景推算，钟楼下檐一面约有十五个斗拱间隔。雀替、彩画、瓦当、椽头、钟体铸纹与砖面的修补痕迹均由程序绘制。环岛花带和节庆灯组参考了历史照片，花色、摆位、纹样和展期按游戏体验设计。节庆照片里的邮局在钟楼左侧，开元商城在右侧，镜头朝东大街。西侧券门前的花带按照片连通，北、东、南三处留出通道。

### Xi’an and Xi’an North railway stations

See [Xi’an from Jiefangmen](https://github.com/Piasy/LoveStory/blob/7ef5249458c81d5fc3b8b5db16f044b3ba445848/img/45.jpg) for the tall windows and roof of the south front. The entrance piers, façade louvers and projecting roof tubes take their proportions from [a Xi’an North entrance](https://github.com/mimiaomc/mimiaomc/blob/01e98a0238481bdf97eccbbd1dc0411f90fcd71a/西安北站.jpg). The main plans, public roads and station track alignments in `stations` and `trains/path.js` follow the OpenStreetMap extract credited above. Cross sections of the track fans set the width of the yards. Where streets pass through the footprint of a car park the game puts the deck above the road.

The waiting halls, shops, stair layouts, forecourt furniture, overhead wiring and internal displays are approximations for exploration. People can walk to the existing metro entrances. The two surface trains perform local movements entirely inside the yards. No passenger timetable, ticketing or intercity service is simulated. For rolling-stock dimensions we checked published CR400AF and CR200J1-A specifications from China-EMU via the [model index](https://github.com/luhangyu508/railway-atlas/blob/44d9e06be6c16be33a3dc048e845cd47aa807c03/data/model-parameters/index.json). The [front three-quarter view](https://github.com/woniu101/rail-atlas/blob/8089b9496442e3aadda3262b5ea1a279a324ea30/public/images/cr400af-photo.jpg) informed the proportions of the windscreen and red trim. The meshes and finishes are original. The measurements are approximate, particularly the cab profiles, suspension and traction equipment.

西安站和西安北站按底图车站轮廓、股道和道路制作。广场、站房细部、站台、停车楼架空层、车体和车内布局有推定成分。两组列车只在站区内往返、减速和停车。长途车票及城际载客暂未模拟。地铁乘车由独立活动提供。

### Andingmen and Anyuanmen

The line of the wall and the tower positions follow the OpenStreetMap survey. In the [west gate photograph](https://github.com/Thysrael/Thysrael.github.io/blob/f6177389641ea3ff90e48eb6a2ac10b843611833/source/_posts/吃喝玩乐-流浪长安/安定门近景.webp), the stone path is darker than the surrounding plaza. Two rows of lamps flank the passage. We used the opening to estimate the spacing of the lights, the bollards and the pavilions. The [north gate view](https://github.com/Vonng/vonng.com/blob/9e1e3bf835d1a0fe1eca902e7e0323d0c1a1e93c/content/trip/20200708-westward-changan/03.webp) shows the stairs and the rear galleries. An [account of the restoration](https://github.com/txtcn/data/blob/01779c64c4bc5e7aac827b0a24de0f37345c5276/mt.sohu.com/文旅发布/18483) distinguishes the archery tower from the main gatehouse lost in 1911. That part of the wall is open to walkers. The heights, steps, ornament, lighting and weathering are estimates. No photographs are bundled in the game.

安定门内广场的铺装、灯列与石墩按照片估算。安远门正楼已毁，游戏里从城上可隔瓮城望见箭楼背面，两侧沿砖梯上下。城门位置参考底图，标高、台阶尺寸、檐部装饰与灯光均为推定。

### Beidajie and Zhonglou exit B

The hotel frontage and three shorter neighbours use the four original OSM outlines. The public path connects Beidajie to Zhonglou B at the long eastern wall. The local survey places a JI Hotel near the northern end, an Honor shop near the southern end and Hailin Mansion behind them. No floor plans or complete facade survey were available. The heights, other shops, interior displays, paving, trees and furniture are interpretations. Do not use these entrances as real-world directions.

The eight prints inside the photo studio come from original in-engine views of the Bell Tower, Zhenguan Square, Shuyuanmen, the Giant Wild Goose Pagoda, the north skyline, Beiyuanmen, Anyuanmen and the lane at Xiangzimiao. The contact sheet in `zhonglou/studio.webp` is used only in the small photo frames.

## Interpreted street furniture

### Xiaozhai rice cakes

A [street photograph in Xi’an](https://github.com/Thysrael/Thysrael.github.io/blob/f6177389641ea3ff90e48eb6a2ac10b843611833/source/_posts/吃喝玩乐-流浪长安/强生买镜糕.webp) shows dark metal tubing, small casters, moulded roof tiles, lit white panels and a pair of hot drink urns. It informed the cart type. The Xiaozhai stand, its location, hours and menu are fictional. [Xi’an science outreach](https://www.xakpw.com/single/20456) describes a cake 5–6 cm across and about 3 cm thick. The food on the tray, the hand-held serving and the steamers use that scale. We rendered the display photographs from original Blender models in `life/menu.py`.

The arched covers at the two South Street stairs use the profiles visible in [Daugilas’s 2011 southward view from the Bell Tower](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/sky/05_view_from_belltower.jpg) as a reference. On the photo the near roof widths are about 18 percent of the distance between the two stair axes. The game uses the axes in the survey, about 46 m apart, with a narrower flight beside the hotel fence. The stair near the east corner of Kaiyuan follows [way 971995921](https://www.openstreetmap.org/way/971995921) up to [entrance 5](https://www.openstreetmap.org/node/8996182109). The glass cover and lamps follow a [blue-hour view across the roundabout](https://github.com/RZY631/Xi-an-Travel-Tips-Website/blob/744b3e63b7006d995de56136abb5659c04ae336f/WebRoot/images/spot1.png). Widths, heights, glazing bars and signage are estimates. In-game exit IDs identify paths in the game. These two photos serve as visual references only and are not included.

At the lower edge of that hotel view, two dark bronze lamp heads stand out against the road. Their four upturned arms, amber diffusers and the pairs of red pendants informed the six southern fittings. The height and orientation of each bracket are estimates, with clearance for the curved approach and the underground passage.

The same hotel view shows four tree seats parallel to the diagonal department-store wall. With the steps as a scale reference, the inferred centres are about 6.8 m apart. Species, lights, seat construction and the walking paths threading between them are interpretations of that streetscape. The plaza has varied over time.

The [residential court placements](../courtyards/README.md) also infer furniture from clear spaces in this survey. Neither the furniture nor the parked vehicles are observations of individual homes.

The first 430 m of the divided avenue north of the circle have a low central railing. The two carriageways are traced independently and their shared divider stays clear at crossings. The low median, rails and small trees at the outer kerbs are estimates.

The footprints of Hongfu Jiahui Plaza come from the survey. The game estimates 33.2 m for Block A and 31.6 m for Block B including the upper edge. The corner bay and horizontal lighting are illustrative. The footprints of Jinzhong Mansion, the bank and its northern neighbour and the location of the New World shopping centre also come from the survey. The storefronts, equipment layouts, signs and lighting patterns are illustrative. The earlier hotel frontage and new façades need not depict the same year.

### Bell Tower Hotel

The seven-storey block follows OpenStreetMap way 1290155887. The diagonal entrance, stone piers, upper windows and end pavilions use the [view across the roundabout](<https://github.com/GZ-Metal-Cell/GZ-Metal-Cell.github.io/blob/2359da215bbe735eaab04b166031f323db418784/posts/Diary-毕业最后疯狂之西京西京！（西安城篇）/122011.webp>) and the [building notes](https://github.com/Shad0w23333/xian3d/blob/ff6f9a518eddcb337280a87924064c40b7c1a8/research/refs/dossiers/core_south.json). The notes date it to 1983 and give no measured height. We estimate 26.45 metres to the main roof.

An [archived tourism listing](<https://github.com/sinb/TextClassify/blob/150c2f788b5942a058f5e4a7124c575c46af1827/data/train/A_宾馆饭店/xian06.txt>) names the café and describes travel services. The lobby, counter positions, gallery, furnishings, elevator and terrace are designed for the game. The sightline towards East Street comes from the [southwest view](https://github.com/RZY631/Xi-an-Travel-Tips-Website/blob/744b3e63b7006d995de56136abb5659c04ae336f/WebRoot/images/spot1.png). This does not establish its exact camera position or public access to the roof. The pictures on the gallery walls are views from the game.

西安钟楼饭店的轮廓采用开放街图，层数、门廊和窗带参考历史资料和外景照片。建筑高度为估算。大堂、画廊、电梯和屋顶露台为游戏内设计，未核实现实中的室内布局和屋顶开放情况。

### Looking out from Kaiyuan

The [2020 Sanqin Daily report](https://www.sohu.com/a/419153251_336604) ([text archive](https://github.com/txtcn/data/blob/01779c64c4bc5e7aac827b0a24de0f37345c5276/mt.sohu.com/三秦都市报网/18523)) places the public viewing terrace on the fifth floor of the department store. The game leaves the line of sight to the base, gallery and finial clear from the front rail.

A tower-only perspective fit has four possible orientations. In the 1237 × 829 festival photograph, the illuminated China Post sign lies near (442, 333), to the left of the tower. The mapped post office would appear on the far right from Kaiyuan. Fitting the 19 tower points together with the storefronts places the camera near the hotel on the southwest side of the roundabout, facing East Street. This rules out using the picture to infer the heights and median along North Street. The exact camera location is unknown.

The terrace height, railings, planting, visitor hours, lift and stair positions are interpretations within the building footprint. The lift connects the street floor to the roof. Six flights from the upper sales gallery offer a second route, with landings in place of shops at the intermediate floors. The lobby prints reuse two of the original in-engine views from the photo studio.

### South Street roofs and Yongning Gate

The [outer gate](<https://github.com/GZ-Metal-Cell/GZ-Metal-Cell.github.io/blob/2359da215bbe735eaab04b166031f323db418784/posts/Diary-毕业最后疯狂之西京西京！（西安城篇）/121508.webp>) and [drawbridge](<https://github.com/GZ-Metal-Cell/GZ-Metal-Cell.github.io/blob/2359da215bbe735eaab04b166031f323db418784/posts/Diary-毕业最后疯狂之西京西京！（西安城篇）/121510.webp>) views locate the taper of the cheeks, direction of the chains, inscription and entrance canopy. The sloping faces, joinery, gatehouse windows, trestles, deck finish, pedestrian queues and upper silhouette are estimates. The three relief characters on the plaque were drawn in the model. The photographs are references only.

南大街屋面沿用临街楼宇的底图轮廓。天窗、楼梯间、空调和检修通道为按剩余面积布置的推测，未取得真实屋面设备图。永宁门外墙的收分与牌楼细部根据两幅正面照片估算，入口设施和开放时段有简化。

### South Gate Square

The [aerial view](https://github.com/RZY631/Xi-an-Travel-Tips-Website/blob/744b3e63b7006d995de56136abb5659c04ae336f/WebRoot/images/night4.png) shows a straight paved path between lawns, widening at the subway stairs. The [view north from the plaza](https://github.com/GZ-Metal-Cell/GZ-Metal-Cell.github.io/blob/2359da215bbe735eaab04b166031f323db418784/posts/Diary-%E6%AF%95%E4%B8%9A%E6%9C%80%E5%90%8E%E7%96%AF%E7%8B%82%E4%B9%8B%E8%A5%BF%E4%BA%AC%E8%A5%BF%E4%BA%AC%EF%BC%81%EF%BC%88%E8%A5%BF%E5%AE%89%E5%9F%8E%E7%AF%87%EF%BC%89/121508.webp) informed the canopy, turnstiles and sightline through the entrance. The widths, paving courses, lamp spacing and equipment are estimates. The two subway exits and the outer gate retain their map positions.

### Expo Park and the Olympic Centre

The footprints and orientation of the three sports venues, reservoir shores and exhibition halls come from the map. The [2021 view of Chang’an Tower](https://commons.wikimedia.org/wiki/File:%E8%A5%BF%E5%AE%89%E4%B8%96%E5%9B%AD%E4%BC%9A%E9%95%BF%E5%AE%89%E5%A1%94.jpg) and the [2011 view](https://commons.wikimedia.org/wiki/File:Chang%27an_Tower.jpg) guided the silhouette and night lighting. Seven galleries alternate with stair landings inside a thirteen-level, approximately 99 m tower. The exhibition halls have an accessible lookout and a planted court. The upper exhibit rooms remain scenery. The park paths, lift, pool, court and spectator seating use estimated dimensions inside the mapped footprints.

### Huaqing Palace

The dry Haitang bath uses the reported 3.6 m by 2.9 m dimensions, two levels and eighteen stone sections from a [published Xi’an attraction description](https://github.com/Diraw/Data-Collection-Process-for-the-2024-Huashu-Cup-C-Problem/blob/6061ddfdad052974622843b6bc29b975f6033a09/数据处理/西安.csv). The lake, gate and hall placement follow the survey and photographs. Stair levels, visitor paths, roof construction, stone ornaments and interiors are estimates. The carving and the figure in the courtyard are original interpretations.

### Dayan Pagoda North Square and Fangzhicheng

The [square study](../tang/NORTH-SQUARE.md) documents the fountain axis, cameras, water timing and the four shop courts. The [Fangzhicheng study](../fangzhi/REFERENCES.md) compares the industrial buildings, locomotive yard and surrounding blocks with the survey and photographs. Enter the old print works or the noodle shop on foot. The shop has an interior but does not take orders.

### Elevated metro stops, the Gaoxin SkyShuttle and toll plazas

The [OSM regional extract](https://www.openstreetmap.org/copyright) used for the metro entrances also contains above-ground buildings, boarding edges and footbridges. The street scene uses 32 elevated stations on Lines 3, 5, 10 and 14, the surface stop at Qinhanxincheng, 18 SkyShuttle stops and 22 toll roofs. The railway activity still uses its own platform and ride scenes. The SkyShuttle structures do not sell tickets.

In a source checkout, run `python3 cities/xian/geo/overhead.py INPUT_FOLDER` with the same inputs and Python packages as the roads. This writes `overhead/platforms.json`. Positive IDs identify entries in the original building table. Negative IDs identify additional outlines or point stops in the supplement. The entrance annex in `overhead/access.json` records, in order, a station, its line-specific stop code, original buildings replaced, OSM way IDs, gallery spans, paired stair runs and side halls. Their coordinates were fitted in the local station frame. The long axis is the first coordinate. The perpendicular points 90 degrees clockwise from that axis. All dimensions are in metres.

* 48 station envelopes and all 22 toll envelopes come from mapped roofs. The three stops measured only as points are Zhangbasilu, Fucun and Ziwei Tianyuandushi. Their dimensions are estimated from nearby island stops.
* 26 metro sites have mapped platform polygons or centre lines. Xianghuwan uses the single island in [way 1586018587](https://www.openstreetmap.org/way/1586018587). Xinzhu uses the two side platforms in [1212005439](https://www.openstreetmap.org/way/1212005439) and [1212005440](https://www.openstreetmap.org/way/1212005440). The spacing of the running rails and the span back to the original approaches are fitted to those boarding edges. The other stops use the track spacing to distinguish side and island platforms. At Chuangxingang the fit ends before the scissors crossover. At Junzhuang the central pair is a reserved branch.
* At [Qinhanxincheng](https://www.openstreetmap.org/way/737718902), [1035284870](https://www.openstreetmap.org/way/1035284870) and [1035284871](https://www.openstreetmap.org/way/1035284871) locate the side platforms. Paths 1583101027 through 1583101030 locate two pedestrian bridges and the four arms of the approach stairs. The game levels this section just above grade and places the concourse above the trains. Its cross-section is an estimate.
* At Taohuatan both [B1](https://www.openstreetmap.org/node/9021609442) and [B2](https://www.openstreetmap.org/node/9021609441) survive as individual entrances. The enclosed gallery in [way 1586018584](https://www.openstreetmap.org/way/1586018584) connects their parallel stair canopies. The game changes to the rail scene at the entrance. The interior of the gallery is a visual approximation.
* [The Ba River crossing on Line 3](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/traffic/metro3_bahe.jpg) and [Line 14](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/traffic/metro14.jpg) were used for visual comparison. Deck grades, pier spacing, truss shapes, roof finishes, glazing and street-level furnishings are reconstructions. Toll lanes flare towards the mapped carriageways. Their exact geometry, booths, signs and lighting are inferred. No station-by-station construction drawings or measured vertical profiles are available here.

The longitudinal sections are estimates, constrained by the ground raster, adjoining ways, station levels and the order of crossing decks. Layer numbers are ordinal. The [south track](https://www.openstreetmap.org/way/1318147057) and [north track](https://www.openstreetmap.org/way/1580946618) beyond Yanminghu have different layer tags over Linwan Road. Both descend together to the [cutting](https://www.openstreetmap.org/way/1535599470). The [short bridge at Jingwei Avenue](https://www.openstreetmap.org/way/737718896) needs an approach through the adjacent surface ways. At Dizhang Street the road bridge passes above the last section before the airport tunnel. The 35‰ metro and 48‰ SkyShuttle grade limits are modelling constraints. No surveyed vertical curves or engineering drawings were available.

### Railway underpasses and road crossings

Run `python3 cities/xian/geo/railways.py INPUT_FOLDER` on the regional extract listed in the district manifest. The files in `railway/` use the same eighth-metre grid. The underpass table stores OSM way IDs and endpoint pairs. The crossing table stores OSM node IDs, positions and the presence of a barrier tag.

* An underpass needs two road connections and at least one crossing rail in the game. The survey supports 206 such sections, about 8.04 km in total. Examples include [Jianyuan Road](https://www.openstreetmap.org/way/620642416) and [Mingguang Road](https://www.openstreetmap.org/way/1428790485). The profile at [the mountain bend](https://www.openstreetmap.org/way/1470106715) interpolates between the approaches because the elevation raster follows the embankment. The 4.5 m signs, tray spacing, wall colour and height of each box are estimates.
* The level crossing pass joins public crossing points such as [Yufeng Road](https://www.openstreetmap.org/node/849525495) to visible tracks and roads at the same grade. At grouped tracks it marks the outer approaches where there is space off the carriageway. The yellow warning sign and additional cross on multi-track approaches follow the [GB 5768.2 reference, section 7.30](https://github.com/lindsey-chang/TRLLM-Traffic-Rules-Assistant/blob/2c10e9d1d4051b283cbdfba2b086d2aaa9fe37ed/dataset/md/course4-251-350.md). The barriers at [6568678015](https://www.openstreetmap.org/node/6568678015) and [6568678016](https://www.openstreetmap.org/node/6568678016) stay open. The simulation models neither a timetable nor safety controls at level crossings.

The train stopping points use the centre of the platform overlap. In stations with a shorter mapped edge the model extends the usable length to 111.6 m for a six-car metro or 18 m for the shuttle, within the surveyed roof. At Chuangxingang the stop sits 6.63 m east of the hall centre to clear the scissors crossover. The platform extensions are estimates.

The two directions of a viaduct share a pier where their height and alignment allow. Columns and portal frames use clearance from nearby carriageways and rails. All support locations and beam sections are estimates. Along Zhangba 4th Road the building polygon of [China Mobile](https://www.openstreetmap.org/way/992791268) includes both the guideway and four separately surveyed blocks. The game keeps the individual blocks. It omits one narrow outline over the Line 3 tracks north of Shuangzhai because the regional survey shows no building there. The infill compiler excludes open railway alignments. See [trains above ground](../railway/README.md) for operating assumptions, sources for the five liveries and how to check the crossovers and portals.
