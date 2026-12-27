# 滨海艺术中心与海滨步道

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

场地原点为世界坐标 (-2921,2,-1610)。X 向东，Z 向南。六栋场馆的入口、基座及走向来自本项目已投影的 OpenStreetMap 数据。原始建筑、遮阳板、灯光、展览图案和节目单均由本项目制作。没有将照片或现成景观模型铺在场内。

## 考证与取舍

* 以[游客局地标名单](https://www.visitsingapore.com.cn/things-to-do/top-things-to-do/iconic-architecture/)为范围，用[官方建筑介绍](https://www.esplanade.com/about-us/our-story/architecture)、[DP Architects 项目](https://www.dpa.com.sg/projects/esplanade-theatres-on-the-bay/)和[工厂项目记录](https://www.avaglobal.com.sg/proj-esplanade.html)确定铝片、玻璃和两个互斜的壳体。参照[节点近照](https://www.atelierten.com/app/uploads/2025/10/LDN_0237_N113_powerpoint-2.png)和[几何研究](https://www.academia.edu/71540578/The_Geometrical_Processing_of_the_Free_formed_Envelopes_for_The_Esplanade_Theatres_in_Singapore)处理对角玻璃缝、铝片折线、龙骨和安装件。
* 对照[俯视实景](https://media0.faz.net/image/ff39e8e6c4e1/w1445h963x0y0/201601/1.5366736/damit-fing-es-an-der.webp)和[官方楼层图](https://edge.sitecorecloud.io/theesplanad5789-esplanade9e9b-prod2dbd-27bc/media/project/esplanade/download-component/downloads/esplanade-floor-plan.pdf)，将两座顶部高度约 34.34 米与 36.72 米的非对称拱壳安在庭院两侧。7,139 块遮阳片采用不同俯角，两壳的片数分配和折角为视觉估计，未取得厂家逐片图纸。
* [前庭花园](https://www.esplanade.com/visit/venues-and-spaces/spaces/forecourt-garden)、[四楼屋顶](https://www.esplanade.com/en/visit/venues-and-spaces/spaces/roof-terrace)与[中庭](https://www.esplanade.com/en/visit/venues-and-spaces/spaces/courtyard)提供水台、绳栏、草坡、花木和座席布置依据。61 个重力喷嘴、水纹与灯圈分开驱动。另有手工指定的路树及 280 组院内植栽，低灌木按区域隐去。
* [小剧场实景](https://a61.com.sg/projects/Singtel-Waterfront-Theatre-at-Esplanade)用于核对东侧 Singtel 剧场悬挑、竖向遮阳和夜间门厅。[户外剧场](https://www.esplanade.com/visit/venues-and-spaces/venues/outdoor-theatre)参考索膜、桁架、面海舞台和看台关系。游戏中彩排、演员、三组调光与拍摄不代表场馆真实节目，不附真实演出音轨。
* 一层和海边零售以[餐饮名录](https://www.esplanade.com/visit/shop-and-dine)、[Toast Box](https://www.esplanade.com/visit/shop-and-dine/directory/toast-box)、[Tomatillo](https://www.esplanade.com/visit/shop-and-dine/directory/tomatillo-mexican-food-and-bar)及[Makansutra](https://www.esplanade.com/visit/shop-and-dine/directory/makansutra-gluttons-bay)为参考。店铺铺位、价目、户外桌椅、装潢和人物为游戏估算。
* 开放公共门厅、商廊、露天剧场、屋顶花园及滨水步道。为保证上下楼体验，游戏将楼层串为三跑直梯 81 级，每级 16 厘米。不含室内主厅观众席、后台、地下商场或运营中的真实电梯。路口、路树、标牌和场地高程均非测绘复刻。

## 操作和走查

| 地点 | 世界位置 x,z | 朝向 yaw,pitch | 可做的事 |
| --- | --- | --- | --- |
| 前庭 | -3029.67,-1659.71 | 1.984,.193 | 夜间水台、售票处门廊 |
| 露天中庭 | -2890.38,-1586 | 0,.11 | 向北上楼，顶端沿右侧回转看海 |
| 看台调光台 | -2888.06,-1551.9 | -2.959,-.053 | E 开启或切换三种灯光，第四次收灯。C 取景，J 拍摄并写入城市相册 |
| 海滨剧场 | -2811.87,-1542.45 | .891,.198 | 看东立面及售票厅 |
| 熟食摊 | -2804.27,-1581.17 | .136,.053 | 夜间摊位 |
| 双壳俯视 | -2912,-1365 | 高度 67 | 朝向 -2942,16,-1628，垂直视角 40° |

1. 执行 `node test/sg-durians-survey.mjs` 导出坐标。执行 `blender --factory-startup -b -P cities/singapore/art/sg-durians/durians.py` 输出可编辑的 `cities/singapore/art/sg-durians/Esplanade.blend` 及游戏用 `halls.js`。脚本引入同仓库 `cities/singapore/art/sg-resort/workshop.py`。
2. `node test/sg-durians-path.mjs` 沿左右两条楼梯线、看台、舞台侧门与前厅，以约 8 厘米间距测试实体碰撞。双向均可通行，最大抬步约 17 厘米。远距离关闭安装件、座位和标牌，超过 1,560 米只留建筑主体。贴图按相同尺寸和内容复用 81 个单元。
3. `node test/sg-durians-preview.mjs Final 2336 design bay bay~20 forecourt forecourtB~20 fountain~20 study roof garden pier` 输出场馆 WebGL 图到 `test/output/sg-durians/Final`。这组只评估场景与光照。
4. 走进实际游戏用 `node test/sg-hunt-play.mjs FinalShow 1844 duriansShow`。其余模式包括 duriansRoute、duriansWater、duriansStage、duriansMovie、duriansDoors、duriansStreet、duriansGate、duriansTour。实际输入共 2,629 步模拟，楼梯往返 187.924 米，穿看台到舞台 71.872 米。调光台拍摄相册实测 97 分。录像目录在 `test/output/sg-hunt`。
5. 在 100 帧进门序列里看见原来的指示牌穿过镜头，调整悬挂位置后重录 EntryB。喷水和变光各取 92 帧，静止相机下像素亮度平均帧差为 1.81、.89，峰值 1.86、1.10。目检没有发现整帧跳闪。远处栏杆、逆光纤细结构仍可能出现走样，低端手机和全部天气组合未穷尽。
