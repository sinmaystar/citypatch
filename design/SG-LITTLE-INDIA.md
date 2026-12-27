# 小印度 · 加宝路与坎贝尔巷

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

「一串茉莉花」把住宅、花摊、文化馆和甘榜格南接起来。在全岛地图上选择「小印度」「坎贝尔巷花摊」「印度文化馆」可分别抵达。取景机位只是起点，可以自由转身、登楼、沿街步行。

## 陈东龄故居

参照[旅游局小印度页面](https://www.visitsingapore.com.cn/neighbourhood/featured-neighbourhood/little-india/)、[国家文物局的步道册，第 14 页](https://www.roots.gov.sg/~/media/Roots/Files/little-india-heritage-trail/nhb_littleindia-trail-booklet_2018.pdf#page=14)及[外观照片](https://www.admagazine.fr/article/singapour-villa-spectaculaire-couleurs)。核对了重檐、窗顶与百叶、车马门、雕花半门和匾额的位置。八间房是历史资料中的描述，模型集中在外观和步行可见的部分。

- 2026 年 4 月的[街角](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.3071401%2C103.8509244&heading=140&pitch=12&fov=92)、[红篷](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.3071401%2C103.8509244&heading=70&pitch=17&fov=96)、[扇窗](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.3071401%2C103.8509244&heading=82&pitch=38&fov=50)。
- 2019 年 9 月 MINH LEO 的[东北廊道](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.3071783%2C103.851075&heading=245&pitch=16&fov=102)，[消防卷盘](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.3070469%2C103.8510362&heading=286&pitch=10&fov=89)，2024 年 2 月的[楼梯](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.3070109%2C103.8507905&heading=96&pitch=14&fov=89)。历史全景可能变更。
- Blender（本地留档 `test/output/sg-heritage/Kerbau.blend`） · 六张离线样片（本地留档 `test/output/sg-heritage/Kerbau-final-study.jpg`） · 实机檐口（本地留档 `test/output/sg-sun/shop2/eaves-day.png`）。

## 印度文化馆

[建筑师资料](https://greg-shand-architects.com/project-indian-heritage-museum-singapore/)、[平面与剖面](https://www.theplan.it/award-2017-culture/indian-heritage-centre-singapore-1)和[馆方介绍](https://www.indianheritage.gov.sg/en/about-us/introduction)用于决定六米高雕花入口和阶井形立面的关系。按[坎贝尔巷正面](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.3056044%2C103.8521087&heading=36&pitch=28&fov=105)及[街角](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.305759%2C103.8518722&heading=107&pitch=15&fov=92)调整节点。取景时为 2026 年 4 月。工程估计主面约 44 米宽，层面取 5.55、9.55 和 13.55 米，顶部约 18.79 米。栏板和门雕采用新做的几何图案，馆内陈设、后台和非公开空间没有逐件复原。

Blender（本地留档 `test/output/sg-heritage/Campbell.blend`） · 八个机位（本地留档 `test/output/sg-heritage/Campbell-final-study.jpg`） · 沿幕墙爬楼（本地留档 `test/output/sg-sights/centreE/steps.jpg`）。`cities/singapore/art/sg-heritage/campbell.py` 和 `baoli.py` 导出实体梁柱、门窗与踏步，`cities/singapore/places/heritage/little-india.js` 负责脚下高度。实走五条线约 197 米，曾在转角出现接近 54 厘米的单步镜头跳动，调整后最大值约 6 厘米。玻璃反射在斜角有精度限制。

## 花摊

[文物局步道册，第 63 页](https://www.roots.gov.sg/-/media/Roots/Files/little-india-heritage-trail/nhb_littleindia-trail-booklet_2018.pdf#page=63)和[街角转身](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.305759%2C103.8518722&heading=303&pitch=3&fov=86)提供鲜花层次与陈列参考。花架、花朵、花环、工具和手部动作独立制作，订单是游戏内容。对照线头（本地留档 `test/output/sg-heritage/Malai-thread-final.png`）、摊位（本地留档 `test/output/sg-heritage/Malai-stall-final.png`）与手腕复看（本地留档 `test/output/sg-malai/joint.jpg`）。手腕的朝向由工作台、手指落点和前臂共同决定，语义上是挑花、穿线与收回三段。

靠近后按 E，按 A 或 D 选花，按 J 穿入，K 撤回，R 重做。触屏用面板键。按需求完成一串会计入行程，存档保留完成记录和最近作品。

