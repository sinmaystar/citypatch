# 牛车水 · 宝塔街的茶铺与街角

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

从地图搜索「花间茶集」可以直接到奶茶柜台。沿内廊向西走，经过书架可到印台，再从柱边回到礼盒台。也可以搜索「包装礼盒」「套印明信片」直接抵达。茶集在宝塔街、丁加奴街交会处，店外廊下还留有一座小桌。坐下可看对面厨房，低头看刚才的印片。

## 对照实景

在 2026-12-26 复核项目的 OSM 轮廓、公开户外照片和室内报道。图像只用于识别体量、位置、设施、材质与陈设，没有用照片作贴图。临街招牌、员工、价格、营业时间、手作订单、菜单、墙画和室内平面均含创作成分。游戏品牌为自拟的「花间茶集」。这里无品牌授权或经营合作，也不代表实际商家提供这些服务。

- 建筑轮廓来自 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)。按街面由西往东，四间店屋对应 [51 号](https://www.openstreetmap.org/way/172769435)、[49 号](https://www.openstreetmap.org/way/172769372)、[47 号](https://www.openstreetmap.org/way/172769347)、[45 号](https://www.openstreetmap.org/way/172769332)。本版地图的建筑序号依次为 142646、142638、142632、142626。转角观察点约为 1.28331° N、103.84443° E。
- 新加坡市区重建局的[第 51 号保育记录](https://www.ura.gov.sg/conservation/find-a-building/conservation-portal/ktay-00254/)与[第 47 号保育记录](https://www.ura.gov.sg/conservation/find-a-building/conservation-portal/ktay-00043/)用于交叉核对店屋位置。四间连用及茶饮、零售的组合参看[店铺名录](https://www.chagee.com.sg/sg/en/stores)和 [2025 年 10 月落成报道](https://www.timeout.com/singapore/news/chagees-new-concept-store-opens-in-a-chinatown-shophouse-with-murals-merchandise-and-cultural-workshops-103025)。
- 斜脊建筑、临街骑楼和木构檐廊参考 [Super Adrian Me 的实拍](https://www.superadrianme.com/food-and-beverage/chagee-pagoda-house-in-singapores-chinatown-offers-exclusive-merchandise-and-cultural-programming/)。檐下售卖空间、印花砖、茶器和藤椅参考 [Eatbook 室内照片](https://eatbook.sg/chagee-pagoda-house/)及[八视界的报道](https://vibes.8world.com/food/chagee-pagoda-house-2947461)。山墙的兰花、海鹰和明信片在 `cities/singapore/places/heritage/market-print.js` 中手绘。
- 对街采用露天用餐和三种模拟经营，布局参考 [Chinatown Seafood Restaurant](https://www.chope.co/singapore-restaurants/restaurant/chinatown-seafood-restaurant)。原貌馆一侧的地址、用途和沿街门脸参考 [Roots 名录](https://www.roots.gov.sg/places/places-landing/Places/museums/chinatown-heritage-centre)、[Little Day Out 照片](https://www.littledayout.com/chinatown-heritage-centre-a-journey-through-time/)。没有开放原貌馆内部。
- 手掌沿用 [Blender Studio Human Base Meshes 1.4.1，CC0](https://download.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.4.1.zip) 在本项目内已烘焙的扫描网格。见 [SG-PEOPLE.md](SG-PEOPLE.md)。木纹和石材使用游戏内通用纹理。

## 重建范围和动线

四间按公共轮廓建立约 20.48 × 14.91 米的本地坐标系。`cities/singapore/places/heritage/market-plan.js` 的 `M(u,h,v)` 将局部坐标投影到世界，原点为街角，u 沿宝塔街走向，v 指向店内。`M.at(X,Z)` 反算地面投影。`shopLots` 在分配通用店屋之前只保留这四个壳体的高处碰撞。下层用独立柜体、玻璃侧板、立柱和地坪恢复承重与阻挡。转角两面各有两对自动移门。西边的室外座在 3 米深的木檐廊下。公众可走进一层，上层只做外观。门跟随玩家和邻近访客，快速通过时另有距离保护。

`cities/singapore/art/sg-heritage/pagoda.py` 生成连通店屋、屋面、百叶窗、雨槽、水管、骑楼、横梁、灯、雨棚和单字立体招牌。Blender 四组共 38,264 个三角形。打包只需要 `pagoda.gz`，可重新编译后打开独立工程 `cities/singapore/art/sg-heritage/Pagoda-House.blend` 检查。玻璃、活动门、店内陈设与工作人员属于实时场景。邻街的空调箱只按模板相应面片过滤，另有一部分保留在服务侧或少量沿街房屋。若导出模板结构改变，索引检查会放弃过滤，避免删掉门窗。保留巴梭拉街与马士吉街双面牌号和原来的正背面逻辑。

```sh
blender -b -t 3 -P cities/singapore/art/sg-heritage/pagoda.py -- --bake --save
node test/sg-street-pagoda.mjs
```

|入口|世界坐标 X / Y / Z|朝向弧度|作用|
|---|---|---|---|
|花间茶集|−4171.85171 / 2.152 / −904.02133|−2.60421|萃茶、注水或奶、封杯|
|包装礼盒|−4181.40648 / 2.152 / −913.50965|−2.60421|按订单配罐、合盖、扎带|
|套印明信片|−4182.46874 / 2.152 / −908.20469|−2.60421|定横向、定纵向、压印、收片|
|廊下茶座|−4185.17076 / 2.116 / −915.72358|−1.03342|品茶、低头看桌面、翻阅已印图样|

E 进入，再按 E 退出。F 切换选择，空格、J 或左键操作，R 重新开始。触摸时点跟随工序变化的按钮。调制时要提早关阀，余流继续注入。礼盒需要按次序放两罐，选对丝带。印片横纵定位分别影响成品。三类各三种，首次单项 82 分起得 32 金币。印片留在相册位图中，可以在廊下桌面查看。`g.save.pagodaHouse` 保存分项最佳、已印图案和总完成次数。奖励上限 288 金币，不收取试制费用。茶饮完成后按量补少量体力。可随时离开，未完成订单不会扣款。对面厨师可对话，桌菜为观景陈设，餐饮恢复体力沿用旧餐厅入口。

## 复核

`test/sg-street-game.mjs` 在私有测试目录编译当前入口，不覆盖其他验收版本。浏览器时钟每步 1/60 秒。手作测试的桌面版向游戏发键，手机模拟器经真实 DOM 按钮点按和完整 HUD 截图。走拍版用游戏输入的 W 或归一化摇杆配合真实 look 处理，除初始落点外不直接改角色位置、相机或朝向。三条片均为第三人称，固定 2,700 个物理步，导出 675 帧，15 fps 播放对应 45 秒游戏时间。另保留 每段各 120 张连续 60 Hz 的门洞或室内转角画面。走拍 MP4 是世界和 HUD 合成，DOM 按钮另见手机截图。读回、编码及自动化会影响耗时，不据此推算真机帧率、输入延迟和触觉。

```sh
node test/sg-street-game.mjs pagoda-signed-day 1280 houseWalk=15 day
node test/sg-street-game.mjs pagoda-signed-night 392 houseWalkPhone=15 night
node test/sg-street-game.mjs pagoda-route-interior 1280 houseWalk=15 inside
node test/sg-street-game.mjs pagoda-signed-arrival 1440 featured=0 plugin-print-shop-tea-gifts plugin-print-shop-tea-bar plugin-print-shop-letterpress
node test/sg-street-game.mjs pagoda-signed-work 1920 house=0 gift nightBarRight pressFlip seat
node test/sg-street-game.mjs pagoda-signed-phone 393 housePhone=0 giftRight nightBarFlip press seat
node test/sg-street-game.mjs pagoda-signed-wide 852 housePhone=0 pressFlip barRight nightGift
```

- 第一轮直行时，第 47 号门洞正对骑楼柱脚。已把第二扇门移到原有立面跨内，重做门梁、门槛及感应范围。在第一次 45 秒回放约第 20.87 秒，西侧廊柱又遮住回头出店的视线。已移到门洞侧边并重烘焙。另用五条横向偏移路径各走四扇门，发现一组过长花槽蹭肩，已经缩短。
- `node test/sg-street-pagoda.mjs` 使用发布版 OSM 数据。门洞 2,180 处地坪和人体体积复查无阻挡，最低静态顶净空 2.954 米。这个数值仅含已登记的碰撞体，实际门叶与门梁由渲染和独立走拍检查。九项正确、九项错误和九项重复提交，验证 27 次完工、持久化及重复计分，另覆盖退出、打断、重置、相册和三类额外奖励封顶。
- 393 × 852 竖屏、852 × 392 横屏均通过，过程分数分别为 100 / 100 / 99 和 98 / 100 / 100，每次测试使用独立存档，三项各得 32 金币。测试在桌面 Chromium 的移动网页模拟上执行，未在实体手机、手柄和蓝牙音响上验证。

## 最终画面和误差

从街牌走到柜台（本地留档 `test/output/sg-street/pagoda-signed-day/index.html`）可本地打开，按同一物理时刻对照门牌修改前后的实机画面，观看三段走拍，按时刻定位到对应柜台。镜头总目录（本地留档 `test/output/sg-street/REVIEW.md`）另列了修整后的滨海堤坝内院。一楼与骑楼（本地留档 `test/output/sg-street/pagoda-signed-stills/_sheet.jpeg`）的原图为 1920 × 1080。地图功能实测第 99、100、101 个点的编号从 0 计，世界 XZ 偏差均为 0.000 米，脚下升降修正量 4 毫米，各自自动选中调茶、礼盒、压印。参看落点实机（本地留档 `test/output/sg-street/pagoda-signed-arrival/_sheet.jpeg`）和提示信息（本地留档 `test/output/sg-street/pagoda-signed-arrival/metrics.json`）。

白天和夜间的同一路线分别覆盖 140.06 米，均完成 20 个途经点，未发现连续 36 个游戏步无法前进、坠水或视角异常跃移。普通步行的相机有回弹，快速转向单步最高 0.53 米。在开门后穿过骑楼的 120 帧区间，按相邻帧平均亮度绝对差找到日间最显著的第 109 帧。检查附近帧（本地留档 `test/output/sg-street/pagoda-signed-day/transition.jpeg`）时可见近处廊柱快速向视野右侧退出。花池与廊柱已移开门前正中线。在这段连帧中没有发现重复开关或硬切。本轮未穷举不同人群、拥堵和雨雾组合。

店内近景复核发现萃取机蒸汽管的分段接头有裂隙，铜环与木柄交叠。现改为沿空间曲线连续放样，手柄与铜环共享同轴截面。桂花清茶加水后的透明度与两种乳茶分开处理。

## 从街牌走到柜台

第三人称录像复查时发现第 458 帧的商品标题和第 511 帧的奶茶操作矛盾。第 76 帧进入的 51 号只见店名，内侧货架牌也不能说明包装、套印的先后位置。现将柜台、四扇门、两块指路牌和四幅沿街匾额的关系记录在 `cities/singapore/places/heritage/market-plan.js`。到店时可以走以下路线。

- 从宝塔街正对店面看，45 号的橱窗陈列茶器。47 号入口的「鲜奶茶 · 取餐」后面是茶台。49 号悬挂整家店的「花间茶集」招牌。51 号入口的「茶礼 · 套印」内，先到礼盒台，再从礼盒台与柱子之间前往背墙印台。
- 走丁加奴街时，骑楼下两个绿牌对应两扇移门。靠街口进门找包装茶礼，靠单车进门找套印。转角柱面箭头同时指向街口的奶茶入口。骑楼底下和原有历史门牌都不被新设施遮住。
- 匾额的木质边框、刷金汉字和较小的英文字，以及柱面贴牌的尺寸与安装方式，参考[新加坡市区重建局的保育区招牌图例](https://www.ura.gov.sg/guidelines/conservation/signs-in-conservation-areas/)。游戏内新增的标记是原创导视。实店的业务分配、悬挂牌和通行路线不一定如此。水果摊陈列及托盘的物件种类参考[牛车水街市实景分类](https://commons.wikimedia.org/wiki/Category:Shops_in_Chinatown,_Singapore)，摊位和价格有创作成分。

第二轮走拍又找到两处难走的转角。礼盒台与承重柱之间原来只留 0.783 米。现有 1.163 米通道，收银机、近处小展架、投影和对应碰撞同步移动。后方座位旁的花盆也已移至书架夹缝。按实际 0.34 米半径和 1.77 米高度，九条轻微偏移路线共 1,818 次通道采样均无推离。门口的 2,180 次采样另计。`node test/sg-street-pagoda.mjs` 同时断言每扇门可到达的服务类型、两面箭头方向、门头中英文以及各现场交互提示。

### 第二轮同帧核对

- 第 76 帧（本地留档 `test/output/sg-street/pagoda-signed-day/day/frame0076.jpg`）进茶礼与套印入口。第 152 帧（本地留档 `test/output/sg-street/pagoda-signed-day/day/frame0152.jpg`）出现包装茶礼提示，左侧立柱的箭头可见。走丁加奴街时，第 252 帧（本地留档 `test/output/sg-street/pagoda-signed-day/day/frame0252.jpg`）对着套印侧门，第 292 帧（本地留档 `test/output/sg-street/pagoda-signed-day/day/frame0292.jpg`）靠近印台。
- 原第 458 帧（本地留档 `test/output/sg-street/pagoda-replay-day/day/frame0458.jpg`）对着写意南洋。修改后同帧（本地留档 `test/output/sg-street/pagoda-signed-day/day/frame0458.jpg`）能看清鲜奶茶与取餐，第 511 帧（本地留档 `test/output/sg-street/pagoda-signed-day/day/frame0511.jpg`）到达调制鲜奶茶操作点。其他角度可对照日间入口（本地留档 `test/output/sg-street/pagoda-signed-stills/fromBar2.png`）与夜间入口（本地留档 `test/output/sg-street/pagoda-signed-path/nightTeaGate.png`）。
- 加试穿行室内（本地留档 `test/output/sg-street/pagoda-route-interior/inside.mp4`），26 个目标均到达，全长 84.05 米。沿 51 号入口进店，在 10.78 秒、16.85 秒、28.12 秒依次到礼盒台、印台、茶台。三处之间没有传送或出店。离开时从 47 号返回宝塔街。行走记录（本地留档 `test/output/sg-street/pagoda-route-interior/metrics.json`）含每次转向、实际门扇开度、最近柜台和相机位移。第 1,210 至 1,329 个游戏步另保留完整连续 120 帧（本地留档 `test/output/sg-street/pagoda-route-interior/threshold.mp4`）。
- 昼间门洞、夜间门洞和室内货架的 60 Hz 连续帧按 FFmpeg `signalstats` 求亮度平面相邻帧绝对差的均值。零起算的峰值画面分别在第 109、55、53 帧，依次为 31.52、17.41、12.57。检查日间急转（本地留档 `test/output/sg-street/pagoda-signed-day/transition.jpeg`）、夜间进出（本地留档 `test/output/sg-street/pagoda-signed-night/transition.jpeg`）、擦过货架（本地留档 `test/output/sg-street/pagoda-route-interior/transition.jpeg`）周围的连续帧，画面中近柱、玻璃门和前景货架横移，未发现反复开闭或单帧消失。差值受对比度和运动影响，不能据此量化闪烁。极近处 NPC 的淡化仍能看见网点。
- 对照页使用相邻目录保存的实机视频和原帧，本身不打包进游戏。移动时请保留 `pagoda-replay-day`、`pagoda-signed-*` 以及 `pagoda-route-interior` 的相对位置。关联检查命令为 `node test/output/sg-street/pagoda-signed-day/check-page.mjs`。

若要独立复查，可解压宝塔街展示包（本地留档 `test/output/sg-street/CityPatch-Pagoda-Street.zip`）并打开根目录 `index.html`。压缩包内的 47 份本地资源包括前后帧、视频、对照图、订单和走拍记录，没有游戏可执行文件。根目录另附 `SHA256.txt` 完整性清单。
