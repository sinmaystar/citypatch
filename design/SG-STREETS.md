# 新加坡街道、雨林与城市交通

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

## 可核对的地理范围

道路、桥梁主线、铁路、跑道、公园和陆地类型采用项目烘焙的 [OpenStreetMap](https://www.openstreetmap.org/copyright) 地理数据。路面和护栏沿测绘折线放样。细节层在实际地形三角形上切开路面，桥梁单独采样左右缘高程。脚下的近景、数百米外的道路和高空所见的地形分别有精度预算。实际地图覆盖不意味着核实了每一根灯杆、每一块路缘石和每一棵树的位置。

| 对象 | 参考及取舍 |
| --- | --- |
| 道路 | 参考 [LTA 道路标线](https://onemotoring.lta.gov.sg/content/onemotoring/home/driving/road_safety_and_vehicle_rules/driving-rules.html)、[步行与骑行指引](https://www.lta.gov.sg/content/ltagov/en/getting_around/active_mobility/walking_cycling_infrastructure/cycling.html) 和[街道实拍](https://eyesonplace.net/2020/03/13/13839/)。从道路宽度估计车道数，按路口裁切侧线和车道虚线。用轮迹、磨损、坡道接缝和天空反射区分材质。 |
| 公交站 | 参考 [LTA 候车亭标准图](https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Street_Work_Proposals/Standards_and_Specifications/SDRE/SDRE14-11_BUS_1-5_April_2024.pdf) 和[无障碍接坡照片](https://www.straitstimes.com/singapore/360-bus-stops-in-singapore-to-be-made-senior-friendly-by-removing-steps-improving-barrier-free-access)。从 OSM 站点向道路投影，保留侧向关系。站台、坡道、悬挑梁、候车凳、黄色防撞柱各自建模。过窄、过陡、有建筑遮挡的场地会省略候车亭。 |
| 雨树、附生植物和林冠 | 参见 [NParks 雨树](https://www.nparks.gov.sg/florafaunaweb/flora/3/1/3106)、[古树冠幅](https://heritagetrees.nparks.gov.sg/heritagetrees/ht-2003-109/) 和[附生植物](https://heritagetrees.nparks.gov.sg/heritagetrees/ht-2007-160/)。近景树干、主枝、板根、藤蔓和棕榈叶轴有实体结构。叶簇用多层透明裁剪的扫描纹理，远冠从本游戏模型离线烘焙。林下光斑随植被分布变化。 |
| 武吉知马 | 依据[乳牛场环道阶梯](https://www.littledayout.com/dairy-farm-loop-stairway-to-the-summit/)、[山顶小亭](https://www.ipacktravel.com/post/new-7km-hike-bukit-timah-hill)、[顶峰岩石](https://commons.wikimedia.org/wiki/File:Bukit_Timah_Hill_summit_rock_and_surroundings.jpg) 和[生态廊道俯视图](https://mothership.sg/2023/12/10-years-eco-link-bke/)，调整 163.63 米标石、亭架、阶梯、下垂绳索以及林地层次。动物观察点留有狭窄的林下空隙。 |
| 鱼尾狮公园 | 参考[海滨照片](https://commons.wikimedia.org/wiki/File:Singapore_Merlion-at-Marina-Bay-03.jpg) 和 [One Fullerton 咖啡亭](https://mothership.sg/2021/01/mos-burger-one-fullerton/)。岸线采用精细测绘折线。石阶位于可交互艇泊位附近，广场铺地、植池、栏杆、露台座椅、遮阳伞和亭架按照片推定。 |
| 勿洛码头 | 核对[码头风貌](https://nowboarding.changiairport.com/explore-singapore/things-you-can-do-in-the-east-for-a-fun-filled-weekend.html) 和[垂钓者照片](https://www.straitstimes.com/singapore/community/singaporean-fishing-community-cultivates-good-habits-to-protect-the-environment)。按多段 T 形主线布置实心桩、绿色栏杆、路灯、长凳、浮圈和钓具，交会处留通道。 |
| 金禧桥 | [新加坡建设局工程图册](https://isomer-user-content.by.gov.sg/338/dac91c84-0a6e-4f4a-ac83-439188651bd4/desea_2016-e-booklet.pdf#page=11) 记载全长 220 米、宽 6 米，两根水上支柱承三跨。按 [COX 的照片](https://www.coxarchitecture.com.au/project/jubilee-bridge/) 复核曲面深梁、顶扶手和桥头开口。 |
| 加文纳桥 | 参见[国家文物局照片与历史说明](https://www.roots.gov.sg/-/media/Roots/Files/singapore-river-walk/nhb_singpaore-river-walk_2018.pdf#page=50)、[工程资料](https://structurae.net/en/structures/cavenagh-bridge)和[入口照片](https://wonderwall.sg/places/national-monuments-of-singapore-singapore-river-bridges)。按 9.45 米宽及测绘主跨制作四座石塔、辐射拉索、柔索与吊杆、铁格构和侧廊。徽章与历史告示正文未逐字重制。 |

## 动态街道与乘车

- 靠近慢行或停车的出租车、绿色巴士，按互动键搭乘。来车尚远时可先招手，等它减速后再上车。地图已有可达标记时，出租车用 `Streets` 定向图寻路。乘车期间可环顾，按互动键请求停车，再回到步行。战机、车库和私人座驾保留原来的生命周期。
- [LTA 公交车队](https://www.lta.gov.sg/content/ltagov/en/who_we_are/our_work/public_transport_system/bus/upgrading_bus_fleets.html)及[三门巴士](https://www.lta.gov.sg/content/ltagov/en/newsroom/2023/11/news-releases/more_electric_buses_to_be_deployed.html)用于校对低地板长车身、左侧客门、绿色涂装和上置设备。出租车参照[新加坡混动车实拍](https://commons.wikimedia.org/wiki/File:SIN_ComfortDelgro_Taxi_SHC8080E_2023-11-03.jpg)调整车顶标志、车漆和轮廓。车身、门窗、车灯、驾驶台都是原创几何。E7 City Link、车牌和调度是虚构的，巴士按游戏路网和测绘站点靠站，没有导入真实时刻表。
- 对照[开放世界交通的急转与突然生成问题](https://www.ubisoft.com/en-sg/game/the-crew/motorfest/news-updates/2XqMttFq2CFnCfC9cupOW3/the-crew-motorfest-season-6-patch-notes)和[自动驾驶导航的使用场景](https://news.ubisoft.com/en-us/article/5uzsLCqRVNAtodBfm0bpRH/addressing-accessibility-in-watch-dogs-legion)。新车优先在视野外补充，行驶中仅向前续接定向路段。轮距平滑、转向限幅、前车预判、路口放行、车体碰撞、防堵微退和信号相位共同控制运动。上车后车辆导航屏按道路和路名实时绘制。高画质后视镜约每 0.1 秒采集后方实景，小侧镜共享裁剪画面。
- 不覆盖地下隧道、所有车道级转向限制、施工改道、真实灯控配时或全岛每辆车的连续调度。离玩家数百米以外的动态车流会回收，个别狭窄路口可能排队或短暂倒车。出租车停靠到目标最近的连通路段，建筑内、步行区和断开的岛屿没有门到门服务。

## 资产与复核

照片仅用来核对造型和比例。纹理素材适用 [Poly Haven CC0](https://polyhaven.com/license)。树皮来自 [Bark Brown 01](https://polyhaven.com/a/bark_brown_01)，路面复用项目中的 [Asphalt 02](https://polyhaven.com/a/asphalt_02)。叶片图集混合原创生成叶与扫描样本，包括 Rob Tuytel、Rico Cilliers 的 [Fern 02](https://polyhaven.com/a/fern_02)、[Island Tree 01](https://polyhaven.com/a/island_tree_01)，以及 Amal Kumar 的 [Periwinkle Plant](https://polyhaven.com/a/periwinkle_plant)。样本用于叶簇细节，不能据此认定地图每棵树的物种。可选的 `node art/sg-flora/bake.mjs` 从缓存或 CC0 原站取得样本并校验，`--trees` 仅烘焙远冠。游戏运行不需联网。

从项目根目录可运行以下检查。浏览器测试将主游戏构建在内存，图片、运动序列和时间数据存放在 `test/output/sg-street/`。

```sh
node test/sg-street-flow.mjs 5 5400
node test/sg-street-taxi.mjs
node test/sg-street-game.mjs street-final 1600 stand west junction joo orchardroad marker trail pier spawn cav jub
node test/sg-street-game.mjs transport-final 1920 hail=44 taxi bus
node test/sg-street-game.mjs curb 1008 cycle=130 stand junction orchardroad west joo
node test/sg-street-game.mjs fleet 1040 fleet=0 saloon saloon_rear taxi taxi_side estate bus bus_side bus_rear
```

- 乌节路、鱼尾狮公园、牛车水、如切路、东海岸五处各模拟 90 秒。每秒 60 步检测位移和朝向，另以每秒 4 次抽样检查车身间重叠、建筑中心穿入和单行道反向行驶。测试快照累计 120,659 个车位样本，这三项均为零。另完成五趟出租车行程，共约 12.0 千米，均在目标道路的 11 米内停车。
- 从引擎相机放大检视车灯、站台、栏杆、车门、树根和投影。早期发现的车灯穿模、车侧反字、站台长树、桥头封路、延长路线引起的横跳均已修正。1080p 乘车测试检查了招手、起步、站名或地图刷新、制动及上下车。另以自行车和步行相机抽取连续帧，记录像素差与单帧明暗脉冲。性能数据仅代表当前测试机器与所测场景。
- 仍有近拍可辨的叶片裁剪、重复的车身和路灯、缺少逐个测量的立杆、桥梁支承与树冠形态，以及高速跨图块时的远近细节转换。未逐街人工检查，也未在真机手机上验证。

## 航道、码头和港区

[Singapore River Cruise](https://rivercruise.com.sg/our-jetties/) 的码头分布、[河岸沿革](https://rivercruise.com.sg/our-quays/) 和[游船照片](https://www.tickadoo.com/singapore/singapore-river-sightseeing-cruise-tickets)用于核对小木船的翘艏、彩绘船眼、红灯笼、轮胎护舷和遮阳顶。另核对 [Marina South Ferries 离岛行程](https://marinasouthferries.com/pages/island-itineraries)、[龟屿客轮外观](https://www.mysingaporepass.com/products/kusu-island-ferry-ticket-singapore)、[Camarc 快艇](https://www.camarc.com/post/2-camarc-pilot-patrol-boats-join-mpa-fleet)、[PSA Singapore 港口](https://www.singaporepsa.com/our-business/port/)、新加坡海事及港务管理局的[码头分布](https://www.mpa.gov.sg/port-marine-ops/operations/port-infrastructure/terminals)、[锚地](https://www.mpa.gov.sg/port-marine-ops/operations/port-infrastructure/anchorages)和[助航标志](https://www.mpa.gov.sg/port-marine-ops/marine-services/charts-tidal-info-atons-and-hydrography/aids-to-navigation)。模型、贴花与船只涂装均在本项目构建。波浪响应和泡沫分层用 [NVIDIA 的 ATLAS 漂浮案例](https://developer.nvidia.com/blog/?p=28941) 与 [Triton Ocean SDK 的尾流分类](https://developer.nvidia.com/triton-ocean-sdk) 校对做法。

- 鱼尾狮公园、红灯码头、海湾舫南、滨海艺术中心组成湾内环线。滨海南码头与龟屿有双向客轮。其余河道、东岸、圣淘沙和海峡设有观景船、动力艇和货轮。靠近登船处按互动键候船，在航行中再次互动可以提前到达下一站。在停船期间可以下船。
- 船体沿航线按弧长采样，弯道减速，泊位停靠，浮动角度和高度跟随同一时刻的水面波峰。尾流沿船艉走过的轨迹展开，水花按航速控制。装卸桥、堆场和锚泊点依照海岸、建筑与道路空隙布置。当前场景有 110 艘航行船、160 艘锚泊船、48 座浮标和 256 台岸桥。船名编号、船员、班次、可停靠地点、港机数量和航道均为游戏设计，不能据此推断实际客运营运情况或用于导航。
- 陆地树冠生成也使用主地图处理的 ESA WorldCover 2021 植被量化层，区分硬地、草坪和林缘。缺测区域回退到原地表类别。大士码头按堆场范围修正了大片树林侵入装卸区的问题。

```sh
node test/sg-marine.mjs 18000
node test/sg-street-game.mjs marine-final 1920 boat=50 bumboat bumboat_moving launch_aft ferry ship tanker
node test/sg-street-game.mjs marine-deck-final 1920 ferry=46 launchpier bayfront marinasouth kusu
node test/sg-street-game.mjs marine-cruise 1176 ferry=54 launchpier redpier bayfront esppier marinasouth kusu
```

检查八条航线共 219,726 个船体边界样本，修正了四处靠岸转弯和两座公路桥的桥墩干涉。五小时模拟航迹检查未触发碰撞断言。逐一实机验证六处码头的上船、移动视角、到站和恢复步行。在 1920 像素宽度逐帧检查桅杆、小旗、舷栏、缆绳和水线后，收紧船首红色护木与船壳间的缝隙。未逐帧检查每艘船，近景仍可看到低面数栏杆、重复箱体和乘客坐姿。游客上下船采用状态切换，玩家手动开船时的接触按简化轮廓处理。

## 东西线、南北线和机场支线

- 线路和站序核对 [LTA 东西线](https://www.lta.gov.sg/content/ltagov/en/getting_around/public_transport/rail_network/east_west_line.html)、[东西线站名](https://www.lta.gov.sg/map/mrt/EWL/station_list.html)、[南北线站名](https://www.lta.gov.sg/map/mrt/NSL/station_list.html)和 [SMRT 阿裕尼入口](https://journey.smrt.com.sg/journey/station_info/aljunied/exits/)。`cities/singapore/geo/rail.py` 解析同一份 OpenStreetMap PBF 的双向运营线路关系，分别为 445764 与 2312796、445768 与 2312797、7981690 与 7981691。按两侧停车点和里程配准曲线，导出约 100 公里的线路、站名和隧道区间。33 个东西线、27 个南北线、3 个机场支线的停车点包括换乘站。CG0 只是游戏内部标识，表示共用丹那美拉。
- 车辆设计核对 [Alstom 新加坡列车资料](https://www.alstom.com/sites/alstom.com/files/2023/06/01/20230601_PR_Alstom_Reveals_First_New_Trains_R151_Singapore_EN.pdf)、[列车外形尺寸](https://www.sgtrains.com/train-r151.html)、[实车正面](https://commons.wikimedia.org/wiki/File:ALS_R151_close_view_0225.jpg)和[车厢内景](https://commons.wikimedia.org/wiki/File:SMRT_R151_Interior.jpg)。Blender 工程 `cities/singapore/art/sg-rail/EastWest.blend` 内的车体、车门、门框、乘客握杆、悬环、座椅、屏蔽门及屋盖桁架由同目录脚本创建。运行时读取脚本导出的压缩网格 `parts.js`，可独立调整车门和车站门板。六节贯通车厢使用双转向架的弦向，进出弯道时车体和镜头跟随坡度及侧倾。参考[铁路模拟游戏的更新说明](https://live.dovetailgames.com/news/train-sim-world-7-update-notes-october-15th-2026)，将轮轨滚动、牵引、开门气流和闭锁音与行驶状态联动，服从游戏音量和静音开关。
- 站台参考[阿裕尼站实拍](https://commons.wikimedia.org/wiki/File:EW9_Aljunied_MRT_Station_Platform_202412.jpg)、[友诺士木桁架](https://commons.wikimedia.org/wiki/File:EW7_Eunos_MRT_Station_Platform_202411.jpg)、[加冷站](https://commons.wikimedia.org/wiki/File:EW10_Kallang_MRT_station_Platform_A_20210214_144501.jpg)和[高架降噪屏障资料](https://www.mot.gov.sg/news-resources/newsroom/written-reply-to-parliamentary-question-on-progress-of-noise-barrier-installations-along-mrt-viaducts-in-yio-chu-kang-and-success-of-noise-minimisation-efforts/)。在入口按 E 进站，部分高架站也可走楼梯。站台上按 V 调换方向，换乘站可按 R 换线。靠车门按 E 候车或上车，行驶中可用方向键环顾、WASD 走动、空格坐下和起身。按 E 提前到下一站下车，也可留在车里看沿线实景，停车后再按 E 下车。站台按空格出站。
- 下方的首轮复核针对三组线路，后续扩展见下文。轨顶高度根据地形、地表高差与坡度约束拟合，高架桥墩、部分出入口、站厅、换乘关系和隧道断面有简化。未逐站复原商业空间、车辆段或车站周边每条通道。运营间隔、候车时间和终点折返均为玩法设计，不表示实时班次。

在项目根目录可运行以下命令。前两项仅用于重建随项目提供的数据及模型。

```sh
test/output/geo/env/bin/python cities/singapore/geo/rail.py
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python-exit-code 1 --python cities/singapore/art/sg-rail/build.py
node test/sg-rail.mjs
node test/sg-street-game.mjs rail-steps 1008 rail=256 EW9_walk
node test/sg-street-game.mjs rail-endtoend 960 rail=0 EW9_whole_1 EW11_whole_1
node test/sg-street-game.mjs rail-final 1920 rail=50 EW9_interior EW9_face EW9_window EW7_site NS18_tunnel_52 EW10_gate EW14_platform EW9_reverse EW9_seat
```

覆盖 120 段相邻站双向行程、8 种换乘和 38 个实体楼梯，并以每秒 60 步连续检查 4 段运动。对 300,984 处高架采样排查地图建筑穿入。实机发现和修正了进站楼梯被横梁遮住、站台门错位、车厢重复同造型乘客及洞口亮度跳变。另在浏览器里连续完成阿裕尼至巴耶利峇、劳明达到加冷的车门交互、行驶、停车和出站。1920 × 1080 实机查验了九个镜头，没有 WebGL 报错。远近转换仍能察觉，近看有重复材质和人物。未实测手机或在不同音响设备上校准音量。


### 东北线、滨海市区线、汤申东海岸线和环线

增加 NE、DT、TE 和 CC，按 [LTA 轨道交通图](https://www.lta.gov.sg/content/dam/ltagov/news/press/2026/261104-tel-dtl-system-map-AnnexA.pdf)和 [2026 年 12 月 26 日通车公告](https://www.lta.gov.sg/content/ltagov/en/newsroom/2026/11/news-releases/tel5-dtl3e-passenger-service-26-dec-2026.html)校正原始 OSM 中仍标成施工的 TE、DT 末段。[环线闭环](https://www.lta.gov.sg/cclwayfinding/education)和[支线](https://www.lta.gov.sg/cclwayfinding/education/spur)保留两种服务，在共线车站按 F 切换。V 换方向，R 可以轮换多线换乘站的全部站台。站名参考[官方华文图](https://www.lta.gov.sg/content/dam/ltagov/getting_around/public_transport/rail_network/pdf/SM_CH_%28Ver280225%29_Hume.pdf)和[新增车站的本地中文报道](https://www.zaobao.com.sg/news/singapore/story20261104-9942970)。

七组运营路径的中心线合计约 243.64 千米，179 条线路站点记录，合并同站换乘后为 149 站。配对双向轨道点、区间里程、站序和入口，按线路设置六节、四节或三节列车。地下站注重屏蔽门、连续灯槽、导向牌和站内柱列，实际埋深、不可见区间结构、站厅尺度及通道为近似。列车沿用代表性车辆的原创 Blender 车体。轻轨、车库、特殊列车、运营时刻表和每条步行换乘通道未逐一复原。

`node test/sg-rail.mjs` 覆盖 345 段相邻站双向行程、57 个可换线站台、9 个三线换乘入口的 R 循环及 CC4 反向选择 CE1 或 CC3。9 组实时间隔运动检查中，相邻 60 Hz 采样最大位移约 0.371 米，最大朝向变化 0.00290 弧度。高架桥 300,984 个采样点未在上方车体高度发现建筑轮廓交叠。`node test/sg-street-game.mjs subway-final 1920 rail=0 CC4_platform TE22_platform DT36_gate TE30_interior DT35_whole_2 CE1_whole_2 TE30_whole_1` 完成七处高清复核，包含出站的三条路线，WebGL 检查通过。

## 海岸生态与龟屿

- 海岸样本参照 NParks 的[榄仁树](https://biodiversitysg.nparks.gov.sg/our-biodiversity/flowering-plants/trees/ketapang-/)、[叶形和枝层](https://www.nparks.gov.sg/florafaunaweb/flora/3/1/3181)与[露兜树支柱根](https://www.nparks.gov.sg/florafaunaweb/flora/5/2/5242)。针对南部离岛、东海岸、樟宜一带，在海陆交界区区分开阔沙滩和林缘，按地面坡度和可用面积补入弯干结果椰树、分层榄仁树、露兜树及近水变暗的粗砾石。远处树林仍会使用简化轮廓。
- 龟屿踏查依据[新加坡土地管理局岛屿介绍](https://www.sla.gov.sg/articles/kusu-island/)、[全岛步行图及莲花池](https://thetravelintern.com/singapores-kusu-island-guide-things-to-eat-see-and-do/)、[大伯公庙实拍](https://travelbeckons.com/2014/10/20/explore-sg-sacred-island-of-tortoises/)、[许愿井](https://www.klook.com/en-MY/activity/147496-guided-exploration-of-kusu-island/)和[进香季摊位、码头与祠庙现场](https://www.straitstimes.com/multimedia/graphics/2022/11/singapore-kusu-island-pilgrimage/index.html?shell)。在 OpenStreetMap 轮廓上重建有码头雨棚、岛上入口、亭子、三路栈桥、许愿井和庙宇外墙。码头、栈桥、坡道和主入口使用同一组可行走标高，石柱和亭基单独参与碰撞。
- 1920 × 1080 复查上岸、双层绿瓦亭、海滩和林缘。实机发现并修复了露兜树穿过平台与大型动物进入小岛的问题。双向乘船重新跑通滨海南码头和龟屿的上下船流程。小岛地形和门楼标高按地图及照片推定，部分土坡交接仍偏硬，未逐一还原祠龛、室内、龟池和树种分布。

```sh
node test/sg-street-game.mjs kusu-ferry 1120 ferry=44 marinasouth kusu
node test/sg-street-game.mjs kusu-final 1920 idle=30 dock,-2585.5,5691.55,.512,.022,1.819 west,-2511,5663,1.944,.084,2.271 lotus,-2471.5,5678.4,1.976,-.116,2.274
```

## 市政区、桥和草场

- 安德逊桥和爱琴桥参考 [URA 保护名录](https://www.ura.gov.sg/conservation/find-a-building/conservation-portal/073-sbrg/)、[NHB 桥梁资料和结构图](https://www.nhb.gov.sg/-/media/nhb/files/media/releases/new-releases/15-oct-2019-singapore-river-bridges-gazette.pdf)、[安德逊桥门柱](https://structurae.net/en/structures/anderson-bridge-1910)与 [LTA 步行化改造](https://www.lta.gov.sg/content/ltagov/en/newsroom/2021/11/news-releases/Connaught_Drive_and_Anderson_Bridge_to_be_fully_pedestrianised.html)。哥里门桥及里德桥参考[国家图书馆桥梁沿革](https://biblioasia.nlb.gov.sg/all-sections/vol-14-issue-4-jan-mar-2019-bridging-history-passage-across-water/)和[河上实拍](https://www.publicdomainpictures.net/en/view-image.php?image=452178&picture=singapore-river-scenes-7)。连同滨海桥，五座桥按 26 段原始车道和步道分别拟合统一桥面，把原来互相穿插的栏杆、梁底、路肩、支墩和护墙改为共享结构。人行区域按各桥纵坡采样，桥下行船时按所在高度排除上方的桥面。
- 大草场参考[草场列入国家古迹的现场照片](https://www.straitstimes.com/singapore/community/on-57th-birthday-singapore-to-name-the-padang-its-75th-national-monument)和[市政区建筑及球场布局](https://www.todayonline.com/singapore/unesco-bid-nomination-padang-civic-ensemble-2126181)。在场地多边形内保留草坪，排除树木和路灯，补入球门、三柱门、边线和场地设施。在国家美术馆台阶前清理路灯和大树对主入口及指定棕榈的遮挡。
- 桥底支承尺度、拱高、灯柱、纹章、球场摆位和单向人流有推断成分。只核对了所列场地。可以从桥头、行走和水面低视角交叉核对，里德桥北侧与滨水路交接处已缩短栏杆并把北段坡脚接平。

```sh
node test/sg-street-waterfront.mjs
node test/sg-street-game.mjs civic-field 1280 padang,-3170,-1692,-1.524,-.771,192 grass,-3274,-1741,-2.073,.057,2.128 facade,-3312,-1672,-1.131,.081,2.13
node test/sg-street-game.mjs civic-bridges 1280 anderson,-3202.583,-1326.067,-.897,.161,2.065 elgin,-3677.416,-1579.96,2.152,.099,.089 read,-4065.562,-1571.01,-1.491,.074,.089
```


## 驳船码头、克拉码头与河边小厨

- [URA 驳船码头保护要求](https://www.ura.gov.sg/conservation/find-a-building/conservation-portal/btqy/)、[河岸设计导则](https://www.ura.gov.sg/guidelines/urban-design/singapore-river/)及[滨河餐饮区改造记录](https://www.ura.gov.sg/Corporate/Resources/Ideas-and-Trends/Refreshing-the-historic-Singapore-River)用于核对店屋宽度、骑楼和外摆方向。店屋按地块分配现有 Blender 模型，窄角与不规则地块依各自轮廓补墙身和顶棚。河边 18 组深色外摆雨棚贴合滨水步道，植物与路灯留在间隔处。
- [URA 克拉码头名录](https://www.ura.gov.sg/conservation/find-a-building/conservation-portal/ckqy/)、[SPARK 设计资料](https://www.sparkarchitects.com/work/clarke-quay)、[业主 2006 年水岸布局](https://www.capitaland.com/content/dam/capitaland/global/en/media/news-archives/news-releases/2006/May/20060509_ClarkeQuay.RepositioningProject.pdf#page=2)、[2024 年更新说明](https://www.capitaland.com/en/about-capitaland/newsroom/news-releases/international/2024/february/CQ-transformation-nears-completion.html)、[现场雨棚及室外用餐](https://www.straitstimes.com/singapore/singapore-ends-covid-19-circuit-breaker-how-does-it-affect-you-from-june-2)与[改造后的日间照片](https://www.straitstimes.com/life/clarke-quay-revamp-sees-more-emphasis-on-architecture-and-heritage)用于核对尺度和色彩。仓库屋脊按原建筑轮廓分段求交。还原两条原先被屋顶体块封死的步行街，装入 19 组支架与半透明膜、中央喷泉和 17 处悬挑白伞平台。近景有内凹的吧台和坐席、碗柜、饮料架、蒸笼与吊灯，按视点距离更新附近店员和食客。在店员面前按 E 可问菜品和白伞区座位方向。
- 沿河共有 314 张双人桌。接近空位按 E 落座，冰茶免费。A、D 选菜，J 或左键下单，到桌时扣款和恢复生命，满血也可自愿购买。再按 J 或左键品尝，空格换到对面，E 离开。订单送到前离开或余额不足会取消该单。菜单、盘碗、木托、米粒、虾、螃蟹、热气和取食过程都由场景中的三维物体表现，右手与汤匙用同一组关键帧控制。食物造型参考[新加坡旅游局的本地饮食](https://www.visitsingapore.com/things-to-do/dining/local-food-and-drinks/)、[海南鸡饭摆盘](https://singapore-info.hatenablog.com/entry/chickenrice)、[叻沙](https://www.local-hero.com.au/concept)及[辣椒螃蟹](https://terris.sg/blog/best-chilli-crab-singapore)。
- 运行 `node test/sg-street-waterfront.mjs` 可复查 5,940 个桥面步行样本、4,132 个低位水面样本、867 个龟屿步行样本、6,553 个市集路径样本和 628 个椅位。还会检查切换位置时食客不占用玩家的桌子，回收批次时注销刷新回调。实机检查了 20 组用餐操作，另在三处柜台试问菜和空位，记录的 WebGL 错误为零。对 188 帧完整取食动作记录相邻帧明暗变化并抽查关键帧，重点修正了早期抬腕方向反向、舀取位置偏移和镜头贴近手背时跳动的问题。
- 茶饮当前只作桌上陈设，取食以一口代表完整用餐，结算时点为送餐。菜价、商户名、店员、摊位配置与菜单属游戏创作，未逐个复刻经营品牌。店内只做靠街的一段，不能穿过柜台进入后厨。部分菜单牌、透光膜褶皱、食物和指关节近看仍偏简化。交互开销和切换流畅度未在手机上验证。

```sh
node test/sg-street-game.mjs chef-qa 944 counter=0 staffAhud,-4084.69,-1669.6,-1.14,-.086 staffBhud,-4073.4,-1664.7,1.98,-.11
node test/sg-street-game.mjs meal-qa 912 diner=0 boat_menu,-3628,-1430,1.22,-.21 clarke_laksa,-4060,-1618,1.22,-.21 boat_cancel,-3628,-1430,1.22,-.21 clarke_poor,-4060,-1618,1.22,-.21 clarke_full,-4060,-1618,1.22,-.21 clarke_exit,-4060,-1618,1.22,-.21 boat_moved,-3628,-1430,1.22,-.21 clarke_error,-4060,-1618,1.22,-.21
node test/sg-street-game.mjs taste-motion 896 diner=188 boat_taste_1,-3628,-1430,1.22,-.21
node test/sg-street-game.mjs meal-final 1920 diner=28 boat_chicken,-3628,-1430,1.22,-.21 clarke_crab,-4060,-1618,1.22,-.21 clarke_laksa,-4060,-1618,1.22,-.21 boat_taste_88,-3628,-1430,1.22,-.21
```


### Merlion Park, One Fullerton and the Waterboat House

The survey locates the cub at OSM node 6283080658 and the old Waterboat
House at OSM way 172931401. [National Heritage Board](https://www.roots.gov.sg/places/places-landing/Places/landmarks/jubilee-walk/the-fullerton-waterboat-house)
and [the Fullerton Heritage estate](https://www.fullertonhotels.com/the-fullerton-heritage-singapore/properties/the-fullerton-waterboat-house)
informed its rounded balconies, cream fascia and tower. I checked the
[street entrance](https://squaremeal.sg/restaurants/basque-kitchen-by-aitor_771)
and [terrace silhouette](https://www.brewhaus.sg/visit) separately.
[One Fullerton](https://www.fullertonhotels.com/the-fullerton-heritage-singapore/properties/one-fullerton),
[the waterfront end](https://www.hellosingaporetours.com/blog/the-fullerton-heritage-precinct)
and [outdoor dining](https://brewerkz.com/outlet/one-fullerton/) informed
the café canopies, sloped roof and long glass elevation.
[Merlion Park](https://www.fullertonhotels.com/fullerton-hotel-singapore/around-you/merlion-park),
[the small fountain](https://www.lionheartlanders.com/post/the-evolution-of-merlion-singapore)
and [the bay walk](https://commons.wikimedia.org/wiki/File:Singapore_Merlion-at-Marina-Bay-03.jpg)
informed the plaza stairs, sculpture finish, grilles, light columns and
lower landing. Photographs were used for visual comparison. The game
ships original meshes and shaders.

The two open passages through One Fullerton have independent overhead
collision volumes. The new quay tables share seating, service, eating
and NPC occupancy with the river cafés. There are 27 here in addition
to the original 314. Windows use a parallax interior, with an emissive
bar wall, separate furniture plane and projected floor and ceiling.
These indoor scenes, signs and menus are representative. They cannot
be entered and are not surveys of individual commercial tenants.
The cub uses a scaled version of the game’s own Merlion sculpture with
mosaic shading, a separate animated jet, spray, pool and lighting.
The terrace profiles use measured shoreline controls and hand-fitted
riser widths and heights. The game does not have an engineering survey
of the sub-metre details.

`node test/sg-street-waterfront.mjs` sampled 8,577 promenade path
points including the cub detour, 682 chair positions, 5,940 bridge
points, 4,132 over-water cells and 867 island path points. Six in-game
One Fullerton meal cases covered free seating, ordering, changing seats,
leaving, repeated order input and ordering at full health. The chicken
meal debited six coins once. Captures under `test/output/sg-street`
include `one-meal`, `fullerton-walk` (388 rendered steps across four
runs, retaining adjacent frames), and `fullerton-final` (14 full-HD day
and night views). Checked the inscription, window movement, lit risers,
bay-side crossing, jet and fountain light spill. Pixel changes on fine
balcony rails and the distant light strips remain visible at low
resolutions. The booth, restaurant and ferry are independent interactions.


### 雨树、海边木麻黄与武吉知马林下复核

- [新加坡国家公园局的古雨树记录](https://heritagetrees.nparks.gov.sg/heritagetrees/ht-2003-109/)及[附生植物观察](https://heritagetrees.nparks.gov.sg/heritagetrees/ht-2007-160/)用于校正低位分叉、伞形树冠、深色鳞皮及枝杈上成簇的蕨。对照[实拍轮廓](https://www.zuihitsu.net/rain-trees/)和[鸟巢蕨叶片资料](https://biodiversitysg.nparks.gov.sg/our-biodiversity/ferns/bird-s-nest-fern/)，让主枝、细枝、树冠分层，并把细小的对生叶片分布在多条羽轴上。树池沿街廓地形放置，靠店屋的一侧修短枝条。小印度以 Serangoon Road、Buffalo Road 和 Belilios Road 的交叉口为检验点。
- [武吉知马保护区](https://www.nparks.gov.sg/visit/parks/park-detail/bukit-timah-nature-reserve/)、[中央集水区红木实拍](https://www.researchgate.net/figure/Trunks-of-red-meranti-trees-Shorea-spp-in-the-Central-Catchment-Nature-Reserve_fig3_337272906)和[本地龙脑香科的板根资料](https://heritagetrees.nparks.gov.sg/heritagetrees/ht-2003-113/)用于校正凸肋、根板、藤本和林上层冠高。林下加入[短茎扇叶棕](https://www.nparks.gov.sg/florafaunaweb/flora/2/6/2641)、[长叶海芋](https://www.nparks.gov.sg/florafaunaweb/flora/1/6/1633)、叶脉、红褐色叶柄和雨中增强的摆动。树丛不挡水鹿初始取景线。东海岸增加[木麻黄](https://www.nparks.gov.sg/florafaunaweb/flora/2/7/2793)的细长下垂枝条，椰树另有纤维表皮、叶痕、分裂小叶与叶轴。海滨草丛改为低矮、贴地的扁平草毯。
- `art/sg-flora/sculpt.py` 在 Blender 生成 `Natives.blend` 中的四种木质主干和两种附生蕨。板根连接的四边形通过角度展开保留侧壁纹理。位置、法向、颜色和 UV 导出到 `sculpt.js`，运行时合并到同一实例批次，Blender 工程不进入游戏包。叶脉、表皮另采用 [Anthurium Botany 01](https://polyhaven.com/a/anthurium_botany_01) 和 [Palm Tree Bark](https://polyhaven.com/a/palm_tree_bark) 的 [CC0](https://polyhaven.com/license) 贴图。`node art/sg-flora/bake.mjs` 生成叶片、掌状树皮和九种乔木的三向远景图集，SHA-256 校验见 `specimens.mjs`。近处保留真三维的主干、板根、藤本与弯曲叶片。小叶簇与远景仍使用带透明遮罩的曲面，枝形、树种与坐标存在推断。
- 对比 `test/output/sg-street/flora-before`、`flora-bough`、`flora-uv`、`flora-palm` 和 `flora-final`，逐次改正了近看叶簇过大、板根 UV 拉伸、路树枝干呈折线、草地黑色结块和林下植物从巨石中穿出。1920 × 1080 的 25 个镜头保留原始 PNG 和渲染计数。动态复测指令如下。逐帧耗时包含同步读回，受窗口尺寸、硬件及并发任务影响。缩小到 384 × 216 观察相邻帧时，固定机位的叶片未发现整树闪灭，跑动中的细枝和远处栏杆仍有零星锯齿。没有逐棵树核对树种，也没有在手机上测远近切换。

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python-exit-code 1 --python art/sg-flora/sculpt.py
node art/sg-flora/bake.mjs
node test/sg-street-game.mjs flora-wind 1008 idle=84 trail park tree,-3083,-1298,-2.01,.481 serangoon,-3395,-3429,.664,.172,3.4
node test/sg-street-game.mjs flora-trailMotion 864 walk=91 trail park tree,-3083,-1298,-2.01,.481
```

## 丝丝街指定种植及山径

用 [2024 年 6 月丝丝街实景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2780153%2C103.8472991&heading=32&pitch=21&fov=90) 目视核对街角树冠、树干与路缘带。`sg.serpentineBeds` 支持绝对标高的人工布置，单项为 `[x,y,z,kind,angle,widthScale,heightScale,tint,range]`，默认 73 米，随观察距离在 GPU 平滑淡出。第 22 种为约 6.4 米的圆顶小乔木，第 23 种为交错根丛、下垂且显纵脉的带状叶，每簇 39 枚叶片，8 段弯折。第二轮缩细树干、压平过尖枝梢、取消沿用的蕨类褐色中脉。前景复核见 `test/output/sg-street/ridge-final/{cecil,cBed,cRow}.png`。街头花床边缘局部仍直接接触浅灰硬质铺装。亨德森波浪桥与两端山径的高程、模型工程和可重复验收见 [专题文档](SG-HENDERSON.md)。


## 公交、的士和商用车辆

底图、站序和线路几何来自 [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，按 ODbL 使用。`cities/singapore/art/sg-street-fleet/routes.py` 从同一次本地 PBF 和 `vector.bin` 重建 `routes.js`，其有向街道索引与本次游戏数据绑定。客流量、发车时刻和车费属于游戏设定，和运营公司的实时班表无关。

- 采用了 605 个公交服务号及分支，共 801 个方向。26,716 条停靠记录中有 25,750 条可关联到道路对应方向，共 5,167 个独立停靠点。原始关系中有 2,009 个街道引用未在当前路网里还原，场景在断点前停车，无法保证一条线总能从始发站贯通到终点。
- 遮雨棚、线牌、站名、车载线路显示器和上下客共用站点。连接两个方向的地面车道按各自路口和左行车道计算。正常候车时可以在遮雨棚内按 E，目视同一辆车进站、停车、滑门开启，按 E 上车。双层车空格可切至上层前排，F 预约下一站下车或取消，E 可主动要求停车。地图标记影响服务选择，出租车会按方向路网上可达的邻近位置行驶。Delfi Orchard 09169、Fullerton Square 03011、勿洛 Blk 40 84089 和樟宜 T4 95209 是可复测的点。
- 调度复用环境车辆。载人车辆沿每段弯道的实际轴距取样，与相交车辆的前后悬分别做车体方向包围盒判断。排队车辆在相邻车道跨线前减速。路面和高架的标高按四个轮胎接地点求出，用同一车身尺寸和姿态绘制胎底阴影及夜间红色刹车反射。
- [陆交局巴士车队](https://www.lta.gov.sg/content/ltagov/en/who_we_are/our_work/public_transport_system/bus/upgrading_bus_fleets.html)、[三门电动单层](https://www.lta.gov.sg/content/ltagov/en/newsroom/2023/11/news-releases/more_electric_buses_to_be_deployed.html)、[三门双层车的两座楼梯和显示屏](https://www.lta.gov.sg/content/ltagov/en/newsroom/2021/1/news-releases/LTA_to_deploy_three_door_double_deck_buses.html)用于核对绿色涂装、门位和灯箱。三款单层和两款双层车分别建模，三轴双层车依据 [Alexander Dennis 新加坡规格草图](https://www.alexander-dennis.com/site-content/uploads/2023/06/Enviro500-Singapore-2023-07.pdf#page=2) 的 12.50 × 2.55 × 4.30 米车体和 5.22 + 1.55 米轴距调整，前悬 2.50 米，后悬 3.23 米。双层取景位、司机手势和仪表可见，整辆车内部暂未开放自由走动。
- 八种商用车分别是短厢货、高顶厢货、小巴、双排皮卡、冷藏车、篷布货车、栏板轻卡、长箱货车。小巴参照 [Hiace Commuter 新加坡版](https://www.toyota.com.sg/showroom/-/media/4919bd3f93fc440ab87a2ae06560fa16.pdf#page=4) 长 5.38 米、轴距 3.11 米，两款厢货按 [Vito](https://www.mercedes-benz.com.sg/vans/models/vito/panel-van/overview.html) 和 [Sprinter](https://www.mercedes-benz.com.sg/vans/models/sprinter/panel-van/overview.html) 的实车比例区分车顶、腰线和灯组。所有公交商用车均为原创三维网格，`cities/singapore/art/sg-street-fleet/Transit.blend` 中可以检查，游戏里使用 39 个分级网格的压缩数据。五款的士共享乘用车库，增加顶牌、车门涂装、计价器和右舵司机。

### 樟宜与道路交叠

- 按照[樟宜机场航站楼间接驳说明](https://www.changiairport.com/en/at-changi/transport-and-directions/transferring-between-terminals-jewel.html)，T2 到达厅 1 号门上客，经机场道路至 T4 出发厅 4 号门下客。车辆空驶至 T4 到达厅巴士候车区，乘客可下楼接回程车，经 T4 下穿道返回 T2。6.81 公里环线含约 1.02 公里空驶段，现未模拟 T1、Jewel 及深夜绕经 T3 的其他班次。地下水面和地面切口使用同一边界，185 道横断面将坡道、隧道口、灯带、挡土墙和地面判定连在一起。停站附近可按 E 等待下一班接驳车。
- [Scotts Road 上跨桥原始轮廓](https://www.openstreetmap.org/way/112291006)与[街景照片](https://www.flickr.com/photos/reggiewan/3695561210)用于识别阻挡公交的地面填充体。重新架起约 42 米跨度，保留两端楼梯、边梁、植栽和灯带。牛车水 OG 旁依据[原始轮廓](https://www.openstreetmap.org/way/47298668)、[通道图](https://www.nas.gov.sg/archivesonline/data/pdfdoc/20161202006/State%20Courts%20Media%20Release%20for%20Closure%20of%20Havelock%20Square%20from%2010pm%2C%202%20Dec2016.pdf#page=3)和[地铁 D 口照片](https://commons.wikimedia.org/wiki/File:Chinatown_Station_Exit_D_09-11-2023.jpg)分离商场、过街通道和车行净空，重做 NE4 / DT19 双线方向牌及遮雨入口。
- 机场连续验证由两组不同出发时刻各 100 班组成，共 4,009,330 个固定步长帧，最久单次停车 32.69 秒以内，最大单帧位移 0.28 米以内。Chrome 从 CG2 实际步行换乘到 T4，再下楼上车回到 CG2 全程 619.6 秒。不同路线的首轮验证命令如下。

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python-exit-code 1 --python cities/singapore/art/sg-street-fleet/sculpt.py
test/output/geo/env/bin/python cities/singapore/art/sg-street-fleet/routes.py
node test/sg-street-services.mjs
node test/sg-street-airport.mjs
node test/sg-build-shuttle.mjs sweep100 100 6
node test/sg-street-flow.mjs 5 5400
node test/sg-street-taxi.mjs
node test/sg-street-busstops.mjs
```

## 地面停车场

从 [OpenStreetMap](https://www.openstreetmap.org/copyright) 提取露天地面停车区、与岛内路网连通的服务车道和出入口。结合新加坡建屋发展局的 [HDB Carpark Information](https://data.gov.sg/datasets/d_23f946fa557947f93a8043bbef41dd09/view)，依据 SVY21 坐标做邻近与歧义检查。建屋局开放资料依照 [Singapore Open Data Licence](https://data.gov.sg/open-data-licence) 使用。`cities/singapore/art/sg-street-parking/hdb.py` 保留数据集编号和转换参数，构建脚本在本地重新生成游戏索引。

| 已纳入 | 实际范围 |
|---|---|
| 769 个候选地面区域 | 489 处明确标记为 surface，277 处只有 amenity=parking，另有 3 处路侧停车区。筛掉不能连到服务车道、建筑或桥面重叠、坡面扭曲过大和用途不符的区域。 |
| 204 个 HDB 匹配 | 入口牌使用匹配到的停车场编号和地址。电子收费门、灯柱、岛式树池和铺面材质按类别近似建模。 |
| 45,916 个候选泊位 | 运行时会二次校验桥梁、山坡和门面。水库地形修正后检验得到 768 处、45,914 个可用车位。 各个车位、朝向、号码及划线由边界和服务车道推算。原始独立车格未通过同一套连通与方向核验，所有车格均不可视作逐格测绘。 |

尺寸参考[陆交局 2019 停车规范图](https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/vehicle_parking/pdf/cop_on_vehicle_parking_provision_in_development_proposals_2019_edition.pdf#page=19)。车位尽量取 2.62 × 5.18 米，较窄时取 2.49 × 4.91 米，前端给过道和回转留空。颜色与材质参考 [HDB 停车说明](https://www.hdb.gov.sg/parking/other-parking-matters/shortterm-parking/free-parking-scheme-on-sundays-and-public-holidays) 和[露天停车场照片](https://www.asiaone.com/lifestyle/hdb-season-parking-it-better-park-multi-storey-car-park-or-open-air-car-park)，游戏中并未复现分时收费。地面和铺砖逐三角形裁剪到现有地形，避免航拍时整块灰板与坡面穿插。`sg.parking.near(x,z,radius)` 返回附近泊位，`slot.lot` 可回查停车区。

基础数据下逐位检查入口、配对车辆及四个轮胎的标高，四轮高差残差最坏 2.79 厘米，泊位朝向指向的车道中心偏差最坏 28.3 厘米。B19、B44、Expo、海岸和住宅区等 12 个镜头在 `test/output/sg-street/parking-final`，包含夜间、地面及高空。B19 与植草砖车位共走过 248 个连续帧。实机的地标替换或车库过滤可能进一步收窄数量。

```sh
test/output/geo/env/bin/python cities/singapore/art/sg-street-parking/build.py
node test/sg-street-parking.mjs
node test/sg-street-game.mjs parking-motion 896 walk=124 b19,6376.32,-5060.49,-.14408,-.091 grass,6640.33,-5184.72,2.945,-.36
```

## 乌节路与 Claymore 街角

沿真实路向展开西端 Delfi Orchard、Orchard Towers、Palais Renaissance、Forum Galleria 及 voco Orchard Singapore。两侧分属 12 个底图记录，其中酒店裙楼有一对重合轮廓只建一次。主入口与塔楼采用分离的高程，商店地台随实地坡向分级。地砖从坡面的同一组细分三角形贴合地形。24 个树池、395 簇指定植栽、六张坐凳和 38 个夜间灯点与街道及行人共用。

- [JLL 对 Orchard Towers 的楼层记录](https://property.jll.com.sg/office-lease/singapore/orchard-rd-scotts-rd-dhoby-ghaut/orchard-towers-sgp-p-000doh)和 [EdgeProp 的实地报道](https://www.edgeprop.sg/property-news/cleaning-orchard-towers-one-strata-unit-time)用于校准四层裙房、二十层塔身和横带进深。[Palais Renaissance 改造说明](https://www.cdl.com.sg/newsroom/palais-renaissance-unveils-luxe-new-look-with-exciting-multi-sensory-experiences)与[开发商说明书第 127 页](https://links.sgx.com/FileOpen/Onyx%202%20-%20City%20Developments%20Limited%20-%20Information%20Memorandum%20%289%20April%202026%29.ashx?App=Prospectus&FileID=69296#page=127)用来区分十三层写字楼和三层临街商业空间。地面保留折面与弧形立面、青铜色遮阳片、石质眉线。
- [Delfi 外立面](https://singaporeshoppingcentres.com/listing/delfiorchard/)与 [CDLHT 对更新方案的说明](https://links.sgx.com/FileOpen/CDLHT-AGM%20Minutes%202026%200424.ashx?App=Announcement&FileID=889783#page=59)用于辨认原楼。游戏沿用拆建前的轮廓。酒店参考 [IHG 实景](https://www.ihg.com.cn/voco/hotels/cn/zh/singapore/sinor/hoteldetail)及[设施资料](https://www.ihg.com/voco/hotels/gb/en/singapore/sinor/hoteldetail/amenities)。第 24 层露天泳池长 12 米，池水、遮阳伞、躺椅按空中观景尺度绘制。此处泳池仅作景观，室内和泳池尚未开放。
- 橱窗按[Palais 一楼目录](https://www.palais.sg/directory/tenant-list/wpbdp_category/level-1/)及 [Forum 商户目录](https://forumtheshoppingmall.com.sg/directory/)中出现的业态与部分店名设计。陈列、外摆、未核实的部分店名与相对位置属于场景美术判断。店面有两层独立深度的玻璃和立体糕点柜、衣挂、桌灯与皮具。标牌为自行排字，未使用品牌标志或复制商户海报。酒店机房、外墙细节、间距与层高来自照片估算，不代表竣工图。
- 实机首轮暴露出旧 Delfi 裙楼遮住商铺、植被贯穿椅背、树干挡招牌和所有橱窗重复的问题。重定纵深和地台，移开路灯附近的树池，区分不同业态，再复查街角与夜景。六段共 480.90 米的步行带按三个横向位置扫过 18,777 个脚位，未发现场景碰撞或顶部净空不足，最大相邻 7.7 厘米行程高差约 8.7 毫米。商业塔楼为游戏内的合并几何，未单独输出商业物业的室内或 CAD 文件。

```sh
node test/sg-street-orchard.mjs
node test/sg-street-game.mjs claymore 1280 idle=0 gallery,-5910.1454,-3510.7272,1.9602,-.1240 delfi,-5940.3906,-3500.8161,-.4595,.115 counter,-5855.6230,-3482.4840,-0.3582,0.0420,29.31
```

## 车道、路口与通行优先权

原始数据取自同一份 [OpenStreetMap 城市摘录](https://www.openstreetmap.org/copyright)，按 ODbL 使用。先以 125 毫米量化的两端和道路类型定位原始记录，另以 OSM 节点编号确认被几何简化删掉的共用路口。`cities/singapore/art/sg-street-markings` 保留再生成脚本与对应城市版本的数据。重烘焙城市后必须按原始顺序重新索引。

- 82,789 次道路匹配中读入 75,538 个可读限速、75,515 个方向车道配置、28,290 个带车道箭头的道路记录和 39,411 个信号或过街点记录。82 个道路匹配存在同端点歧义，优先采用宽度最吻合者。恢复了 9,295 个原始共点的中断路口，涉及 7,065 条被截断的通过道路，展开为 15,425 个可达方向。共点与原路段之间的最大误差为 0.319 米。导航图中原有的点和线未作平移。
- 14,573 条可按端点识别的静态禁转与必转关系中，14,431 条完整匹配目前的有向边，包括 8,357 条经中间路段的禁转关系。多段关系按进入方向和车行历史匹配。比如文礼 [relation 10057144](https://www.openstreetmap.org/relation/10057144) 排除一条直接冲回迎面车流的弯道。按原路返回的单边掉头由普通车流选路规则单独过滤。未把时限性限制、端点歧义或关系内缺失的路段推断成合法或非法。固定巴士路线保留本身的站序与道路决定。
- 巴士道采用[陆交局现行说明](https://www.lta.gov.sg/content/ltagov/en/who_we_are/our_work/public_transport_system/bus/bus_priority_schemes.html)与[实景照片](https://www.straitstimes.com/singapore/transport/full-day-bus-lane-hours-to-be-extended)的黄线、红黄线和虚线转弯区。按工作日模拟普通巴士道早晚时段与全日巴士道运行时段，共有 2,405 与 516 段。尚未模拟法定假日或全部例外。
- 路面箭头、停车线、盲道、钢板和柱体参照 [LTA 道路标线 RMS](https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Street_Work_Proposals/Standards_and_Specifications/SDRE/SDRE14-8_RMS_1-14_September_2025.pdf#page=5)、[交通设施 TMM](https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Street_Work_Proposals/Standards_and_Specifications/SDRE/SDRE14-9_TMM_1-9_March_2025.pdf#page=5)和[LTA 地面触觉设施说明](https://www.lta.gov.sg/content/ltagov/en/newsroom/2024/8/media-replies/ongoing-improvements-to-tactile-tiles.html)。在[信号控制路口](https://www.lta.gov.sg/content/ltagov/en/getting_around/driving_in_singapore/intelligent_transport_systems.html)按 E 可启动这一轮的[行人过街提示音](https://www.mot.gov.sg/news-resources/newsroom/written-reply-to-parliamentary-question-on-installation-of-on-demand-audible-traffic-signals-at-pedestrian-crossings/)。32 秒的简化循环供街道、行人、灯具和声音共用，未按实地逐个路口采集相序。
- 将 1,680 条 motorway 与 2,739 条 trunk 道路重新区分。西海岸公路与班丹弯的[现场报道](https://www.channelnewsasia.com/singapore/2-killed-1-injured-trailer-truck-slams-e-bikers-5778231)和图中信号点可交叉证明有灯控的平交路口。车流遵循[新加坡交通警察基本理论](https://www.police.gov.sg/docs/spf/SPF/Knowledge-Hub/Traffic/BT-ENG-24126.pdf#page=55)和[黄框路口规定](https://sso.agc.gov.sg/SL/RTA1961-R20?ProvIds=pr26-)所描述的让行和禁止堵住出口原则。车身在转弯前后沿轴距和前后悬连续取样，给转弯外角、排队车辆和刚下车的人留出空间。倒挡灯、刹车灯和进站门控相互独立。

```sh
node cities/singapore/art/sg-street-markings/index.mjs
test/output/geo/env/bin/python cities/singapore/art/sg-street-markings/lanes.py
WRITE=1 node cities/singapore/art/sg-street-markings/dividers.mjs
node cities/singapore/art/sg-street-markings/joins.mjs
test/output/geo/env/bin/python cities/singapore/art/sg-street-markings/joins.py
test/output/geo/env/bin/python cities/singapore/art/sg-street-markings/turns.py
node test/sg-street-links.mjs
node test/sg-street-turns.mjs
node test/sg-street-signals.mjs --zebra
node test/sg-street-kerbs.mjs
ISLAND=1 node test/sg-street-junction.mjs 32 9000
node test/sg-street-driver.mjs
node test/sg-street-contact.mjs
```


### T1 地下通道与机场出租

[第一搭客大厦林荫道下穿段](https://www.openstreetmap.org/way/590374267) 在原始 OSM 中是单向三车道、限高 4.5 米的负一层，入口与出段分别是 [781983237](https://www.openstreetmap.org/way/781983237) 和 [781661280](https://www.openstreetmap.org/way/781661280)。[T3 到 T4、市中心的双车道匝道](https://www.openstreetmap.org/way/173489548) 斜跨此段。按两路的平面交线、车宽、路肩计算顶板长度，重建渐变下坡、侧墙、灯架、限高警示和出口，保留三条原有方向和端点。净空、导向标、边坡、花坛及灯具形状按可驾驶尺度推定。[往机场的交通说明](https://www.changiairport.com/en/at-changi/transport-and-directions/getting-to-changi-airport.html)与[抵境路面参考](https://www.todayonline.com/singapore/temporary-closure-t1-open-air-car-park-sees-relatively-smooth-ride)用于核对入口和车流。未取得地下工程断面图。

两条弯道在 T1 西侧共用喇叭口，删掉跨越车道的防撞栏，向[四车道离境平台](https://www.openstreetmap.org/way/781670669)提前加宽，并保留既有星耀樟宜 L1 连廊和楼梯井。抵境弯也设在连廊上方，实际不同时期进出场的层级仍需实测。修复同名地面道路被抬到站台高度造成的 6.035 米断差。出租车按最后路段的实际剩余车程停靠，沿左侧车道到西侧楼梯口。车内反射投影到五款的士现有三面镜片，共享一个后视画面裁切。

`node test/sg-street-t1.mjs` 覆盖三个主路车道、双弯道和 T3 匝道的车身及轮胎接地。五次真实调度均在西侧楼梯口下客。`node test/sg-street-taxi.mjs` 复跑乌节路五条路线。一次 Chromium 实机先拦的士再上车，127.25 秒后抵达上层，车身单帧最大垂直位移 1.67 厘米，实机过程见 `test/output/sg-street/t1trip-C`。T2、T4 接驳重跑 100 班共 1,935,033 帧，最长等待 32.083 秒，最大单帧行程 0.267 米。门前自动落客不代表每条路的每个目的地都能送到建筑入口。

### 组屋、街区球场与水坝

组屋区结合 OSM 建筑、小径和航测植被，在 10,244 处住宅轮廓周围恢复庭院草带和种植边。参看[大巴窑组屋照片](https://www.propertyguru.com.sg/singapore-property-listing/hdb/toa-payoh/lorong-3-toa-payoh_107388/96)及[大巴窑自然连线](https://www.nparks.gov.sg/docs/default-source/resources/2023/handbook-habitat-restoration-chapter27.pdf#page=2)。校验了 195 处篮球场、133 处羽毛球场。另有达士岭平台球场。球架、边线、单打与双打范围和网带高度参考 [FIBA 场地规范](https://assets.fiba.basketball/image/upload/documents-corporate-fiba-official-rules-2024-v10a.pdf#page=6)与 [BWF 羽毛球规则](https://system.bwfbadminton.com/documents/folder_1_81/Regulations/Laws/Part%20II%20Section%201A%20-%20Laws%20of%20Badminton%20-%20June%202016%20Revised%202.pdf#page=1)。场地边界来自公开地图，小场按实际长宽调整。`node test/sg-street-courts.mjs` 复查 2,391,347 个场内高度和 24,479 个出入口步测点。

[水位和地形再生成说明](../cities/singapore/geo/RESERVOIRS.md)记录九座水库的原始采样、适用范围、数据来源、授权和误差。`node test/sg-street-lakes.mjs` 逐水格校核高位湖水、库间旱堤和连续步道。实际用钓竿在麦里芝完成抛投和收线。岸边树种与挺水、漂浮水生植物随坡度、水深和已测路径改变。参考[麦里芝公园保护说明](https://www.ura.gov.sg/conservation/find-a-building/conservation-portal/mrp-00001/)、[裕廊湖 Rasau Walk](https://juronglakegardens.nparks.gov.sg/discover/lakeside-garden/rasau-walk/)和[滨海湾花园蜻蜓与翠鸟湖](https://www.gardensbythebay.com.sg/en/things-to-do/attractions/dragonfly-and-kingfisher-lake.html)。水底为生成地貌，无测深数据。


## 万态、滨水观察站与高处水位

© [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) 的 [万态区域](https://www.openstreetmap.org/#map=16/1.40324/103.79438)给出步行线、岸线、船坞和站点。编号 [1352859403](https://www.openstreetmap.org/way/1352859403)、[1352858891](https://www.openstreetmap.org/way/1352858891) 和 [1352859404](https://www.openstreetmap.org/way/1352859404) 合计 3,348 米。原先把带负图层的西段当成隧道，漏掉 553 米和鸟巢终点。已恢复木栈道、观景台、绳网、座凳、可接近的引桥与浮台。按[保护区官方步道图文](https://www.mandai.com/en/mandai-boardwalk.html)和 [CNA 图片](https://cnalifestyle.channelnewsasia.com/singapore/mandai-wildlife-reserve-boardwalk-free-singapore-zoo-452736)重制 Iora’s Nest 椭圆编织顶与弯曲观景洞口，按 [官方活动场馆资料](https://www.mandai.com/en/venues-for-hire/venues/singapore-zoo/pavilion-by-the-lake.html) 调整白栏木亭。保护区内数十座过去按占地面积推成高层住宅的建筑，改为保留原轮廓的低层热带坡顶、底层架空或带遮檐的活动空间。[河川生态园建筑参考](https://www.gooood.cn/river-safari-by-dpa.htm)和[船坞照片](https://www.thethemeparkguy.com/park/river-safari/photos)用于校对木梁、顶棚和泊位关系。插图和标牌在项目内绘制。

悦榕庄按 [OSM 营地](https://www.openstreetmap.org/way/1368694109)、[主栋上部](https://www.openstreetmap.org/way/1394461540)、[东西两组](https://www.openstreetmap.org/way/1393433271)[树屋](https://www.openstreetmap.org/way/1393434421) 和 [Nature Walk Trail](https://www.openstreetmap.org/way/1393747026) 拆开建模。保留庭院和桥下通行。依据[万态官网](https://www.mandai.com/en/mandai-rainforest-resort.html)、[悦榕庄图片](https://www.banyantree.com/singapore/mandai-rainforest-resort-by-banyan-tree)、[新加坡建设局 2025 年项目资料](https://www1.bca.gov.sg/docs/default-source/_wp-tmp/bcaawardsdinner2025_annexc.pdf#page=5)和[运营方开业资料](https://www.prnewswire.com/news-releases/banyan-group-marks-global-100th-milestone-and-singapore-homecoming-with-the-grand-opening-of-mandai-rainforest-resort-by-banyan-tree-302626736.html)，重建五层主楼的百叶、阳台、屋顶花园和泳池，以及二十四个吊脚树屋、层叠木条、弧形玻璃与木平台。树屋位置从成组建筑线和桥廊连线推定。树屋外观、观景台、栈桥的材料、步数、标高与栏杆开口由实拍和场地净空估算。此处提供建筑外观和园路，客房内部、动物场馆逐展区复原及水库游船运营仍未覆盖。

- `node test/sg-street-lakes.mjs` 核对 9 座水库、27,422 个岸缘样本、273,722 个高水位样本。台阶外 47 段栈道实测全长约 9.205 公里，按小于 14.2 厘米的步幅检查 67,676 个行走点，最大高度差 1.84 厘米。
- `node test/sg-street-mandai.mjs` 实测 10 条通道的中心线和两侧 39 厘米线，双向 48,096 个采样。未见强制碰壁、埋地或超过 21 厘米的台阶，所有采样点都落在大型动物避让区。Boat Plaza 上下交叉点木栈道高 26.63 米，上桥高 30.07 米，桥底实测净空 3.12 米。相邻一跨的台阶最大约 16.3 厘米。
- 浏览器复查 `test/output/sg-street/lakes-I/` 下的 `frontNest.png`、`nestSide.png`、`dockBridge.png`、`treeroom.png`。上次灰色住宅压在湖面和动物穿栏处保留于 `lakes-E` 与 `lakes-F` 便于比照。水生植物按岸线、水深与遮挡分布，水线处增加零散风化石。远处地面仍受原始 DEM 与岸线采样精度所限。


## 植物园、白天鹅和交响乐台

地理位置按 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) 的 Tanglin 核心区、天鹅湖、交响乐湖、小径和建筑轮廓。可以在 [植物园地图](https://www.openstreetmap.org/#map=17/1.31063/103.81640) 复查。八角亭取 node 602090012 及城市建筑索引 121118。湖亭取 way 142598054。邵氏交响乐台取 way 173623373 和游戏步道 202330、202331。两湖按游戏原有局部水位，湖岸矫正只改露出水面的地基。此处高度为玩法对齐值，不能用来测量真实湖面海拔。

- [URA 保护记录](https://www.ura.gov.sg/conservation/find-a-building/conservation-portal/sbg-00012/) 对照天鹅湖铸铁棚、绿色屋面、铁艺边饰与座席。[国家图书馆的历史照片](https://biblioasia.nlb.gov.sg/vol-11/issue-3/oct-dec-2015/sbg/) 对照 Bandstand 的八角立面和树阵。温室外立面、兰花园雾室与支承肋核对 [Transsolar](https://transsolar.com/projects/singapore-cool-house-national-orchid-garden) 及 [CPG Consultants](https://www.cpgconsultants.com.sg/projects/national-orchid-garden-enhancement/)。
- 邵氏乐台的扇贝式外壳、前后雨棚、步桥和草坡参照 [新加坡交响乐团](https://www.sso.org.sg/bravissimo/bravissimo-july-2020/celebrating-our-city-in-nature) 与 [旅游局公开照片](https://www.visitsingapore.com/travel-tips/travelling-to-singapore/itineraries/outdoor-adventure-activities-in-singapore/)。公开资料未给出面板和舞台设备施工尺寸，外壳构架、座位与灯具按外观推定。温室内部与实际演出未制作。
- [NParks 雕塑目录](https://sbg.nparks.gov.sg/attractions/sculptures-in-the-gardens/) 和 [湖面天鹅照片](https://commons.wikimedia.org/wiki/File%3ASwan%2C_Singapore_Botanic_Gardens.jpg) 分别作为 Flight of Swans 铜塑与活体疣鼻天鹅的观察依据。颈部样条驱动觅食，翅膀分层叠羽，白色胸部随水波起伏。睡莲叶面按同一五组波计算高度，处理茎叶分叉、弯曲叶缘、浅色叶脉和铜色斑点。天鹅腹部的阴影、划水纹与觅食圈纹直接在水面生成。花、岸石与 128 株定点树木为视觉布置，非逐株测量。

`node test/sg-street-botanic.mjs` 检查五组行走路径及左右各 29 厘米，57,565 处采样无阻拦，最大落差约 15.6 厘米。两只天鹅合计 18,000 个采样帧，最低水深 0.803 米，最近间距 2.58 米，最大单步位移 8.48 毫米，最大角度变化约 0.00148 弧度。两只天鹅在固定巡游区觅食，尚无针对玩家和每个睡莲丛的独立避让行为。

## 滨海堤坝公共步道与风筝

参照 [PUB 导览册](https://www.pub.gov.sg/-/media/Images/Feature/Content-Pages/Resources/Publications/Pdfs/Bask-in-MB_2210.pdf#page=1)、[新加坡旅游局](https://www.visitsingapore.com.cn/neighbourhood/featured-neighbourhood/marina-bay/marina-barrage/) 和 [Zarch 雨棚项目](https://www.zarch.com.sg/projects/marina-barrage-exterior-works) 复核开放区域。步行视角见 [东海岸连道记录](https://thecuriousjournal.com/with-ease-day-1-helix-bridge-to-east-coast-park/)，俯瞰草坡、屋顶、水边灯光及休闲活动参考 [实拍图库](https://www.cestujlevne.com/pruvodce/singapur/marina-barrage)、[滨海湾金沙](https://www.marinabaysands.com/guides/exceptional-experiences/hidden-gems-in-singapore.html) 与 [夜间活动照片](https://www.timeout.com/singapore/things-to-do/the-best-outdoor-nighttime-activities-to-do-in-singapore)。

保留 OSM 原有中心线索引 254940、建筑索引 144570 和雨棚 144566。将公共坡道、屋顶草皮、太阳能板、曲面遮棚、广场、开敞水池和两岸骑行道接回游戏内路网。桥梁造型按现场视角重建。桥宽约 8.93 米为模型参数，机电细节、灯位、种植点和野餐人群均含推定，不开放工程设施内部。

- `node test/sg-street-barrage.mjs` 沿 7 组步行和骑行路径采样 126,542 次，最大落差约 6.5 厘米。510 个船只接近方向均在桥面前被拦住。`node test/sg-street-game.mjs review-barrage-walk 882 barrage=0 route reverse` 以游戏键盘往返，单程约 993 米，包含进场和接驳，未落水。
- 地图上选择滨海风筝草坪。到放飞者身旁按 E，W 放线、S 收线、A 和 D 控制转向，空格切换地面或跟随视角，E 归还。手机拖动摇杆，按钮可直接切换视角和归还。三段高度分别为 43、29、57 米，目标区内连续保持约 2.6 秒即可通过。线轮有惯性，倾侧、风力、迎风角和绷紧程度共同决定升力。五个放飞人和四对野餐访客共用游戏人物骨架。
- 游戏实测键盘与摇杆均能完成三段高度、切换视角、退出和传送。`review-kite-touch` 与 `review-kite-wide` 分别是 393 × 852 和 852 × 392 的 Chromium 触屏模拟，使用真实指针事件操作摇杆，松手后两轴归零。未在实体手机验证持续帧率、温升或多指冲突。

## 榜鹅水道探险桥与长步道

[国家公园局园区图](https://www.nparks.gov.sg/visit/parks/park-detail/punggol-waterway-park/) 与 [沿岸植物说明](https://www.nparks.gov.sg/visit/parks/punggol-waterway-park/activities) 对照河岸景观。[HDB 导览册](https://www.hdb.gov.sg/cs/infoweb/-/media/doc/BRI/tour-kit.ashx#page=10) 说明了仿木钢桥的设计。门架、拉索、木色手扶、网线、桥下通道和入口使用 [Little Day Out](https://www.littledayout.com/punggol-waterway-park-outdoor-sand-and-water-playground/)、[正面实拍](https://www.tripopola.com/location/singapore/punggol-waterway-park/9878)、[横向全景](https://www.trip.com/moments/detail/singapore-53-121219911/) 与 [早期桥面照片](https://sweetdayslifebook.blogspot.com/2014/11/bridges-and-waterway-punggol-waterway.html) 目视核对。两岸路线方向参考 [骑行记录](https://sportsadvice.decathlon.sg/guide-to-punggol-waterway-park-scenic-cycling-routes-in-singapore)。

在 [榜鹅水道](https://www.openstreetmap.org/#map=18/1.41171/103.90414) 取原有桥线 37871、北岸折线 37872、37873、南岸阶梯 39151 和两条骑行环线 40440、41792。索引均为本地烘焙顺序。河缘取 OSM 的 `natural=water`、`water=canal` 区域。地形用与运行时一致的 2 米高程三角形，入口和引桥在 49.876 米的折算里程内接回相邻小径。两门架之间的主跨约 38.4 米。门架间距、挠度、塔高、植栽、照明和方向牌是按照片推定的游戏布置。通行面保持静态，未模拟多人踩踏引起的桥体摆动。

- `node test/sg-street-punggol.mjs` 检查桥上、桥下、楼梯、两处分支的正反方向与两侧。39,166 处脚点无阻挡，桥下最小检测净空 2.406 米，阶梯单级约 15.0 厘米。对附近机动车道中心和两缘的 14,413 次复查，最高程变化低于 0.001 毫米。`node test/sg-street-game.mjs review-punggol-walk 914 punggol=0 walk reverse run reverse_run` 实机跑走各往返一次。
- 横跨多个 256 米地块的长步道原先依赖整条路径的中心，现在沿原弧长分派给经过的显示地块。导航图和原有行走坐标保持一致。`node test/sg-street-path-grid.mjs` 按原始地图与榜鹅修正重放，共 4,472 条，约 2,826 公里，切成 97,372 段。GPU 精度下两侧接头坐标和纹理里程相等。最远显示归属从 2,669 米缩至 215.5 米。另有 53 条路径实建 28,832 个三角形核对有限数、坐标和索引。实际游戏会另行跳过手工接管的特定商区与步行平台。
- 悬空步道沿用桥梁 64 米索引，以 8 米子格记录窄桥。角色在桥上远离地面时收短近裁剪至 22 厘米，避免镜头切去栏杆。普通驾驶、飞行、游泳与相机模式保留原行为。


## 联合抽查

`test/output/sg-street/REVIEW.md` 汇总实机图像、Cycles 离线结构、物理采样和分段运动记录。该目录是开发时的本地检查材料。复核时可用 `node test/sg-street-game.mjs review-final-mixed 1104 featured=0 spot015 spot017 spot021 spot023 spot025 spot026 spot032 spot033 spot034 spot041 spot092 spot093 spot094 spot097` 重新走一轮地图落点。数字对应当时的推荐列表顺序。另在持续移动的榜鹅桥、天鹅湖、风筝和木船分别抽查 162、168、98、36 帧，共 464 帧。细钢丝、远处植物边缘和水面高光仍有亚像素闪烁。对 GPU 读回的计时会受到截图和同机任务影响，不能代表日常游玩帧率。

