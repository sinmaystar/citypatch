# Beiyuanmen and the adjoining lanes

The [survey](../sources/README.md) supplies the street alignment, neighbouring building edges and a subset of the premises. In `trades.json`, `nearby` links named places to a shopfront within 6.6 m. Other names indicate kinds of goods. The game estimates individual stalls, products, opening hours, menus, prices and sign placement.

Two street views informed the treatment. [A crowd under the trees](https://github.com/youngbeom-shin/youngbeom.github.io/blob/ac0f19acb2d02a8cd4eff66d514fa2e760aef8cc/content/images/2023/07/IMG_8349.jpeg) shows bulbs along dark sign edges, secondary text at the base, wires, different letter sizes and sheltered counters. [The stone pavement after rain](https://github.com/Zhangyi-cn/toursim/blob/35a004c0256cfa76da8e7d332c029cc7dad5cdb3/tourism-server/static/images/attractions/20250320_32f2d7d8.jpg) shows the kerbs, a projecting canopy, blue boards on tall posts, cargo tricycles and overlapping crowns. The lettering, reliefs, interiors and fittings are original illustrations. No reference photographs are shipped.

## Lettering

The game ships the finished 56 pairs of illustrated panels in `signs.webp`. Rendering needs neither a font server nor a font download. The following optional offline process reproduces them.

1. Use Node 24, `@napi-rs/canvas` 0.1.100 and Noto Serif CJK SC. The latter supplies the rare characters in two names.
2. Put the four original regular TTFs in a separate directory. `bake.mjs` checks the input hashes. Use [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng), [ZCOOL XiaoWei](https://github.com/google/fonts/tree/main/ofl/zcoolxiaowei), [Long Cang](https://github.com/google/fonts/tree/main/ofl/longcang) and [Zhi Mang Xing](https://github.com/google/fonts/tree/main/ofl/zhimangxing). Each directory includes its SIL Open Font License 1.1. See also [Noto CJK](https://github.com/notofonts/noto-cjk/tree/main/Serif).
3. From the project root, run `node cities/xian/quarter/bake.mjs /path/to/typefaces`. The script also regenerates the [asset record](MEDIA.json). Run `node test/xian-quarter.mjs` and inspect both approaches to the market. Each 320 × 180 cell pairs a horizontal fascia with a projecting sign turned sideways for packing.

北院门、西羊市、洒金桥、大皮院及化觉巷按底图街巷铺设。部分店名对应底图记录，商品、价格、门脸、悬挂招牌、货摊和人物活动为游戏演绎，不用于现实消费或导航。

## Damaishi and West Street

[The winter market on Damaishi](https://github.com/Thysrael/Thysrael.github.io/blob/f6177389641ea3ff90e48eb6a2ac10b843611833/source/_posts/吃喝玩乐-流浪长安/大麦市街景4.webp) shows the sequence of juice, persimmon cake, ear cleaning and flatbread signs. The same account includes [a mirror-cake counter](https://github.com/Thysrael/Thysrael.github.io/blob/f6177389641ea3ff90e48eb6a2ac10b843611833/source/_posts/吃喝玩乐-流浪长安/强生买镜糕.webp). The displays, canvas, steel window cages, service cables and cargo tricycles take cues from these scenes. We estimated the shop addresses, storey counts, wall finishes and position of each counter. The game draws the new lettering locally with system fonts.

In `west/lots.json`, `west` and `north` give the two minimum coordinates of a survey ring in metres. A shop list belongs to the edge **ending** at the specified vertex, numbered from zero. Names run from left to right as seen from the street. The exposed walls move back where the survey would leave too little clearance for traffic. The tiled apartment bay above the ear-cleaning shop projects from the mapped wall. Its stairwell door stays on the older wall line. Both dimensions in `bay` are estimates in metres.

Where the row is narrow, a serving hatch fits inside the shop threshold. The repair bench, tyres, sliding doors and stocked shelves are original interpretations. In the simulation, each market route checks the customer’s shoulder against the space reserved for passing riders, even when the customer steps aside. At the juice and cake stalls the queue stands between two parked delivery tricycles. Wider forecourts leave room for people to walk together. At an open shop people turn to face the counter, wait and then walk on. The locations and opening hours are estimates.

[West Street on the walk to Andingmen](https://github.com/Thysrael/Thysrael.github.io/blob/f6177389641ea3ff90e48eb6a2ac10b843611833/source/_posts/吃喝玩乐-流浪长安/从大麦市到安定门4.webp) shows the stepped roof corners and recessed apartment stairs above a continuous shopping gallery. We matched the four projecting bays and the taller corner across Luotuo Lane against the survey. Gallery depths and roof heights are estimates. Six unnamed outlines from the regional supplement coincide with the visible roadway around Qiaozikou. They are excluded from street-level buildings. The two one-way routes stay separate. A low divider runs between them with gaps for pedestrians and junctions. We estimated the position of the glazed stone enclosure on the north pavement from its proportions in the same view. The equipment inside it is illustrative.

Run `node test/xian-west.mjs` from the project root to check driving, cycling and walking clearance, the station approaches, the apartment setbacks and a working stall. `node test/xian-market.mjs` checks the riders passing the stalls and the approach to a parked car. `node test/xian-quarter.mjs` also checks cargo wheel contact and the routes in the rest of the quarter.

## North Guangji Street

The road crosses two wings of [relation 17351237](https://www.openstreetmap.org/relation/17351237). The four entrances and the open courtyard use the same survey edges as the road clearances. A [view of the roofs](https://github.com/Shad0w23333/xian3d/blob/ff6f9a51898eddcb337280a87924064c40b7c1a8/research/refs/districts/notes.md) in `huimin_z17.jpg` suggests a pitched edge along the south range and a flat roof with equipment on the back ranges. We used the nearby West Street and Damaishi photographs above as references for the red and cream window bays, grilles, awnings and shutters. We estimated the roof pitches, equipment, lettering, height warning, tree positions and shop uses. The game draws the fascias, pegboards and textiles locally.

The roast chicken stand in the eastern forecourt faces [the mapped restaurant](https://www.openstreetmap.org/node/4516348989). Its name and position come from the survey. The stall design, queue, serving equipment and opening hours are estimates. Separate shopper routes serve the counters on each side of the road. Parking positions are fictional. The tricycles, scooters and handlebar covers draw on the Damaishi street photo.

Run `node test/xian-guangji.mjs` to check the two covered passages, the clearances for drivers, riders and pedestrians, the queue and shopping routes in dry and wet weather, and the tyre contact with the paving. The same test compares rendered heights with collision surfaces.
