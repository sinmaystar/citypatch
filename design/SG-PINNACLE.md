# 达士岭组屋 · The Pinnacle@Duxton

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

## 建筑依据与取舍

七栋长条形塔楼依次从北侧 1A 转向南侧 1G。平面直接取自随游戏使用的新加坡 OpenStreetMap 数据，投影和坐标精度与主地图相同。地址编号复核了 OSM ways 97585681、97585687、97585679、97585684、97585685、97585682、97585683。保留连接两塔之间的不规则多边形和最外端悬挑平台。三层基座取自 way 325836609 和塔楼底板并集。其余道路与相邻建筑保留原位。数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL 1.0。

建筑师给出的 1,848 户、七塔、十种外墙组合、三层架空花园与第 26 层和 50 层天桥，是这版剖面与窗组的依据。[ARC Studio 项目说明](https://arcstudio.com.sg/projects/pinnacle-duxton/) 与 [新加坡国家发展部六十年回顾，第 56 页](https://isomer-user-content.by.gov.sg/50/f9c2a616-e7c3-49b9-b111-7476d989197b/groundbreaking-60-years-of-national-development-in-singapore.pdf#page=56)

两层连廊各有六段钢桥。桥梁设计介绍给出约 20 米宽、3.9 米结构高。游戏依 OSM 接头宽度、3.858 米服务层、深浅两色挑沿和下部百叶带构建。[Singapore Structural Steel Society，2010 年奖项，第 21 页](https://www.ssss.org.sg/~ssssorgs/images/stories/docs/newsletter/SSSS_SN%26N_Jun_Sept_2010_Issue.pdf#page=21)

三层开放球场、二十六层跑道与五十层园景按 [NParks CityGreen 项目专文](https://www.nparks.gov.sg/-/media/cuge/ebook/citygreen/cg2/cg2_06.ashx#page=6) 组织。观景廊的流线、白色弧形遮阳肋、围栏、金属机房、木休憩椅和耐风的树群，核对了 [建筑师实景](https://divisare.com/projects/150328-arc-studio-architecture-urbanism-pinnacle-duxton)、[Archnet 屋顶摄影](https://www.archnet.org/sites/7106?media_content_id=83822)、[五十层扶栏](https://commons.wikimedia.org/wiki/File%3APinnacle%40Duxton_Sky_Bridge_%287501883976%29.jpg)、[新加坡樟宜机场观景点介绍](https://nowboarding.changiairport.com/explore-singapore/unique-experiences-in-singapore.html) 和 [现场白天俯瞰](https://trevallog.com/singapores-skyline-view-from-the-pinnacle-duxton/)。外墙参考了 [1G 近景](https://www.skydb.net/file/622940332/the-pinnacleduxton-block-1g-singapore/) 与 [1A 侧墙](https://www.skydb.net/file/461554534/the-pinnacleduxton-block-1a-singapore/)。这些图只供观察，没有打包摄影图片或第三方模型。

南侧 1G 售票与上楼方向依据 [现场入口说明](https://www.lonelyplanet.com/points-of-interest/pinnacleatduxton/1490334)。真实的 26 层有住户准入限制，游戏开放七塔四个公共游览层。住宅内部、私人 51 层和停车库深处不开放。实际屋顶最高点、桥面和地面有不同高程口径。游戏选用 2.09、8.44、81.06、158.06 米的可行走面和 165.11 米屋顶机房，相对 1 层约 163 米。电梯、灯具、室内机房、门牌、种植池和各家窗型的精确位置由现场外观和空间净距推定。44 层住宅窗格沿两排各 22 层分布，是全楼立面的近似。不能据此推算某一户的实际位置。

## 现场走查

- 1G 电梯厅局部坐标 `(-4530.0696,2.09,-62.2296)`，朝向 `1.393546`。按 R 切换目的层，按 E 乘梯。由底层默认到观景层，上面各层可回底层。服务提示与声音由 `cities/singapore/transit/interior.js` 管理。
- 广东民路天桥恢复 OSM 663306739 与 663306737 的连续高架跨度。西楼梯起点 `(-4583.5,-49.375)`，东楼梯起点 `(-4551.438,-55.675)` 来自被通用预处理漏掉的 way 481596154。两组各 38 级楼梯折向跨路段，按 8.44 米标高连接第三层。没有压低行车路面。北楼梯经 1A 和 1B 间的通道抵达球场。
- 篮球场中心 `(-4541,8.455,-250)`，通过 `sg.courts` 复用投篮、篮筐、网、灯与观众。下方车路查询受 `upTo` 限制，永远不会把地面司机抬到球场。场地在原建筑项目资料可核对，具体朝向和油漆配色为推定。
- 观景点 `(-4481.4648,158.06,-273.2556)`，朝向 `1.014`。真实城市街景由其余分区负责。游戏远景与 Blender 独立建筑检查图的构图范围不同。

## 重建

从仓库根目录运行，Python 使用项目现有的 geo 虚拟环境。`tags.py` 仅供 PBF 复核，`plan.py` 输出可视化定位图。`layout.py` 输出平面、指示牌与遮挡场。Blender 按这些平面创建实际网格、链接窗组、实体倒角并导出游戏包。去掉 `-- lite` 可同时生成可编辑的完整场景。树木从相对路径 `../sg-flora/Grove.blend` 链接，不复制整片原始网格。

```sh
node cities/singapore/art/sg-street-pinnacle/survey.mjs
test/output/geo/env/bin/python cities/singapore/art/sg-street-pinnacle/tags.py
test/output/geo/env/bin/python cities/singapore/art/sg-street-pinnacle/plan.py
test/output/geo/env/bin/python cities/singapore/art/sg-street-pinnacle/layout.py
blender --background --factory-startup --python-exit-code 1 --python cities/singapore/art/sg-street-pinnacle/model.py -- full
blender --background cities/singapore/art/sg-street-pinnacle/Duxton.blend --python-exit-code 1 --python test/sg-street-pinnacle.py -- 1600 site sky window forecourt
```

Blender 的游戏网格坐标直接为 `(x,-z,y)`。外墙十套窗与十套窗框细节是共享数据。游戏以 3D 窗组、近距离窗框和远景玻璃整面三层显示。近景窗框仅绘制玩家 51 米内的实例。四层天光图按每格 26 厘米存储遮挡高度、周围开敞度、顶棚与树冠。日照方向在游戏内更新，灯照使用全市公用灯光网格。

## 回归

```sh
node test/sg-street-pinnacle.mjs
node test/sg-street-game.mjs duxton-pass 896 duxton=0 liftsHUD roof track reverseroof reversetrack northstair staircase weststair bridge road
node test/sg-street-game.mjs duxton-seq 912 walk=42 top,-4539.6,-107.9,-.283,-.143,158.06 bend,-4539.6,-107.9,-.283,-.065,81.06 steps,-4551.553,-56.264,2.942,.371,2.157 deck,-4580.112,-34.898,1.365,-.177,8.44
```

首稿发现 1G 角柱阻挡三层南入口、金属外沿覆盖屋顶地砖、远景花园消失、低矮的过街桥穿过行车道。已补上悬挑梁、重做两段过街楼梯、移动面层和衔接树冠远景。Node 回归共 78,394 次足底采样、28 个电梯出口、天桥下 1,190 次车道采样。实机 R、E 选层，七塔 28 站、三处楼梯和天桥均走通。1A→1G 和 1G→1A 在两层分别跑完约 403 米。测试记录位于 `test/output/sg-street/duxton-{B,C,D}`，浏览器测试零 WebGL 错误。


## 复查球场、天桥与住宅近景

`cities/singapore/art/sg-street-pinnacle/terrace.py` 将三层球场的地坪、端线、中圈、篮架、网与护栏装进独立的 Blender 建筑检查场景。地面与跨楼转接仍按上文七塔和四层平面。游戏场上对局、投篮和网的形变来自 `sg.courts` 与篮球玩法。使用同一座楼的导出模型，查看七座塔之间两层空中连廊、26 层跑道、50 层花园、三层球场和临窗栏杆。

```sh
blender -b cities/singapore/art/sg-street-pinnacle/Duxton.blend -t 3 --python-exit-code 1 --python test/sg-street-pinnacle.py -- 1728 site sky track courtAerial window
node test/sg-street-pinnacle.mjs
```

`test/output/sg-street/duxton-cycles-1728/` 使用 CPU 三线程、24 样本上限的 Cycles 降噪渲染。`site.png` 是独立建筑的总览，背景和地面是统一的检查底色。`test/output/sg-street/review-duxton/` 保留运行中的城市楼群、天空、街道和人物。`track.png` 与 `deck.png` 对应两处不同楼层的游览平台。`walkway.png` 与 `pass.png` 用于检查跨路天桥和入口。脚下采样回归检查 78,394 次地面接触、28 处电梯落点、1,190 处车路位置，另在游戏内来回跑通 1A 到 1G 的空中连廊。

