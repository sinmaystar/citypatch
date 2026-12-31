# 西安曲江大悦城 · Qujiang Joy City

从大雁塔南广场向西，在钻石形玻璃幕墙下进 1 号门。沿流光天幕走到拾光中庭，走下大台阶抵达 B1。想看大雁塔，可以从 3 号门一侧乘扶梯或 4 号电梯上四层。沿露台走到玻璃旁，可在同一视线中看到塔和倒影。

Walk west from the south square of the Giant Wild Goose Pagoda. Enter through the faceted glass portal at door 1. The covered walk leads to the sunken court and B1. Take the escalators or lift 4 near door 3 to the fourth floor. On the terrace, move along the reflective glass to frame the pagoda and its reflection together.

## 地图与现场资料 · Evidence

- [西安底图和许可](../sources/README.md)提供八处相接或相叠的建筑轮廓，包含东西向连廊和中庭。轮廓数不能直接当作改造前的独立楼栋数。1、2、3 号门对齐 OpenStreetMap 的 [11128845421](https://www.openstreetmap.org/node/11128845421)、[13013241508](https://www.openstreetmap.org/node/13013241508)、[7819954129](https://www.openstreetmap.org/node/7819954129)。测试容差 0.135 米针对底图坐标。西门位置为推测。
- [姚慧、邹凌、吴凯，《工业建筑》2025 年第 3 期，42–48 页](https://www.sciengine.com/cfs/files/pdfs/view/1000-8993/722C897E11A743FF94992EB84A16B929.pdf#page=5)说明原下沉广场约 800 平方米，改造后加玻璃采光顶，台阶兼作看台。天幕、跨桥、屋顶花园、灰瓦、红斗拱与白色 U 型玻璃均据此设计。[开业报道](https://ishare.ifeng.com/c/s/7iv7tSgOaR6)所说的中庭总建筑面积还包括周围使用空间。
- [大悦城地产 2019 年中期报告](https://www.hkexnews.hk/listedco/listconews/sehk/2019/0916/ltn20190916137.pdf#page=33)给出入口光电幕墙约 500 平方米。按模型三角面累加得到约 499.94 平方米，折角和分格是估算。[天幕工程资料](https://www.lcjh.com/news_view-652.html)给出屏幕超过 1,200 平方米。模型按连廊宽度取 123 × 10.08 米，画面由着色器生成。
- [观景路线](https://xa.bendibao.com/tour/2019927/68191.shtm)、[直梯位置](https://www.sina.cn/news/detail/5018484126254334.html)和[玻璃倒影拍摄记录](https://k.sina.cn/article_6404127869_17db73c7d00100tu94.html)用于安排通行和取景。镜面利用场景内塔身的层高、收分和塔刹推算远处倒影，近处人物和栏杆使用屏幕空间反射。镜面大小、倾角和视野外的景物均有简化。

The [survey and attribution](../sources/README.md) cover eight adjoining or overlapping mapped features. The three numbered doors follow mapped nodes. The doorway tolerance measures agreement with that dataset. The redevelopment paper describes the former outdoor court, covered walk, terraces and façade materials. The owner and installer give approximate surface areas for the entry and overhead display. The pagoda reflection uses the tower profile and finial in the scene, with screen-space reflections for nearby objects.

## 推算与验证 · Limits and checks

各层层高、中庭边界、楼梯净宽、玻璃拼缝、花园种植、屋面设备与商铺分隔缺少实测。优衣库、星巴克、名创优品参考地图兴趣点，其余橱窗与商品为场景布置。开放时段和人流是游戏设定。商场只模拟公共通道、部分店面、楼梯、扶梯、观景直梯和花园，未覆盖全部店铺、出入口、车库与后勤空间。

Heights, void shapes, stair widths, planting, mechanical equipment and the positions of shop partitions are inferred. Three brands follow nearby map points. Window displays are illustrative. Public circulation is playable. Some entrances, tenancies, back of house areas and the garage are omitted.

- `node test/xian-joy.mjs` checks the mapped doors, portal area and clearance, walking routes in both directions, seated and walking visitors, mesh attributes and loading distances.
- `node test/xian-lifts.mjs` checks the lift destinations and the transfer of players and shoppers between moving and stationary floors here and in Xiaozhai.
