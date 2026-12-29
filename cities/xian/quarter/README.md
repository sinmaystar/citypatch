# Beiyuanmen and the adjoining lanes

The [survey](../sources/README.md) supplies the street alignment, neighbouring building edges and a subset of the premises. In `trades.json`, `nearby` links named places to a shopfront within 6.6 m. Other names indicate kinds of goods. The game estimates individual stalls, products, opening hours, menus, prices and sign placement.

Two street views informed the treatment. [A crowd under the trees](https://github.com/youngbeom-shin/youngbeom.github.io/blob/ac0f19acb2d02a8cd4eff66d514fa2e760aef8cc/content/images/2023/07/IMG_8349.jpeg) shows bulbs along dark sign edges, secondary text at the base, wires, different letter sizes and sheltered counters. [The stone pavement after rain](https://github.com/Zhangyi-cn/toursim/blob/35a004c0256cfa76da8e7d332c029cc7dad5cdb3/tourism-server/static/images/attractions/20250320_32f2d7d8.jpg) shows the kerbs, a projecting canopy, blue boards on tall posts, cargo tricycles and overlapping crowns. The lettering, reliefs, interiors and fittings are original illustrations. No reference photographs are shipped.

## Lettering

The game ships the finished 56 pairs of illustrated panels in `signs.webp`. Rendering needs neither a font server nor a font download. The following optional offline process reproduces them.

1. Use Node 24, `@napi-rs/canvas` 0.1.100 and Noto Serif CJK SC. The latter supplies the rare characters in two names.
2. Put the four original regular TTFs in a separate directory. `bake.mjs` checks the input hashes. Use [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng), [ZCOOL XiaoWei](https://github.com/google/fonts/tree/main/ofl/zcoolxiaowei), [Long Cang](https://github.com/google/fonts/tree/main/ofl/longcang) and [Zhi Mang Xing](https://github.com/google/fonts/tree/main/ofl/zhimangxing). Each directory includes its SIL Open Font License 1.1. See also [Noto CJK](https://github.com/notofonts/noto-cjk/tree/main/Serif).
3. From the project root, run `node cities/xian/quarter/bake.mjs /path/to/typefaces`. The script also regenerates the [asset record](MEDIA.json). Run `node test/xian-quarter.mjs` and inspect both approaches to the market. Each 320 × 180 cell pairs a horizontal fascia with a projecting sign turned sideways for packing.

北院门、西羊市、洒金桥、大皮院及化觉巷按底图街巷铺设。部分店名对应底图记录，商品、价格、门脸、悬挂招牌、货摊和人物活动为游戏演绎，不用于现实消费或导航。
