# 滨海湾、市中心与樟宜机场

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

樟宜机场专线（本地留档 `test/sg-build-output/concourse/index.html`）收录了 29 处游戏内位置。可以在接机柜台（本地留档 `test/sg-build-output/concourse/index.html`）问路，沿玻璃连桥（本地留档 `test/sg-build-output/concourse/index.html`）走到星耀，再从列车窗边（本地留档 `test/sg-build-output/concourse/index.html`）看雨漩涡。按 N 切换昼夜，方向键或横滑切换地点。在到站开门（本地留档 `test/sg-build-output/concourse/index.html`）拖动滑块，可检查车门与站台门的动作。图片均为实机截帧，页面下方可查玩家当时的坐标。

跟着人物实机走访（本地留档 `test/sg-build-output/resort/walkthrough.html`）保留游戏里的第三人称、镜头、行人和交互提示。四条路线共 61 处停留点。地图由游戏中记录的移动轨迹绘制，扇形标出镜头朝向。

* 三号航站楼到雨漩涡（本地留档 `test/sg-build-output/resort/walkthrough.html`）可以对照同一机位的夜间瀑布（本地留档 `test/sg-build-output/resort/walkthrough.html`）。在有相机视角的站点按 C 切换，按 N 对照昼夜。
* 地下餐饮层（本地留档 `test/sg-build-output/resort/walkthrough.html`）记录两段扶梯、咖椰吐司、叻沙摊与回水筒。
* 国家图书馆（本地留档 `test/sg-build-output/resort/walkthrough.html`）展示十六楼展厅、窗外与七号电梯的往返。
* 百胜楼旧书店（本地留档 `test/sg-build-output/resort/walkthrough.html`）展示翻页、读者、梯间与屋顶露台。

在本地目录保留 `test/sg-build-output` 下的 `inn-F`、`inn-G`、`jewel-D`、`pod-D`、`books-Walk` 和 `resort`。运行 `node test/sg-build-walkthrough.mjs` 可以从实机截帧与轨迹记录重新生成页面，`node test/sg-build-diary.mjs` 验证键盘、横滑、角度切换与本地图册跳转。

打开建筑对照页（本地留档 `test/sg-build-output/resort/index.html`）可在相同机位切换游戏画面与 Blender Cycles，或者并排放大比较。每个机位提供实景资料链接、两张原图和对应的可编辑工程。页面在本地运行，照片只作为外部参考。请连同上一级目录的同名游戏图片一起保留。

| 走访地点 | 可以做的事 | 实景对照重点 |
| --- | --- | --- |
| 滨海湾金沙（本地留档 `test/sg-build-output/resort/index.html`） | 从大堂电梯上观景台，沿甲板走到泳池 | 三组塔身、底部支撑、悬挑、裙楼、池岸 |
| 星耀樟宜（本地留档 `test/sg-build-output/resort/index.html`） | 看雨漩涡，走进地下餐饮层，乘自动扶梯上楼 | 玻璃网壳、瀑布收束、底部回水与灯光 |
| 机场轻轨（本地留档 `test/sg-build-output/resort/index.html`） | 从 T2 或 T3 乘车，看列车进入森林谷 | 车窗、座椅、行李位和轨道视线 |
| 金融区（本地留档 `test/sg-build-output/resort/index.html`） | 坐船看三座办公塔，步行穿过有顶街廊 | 实测轮廓、幕墙不同色调、天台设备 |
| 国家图书馆（本地留档 `test/sg-build-output/resort/index.html`） | 从七号电梯进十六楼看游戏展览 | 台高、天窗、窗外视野和展台 |
| 百胜楼（本地留档 `test/sg-build-output/resort/index.html`） | 去 01-17 书铺翻书，沿中庭走上五楼 | 柱廊、楼梯、开间和印刷物 |

**还原边界**　公开地图可校核位置和轮廓。楼层资料、建筑师图集与现场照片可校核尺度和构造。未取得全套施工图或逐房测量结果，植栽、隐藏立面和多数室内布置存在推断。游戏并未开放全部店铺与房间。图中展览、谜题、交通班次和柜台商品均属于游戏内容。公开地图数据由 [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)提供。普通组屋、天际线与鱼尾狮见[全岛建筑说明](SG-BUILDINGS.md)。

## 滨海湾地标的测绘、建模与局限

`cities/singapore/art/sg-resort` 的测绘脚本把公开地图投影到各自的局部米制坐标系。`workshop.py` 用同一组曲面、杆件、平面轮廓和材料生成 Blender 几何、可步行楼层、障碍边界及游戏使用的数据。导出按部件压缩，位置量化间距 1/128 米。相机跟模型一同导出，以便从同一角度核对 Cycles 与游戏。贴近看对象时，应留意游戏天空、近景树种、阴影、曝光和幕墙反射与 Cycles 各自独立。

| 建筑 | 对照资料 | 建模重点和保留范围 |
| --- | --- | --- |
| 滨海湾金沙 | [萨夫迪建筑事务所的结构与照片](https://www.safdiearchitects.com/projects/marina-bay-sands-hotel-and-skypark)、[酒店资料](https://www.marinabaysands.com/content/dam/singapore/marinabaysands/master/main/home/company-information/media-centre/factsheets/amenities/marina-bay-sands-hotel.pdf#page=2)、[奥雅纳工程期刊](https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-2012-issue-1.pdf#page=9) | 通过三组错位的塔板、斜弧内腿、横肋、阳台和百叶调整正立面和中庭轮廓。空中花园北端参照 66.5 米悬挑，泳池长边按 151 米处理。核对[顶层俯拍](https://commons.wikimedia.org/wiki/File%3AAerial_of_the_roof_top_pool_Marina_Bay_Sands_Hotel_%2836592484922%29_%282%29.jpg)后重排棕榈、休息区和边沿。公开观景台可乘电梯上去，私人设施和泳池在游戏里放宽了通行条件。 |
| 金沙购物中心及滨水台阶 | [滨水商业空间图集](https://www.safdiearchitects.com/projects/marina-bay-sands-public-realm-and-retail-galleria)、[内德·卡恩的雨眼](https://nedkahn.com/portfolio/rain-oculus) | 以实际裙楼和滨水连廊定位弧顶、进退幕墙、活动广场和直径约 22 米的雨眼。商业空间主要呈现外部层次，未贯通运河和地下卖场。 |
| 艺术科学博物馆 | [博物馆资料](https://www.marinabaysands.com/content/dam/singapore/marinabaysands/master/main/home/company-information/media-centre/factsheets/artscience-museum.pdf#page=1)、[现场照片](https://www.marinabaysands.com/museum/about.html)、[奥雅纳结构说明](https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-2012-issue-1.pdf#page=24) | 十个展厅分别拟合外壳宽度和尖端高度，补上采光端面、板缝、放射支座、睡莲池和入口台阶。未搭建各展览。 |
| 海湾南花园冷室 | [建筑事务所](https://wilkinsoneyre.com/projects/cooled-conservatories-gardens-by-the-bay)、[结构工程师](https://www.atelierone.com/gardens-by-the-bay)、[花穹资料](https://www.gardensbythebay.com.sg/en/things-to-do/attractions/flower-dome.html?lang=en)、[工程学会](https://www.ingenia.org.uk/articles/singapores-supertrees/) | 两间温室独立求解斜网壳。花穹以 68 × 49 的曲面分格近似 3,332 块玻璃，另有外拱、斜撑及遮阳设施。云雾林采用更高的非对称轮廓。没有复原每块实际玻璃的边界和温室内部游线。 |
| 擎天树及空中走廊 | [18 座树塔](https://www.gardensbythebay.com.sg/en/things-to-do/attractions/supertree-grove.html)、[华侨银行空中走廊](https://www.gardensbythebay.com.sg/en/things-to-do/attractions/ocbc-skyway.html)、[树顶观景台](https://www.gardensbythebay.com.sg/en/things-to-do/attractions/supertree-observatory.html) | 以公开点位分别搭建杆件、树冠和垂直花园，区分主树群及金、银树群。悬桥高于地面约 22 米，观景台按 50 米树塔高度校准。三组电梯可往返。 |
| 螺旋桥 | [不锈钢结构资料](https://www.cedinox.es/export/sites/cedinox/.galleries/publicaciones-tecnicas/Helix_EN.pdf#page=3)、[工程参数](https://worldstainless.org/wp-content/uploads/2025/02/Helix_Pedestrian_Bridge.pdf)、[建筑师照片](https://www.coxarchitecture.com.au/project/the-helix-bridge/?discipline=architecture) | 沿地图中心线布置约 281 米桥身，外内两组反向钢管直径按 10.8 米、9.4 米的包络控制，主杆直径 273 毫米。保留四处观景挑台、点釉罩棚、环肋、桥头坡道和夜间字母。 |
| 新加坡摩天观景轮 | [官方尺寸](https://www.singaporeflyer.com/en/fun-facts)、[官方时长](https://www.singaporeflyer.com/en/ticket/singapore-flyer-ticket)、[结构设计原文](https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-2008-issue-2.pdf#page=13) | 轴心与轮缘分开建模，按 138 米轮缘、112 根辐索、28 个约 7 × 4 米客舱与总高 165 米校核。客舱逐舱补偿旋转。另建可通行的售票厅、旋梯、登舱台和舱内空间。正常速度约 30 分钟一圈。 |
| NS Square | [新加坡国防部进度](https://www.mindef.gov.sg/news-and-events/latest-releases/1sep26-mq/)、[2026 年底第一视角](https://commons.wikimedia.org/wiki/File:NS_Square_undergoing_construction_-_Dec_2026_-_1.jpg)、[第二视角](https://commons.wikimedia.org/wiki/File:NS_Square_undergoing_construction_-_Dec_2026_-_2.jpg) | 此处选用 2026 年底施工期的场地和阶梯看台，保留塔吊、临时围挡与现浇结构。公开进度计划中的完工罩棚没有提前出现。 |
| 北侧水晶阁 | [萨夫迪建筑事务所](https://www.safdiearchitects.com/projects/marina-bay-sands-crystal-pavilions)、[斜玻璃构造](https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-2012-issue-1.pdf#page=28)、[室内帆幕](https://www.archdaily.com/277610/louis-vuitton-in-singapore-ftl-design-engineering-studio)、[室内照片](https://www.wallpaper.com/fashion/louis-vuitton-island-singapore) | 以店址西侧水线和连廊校准斜面双顶的 LV 岛店。搭建室内帆片、夹层、临水楼梯、自动门和入口坡道，可探索两层。 |
| 南侧玻璃圆顶 | [苹果实景照片](https://www.apple.com/newsroom/2020/09/apple-marina-bay-sands-opens-thursday-in-singapore/)、[结构工程师](https://www.eocengineers.com/projects/apple-marina-bay-sands-421/)、[英国结构工程师学会](https://www.istructe.org/structural-awards/projects/2021/apple-marina-bay-sands/) | 参照直径约 30 米、高约 17 米、114 块玻璃的 Apple 岛店，复现环形遮阳片、支撑构件、上方采光孔及水上店面。没有复刻地下连廊。 |

以上几何按照可核实的轮廓、公开尺寸和现场照片估计。不可见的梁柱、玻璃分缝、底座、楼梯转折、店内摆设以及未公布的背立面都带有推断。拍照角度和不同时间的建筑变更也会影响比对。

### 实机复测

- 金沙观景台电梯入口接近 `(-2357.59, 2.075, -1057.17)`，楼上约 `(-2345.98, 209.045, -1054.15)`。`node test/sg-build-resort.mjs` 用半米步距扩展至 40,251 个互通采样位，检查泳池和悬挑两端。`node test/sg-build-garden.mjs` 验证 6 次上下转换、树冠平台、步道和博物馆台阶。
- 摩天轮登舱平台接近 `(-2155.03, 2.11, -1553.94)`。靠近后按 E 登舱或离舱，Q 切换速度，左右方向键切换观景段。`node test/sg-build-wheel.mjs` 验证各档位、双向跳段、上下客约束及一圈 1,800 秒的连续运转。
- `node test/sg-build-helix.mjs` 检查桥面与坡度，`node test/sg-build-square.mjs` 检查场地边缘的通行和塔吊扫掠，`node test/sg-build-island.mjs` 复测南北两处水晶阁的步道、店门与楼梯。机械采样只验证已标记的通路。
- `node test/sg-build-preview.mjs 864 tube@.035` 等参数生成 16 帧连续相机抽样图。`node test/sg-build-compare.mjs --strict` 核对同机位图像和 Blender 文件，输出到 `test/sg-build-output/resort/index.html`。预览页需要同目录高清图和上一级实机图。浏览器视图使用游戏场景和材质，隐藏界面和部分动态路人。
## 星耀樟宜与机场公共区

从[新加坡旅游局的建筑清单](https://www.visitsingapore.com.cn/things-to-do/top-things-to-do/iconic-architecture/)进入星耀樟宜。重点复核了从 T1 到达厅走入森林谷、首层回水池向上仰视、地下二层近看透明回水筒、在玻璃天桥看列车经过四条视线。机场西北和东南方向的长轴沿地图旋转，模型原点取雨漩涡水池中心，游戏坐标为 `x=11986.86, z=-9412.20`。四个航站楼沿用游戏载入的 OpenStreetMap 楼体周界。机场运营区域的门窗、屋面、挑檐和室内陈设根据公开照片近似重建。

### 从工程资料还原形状

| 项目 | 依据与具体处理 |
| --- | --- |
| 自由曲面玻璃穹顶 | 依据[萨夫迪建筑事务所的项目照片与剖面](https://www.safdiearchitects.com/projects/jewel-changi-airport)、[英国结构工程师学会的工程资料](https://www.istructe.org/structural-awards/projects/2021/jewel-changi-airport/)和[世界钢铁协会的结构说明](https://worldsteel.org/media/steel-stories/construction-building/jewel-changi-airport-is-majestic-architectural-feat/)，放样约 200 米跨的环形屋顶、偏心天窗、14 组钢支撑及逐圈变化的三角分格。屋面有 5,872 块三角面板，另有侧幕墙、玻璃入口和轨道开口。面板数量为该模型的细分结果。 |
| 雨漩涡 | [景点官网](https://www.jewelchangiairport.com/en/attractions/rain-vortex.html)、[机场集团可持续报告第 45 页](https://www.jewelchangiairport.com/content/dam/cacorp/sustainability/sustainable-changi/sustainability-report/2018-19%20CAG%20Sustainability%20Report.pdf#page=45)、[WET 设计方实景](https://prod.wetdesign.com/creations/jewel-rain-vortex-at-changi-airport)和[CIBSE 工程回顾](https://www.cibsejournal.com/technical/modelling-the-worlds-highest-indoor-waterfall-at-jewel-changi-airport/)用于核对约 11 米开口、40 米水头、轨道旁的水雾和 B2 透明回水筒。单条水束以离开堰口的时刻和飞行时间决定轨迹，运行时分别绘制流膜、碎滴、回弹、低雾和桥面喷雾。反射池和部分石地面沿视线估算水流倒影，光色随日夜改变。这是艺术化水流模型，未模拟馆内全场流体或复刻真实演出。 |
| 森林谷与星空桥 | 对照[星耀樟宜 2026 年 4 月资料](https://www.jewelchangiairport.com/content/dam/jca-project/media/Jewel%20Changi%20Airport%20Fact%20Sheet%20%28Apr%202026%29.pdf)、[星空花园开放资料第 6 页](https://www.ishopchangi.com/content/dam/jca-project/documents/media/Media%20Release%20-%20Opening%20of%20Canopy%20Park%20at%20Jewel%20Changi%20Airport%20-%20FINAL%20Web.pdf#page=6)和[森林谷照片](https://www.metalocus.es/es/noticias/la-cascada-interior-mas-alta-del-mundo-en-el-aeropuerto-jewel-changi-por-safdie-architects)。从首层到天桥的高差取 23 米。约 50 米的桥段中间有 20 米透明地板，两端设置雾带。种植架使用多层挡土墙、露土面及三维叶片，树种、位置和密度按镜头判断。 |
| 楼层与店面 | 参考[楼层平面图](https://www.jewelchangiairport.com/content/dam/jca-project/documents/Jewel_Floor_Plan_%28Brochure%29_revised.pdf#page=2)、[Food Republic](https://www.jewelchangiairport.com/en/dine/food-republic.html)和[Toast Box](https://www.jewelchangiairport.com/en/dine/toast-box---thye-moh-chan.html)。B2 至 L5 的游戏楼面依次为 −6.22、−1.02、4.18、10.10、15.98、21.24、27.18 米。137 组店面有进深、橱窗、柜台和顶面照明，另设 7 个开放式餐饮档口。部分商户使用业态名称，未逐间核验边界，也未开放每一间商店的购物。 |
| T1 至 T4 | [T1 旅客地图](https://www.changiairport.com/content/dam/changiairport/sg/airport/evergreen/at-changi/map/map-changi-airport-t1.pdf#page=1)、[T2 设计方照片](https://www.boiffils.com/changi-t2)、[T3 设计方说明](https://www.som.com/projects/changi-international-airport--terminal-3/)、[SOM 对 919 组采光装置的介绍](https://www.som.com/news/these-7-airport-structures-will-wow-travelers-this-summer/)、[T4 外观及屋盖](https://www.benoy.com/projects/terminal-4-changi-airport)和[幕墙资料](https://www.ykkapfacade.com/project/project2-2/)用于制作四个航站楼的不同轮廓。开放 T1 公共到达厅、T2/T3 的接驳区及连廊，T4 建至外墙和出入口挑檐。未展开值机后受限区域。推车、航班屏、自助值机台为静态陈设，屏幕不提供真实航班、登机口或行李转盘信息。 |
| Skytrain | 依据[机场旅客换乘指南](https://www.changiairport.com/en/at-changi/transport-and-directions/transferring-between-terminals-jewel.html)、[穿过星耀樟宜的列车照片](https://nowboarding.changiairport.com/discover-changi/why-changi-airport-is-a-destination-in-itself--12-best-things-to.html)和 [MHI 同系列车辆尺寸图第 2 页](https://www.mhi.com/technology/review/sites/g/files/jwhtju2326/files/tr/pdf/e403/e403144.pdf#page=2)，用 11.84 × 2.69 × 3.615 米的近似车体建立两组三节列车。地面轨迹从地图中心线取点，车体姿态由前后转向架位置共同决定。轨道高度、速度、进站时间和与大厅相连的电梯过渡均为游戏设定。未验证公开车辆参数与当前樟宜每批车厢完全相同。 |

### 路线与操作

- T1 公共通廊约在 `(12046.998, 4.18, -9553.016)`。沿雨漩涡指示朝内走，到水池后从两侧爬上森林谷步道。首层另一端的下行楼梯可达 B2。楼面网格和移动查询由相同的含孔多边形与踏步数据构建，地下楼面保留往上看的开口。
- 从 CG2 的 T2 一侧 `(11924.826, 4, -9065.136)` 或 T3 一侧 `(11775.347, 3.946, -9128.973)` 进入，沿楼梯上到 L2。步行廊桥直接通往星耀樟宜。T2 乘车入口约在 `(11988.537, 10.1, -9074.180)`，T3 入口约在 `(11734.838, 10.1, -9179.047)`。
- E 进入轻轨，途中再按 E 前往目的站下车。Q 切换 1、3、6 倍速，列车经过雨漩涡时自动放慢。左右方向键跳转路段，空格切换坐姿，F 恢复自动取景，C 隐藏提示。登车口与地下地铁提示分开处理。
- 列车为游戏模拟的双向 T2–T3 公共接驳线。车窗视线经过水帘，行程中可以自由观察。车内、回水池边、上层廊台和地下室使用不同的环境响度、频段与方向。水声来自带通噪声和微小脉冲，列车电机声根据实际车速变化。


### 机场站前层与换乘验证

- 依据[樟宜机场公共区换乘说明](https://www.changiairport.com/en/at-changi/transport-and-directions/transferring-between-terminals-jewel.html)，T2 到达层 1 号门有 T4 方向接驳站。T4 的去程下客点在出发层 4 号门，返程要沿楼梯下到到达层的巴士候车区。T4 公共巴士站 95209 通过斑马线和另一段带顶步道连接。模型中的通道转折、楼梯和店内布置是可行走的游戏版本，车次和候车时间由模拟器决定。实际陆侧步廊连接星耀樟宜 L3，游戏为了保持两侧连续行走，以 10.1 米的接驳层连接。
- 接驳站前使用道路平面中心线和弯道法线，在 OSM 分段处维持同一坡度。车道顶、平台、台阶与遮雨板共用实际网格投影。T2 与 T3 上下两层均能从换乘大厅走到出租车和出发层路边。T4 对旅客开放的是上下客层和候车区，出发大厅内部及安检区尚未完整建模。T1、T3 的接驳指示用于标示实际场地，双向可乘接驳为 T2 与 T4 之间。未实现现实运营时刻表。
- `node test/sg-build-jewel.mjs` 检查 98,232 处步行、楼板、上下层与头顶净高采样，`node test/sg-build-curb.mjs` 沿车道和上下客缺口增加 11,461 处采样，`node test/sg-build-skytrain.mjs` 验证 16,686 个位置和交互帧，`node test/sg-build-audio.mjs` 在离线 WebAudio 中检查近水、地下、楼上、车厢与站外的声像和暂停衰减。
- `node test/sg-build-shuttle.mjs sweep100 100 6` 在不同时钟、候车时长、画质和车流相位下测试 100 班，含去返各 50 班。本轮 2,007,874 帧中全部完成，最高车辆数 68，最长非站点临停 32.083 秒，单步位移峰值 0.267 米。检查范围包括登车、请求停车、进出下穿路、超时停滞和目的站下车坐标。
- `npm run simulate -- sg-build-terminal full-c CG2 990` 从 CG2 连续以游戏输入实走与乘车，通过 T2 及 T4 站前两层再回到 CG2。去程约 2.24 公里，回程约 3.54 公里，下穿道最低点 −3.734 米。游戏内约 619.6 秒，镜头没有落入地下或浮出水面。测试记录及机位图见 `test/sg-build-output/resort/kerbs-full-c`。压力测试及实机路径未涵盖所有交通组合和玩家自由转向。
- 检查 `rainVortex`、`sprayClose`、`skyWalk`、`sublevel`、`departures`、`shuttleT2`、`shuttleT4`、T2 高架路口、轻轨车窗共 9 段各 16 帧的实机采样，未见整帧跳变、镜头倒转或 WebGL 错误。极细的玻璃分格和水雾仍可能随抗锯齿设置在远处发生细小变化。

### 樟宜第三航站楼酒店与星耀地下餐饮区

从 T3 到达厅进酒店，经过两处有人值守的柜台，沿大堂侧边的楼梯上到二层。经过休息廊返回航站楼，按天花板下的 **JEWEL** 标识转到步行连桥。进入商廊后，沿店面走到最后一扇橱窗，在 **Forest Valley** 牌下转弯，再从两段木台阶之间进入森林谷。白天的入口（本地留档 `test/sg-build-output/inn-F/JewelDoorsEye.png`）、临近楼梯的平台（本地留档 `test/sg-build-output/inn-F/LandingEye.png`）和夜间瀑布（本地留档 `test/sg-build-output/inn-G/ForestValleyEye.png`）记录了这条路线上的实机画面。

复查时在连桥末端遇到一个 14.8 厘米高的隐形台阶，来源是下层玻璃幕墙的上边缘。已在门洞处取消多余的挡边。又发现三个商户边界被误升为独立楼房，二楼出现了空调机组。现将地块 59828、59830、59832 并入商场，连桥两侧共布置十四间橱窗，两侧的旅客沿桥进入商廊后再转回航站楼。森林谷东西两条楼梯都把花池和标识退到平台之外，留出转身的空间。商廊和餐饮区采用参考实景的陈列和分区，具体货品、价格和店铺次序为游戏设计。

将二层商廊（本地留档 `test/sg-build-output/resort/index.html`）的游戏画面与 Blender 并排对照，发现地下餐厅和两条连桥共用同一组吊顶，站在二楼时木格栅跟着地下室一起消失了。现保留两侧格栅、四排灯槽和导览牌下的置物台，检验从东、西两条连桥返回 B2 后仍能看见餐厅吊顶。地砖的白天反光（本地留档 `test/sg-build-output/l2Arcade.png`）和夜间反光（本地留档 `test/sg-build-output/l2Arcade~20.17.png`）按视线投到格栅及两侧橱窗的交点计算，用表面粗糙度软化倒影。反光只含简化的固定灯光和门框，不会映出路人。

* [WOHA 的原酒店资料](https://woha.net/project/crowne-plaza-changi-airport/)可见客房外部的大尺度金属网。将 `59815` 的普通住宅替换为多翼中庭，并依[远景](https://www.woha.net/prod/wp-content/uploads/2020/12/137-PBH-026-lowres.jpg)和[叶片近景](https://www.woha.net/prod/wp-content/uploads/2020/12/137-PBH-004-lowres.jpg)制作向外扭转的六瓣铝片，留出中间两处弧形开口。每组花纹有厚度、铰接点和通向室内的空隙。从车道转弯时可以透过叶片看到后退的暗色客房窗。[扩建楼资料](https://woha.net/project/crowne-plaza-changi-airport-extension/)展示十层增建体与 243 间客房，`59821` 按其不同节奏的竖向彩色翼片建模。原楼与增建楼之间保留低层连接。
* [酒店到达指引](https://changiairport.crowneplaza.com/getting-here)与[樟宜机场的说明](https://nowboarding.changiairport.com/discover-changi/best-transit-hotels-singapore-changi-airport-layover.html)用于核对 T3 一层、二层和星耀连桥。实际接待位置从[酒店官方照片](https://digital.ihg.com/is/image/ihg/crowne-plaza-singapore-5571022103-3x2)估测，参照[大堂木饰面与地砖](https://www.woha.net/prod/wp-content/uploads/2020/12/137-PBH-020-lowres.jpg)及[中庭绿化](https://www.woha.net/prod/wp-content/uploads/2020/12/CHANGI-CROWNE-6-09-026.jpg)处理顶棚与对景。使用游戏内标高 4.18 米和 10.1 米的两层公共空间。内梯、座位和前台布局为可穿行调整，未取得施工图。水面能看到水纹、庭院和棕榈倒影，未开放泳池、客房或预订功能。
* 星耀 B2 从电动扶梯到回水筒的一段可看见[本土早餐店](https://www.jewelchangiairport.com/en/dine/toast-box---thye-moh-chan.html)和[亚坤](https://www.jewelchangiairport.com/en/dine/ya-kun-kaya-toast.html)常见的咖啡、咖椰吐司与半熟蛋组合。按照[餐饮业主对街市氛围的说明](https://foodrepublic.com.sg/our-concepts/)用漆面菜单、竹笼、釉面砖、铜饰端墙、陶瓷杯盘和打光的玻璃柜组成两列摊档。菜单、标价与陈列均为游戏布景，不能点餐，也不能据此查询真实营业位置或价格。

### 接机、问路和双向连桥

[机场换乘说明](https://www.changiairport.com/en/at-changi/transport-and-directions/transferring-between-terminals-jewel.html)、[旅客步行照片](https://nowboarding.changiairport.com/discover-changi/how-to-get-around-changi-airport-terminals-and-jewel.html)和[星耀樟宜交通页](https://www.jewelchangiairport.com/en/getting-to-jewel.html)用于核对直廊、连桥和手推行李经过的玻璃通道。实景里 T1 到达厅直接连通星耀，T3 连桥靠近酒店，T2 连桥靠近地铁。机场的换乘说明把 T2 连桥入口标在三层。游戏在这一点简化了标高，T2、T3 步行连桥共用二层通行面。位置表用于复查游戏，不能用作现实的机场导航。

下表是实际操作时角色的脚底坐标，单位为米。Y 是竖向位置。朝向是游戏的 yaw 弧度值，0 朝北，正方向向东转。问路要面对服务员，与楼上或楼下的柜台隔层时不出现提示。

| 地点 | X | Y | Z | 朝向 | 操作 |
| --- | ---: | ---: | ---: | ---: | --- |
| T1 到达厅服务台（本地留档 `test/sg-build-output/concourse/index.html`） | 12051.890 | 4.180 | -9570.888 | -0.0170 | 按 E 问直廊、地下二层和五楼 |
| T2 问讯台（本地留档 `test/sg-build-output/concourse/index.html`） | 11949.709 | 4.180 | -9032.305 | -2.3988 | 按 E 问 T4 接驳、星耀和 T3 轻轨 |
| T3 酒店门前接机点（本地留档 `test/sg-build-output/concourse/index.html`） | 11755.227 | 4.180 | -9186.841 | 0.7805 | 走向粉色上衣的服务员，按 E 问路 |
| T3 连桥（本地留档 `test/sg-build-output/transfer-D/T3Stand.png`） | 11740.545 | 10.100 | -9211.150 | 0.3989 | 进入传送带后松开前进键 |
| T2 连桥（本地留档 `test/sg-build-output/transfer-E/T2Stand.png`） | 11968.235 | 10.100 | -9163.919 | 0.3862 | 站立随行，转身或按 Shift 跑动 |
| T3 轻轨乘客电梯（本地留档 `test/sg-build-output/concourse/index.html`） | 11734.838 | 10.100 | -9179.047 | -1.1672 | 按 E 去 T2，经过雨漩涡 |
| T2 轻轨乘客电梯（本地留档 `test/sg-build-output/concourse/index.html`） | 11988.537 | 10.100 | -9074.180 | 1.9744 | 按 E 去 T3，经过雨漩涡 |

服务员按[机场服务大使实拍](https://www.changiairport.com/en/corporate/our-media-hub/publications/changi-journeys/2023/changi-experience-ambassadors-return-with-enhanced-skillset.html)区分粉色外套和深色制服。参考[接机服务资料](https://www.changiairport.com/en/at-changi/facilities-and-services-directory/passenger-meeting-services.html)为手推车、接机牌、伸缩排队带和柜台留出空间。每座航站楼有三条可轮换的回答。接机牌使用虚构姓名。服务台不办理现实航班业务。

两条玻璃连桥各宽 6.22 米，沿转角和分段布置 18 条实际运转的自动步道。T3 有四对，T2 有五对。带面以游戏设定的每秒 0.728 米移动，扶手间留有双向步行通道。曾发现 T3 门洞内侧的栏杆擦到两端的宽度检查点，现将两侧步道各向外移 6.8 厘米。遇到站立不动、逆行或加速超过自己的玩家，旅客会侧身让行，手边的拉杆箱也跟着移动。镜头离某位旅客过近时，人物和行李同时渐隐。

17 条循环路线共有 322 位移动角色，其中 41 人往返于 T1 接机厅和森林谷，135 人分布在 T2 与 T3 的连桥。另设 208 人分布在候车区、询问处、接机点和商店，高架列车另有 30 位同乘者。以上是模拟角色数，画面按距离、楼层和可见范围分批绘制。原来的酒店接待人员、森林谷摄影者和地下餐饮区厨师另计。

一层两条回廊和二层两处连桥入口共有 22 组橱窗。货架参考[巧克力店](https://www.jewelchangiairport.com/en/shop/laederach.html)、[茶叶店](https://www.jewelchangiairport.com/en/dine/the-1872-clipper-tea-co-.html)、[日用品店](https://www.jewelchangiairport.com/en/shop/muji.html)和[服饰门店](https://www.jewelchangiairport.com/en/shop/uniqlo.html)的商品类别，另做了小钟表、按压瓶、缝线皮包、书架、咖啡机与旅行箱。店名与陈列顺序为创作。橱窗可以靠近观察，柜台暂不开放购买或试用。

### 乘车视角与灯光复查

列车参考了[车内实拍](https://www.mobile01.com/topicdetail.php?f=406&t=7023077)、[蓝色座椅照片](https://sg.trip.com/moments/detail/singapore-53-15786645/)和[T2 站台门旧照](https://commons.wikimedia.org/wiki/File:Changi_Airport_platform_screen_doors.jpg)。车厢里有人扶着栏杆，有人看折页地图。按空格坐下或站起，WASD 走动，F 恢复观景视线，J 拍照，C 隐藏界面，Q 轮换 1、3、6 倍行驶速度，左右键切换路段，E 直接到站。加速时，在靠近车站和瀑布处会减速。到站后列车门先解除密封，随后向两侧滑行，外侧站台门同向打开。两扇门的动作在加速档仍按常速播放。

游戏仅提供 T2 与 T3 的双向观景行程，候车电梯与车厢之间采用转场。站台上的乘客有停留动作，尚无逐位旅客自行进出车厢的排队逻辑，也没有完整复现现实的安检分隔、时刻表和 T1 分支。列车经过星耀内部，星耀没有可下车的轻轨站。

夜间曾出现暖光照亮地砖，但角色像剪影的问题。现在只在大厅、玻璃通道、商场和酒店局部计算室内反射光。同一平面坐标 `(11754.562, -9194.915)` 分别拍摄了楼下（本地留档 `test/sg-build-output/commuters-M/T3lowerNight.png`）和楼上（本地留档 `test/sg-build-output/commuters-M/T3upperNight.png`）。两层灯光分别衰减，减少隔着楼板漏光。按 1704 像素宽为基准，在画面里取裤腿和地面的小块区域，按各张截图宽度换算采样位置。下表是实机像素记录（本地留档 `test/sg-build-output/commuters-M/meter.json`）的亮度中位数，范围为 0 至 255。这是画面对照，并非现场照度。

| 位置 | 白天裤腿 | 夜间裤腿 | 白天地面 | 夜间地面 |
| --- | ---: | ---: | ---: | ---: |
| T3 到达厅 | 81.7 | 74.5 | 204.1 | 183.8 |
| 玻璃连桥 | 77.5 | 64.0 | 157.6 | 135.5 |
| 商廊门口 | 83.5 | 72.4 | 150.7 | 145.3 |
| 返程大厅 | 90.5 | 76.1 | 156.6 | 112.3 |

### 接机厅与列车的实机复核

从 T1 经过穿行通道（本地留档 `test/sg-build-output/transfer-D/Vestibule.png`）走进森林谷，在池边折返并穿过两侧商廊。分别从 T3 和 T2 连桥的入口检查站立、转身、逆行、跑过同向旅客和离开步道。白天与夜间各用 7,191 个输入步走完 T1 往返，另在两条步道各记录 51、34、63 帧三段连续画面。两时段共检查 592 帧。快跑经过别人时局部变化最大，相邻画面的全屏平均亮度变化最高为 1.71／255。白天记录（本地留档 `test/sg-build-output/transfer-D/walk.json`）与夜间记录（本地留档 `test/sg-build-output/transfer-E/walk.json`）附每段像素测量。

初次在 T2 站台贴近门扇观察，车门先向外弹出得太快。现将行程从 33.6 厘米缩至 29.4 厘米，起停缓动，中段匀速。白天常速开门的 84 帧里，像素亮度二阶差绝对值的全图均值峰值从 19.43 降至 11.71。对折页地图的纸角和手部放大检查后，下移了底边 1.7 厘米，压到手指上。白天 T3 前往 T2（本地留档 `test/sg-build-output/shuttle-M/walk.json`）和夜间 T2 前往 T3（本地留档 `test/sg-build-output/shuttle-L/walk.json`）各查 84 帧。后者在路上切到六倍速并跳过一段。开门前后两段的相邻全屏平均亮度变化最高为 1.92 和 1.40／255。这些测量按 60 Hz 推进，每步真正绘制，再缩至 352 × 198 像素读取亮度，排除了 HUD。没有发现整幅闪白。细线闪动或单个像素的穿插仍需单独观察。

| 检验 | 范围与结果 |
| --- | --- |
| `node test/sg-build-passages.mjs` | 18 条自动步道，54 趟与 262,028 个模拟步。检查带面、端部、转角和中间通道。 |
| `node test/sg-build-crowd.mjs --steps 1060 --passing --strict` | 42,560 个路径采样，另查 262 个站立、行李与举牌碰撞体。移动人群在 1,060 秒内共更新 20,479,200 次，最大单步位移 2.33 厘米，沿各自路线的最小前后间隔为 1.49 米。 |
| 同一脚本的角色通行部分 | 24、60、120 Hz 下让玩家与旅客相向或同向行进，共 185,044 步，未触发人物或拉杆箱的简化碰撞阈值。检测基于躯干和箱体的投影，不逐顶点验证手部与衣物。 |
| `node test/sg-build-skytrain.mjs` | 共 32,912 步，检查地铁与轻轨的交互分离、两方向乘降、变速、跳段、车内相机和实际车厢矩阵。六倍速时亦在三个采样频率检查了开关门时长。 |
| `node test/sg-cabin.mjs` | 新增同车旅客后曾在乘客身旁瞬时跳位。现按步行速度限制侧移。1,304 组不同站位的坐下与返回测试共 677,450 步，均可就坐并回到中间窗边。全程最大局部移动速度约为 2.84 米／秒。 |
| `node test/sg-build-diary.mjs` | 用桌面与 335 像素宽的模拟竖屏检查图册。实走页共 61 个地点。另逐张加载机场页的 80 张原图，检验昼夜切换、方向键、开门滑块及三个页面之间的链接。 |

在项目根目录执行以下命令可重拍机场页用到的定点和路线。先运行清单开头的两条 `sg-build-inn.mjs` 命令，确保酒店与连桥的相机记录存在。程序会将同名采样写入相应测试目录。需要保留现有截图时，在独立的项目副本中执行。

```sh
node test/sg-build-inn.mjs F 1864 --atrium
node test/sg-build-inn.mjs G 1776 --atrium --night
node test/sg-build-commuters.mjs K 1656 T1fork,T1bridge,T1doors,T1gallery,T1apparel,T1back,T1market,T1tea,T1book,T1roast,T1trip,T1scent,T1Garden,T1turn,T1queue
node test/sg-build-commuters.mjs L 1832 T1portal,T1arrival,T1inside,T1read,T1tote,T1bags,T1apparel,T1cocoa,HotelSign,T3staff,T3meeting,T3party,T3bags,T3desk,T3lane,T3belt,T3side,T3turn,T2belt,T2turn,T2door,T3arcade,T3corner,Travel,Beauty,Choc,Books,Time,Trunk,Cafe,Ask3,Ask2,Ask1
node test/sg-build-commuters.mjs M 1712 T3party,HotelSign,T3lower,T3upper,T3room,T3enter,Arrivals,JewelBridge,JewelDoors,Return
node test/sg-build-transfer.mjs D 1776 --frames
node test/sg-build-transfer.mjs E 1728 --night --frames
node test/sg-build-shuttle.mjs H 1944 --frames
node test/sg-build-shuttle.mjs I 1848 --t2 --night --frames
node test/sg-build-shuttle.mjs L 1728 --frames --night --t2 --fast
node test/sg-build-shuttle.mjs M 1776 --frames
node test/sg-build-concourse.mjs
node test/sg-build-walkthrough.mjs
node test/sg-build-compare.mjs --strict
node test/sg-build-diary.mjs
```

单独查看机场页时需保留 `test/sg-build-output/concourse/` 及其 `images/` 子目录。若要从页面上下方跳回建筑对照和整条步行路线，需同时保留相邻的 `resort/` 及其原图。机场页的 80 张图片来自浏览器实机截图，保留原始界面和视角。测试包直接编译游戏入口，启用固定步长控制，省去封面和主题曲。建筑对照页保留原有 Blender 拍摄机位，未把后加入的游戏脚本对象烘焙进模型，例如动态门扇、问路人员、行李和部分商店陈列。

## 樟宜机坪、控制塔与模拟航班

[樟宜机场的实景照片](https://www.changiairport.com/en/corporate/our-media-hub/publications/changi-journeys/2024/five-extreme-spots-in-changi-airport.html)、[新加坡国家图书馆的历史影像](https://biblioasia.nlb.gov.sg/all-sections/vol-17-issue-3-oct-dec-2021-changi-airport-photo-essay/)和[新加坡民航局的设施介绍](https://www.caas.gov.sg/industry/airspace-management-and-aerial-activities/air-traffic-services/air-traffic-management-facilities/)用来核对塔顶球罩、三层塔头、斜窗和带玻璃竖槽的混凝土塔身。图上塔顶高度约为海拔 81 米，场地网格为 4 米。近看能见球罩板缝、百叶、金属扶手和信标。夜间泛光属于场景设计。

[机场运营方的设备照片](https://www.changiairport.com/en/corporate/about-us/business-expertise/systems-and-technology.html)用于对照伸缩登机桥和门侧折叠罩。[A350 系列外形数据](https://mediaassets.airbus.com/pm_38_914_914160-5r00v49u0t.pdf?fileName=airbus-a350-family-facts-and-figures-june-2026.pdf#page=3)和[A320 系列外形图](https://www.aircraft.airbus.com/sites/g/files/jlcbta126/files/2024-06/AC_A320_0624.pdf#page=45)只用于确定宽体、窄体客机的长宽高和外观比例。机身、整流罩、进气道、叶片、舱窗、起落架、涂装和地勤牵引车均由脚本生成。航空品牌 STRAIT 及涂装、班次和机位占用为虚构。

- 基于本项目使用的 [OpenStreetMap 公开数据](https://www.openstreetmap.org/copyright)，两条民航跑道、547 条滑行道分段、173 个机坪面、298 组停机线、87 条登机桥。依据机翼投影在四座航站楼挑出 80 个停靠位置，含 46 架宽体和 34 架窄体客机。19 条桥对接舱门，其余保持收拢。B 区连接廊由相邻轮廓与三处廊桥支点补足。空白机坪、门侧标线、服务道路和灯具均为几何近似，不能作为现实导航资料。
- 地面连续三角面覆盖约 397.7 万平方米，包含沥青、混凝土、肩带、嵌线和低位边灯。程序按机场道路和水域边界保护已有地形，修正 99,972 个采样点，原始地图压缩文件保持不变。45 根灯杆的方向影响地面和客机夜景。4,660 个道面灯具和 238 台地面设施复用几何体。
- 游戏用 9 架客机播放自主循环的进近、拉平、着地、转弯、绕行、离地和收轮。姿态与地面轨迹按时间做三次插值。两个回程滑行段分别约为 3.86 和 2.94 公里。机场侧模型用于观看，玩家不能在这些背景客机里乘坐或驾驶。已停靠客机由分段障碍体提供碰撞，运动机体仅做背景动画。
- `test/sg-build-output/resort/Changi Airside.blend` 保留 35 秒可播放的起降运动，独立可编辑。外景使用相同模型和机位渲染。Blender 只载入相邻航站楼和星耀樟宜外壳，机坪之外的道路、城市、树木和天空以游戏为准。

在已有本地 OSM 中间数据和 Jewel 模型的工作区，依次运行 `test/output/geo/env/bin/python cities/singapore/art/sg-resort/airside-survey.py`、`test/output/geo/env/bin/python cities/singapore/art/sg-resort/airside-paving.py`、`node cities/singapore/art/sg-resort/airside-tessellate.mjs` 与 `test/output/geo/env/bin/python cities/singapore/art/sg-resort/airside-journeys.py` 即可重建地图中间件。然后运行 `blender --background --factory-startup --python-exit-code 1 --python cities/singapore/art/sg-resort/airside.py -- --final --views=towerHead,jetNose,jetBridge,standLoop,airborne,flareJet`。无 `--final` 时只导出游戏数据。

- `node test/sg-build-airside.mjs` 在 60 Hz 检查 350,415 次客机姿态采样。9 架均完整落地并再次飞离，主轮参考点之间最短距离 188.84 米，240 处驻机轮组与地高对齐。复查 B9 号廊桥、塔头、滑行、离地、着陆五组连续 16 帧时未发现整帧跳变或瞬移，远处球罩和玻璃网格仍存在少量像素级闪烁。
- 新地形下 `node test/sg-build-shuttle.mjs airside100 100 5` 百班全部到站，共 2,007,874 个物理更新。主大厅与楼梯、站前车道、机场轻轨测试也分别复测 98,232、11,461、16,686 处。机坪上的牵引车、集装箱和廊桥支架经体积检查后调整 G3、G4 两处冲突。


## 星耀樟宜第二轮实地照片对照

### 从玻璃屋顶走到地下二层

沿[设计事务所的首层中轴与俯视照片](https://www.safdiearchitects.com/projects/jewel-changi-airport)追踪穹顶开口、森林谷、轻轨高架下缘与水池边缘之间的相对位置。首轮天窗过蓝，结构杆显粗，天桥看向东南面只有白墙，地下瀑布像直筒。二次检查重点如下。

- [玻璃制造商的工程剖面与实拍](https://projects.vitroglazings.com/project-assets/files/904/Vitro-Jewel%20Changi%20Singapore%20Aiport-Case%20Study%20FINAL.pdf#page=1)和[环境工程顾问的遮阳说明](https://www.atelierten.com/projects/jewel-changi-airport/)显示玻璃的透光率随所在区域变化。每块三角形单元有独立的丝印边距。引擎和 Cycles 按重心坐标计算距三条边的距离，天空明度在下缘、顶面和漏斗附近有所区别。杆件与压条、密封条仍有真实厚度。
- [天窗实景](https://www.reynoldspolymer.com/wp-content/uploads/2020/12/Jewel-Changi-Airport-00001.jpg)与[厂家从高处拍摄的雨漩涡](https://www.reynoldspolymer.com/wp-content/uploads/2020/12/Jewel-Changi-Airport-00002.jpg)可见贴近堰口的水膜、落差增大时被拉开的水束和底部回卷的水雾。`cities/singapore/places/resort/rainfall.js` 在水束上使用离开堰口后的真实飞行时间。`cities/singapore/places/resort/droplets.js` 生成离开主水流的水珠和细雾。水面、石材上可以追踪水光，夜间沿周向和高度变化。近水处环境声随观察位置调整。
- [回水筒供应商的资料](https://www.reynoldspolymer.com/reynolds-polymer-technology-manufactures-and-installs-worlds-tallest-indoor-acrylic-waterfall-feature-for-jewel-changi-airport/)确认上段由 24 件、底部由 16 件 70 毫米厚的亚克力板粘接。游戏移除了旧版黑色金属竖框，让两层回廊能透过圆筒看见彼此。穿过水帘后方的餐饮层、环形灯带和地面反光在近处仍可见。回水筒采用实时透明材质，折射与灯带倒影经过近似。
- [森林谷步道](https://www.jewelchangiairport.com/en/attractions/forest-valley.html)与[星空桥](https://www.jewelchangiairport.com/en/attractions/Mastercard-canopy-bridge.html)用于核对叠台、悬索、耐候木边板与中央透明带。桥面长约 50 米，离首层 23 米。站在中央会看见扶手，向瀑布一侧靠近，可以在轻轨通过时观察车顶与下层水池。T1 通道和南侧入口各增加了有根系位置的植物岛，室内有具独立叶脉和折面的扇棕，室外道路一侧的棕榈和花灌木参考[南向景观实拍](https://www.architecturaldigest.com/story/singapore-changi-airport-jewel)布置。室外床形、出入口陈设和两处圆形服务构筑物立面均为近似。
- [Food Republic](https://www.jewelchangiairport.com/en/dine/food-republic.html)、[White Restaurant](https://www.jewelchangiairport.com/en/dine/white-restaurant.html)、[Tun Xiang](https://www.jewelchangiairport.com/en/dine/tun-xiang-hokkien-delights.html)用于核对餐饮层布置与本地菜式。下层档口按各自菜单摆放咖啡杯、烤面包、沙爹串、热食碗和蒸笼。配餐、档号、摆设和商户分隔由游戏重构。

### 自动扶梯和步行选择

来客从 T1 进入，沿中轴走到首层东侧的 `B1 Dining` 标志，朝指示灯为绿色的梯口走。停下时扶梯会把角色送到下一层，继续走到相邻的 `B2 Food Hall` 梯口，可以到地下二层。返回时走每对扶梯另一侧，或从水筒南侧走固定楼梯。踏板的阶段、网格高度、人物位移和脚底解算在同一时间轴上。

直段采用 30° 坡度，额定速度 0.5 米每秒，两端各有过渡段和水平梳齿板。根据[迅达自动扶梯规划手册第 12 页](https://www.schindler.sg/content/dam/website/jsg/docs/planning-guide-escalators-moving-walks.pdf/_jcr_content/renditions/original./planning-guide-escalators-moving-walks.pdf#page=12)及[通力客运型扶梯规格](https://distributors.kone.com/en/Images/KONE_TransitMaster_140-technical_info_A4_tcm90-100632.pdf#page=2)选用常见速度和斜率，踏板为容纳游戏人物适度加宽。具体品牌、安装井道、5.2 米层高与 35 个外露踏级为场景设计取值。

### 五层花园

[景区 2026 年 4 月资料](https://www.jewelchangiairport.com/content/dam/jca-project/media/Jewel%20Changi%20Airport%20Fact%20Sheet%20%28Apr%202026%29.pdf#page=7)、[开园资料第 5 页](https://www.jewelchangiairport.com/content/dam/jca-project/documents/media/Media%20Release%20-%20Opening%20of%20Canopy%20Park%20at%20Jewel%20Changi%20Airport%20-%20FINAL%20Web.pdf#page=5)和[花园构成说明](https://www.jewelchangiairport.com/content/dam/jca-project/media/MEDIA%20RELEASE%20-%20Jewel%20Changi%20Airport%27s%20Canopy%20Park%20Unveiled.pdf#page=6)用于核对设施类型和尺寸。

- [树篱迷宫](https://www.jewelchangiairport.com/en/attractions/hedge-maze.html)的入口沿星空桥东端步行可达。高约 1.8 米的修剪绿篱、三块手指迷宫牌和带 14 级台阶的圆形观景台均为可靠近的三维物件。游戏使用自己的 12×8 路网，牌面谜题共用生成数据，图形与碰撞均采用同一个园区坐标系。牌面模型的局部坐标采用 1/4096 米量化。
- [迷雾碗](https://www.jewelchangiairport.com/en/attractions/foggy-bowls.html)实景有四个深浅不同的草皮凹地，深度约 30–65 厘米。实体曲面使用与人物落脚相同的高度函数。走近能看到出雾口、草尖、围绕凹地的分节木椅和植物。实时渲染沿视线穿过三维扰动场，受凹地边缘遮挡。Blender 保存了四块局部散射体。两种渲染的瞬时雾形不同。

### 复查记录

| 复核入口 | 观察结果 |
| --- | --- |
| `node test/sg-build-jewel.mjs` | T1 到达厅、南入口、双向下层餐饮通道、东西步道、星空桥、迷宫入口与塔顶、四处草坡、旅客路线和机场换乘等共 119,044 个采样通过。 |
| `node test/sg-build-inn.mjs F 1864 --atrium` 与 `node test/sg-build-inn.mjs G 1776 --atrium --night` | 白天和夜间各走 16,750 个模拟步，从 T3 经酒店大堂、楼梯、连桥和二楼商廊下到雨漩涡，再原路返回。单步最高 17.42 厘米，两次各保留 28 个实机视角，全程无离地帧或 WebGL 报错。 |
| `node test/sg-build-stairs.mjs C 1192` | 16 段实体楼梯，从左、中、右分别上行、下行。快慢速共 96 趟、27,254 帧，最大步高 17.47 厘米，未报告悬空或跨层。 |
| `node test/sg-build-hotel.mjs` | 44,595 个采样检查连廊和酒店下方道路的垂直净空。紧靠模型的车道实测最低 4.85 米，酒店楼上至楼梯前的通道最低 2.84 米。 |
| `node test/sg-build-escalator.mjs` | 30、60、120 Hz 四条梯带，覆盖站立搭乘、正常行走、反向、侧跨和进出。28,516 帧内地面偏差为零，1,944 次检查了真实渲染实例及脚底对齐点。 |
| `node test/sg-build-jewel-tour.mjs D 1708 --breakfast` | 从 T1 双向搭乘四段自动扶梯，绕经 B2 的吐司（本地留档 `test/sg-build-output/jewel-D/toast.png`）、回水筒（本地留档 `test/sg-build-output/jewel-D/acrylic.png`）和叻沙（本地留档 `test/sg-build-output/jewel-D/cup.png`）后回到 L1。8,799 帧，未报告 WebGL 错误。 |
| `node test/sg-build-crown.mjs` | 放大外穹顶时发现右肩树枝穿过玻璃，最高超出 1.38 米。现在先从实际植物高低两档网格计算树冠轮廓，按对应穹顶环带限制高度。复核涉及 1,836 棵、2,059,751 个顶点，垂直间隙最少 0.566 米。校验使用环带插值，不包括每根钢构件和动态风偏。 |
| `node test/sg-build-preview.mjs 1072 domeShell@0 rainVortex@0 sublevel@0 foggy@0` | 每处拍摄 16 帧，以每秒 30 帧推进，缩到 384×216 后比较相邻帧的平均加权 RGB 差值。四处依次为 0.029–0.033、1.033–1.065、1.473–1.569、0.833–0.887，未发现整帧明暗突变。平移测试也检查了天窗丝印、回水筒灯和餐牌，远处玻璃压条在快速移动时仍有细线混叠。 |

重新制作时先执行 `node cities/singapore/art/sg-resort/canopy.mjs` 和 `node cities/singapore/art/sg-resort/jewel-print.mjs`，再运行 `blender --background -t 4 --factory-startup --python cities/singapore/art/sg-resort/jewel.py -- --preview --views=rainVortex,canopyView,sublevel,hedgeMaze,foggy`。将 `--preview` 改成 `--final` 可输出 2304×1296 的各机位底图及可编辑 `Jewel Changi Airport.blend`。游戏用 `node test/sg-build-preview.mjs 2304 rainVortex canopyView sublevel hedgeMaze foggy` 拍摄相同视场角。



## 滨海湾与市中心的增补

### 金沙空中泳池和建筑交接

空中花园保留三段水槽的真实开口、1.23 米深的池底和挡水边，按[金沙建筑师的剖面和照片](https://www.safdiearchitects.com/projects/marina-bay-sands-hotel-and-skypark)检查了长边的挡板、低侧堰和步入位置。三维实体见 `cities/singapore/art/sg-resort/skypark.py`。游戏保留贴面材质 27，去掉原先占住水面的 4 号平板，水位、倒影与游泳由 `cities/singapore/activities/swim/pool.js` 接管。Blender 里水面可以单独隐藏。`node test/sg-build-basin.mjs` 对池底、台阶与槽边进行 1,176 次采样。对照图库中的 `infinitySteps` 和 `infinityEdge` 分别从台阶和水面高度查看交接。

金融区和美芝路两套场景都以米为单位，保留 OSM 轮廓键、最低和最高标高、每个楼群替换的附属建筑。`cities/singapore/art/sg-resort/finance-register.json` 和 `beach-register.json` 与建模程序一起生成。Blender 物体位置为 `(X,Y,Z)`，游戏世界对应 `origin+(X,Z,-Y)`，金融区的原点是 `(-3400,2,-860)`，美芝路是 `(-3000,2,-2250)`。复现全岛远景，先按清单扣除被替换的旧轮廓，再使用 `district-assets.json` 里指定的物体、旋转和平移。忽略 `Central district` 等相邻体量校验组。清单由 `district-assets.py` 在读完独立场景后生成，已经为民航客机保留低面数替代。营业楼层、摄影展和室内路线供游玩，其他外观没有对应的完整室内。


### 莱佛士坊与新加坡河

`Financial District.blend` 跨 210 个旧建筑轮廓，整理为 47 组模型。一组可以同时包含主楼、裙楼、屋顶设备和地面柱廊。河边的五栋塔楼采用独立的收分、楼层排列和结构。

* 大华银行大厦 #141744 和 #141701 的八边角、分段旋转和挑空门廊参照[丹下事务所](https://www.tangeweb.com/works/works_no-77/)及[电梯工程照片](https://group.schindler.com/en/media/references/uob-plaza.html)。华侨银行中心 #141678 参考 [Arup 1976 年结构剖面](https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-1976-issue-3.pdf#page=3)，把两端约 20 米宽的半圆核心筒、35 米间跨和深色转换层独立建模。河口马来亚银行大厦 #141775 的塔身和浅色冠部参照[高层建筑数据库](https://www.skyscrapercenter.com/building/maybank-tower/2512)。
* 莱佛士坊一号 #141711 的斜切顶部与旁边高楼的银色竖框分别参照[第一座](https://onerafflesplace.com.sg/orp-tower-one.html)和[第二座](https://www.onerafflesplace.com.sg/orp-tower-two.html)。共和大厦 #143024 依据[新加坡建设局工程奖记录](https://www1.bca.gov.sg/docs/default-source/docs-corp-buildsg/bca-awards/cea/archive/cea1997.pdf?sfvrsn=f2da5c14_2#page=4)处理角部收分。A 口前厅 #143020 保留老百货的拱顶门廊，参考[国家图书馆的 John Little 影像](https://biblioasia.nlb.gov.sg/all-sections/places-and-buildings-2023-10-john-little-raffles-place-department-store/)，用游戏中实际 EW14 入口复核盲道和净空。
* 凯德新加坡中心 #143067 以约 280 米的总高、街面挑高大厅和腰部立体花园为控制点。向外翻开的竖框、中部树冠和露台护栏各有实际进深。参考[项目设计资料](https://www.capitaland.com/content/dam/capitaland-newsroom/International/2022/february/capitaspring-marks-completion/CapitaSpring_Design_Fact_Sheet.pdf#page=1)和[国家公园局屋顶绿化图册](https://www.nparks.gov.sg/-/media/skyriseg---showcase/part-1-skyrise-greenery-showcase-3rd-edition.pdf#page=4)。
* 顺着河口再检查了[新加坡置地大厦](https://singaporeland.com/portfolio/singapore-land-tower/)、[百得利路六号](https://www.cict.com.sg/office/six-battery-road.html)、[中国银行](https://www.bankofchina.com/sg/aboutus/ab1/201001/t20100122_955881.html)、[海峡贸易大厦](https://www.archify.com/sg/project/straits-trading-building)、[哥烈码头 21 号](https://www.capitaland.com/en/find-a-property/global-property-listing/office/21-collyer-quay.html)、[OUE Bayfront](https://www.ouereit.com/oue-bayfront.html) 与 [One Marina Boulevard](https://www.dpa.com.sg/projects/one-marina-boulevard/)。海边依次校对遮阳带、水平压条、挑檐和旧楼门牌。玻璃的高光、室内灯和倒影按相机方向、建筑遮挡与时间变化，远景反射来自城市高度场的近似采样。


### 新市中心、珊顿道与丹戎巴葛

* [滨海湾金融中心](https://www.mbfc.com.sg/marina-bay-financial-centre/) #144507、#145751、#145750 分别采用 186、245、240 米的高度控制，按 33、50、46 层安排办公窗带，保留裙楼、三处不同的削角楼顶、双住宅塔及与海湾相连的地面。核对了 [KPF 外观](https://www.kpf.com/project/marina-bay-financial-centre)、[楼群高度表](https://www.skyscrapercenter.com/complex/163)和[莱佛士码头一号的南北塔](https://www.kpf.com/project/one-raffles-quay)。帆船公寓的两座弧形塔身与休闲层按[结构论文](https://global.ctbuh.org/resources/papers/download/1030-the-sail-at-marina-bay-singapore.pdf#page=3)调整宽高和围合关系。
* 海洋金融中心以[照明设计](https://www.lighting.co.jp/en/projects/ocean-financial-centre/)和[地面绿墙资料](https://tierradesign.com.sg/projects/ocean-financial-centre/)核对冠部发光线。凯德绿色大厦保留了非对称的红色进风斗，另有两对较矮的侧翼，按[业主页面](https://www.capitaland.com/en/find-a-property/global-property-listing/office/capitagreen.html)和[钢结构施工方记录](https://struts.com.sg/portfolio-mst.html)更正。
* 滨海盛景的四座楼围成可步行庭院。用[建筑师资料](https://www.christophingenhovenarchitects.com/projects/marina-one)、[景观设计](https://www.gp-b.com/marina-one)、[园建设计](https://www.icn-design.com.sg/projects/marina-one/)和[无障碍奖项记录](https://www1.bca.gov.sg/docs/default-source/docs-corp-news-and-publications/media-releases/universal-design-award-uda-2019.pdf#page=17)分辨立面横肋、内弧退台、叠水和下沉花园。实机沿内圈和两条支路核对碰撞。绿化位置根据照片推定。
* [国浩大厦](https://www.som.com/projects/guoco-tower/)和[城市客厅](https://www.ura.gov.sg/-/media/Corporate/Resources/Publications/Books/Public-Spaces-With-Love.pdf#page=56)保留挑空广场，避让 EW15 出入口。对面 [8 Shenton Way](https://www.som.com/projects/8-shenton-way/) 的规划图只用于校正地块，按施工期约 15 层的假设显示未完成楼板和塔吊。没有把规划效果图当作现状。与它同一带的[市中心豪亚酒店](https://woha.net/project/oasia-hotel-downtown/)参照[高度资料](https://www.skyscrapercenter.com/building/id/14114)，复核了高处开敞花园、红色金属网和藤蔓密度。
* [IOI 中央大道双塔](https://files.ioiproperties.com.my/dsites/s3fs-public/2023-01/IOI%20Central%20Boulevard%20Towers%20E-brochure.pdf#page=4)与[亚洲广场](https://a61.com.sg/projects/asia-square-tower)之间保留地面穿行。The Cube 中庭的采光和屋架参考[市区重建局图册](https://www.ura.gov.sg/-/media/Corporate/Resources/Publications/Books/Public-Spaces-With-Love.pdf#page=53)，两座塔分别对照[第一座](https://www.skyscrapercenter.com/building/wd/8947)和[第二座](https://www.skyscrapercenter.com/building/asia-square-tower-2/8948)。金色立边与屋顶折面的[珊顿道一号](https://carlosott.com/?project=one-shenton)另按[开发商项目图](https://ir.cdl.com.sg/static-files/a4b8fa4c-f272-4ab7-890d-d7ee8516672b#page=1)校正。


### 美芝路与史丹福路

`South Beach.blend` 的 18 组模型共替换 41 个主楼、附属楼与分段体量。文件名沿用了最初的委托，实际空间还包括图书馆、卡尔登与百胜楼。

* 在莱佛士酒店露台同时核对[泳池实景](https://staging.destinasian.com/wp-content/uploads/Raffles-Singapore-Swimming-Pool.jpg)和 `test/sg-build-output/beachPool.png`、`beachHotel.png` 两种视场角。对面[美芝路楼群](https://southbeach.sg/about/)原先只见两块单色长方体。现在保留两座独立向相反方向升高的屋顶格架，结构最高点约 217.5 米，最高使用层分别约 170.1 和 190.8 米。参照[北塔资料](https://www.skyscrapercenter.com/building/south-beach-north-tower/19227)、[南塔资料](https://www.skyscrapercenter.com/building/south-beach-south-tower/19228)及[酒店泳池与花园照片](https://www.marriott.com/en-us/hotels/sinjw-jw-marriott-hotel-singapore-south-beach/experiences/)调整立面折角、金属格栅、层间空隙和错层露台。
* [保护性雨棚](https://www.icn-design.com.sg/projects/south-beach/)沿步行街约 280 米，横向起伏与纵向高度分开控制，半透明采光条和光伏板各有形体。原操练厅在公开底图缺少单独键，按照[业主历史照片](https://southbeach.sg/about/heritage/)和[建筑群平面](https://www.marriott.com/marriottassets/marriott/SINJW/PDF/Location_Map.pdf#page=3)补回。对照[操练厅拱门](https://southbeach.sg/wp-content/uploads/2025/03/sba-heritage-slideshow-02.jpg)、[旧楼阳台](https://southbeach.sg/wp-content/uploads/2025/03/sba-heritage-slideshow-03.jpg)和[宿舍外窗](https://southbeach.sg/wp-content/uploads/2025/03/sba-heritage-slideshow-04.jpg)还原浅灰墙面、深色退台线脚、木百叶和低矮瓦檐。院内布置了可绕行餐桌和雨伞，保留 CC3 地铁出口的进路。
* [莱佛士城](https://www.skyscrapercenter.com/complex/646)分别处理[史丹福酒店](https://www.skyscrapercenter.com/building/id/1167)约 226 米高的圆弧塔身、[约 158 米的办公楼](https://www.capitaland.com/en/find-a-property/global-property-listing/office/raffles-city-tower.html)与[费尔蒙的双翼和泳池](https://www.fairmont-singapore.com/facilities-services/)。露台的后墙、护栏和预制构件按同组曲率采样，从下往上看仍能分清三者之间的空隙。EW13 和 NS25 出入口保持可用。

### 国家图书馆与 The Pod

* 图书馆主体按[建筑师说明](https://trhamzahyeang.com/wp-content/uploads/2024/10/TRHY_Project-Sheets_Ken-Yeang-Oct-2024.pdf#page=4)、[承建商照片](https://www.lumchang.com.sg/projects_uri/the-national-library-building-singapore/)与[国家文物局现场图](https://www.roots.gov.sg/places/places-landing/places/museums/national-library-singapore)复核双翼、架空连桥、种植平台和最深约 6 米的遮阳板。地面街廊和十六楼展厅可以进入。中间藏书和办公层未开放。
* 在挑空大厅七号电梯附近按 E 到 The Pod，返回时仍使用同一部电梯。按[图书馆的场地尺寸表](https://www.nlb.gov.sg/main/-/media/NLBMedia/Documents/Services/Facilities/Book-a-Room-or-Venue/Specifications-of-POD-1-Jul-2024.pdf)复核约 436 平方米场地、3.8 米天花、6.8 米高处天窗、2.4 × 2.1 米电梯门、4 × 3 米展台、23 厘米台高、签名桌和红色座椅。
* 游戏在这里布置了一场有关旧图书馆、驳船与新加坡河的原创临展。资料来自[史丹福路旧馆档案](https://biblioasia.nlb.gov.sg/all-sections/vol-21-issue-2-jul-sep-2025-national-library-stamford-road-photos/)、[驳船研究](https://biblioasia.nlb.gov.sg/files/pdf/vol-2/issue-2/v2-issue2_Tongkangs.pdf)及[公用事业局水利史料](https://www.pub.gov.sg/-/media/PUB/PDF/Story-of-Singapore-River-Marina-Barrage.pdf)。实物展台、图面、词条与摄影任务使用同一套展件位置。开放展览属于游戏设定，现实中该室用于活动与场地预约。


### 百胜路的卡尔登酒店和旧书城

* 卡尔登酒店主楼沿原有 `136480` 的斜轴，2010 年增建的 Premier Wing 使用 `137893–137901` 的体量。按[立面顾问图集](https://www.dpfacade.com.sg/projects/carltonhotelnewwing/)和[承建商项目页](https://seikowall.com/our-work/carlton-hotel-at-76-bras-basah-road/)分别画出主楼预制窗框、转角玻璃、侧翼下缘及细竖向遮阳构件。核对[泳池平台照片](https://www.carltonhotel.sg/facilities-and-services/swimming-pool)和[大堂实拍](https://www.carltonhotel.sg/gallery)后调整入口比例、弧形车道顶棚与两层挑空。在大堂上方用 173 片折面玻璃拼出莓红色灯饰的弯曲轮廓。数量是建模时的采样值。地面门厅和接待区敞开，泳池、客房及宴会厅没有游泳或入住交互。
* 百胜楼底座为 `136481`，住宅双塔为 `136482`、`136483`。先核对[国家文物局旧影](https://www.roots.gov.sg/places/places-landing/places/surveyed-sites/bras-basah-complex)与[商户协会的历史资料](https://bras-basah-complex.com.sg/2020/07/17/brief-history-of-bras-basah-complex/)，再按[楼层图](https://www.brasbasahcomplex.com/directory/)处理沿街开间和通廊。采用近年的红白配色，保留一至五层商场及六至二十五层住宅的高差。一至五层可通过四跑各 24 级的实体楼梯走通，住房仅有外廊、遮阳、机械设备与外壳。相邻建筑和商铺按可用测绘范围合并，摊位顺序和楼梯局部尺寸有简化。
* [新加坡国家图书馆的书业口述史](https://curiocity.nlb.gov.sg/digital-stories/bras-basah/bb-books/)提供选题背景。游戏里的 01-17 号书铺为一处可进入场景，书柜、二手书堆、柜台、摊位陈列及《百胜楼手记》均为原创。[商户名录](https://www.brasbasahcomplex.com/directory/)仅用作核对字号和经营类别。`cities/singapore/art/sg-resort/beach_books.py` 生成模型，`cities/singapore/places/buildings/bindery.js` 和 `node cities/singapore/art/sg-resort/book-press.mjs` 共用一张 2048 像素印张，包含 16 种双语封面、32 款书脊、4 幅海报及 4 幅插图。
* 在 M 搜索“百胜楼书廊”。走到书柜前按 E，可读《河上岁月》《花园之城》《南海潮汐》《老街明信片》。A / D 或左右键翻页，空格向后读，E 或 Esc 合书。触屏可以滑动或点按书页两侧，竖屏还可以点页顶的“插画”和“正文”来回切换，键盘快捷键是 I。按键连续触发时只预存下一次翻页方向，避免同一张纸叠加动画。
* `node test/sg-build-books.mjs HD 1920 --frames` 从入口拍摄、入店、正反翻页、退回路面，再走上屋顶平台。全程 3,620 帧，四段楼梯未检出离地帧。实机 `test/sg-build-output/books-HD/` 保留起页 15 帧、落页 28 帧、反翻 44 帧的抽样数据。对每一帧缩至 352 × 198，计算每通道相对前帧的平均绝对差，以 255 为满值，最高约 7.56。差异集中在纸边和插图，肉眼复查未见整屏闪白。`node test/sg-build-books.mjs PortraitD 392 --touch --portrait` 测了 392 × 847 竖屏和四篇图文，横屏触控测试用 `TouchA 883 --touch`。均由 Chrome 模拟触控，未在实体手机上验证触屏延迟。


## 画面对照、工程和验证

建筑对照页（本地留档 `test/sg-build-output/resort/index.html`）收录 28 组建筑与城市空间，共 139 对同机位画面。每幅均为 2304 × 1296 像素，提供原图。竖线左边为 Blender Cycles，右边为使用正式地图、天气、材质和地形的 WebGL 画面。点“并排查看”可以并置，手机竖屏上下排列。按 Z 在原图、两倍与四倍之间切换。放大后拖动任一幅图，两张图会对齐移动。按 Esc 恢复完整画面，左右方向键切换机位。项目目录内可以直接打开，无需外部服务。

游戏截图保留地形、街道、树木、建筑反光和附近的静态设施。独立取景时移除了行人、界面和玩家，因此与实机走访页（本地留档 `test/sg-build-output/resort/walkthrough.html`）有区别。两幅图的布光、体积雾、动态水、镜面反射、后景简模和交通姿态不完全相同。插图和展板为原创，楼宇色彩会受光照影响。实拍图只作为外部核对依据，选中画面后点“参考资料”可打开对应来源。

### 观察到的问题和验证方法

| 范围 | 检查记录 |
| --- | --- |
| 几何和交互 | `node test/sg-build-suite.mjs` 逐项验证地标碰撞、乘车、泳池、立面、站前坡道、人流避让与城市分块。共 19 项，输出结构化检查记录（本地留档 `test/sg-build-output/resort/inspection.json`）。 |
| 中心区 | `node test/sg-build-finance.mjs --full` 核对 47 组建筑、210 个替代地块和 8 条步行路线。加 `--beach` 后另查 18 组建筑、41 个替代地块及 11 条路线，覆盖地铁入口、廊道、商店楼梯和展厅。检验没有重复提交同一批外壳。 |
| 机场 | 将 16 段固定楼梯的首末踏步与升降平台分开复测。两条通往森林谷的连桥额外检查 522 个路面高度，确保下层幕墙不会形成门槛。二层走廊的木质嵌条在 7.8 毫米网格上曾与地砖共面，在斜视时有明暗毛刺。已让嵌条穿入地砖并保留明确的高度差，按最终顶点坐标检测四个边带。 |
| 连续帧 | 实测 JSON（本地留档 `test/sg-build-output/sequences`）记录 45 组固定或缓移镜头，包含组屋架空层、两侧电梯、信箱与布告栏。每组模拟 30 Hz 连拍 16 帧，缩到 384×216 后检查 675 对相邻帧。所有样本均未报告 WebGL 错误。最大一组差异均值为 5.101／255，出现在移动的森林谷中层视角。最大变化与本组中位变化之比为 1.277，出现在金融中心夜景。 |
| 复现 | 例如 `node test/sg-build-preview.mjs 1136 l2Arcade@.018 forestLanding@.018 coffeeCase@.007 rainVortex@0`。`@` 后的量是相邻帧间的横向位移，单位为米。静态高清图用 `node test/sg-build-preview.mjs 2304 forestLanding l2Arcade` 复拍。 |
| 视图与链接 | `node test/sg-build-compare.mjs --strict` 检查成对图像尺寸及 Blender 源工程。`node test/sg-build-gallery.mjs` 加所需场地编号后检查切屏与图片解码，例如 `node test/sg-build-gallery.mjs 9 10 14` 复核机场三组。`node test/sg-build-diary.mjs` 在 Chromium 中复核 61 个走访位置，含窄屏切换、触控和图片链接。 |

连续帧差异只能帮助定位异常，无法证明每个细部都没有抖动。逐帧看过水幕、旅馆窗边、书页、门口及黄昏玻璃立面，远处钢索、窗框、绿色屋面网及透明玻璃重叠处仍可能在快速运动和低像素密度下出现细线混叠。手持设备使用模拟视口与触摸输入，尚未量过具体手机的持续帧率、发热和反射精度。

### Blender 工程与地理位置

图册目录（本地留档 `test/sg-build-output/resort`）内的分区工程保留网格、材质、相机和分组。原始生成器保存在 [cities/singapore/art/sg-resort](../cities/singapore/art/sg-resort/)。执行 `blender --background -t 1 --factory-startup --python cities/singapore/art/sg-resort/district-assets.py` 从现有工程重新生成[全岛远景对象清单](../cities/singapore/art/sg-resort/district-assets.json)。仅需远景时，在清单的 `objects` 中取物件，保留既有世界矩阵和共享网格，依次应用绕 Z 轴的弧度旋转和 `xyz` 位移。不能再次加入单独取景时的背景建筑，也不能同时加入原始 OSM 体量和自制地标。`proxy` 记录替换网格，`extraReplacements` 记录另外需要移除的地块。

所有位置以米为单位。表中已经转为 Blender 平面坐标，轴向为东、北、上。游戏中对应的世界坐标为东、上、南。两座水上馆的具体分米以下坐标以清单为准。

| 工程 | 区域中心 X, Y, Z | 绕竖轴旋转量 |
| --- | --- | --- |
| Marina Bay Sands（本地留档 `test/sg-build-output/resort/Marina%20Bay%20Sands.blend`） | −2376, 954, 2 | 1.148 |
| Financial District（本地留档 `test/sg-build-output/resort/Financial%20District.blend`） | −3400, 860, 2 | 0 |
| South Beach（本地留档 `test/sg-build-output/resort/South%20Beach.blend`） | −3000, 2250, 2 | 0 |
| Singapore Flyer（本地留档 `test/sg-build-output/resort/Singapore%20Flyer.blend`） | −2100.59375, 1593.40625, 2 | 0.663 |
| ArtScience Museum（本地留档 `test/sg-build-output/resort/ArtScience%20Museum.blend`） | −2540.76, 1226.89, 2 | 0 |
| Supertree Grove（本地留档 `test/sg-build-output/resort/Supertree%20Grove.blend`） | −2011, 768, 2 | 0 |
| Cooled Conservatories（本地留档 `test/sg-build-output/resort/Cooled%20Conservatories.blend`） | −1900, 1000, 2 | 0 |
| Jewel Changi Airport（本地留档 `test/sg-build-output/resort/Jewel%20Changi%20Airport.blend`） | 11986.86, 9412.2, 0 | −0.40362 |
| Changi Airside（本地留档 `test/sg-build-output/resort/Changi%20Airside.blend`） | 11986.86, 9412.2, 0 | −0.40362 |
| The Helix（本地留档 `test/sg-build-output/resort/The%20Helix.blend`） | −2391, 1393, 0 | 0 |
| NS Square 2026（本地留档 `test/sg-build-output/resort/NS%20Square%202026.blend`） | −2594, 1461, 2 | −π/8 |
| Crystal Pavilion North（本地留档 `test/sg-build-output/resort/Crystal%20Pavilion%20North.blend`） | −2609.443, 1120.420, 0 | 0 |
| Apple Marina Bay Sands（本地留档 `test/sg-build-output/resort/Apple%20Marina%20Bay%20Sands.blend`） | −2719.006, 921.413, 0 | 0 |

轻轨车厢局部研究（本地留档 `test/sg-build-output/resort/CrystalMover.blend`）单独留档，整岛合成使用星耀樟宜工程中的车厢。手工重建集中在表内地标与开放路线。外部仍有按测绘轮廓与用途生成的住宅、办公楼和厂房，操作区、房间和租户的分隔未逐个测绘。机场航班、展示内容、酒店陈设和植被摆放是模拟的，真实开闭时间、票制和人员管理不在本次复原范围内。

