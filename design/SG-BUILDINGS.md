# 建筑、组屋与海湾地标

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

## 数据与还原范围

本次测试快照有 150,565 条建筑和建筑部件记录。4,253 条有高度，47,092 条按层数换算，99,220 条由地块、用途等条件估高。通用建筑沿用地图坐标、轮廓和底面标高。局部遮雨棚、拆分部件、重复内轮廓和接管的地标会去重。画面和碰撞都会保留基础体块，街边附属物及三维装饰件只在近处出现。

- `cities/singapore/art/sg-build/survey.py` 从主烘焙缓存读取 [OpenStreetMap](https://www.openstreetmap.org/copyright) 的用途、材质、屋顶形式与颜色。当前运行时有 28,857 条轮廓能关联到至少一种可用属性。
- `cities/singapore/art/sg-build/estates.py` 复用 `cities/singapore/geo/housing.py` 的 HDB 公开轮廓与楼座资料。通过面积重叠和街道名称匹配到 10,354 条轮廓，存储楼座号、年代、楼层和商业用途标记。两种数据都以量化轮廓索引，街区重新烘焙后应同步运行这两个脚本。
- `cities/singapore/places/buildings/index.js` 每个 256 米图块将墙、屋顶和附属构件合并，组屋精细层可独立刷新。近景更新设回差，避免在每帧跨越阈值时反复重建。材质层使用纹理数组和 mip 采样，玻璃按观察角、天空与遮挡高度场计算反射，近景窗面包含视差。街区店名、房间、颜色和大部分顶部设备来自用途规则与确定性种子，不能用于核对住户、店址或设备分布。

## 实景核对与模型修改

| 核对对象 | 参考与修改 |
| --- | --- |
| 鱼尾狮公园 | 公开版在原址放置为游戏创作的「浪花喷泉」。内侧青釉，外侧白色，几片花瓣绕铜喷口错开。近景和远景分别由 Blender 导出。水柱沿重力轨迹分成连续核心、离散液滴、细雾、入水飞沫和扩散波纹。这件作品并非真实雕像。 |
| 金沙与商场 | 对照 Safdie 的[酒店与空中花园](https://www.safdiearchitects.com/projects/marina-bay-sands-hotel-and-skypark)、[综合体](https://www.safdiearchitects.com/projects/marina-bay-sands-integrated-resort)和[滨水连廊](https://www.safdiearchitects.com/projects/marina-bay-sands-public-realm-and-retail-galleria)。调整三座下宽上窄的弧形塔楼、不同尺度中庭、顶层悬挑和泳池，加入有厚度的遮阳条、玻璃檐口和屋顶棕榈。会展屋盖按实地轮廓条带弯折。 |
| 艺术科学博物馆与摩天轮 | 依据[设计方展馆剖面](https://www.safdiearchitects.com/projects/marina-bay-sands-artscience-museum)校正十片放射展厅的宽度、仰角、端窗和中心雨水口。依[运营方参数](https://www.singaporeflyer.com/en/fun-facts)使用直径 150 米、最高点 165 米和 28 间随转盘保持水平的座舱。 |
| 滨海湾花园 | 依据园方的[擎天树资料](https://www.gardensbythebay.com.sg/en/learn-with-us/explore-resources/articles/supertree-grove-and-supertree-observatory.html)、[步道](https://www.gardensbythebay.com.sg/en/things-to-do/attractions/supertree-grove.html)和[温室照片](https://www.gardensbythebay.com.sg/content/dam/gbb-2021/documents/venues/eBrochure_16092025.pdf#page=5)，分开完成 18 座钢结构树冠、悬挂走道、两座方向与拱高不同的玻璃温室。 |
| 城市结构 | 对照[滨海艺术中心](https://www.esplanade.com/about-us/our-story/architecture)、[双螺旋桥](https://www.arup.com/globalassets/downloads/insights/a/arups-innovation-legacy/arup-innovation-legacy.pdf#page=28)、[国家体育场](https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-50th-anniversary-issue.pdf#page=38)和[星耀樟宜](https://www.safdiearchitects.com/projects/jewel-changi-airport)重建遮阳鳞片、两套交错螺旋管桁架、体育场开口和环形穹顶。 |
| 商务区与店屋 | 参考 KPF 的[滨海湾金融中心](https://www.kpf.com/project/marina-bay-financial-centre)和[莱佛士码头一号](https://www.kpf.com/project/one-raffles-quay)，区分裙楼、大堂、门廊、楼板、顶层设备层和不同玻璃竖梃节奏。[WOHA 酒店](https://woha.net/project/oasia-hotel-downtown/)与[市区重建局店屋指南](https://www.ura.gov.sg/conservation/conservation-resources/understanding-the-shophouse/)用于区分绿化酒店、坡屋面与骑楼柱廊。 |
| 组屋 | 依据[国家文物局架空层图册](https://www.roots.gov.sg/-/media/Roots/Images/resources/e-books/nhb_ebook_void_decks.pdf#page=4)、[建屋发展局公共走道资料](https://www.hdb.gov.sg/-/media/HDBContent/Images/CDG/Library/Library/SHS-2018-Monograph-2---10-Feb-2021.pdf#page=124)、[空调机位说明](https://www.hdb.gov.sg/managing-my-home/renovation-and-maintenance/home-maintenance/home-care-guide/air-conditioners)和[大巴窑 91 座实拍](https://www.99.co/singapore/hdb/91-lorong-3-toa-payoh-adXSnoJWJiRqbBdRiqiHeeoY)核对侧向走廊、暖色横腰线、架空柱网、独立升降机核心筒、窗框、晾衣杆和外机。调整了近景走廊真实进深、楼板厚度和地面通透性。 |

## 在大巴窑 91 座走一圈

从街对面看走廊与遮阳板（本地留档 `test/sg-build-output/hdb.png`），绕到后立面（本地留档 `test/sg-build-output/hdbBack.png`），再沿架空层柱网（本地留档 `test/sg-build-output/hdbVoid.png`）检查电梯两侧。以[国家文物局架空层图册](https://www.roots.gov.sg/-/media/Roots/Images/resources/e-books/nhb_ebook_void_decks.pdf#page=5)中的公共空间为参考，信箱墙（本地留档 `test/sg-build-output/hdbLetters.png`）按[新邮政规格](https://www.singpost.com/dam/files/documents/2026-07/letterbox_specifications_guidelines-v20091002.pdf#page=14)设置 234 × 26 毫米的投信口。逐格绘制门板、名牌、锁孔和遮片，靠近时可看见金属边框的厚度。

双梯门框（本地留档 `test/sg-build-output/hdbLifts.png`）按每扇门前的地面高低落地。楼柱按电梯墙的实际宽度和方向避开正面候梯区、侧面信箱与背面的布告栏（本地留档 `test/sg-build-output/hdbBoard.png`）。立管与消防柜（本地留档 `test/sg-build-output/hdbCabinet.png`）跟随墙面，突出部分在人体碰撞余量内。装饰性柜具和电梯没有独立交互。楼座资料可核对，信箱数量、管线、户号牌与告示纸张的颜色和位置均为推定，未录入住户资料或真实告示内容。

## 复核方式

从项目根执行。浏览器测试用与实机一致的地形、街道、树木和天气，不显示玩家和界面。截图和 Blender 工程在 `test/sg-build-output/`。

```sh
node test/sg-build-check.mjs --full
node test/sg-build-preview.mjs 2304 spray merlion skyline crowns hdb hdbBack hdbVoid
node test/sg-build-preview.mjs 2304 hdbLetters hdbBoard hdbCabinet hdbLifts hdbGround hdbUnits
node test/sg-build-preview.mjs 864 spray@0 lionFace@.011 skyline@.015 hdb@.03 hdbVoid@.04 tower@.056
blender --background --factory-startup --python-exit-code 1 --python cities/singapore/art/sg-build/wave-bloom.py -- --preview
```

- 全量几何检查覆盖 7,874 个有建筑的图块的三档精度，验证顶点、索引、UV、每三角面材质和有效包围球。8,220 栋符合条件的住宅使用架空层，角色碰撞和射线共用柱网与电梯墙。没有核实每栋组屋实际封闭与商用情况。安全落点继续避开整块建筑。
- 具备完整电梯核心筒的 8,042 个架空层各测试 6 处驻足位置，合计 48,252 处。半径 31.2 厘米的角色碰撞体在核心筒候梯面和信箱面均未碰到楼柱。这项检查不包含路边设施或移动人物。
- 浏览器对六个机位各取连续 16 帧，检查喷水、脸部和玻璃立面在移动或静止时的稳定性。重点静帧另以 2304 像素宽检查，Blender Cycles 另渲染雕塑的正侧、斜侧和脸部。大巴窑 91 座入口复现点为 `x=-3741, z=-6971, yaw=.81, pitch=.268`。
- 局限包括近处仍能察觉的门窗和设备组合重复、未单独采集的街面陈设、架空层地坪局部起伏及天际线反射的高度场近似。屋顶附加设备不参与脚底高度查询。公园里主喷泉与小型喷泉均为游戏创作。跨城快速运动时，远处分级切换仍可能出现细部跳变。

## 滨水道路复测

[移民与关卡局沿革照片](https://www.ica.gov.sg/images/default-source/heritage/border-security-immigration/sea-checkpoints/2000-msp/marina-south-pier-2.jpg)和[客运指南](https://www.huilongenterprise.sg/post/marina-south-pier-transfer-guide)用于辨认滨海南码头的连续拱形白顶、橙色檐口、后退的上层厅和支撑斜杆。原始轮廓的屋顶记录把底层和总层数都记作 5，导致悬空，已将其改为有柱网的连续曲面。富丽敦路南行左车道原有一处 3 米高的通道体块，参照[地下道入口照片](https://delicieuxpate.com/2015/01/11/fullerton-hotel/)和阶梯中心线改成路缘内侧玻璃顶棚。沿左车道中心抽查 300 个车辆位置均能通过。可用 `node test/sg-build-preview.mjs 1120 pier pierSide clifford cliffordSide` 复核。两处室内和地下道没有展开。

## 普通街道的一楼立面

[直落亚逸街店屋照片](https://www.ura.gov.sg/conservation/find-a-building/conservation-portal/tkay-00078/)与[市区重建局店屋指南](https://www.ura.gov.sg/conservation/conservation-resources/understanding-the-shophouse/)用于核对五脚基、低门槛、木门和临街窗。店屋沿既有地块缩放。柱列、遮雨连廊和上层窗列保持连续，六套近景模型分别组合侧门、格栅、卷闸、陈列台或服务台。考虑雨棚下的光比，在 Blender 导出局部遮蔽。悬挂招牌和檐下横匾使用原有图集，各店名、陈设及门的开启状态属于美术推定。

[建筑师的 Cecil Street 塔楼及裙楼照片](https://www.archify.com/sg/project/frasers-tower)和[同街历史照片](https://commons.wikimedia.org/wiki/File:Cecil_Street,_Jan_06.JPG)用于核对人行道、底层石材和玻璃分层。通用办公室的玻璃沿原轮廓内退，柱、檐下、门槛和拉手共用一个图块网格。入口依据墙面尺度及最长立面分配。较窄或较矮的裙楼使用现有的平面窗材质。未增加可进入店面或修改地图碰撞。

在浏览器内用地图去 Cecil Street、阿摩街和如切路。启动真实输入采样时设置 `CITYPATCH_MOTION=1`，再运行 `npm run verify -- run sg-facade`。脚本分别记录步行、骑车、触屏和每处原画质静帧。用 `node test/sg-build-check.mjs --full` 检查三档精度的图块网格。重新烘焙时用 Blender 运行 `cities/singapore/art/sg-heritage/shophouses.py`，使用 `-- --bake --views=walk --nosave`。

## 重点地标和可进入建筑

[滨海湾、市中心与樟宜机场](SG-RESORT.md)单独记录实景参考、Blender 工程、同机位对照和步行检查。文件同时说明可使用的公共空间，以及楼层布局和建筑外观中的推定部分。
