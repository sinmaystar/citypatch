# 西安站和西安北站 · Station approaches

从西安北站站房向西看，雨棚外的股道逐渐汇入道岔群，继续延伸至高架引桥。列车往返于其中一段。换到贴近站台的视角，能看见碎石、混凝土枕、压板、钢轨和接触网。西安站用另一条到发线和九节编组。两座车站都只模拟一组往返的列车。发车、停靠和遇到玩家时的制动由游戏控制。

Look west from Xi’an North to see the rails fan out beyond the platform canopies. One eight-car train runs here. A separate nine-car train moves through Xi’an Station. The trains reverse within the modelled approaches, before the turnout ramp at Xi’an North and the tight change of direction at the east end of Xi’an Station. These are game movements with platform dwell and braking for the player. They do not reproduce an operating timetable.

## 还原依据 · Evidence

- [底图和授权](../sources/README.md)中的 OpenStreetMap 铁路折线决定位置、走向和分岔。道岔共用测绘线，尖轨、辙叉和信号联锁没有独立模拟。[中国铁路](https://m.thepaper.cn/newsDetail_forward_18991768)介绍北站站场与 34 站台，[站场航拍](https://k.sina.cn/article_7054730313_p1a47ea44900100lzps.html?subch=photo)供比较总体形态。
- [《铁路技术管理规程》第 40 条](https://source.nra.gov.cn/xxgk/gkml/ztjg/gfzd/bmgz/202206/t20220624_327439.shtml)以两股钢轨工作边间距定义直线轨距。模型以轨头内侧间距 1.435 米布置。轨头宽取 73 毫米，曲线加宽和不同钢轨型号从简。
- [西安北疏解 1 线资料](https://china-emu.cn/RailRoads/Line/?LineName=%E8%A5%BF%E5%AE%89%E5%8C%97%E7%96%8F%E8%A7%A31%E7%BA%BF)列为有砟轨道。模型的 2.6 米枕长、0.6 米间距借用[兰州至张掖三四线工程环评中的有砟轨道断面](https://sthj.gansu.gov.cn/sthj/c105990/202104/2eaaf7538a514b418ff327e5a152387d/files/a5be3397b4454bbbb17e89cde64dfdd6.pdf#page=45)。各股道实际道床、扣件制式、坡度、砟石颜色和污染程度没有逐处测量。

The rail centre lines follow the local OSM extract. The two working faces are 1.435 m apart. Sleeper dimensions and spacing use a published example of Chinese ballasted track on a different line. The station-specific profiles, ballast, rail heads, fittings and weathering are approximations. Turnout blades, frogs and interlocking are outside the simulation.

## 距离切换 · Streaming

The 512 m ground patches carry a continuous metric strip for each conventional track. The shader integrates the two rail heads and repeating sleepers over their pixel footprint. At a station, the ground retains a 16 m or finer sample interval under the approach while a nearby train can still be seen. This keeps the graded ground from covering the track. Farther out, the aerial sheet also records the lines.

The 256 m street tiles supply raised steel rails and bridge decks. At walking distance the same 64 m bins as the rail index add close detail, including the shoulder, rail foot and the shared sleeper model. The section offset follows distance along the original way so that tile boundaries do not reset sleeper spacing. Underground and elevated urban transit use [separate track geometry](../railway/README.md).

Run `node test/xian-trains.mjs`. The test compares the whole operating range against the rendered bed at intervals of at most 36 cm, checks the gauge and sleeper dimensions and exercises both trains at 20 and 60 Hz. Its millimetre errors quantify consistency within the game. They cannot establish survey accuracy.
