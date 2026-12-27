# 《CityPatch》的素材和观察参考

## 随游戏分发

城市场景由实测地理数据、Blender 几何、程序化网格和实时材质组成。新加坡标题页使用引擎渲染的滨海湾。机身标识、仪表和防滑甲板的图案在浏览器中绘制。Three.js 使用 MIT 许可，发行页面内附许可原文。每个媒体目录的 `MEDIA.json` 记录作者、来源、加工和发布文件的 SHA-256。地图和社区模型另外保留各自的来源清单。见[核查范围](../RIGHTS.md)。

[Poly Haven](https://polyhaven.com/license) 以 CC0 提供下列实拍环境和扫描材料。下面列出加工后文件和源页面。构建直接内嵌本地纹理，不会联网请求。

| 文件 | 来源及加工 |
|---|---|
| `surfaces/sky.jpg` | [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)，8K HDR 的天空半球经曝光、调色和缩放 |
| `surfaces/rock.jpg` | [Rock 3](https://polyhaven.com/a/rock_3) |
| `surfaces/basalt.jpg` | [Seaside Rock](https://polyhaven.com/a/seaside_rock) |
| `surfaces/wood.jpg` | [Weathered Planks](https://polyhaven.com/a/weathered_planks) |
| `surfaces/asphalt.jpg` | [Asphalt 02](https://polyhaven.com/a/asphalt_02) |
| `surfaces/sand.jpg` | [Sand 03](https://polyhaven.com/a/sand_03) |

材质图由 [prepare.mjs](prepare.mjs) 把每种材质的 1K 漫反射图与 OpenGL 法线图合并。红绿通道记录法线的两个方向，蓝通道记录去掉平均亮度后的地表细节。重做母版时把天空文件放在 `test/output/material/sky.hdr`，其余图按来源页面标识和后缀 `_diff.jpg`、`_nor_gl.jpg` 放在同目录，再从工程根目录运行 `node art/prepare.mjs`。正常构建无需这一步。

`sea.mp3` 是用 Sound 生成的原创配乐。Sound 还为本项目生成了港湾水声、洞穴环境、机械声、喷气发动机四种素材，游戏引用经过剪辑、循环处理或压缩的 `sounds/` 版本。各动作、武器、转速、警示和空间效果由 Web Audio 运行时控制。

## 建筑、人体和植物

- [街道与地面](../cities/singapore/art/sg-ground/MEDIA.json)记录了路砖、花岗岩面与法线、草坪、落叶、黏土瓦面与法线。原图来自 Amal Kumar、Rob Tuytel、Dimitrios Savva 和 Charlotte Baglioni 在 Poly Haven 发布的 CC0 扫描。部分图像重新压缩，未用街景照片作纹理。
- [花叶与树皮](sg-flora/MEDIA.json)含扫描来源和加工方式。[烘焙输入](sg-flora/specimens.mjs)校验蕨类、花叶和棕榈表皮。星耀樟宜的桃金娘图集由 `cities/singapore/places/resort/topiary.js` 的几何与颜色函数生成。
- 人物使用 Blender Studio [Human Base Meshes 1.4.1](https://download.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.4.1.zip)。Blender 的[源文件清单](https://projects.blender.org/blender/blender/commit/4c4293010c2e21122b54681cd22556b727efbb11)将同一版本标为 CC0。头部、手和足部做过取样、减面、重摆姿势及着色处理。见[人物建模记录](../design/SG-PEOPLE.md)。
- [声音](sounds/MEDIA.json)和[配乐](MEDIA.json)各自保留母版与编码成品的摘要。原始生成音轨和私有会话记录不随仓库发布。

## 造型和动作参考

以下资料只用于观察。游戏不包含这些页面的照片、模型、音频或技术图纸。机型、航空队、敌人和规则为虚构设计。

- 机身、座舱和翼尖气流观察了 NASA 的 [高迎角研究机](https://www.nasa.gov/image-article/f-18-high-alpha-research-vehicle-13/)、[编队飞行中的烟迹](https://www.nasa.gov/image-article/f-18-autonomous-formation-flight-aff-5/) 与 [机舱照片](https://ntrs.nasa.gov/api/citations/19970041277/downloads/19970041277.pdf#page=6)。
- 甲板表面和舰桥参考 DVIDS 的 [飞行甲板实景](https://www.dvidshub.net/image/5378561/flight-deck-aboard-nimitz-class-aircraft-carrier-uss-abraham-lincoln-cvn-72) 与 [晨光下的舰岛](https://www.dvidshub.net/image/6980453/ghwb-island-superstructure-during-sunrise)。
- 海岛地貌参考 [法图伊瓦岛](https://www.sv-carina.org/OurPicturesPages/OurPicturesFatuHiva.htm)、[里昂高师地质照片](https://planet-terre.ens-lyon.fr/ressource/Img335-2010-12-13.xml) 和 [斯塔法岛柱状玄武岩](https://www.nts.org.uk/visit/places/staffa/highlights/geology)。
- 植被和鲸类动作参考 [椰叶照片](https://commons.wikimedia.org/wiki/File:Coconut_tree_leave.jpeg)、[意大利石松](https://www.conifers.org/pi/Pinus_pinea.php) 及 [NOAA 座头鲸资料](https://www.fisheries.noaa.gov/species/humpback-whale)。
- 服装与展翼动作参考 [NASA 压力服](https://www.nasa.gov/humans-in-space/spacesuits-built-to-handle-pressure/) 和 [滑翔姿态资料](https://squirrel.ws/learn/speed-to-fly/)。
- 码头与木桩的水渍、浮桥和系缆参考了 [佩莱斯特里纳岸线](https://mirandalovestravelling.com/silent-pellestrina/)。


## 战斗动作与装备参考

以下链接用于观察外形、结构、动作或反应。模型、贴图与动画使用项目内的程序几何、材质和姿态代码。没有把这些站点的照片嵌入游戏。

- 甲板起落架参照 2012 年 ILA 航展的 [F/A-18C 主轮](https://commons.wikimedia.org/wiki/File:HN-441_F-A-18C_Hornet_Finnish_Air_Force_ILA_2012_main_landing_gear.jpg)和[前轮](https://commons.wikimedia.org/wiki/File:HN-441_F-A-18C_Hornet_Finnish_Air_Force_ILA_2012_nose_landing_gear.jpg)。
- 飞行员参照 [Smithsonian 飞行服](https://www.si.edu/object/suit-flying-type-cwu-27p-united-states-marine-corps%3Anasm_A20130082000)、[Valley Apparel 细节](https://valleyapparel.net/pdfs/27P.pdf)、[Butler 肩带](https://www.butlerparachutes.com/wp-content/uploads/fitting-and-adjusting-seat-parachute.pdf)和[扣具](https://www.butlerparachutes.com/pilot-parachutes/options/)。
- 手套参考 [Mechanix 护手](https://www.mechanix.com/us-en/tactical-and-military-gloves/SP-MFL-55-009.html)与[手部解剖资料](https://neshands.co.uk/wp-content/uploads/2021/12/BAHT-Anatomy-Handout-2022.pdf#page=22)。守卫的机械关节和传感器布局参考 [Boston Dynamics 的 Atlas](https://bostondynamics.com/products/atlas/)。
- 连招动作参考[拳击运动学](https://pmc.ncbi.nlm.nih.gov/articles/PMC7739747/)、[前踢动力学](https://is.muni.cz/el/1451/podzim2010/nk1064/um/wcb4_gr.pdf)。战斗设计的开发者演讲、访谈和手册详见[战斗逐帧指南](../design/COMBAT.md)。

