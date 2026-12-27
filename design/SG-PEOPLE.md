# 新加坡角色、动作和可驾驶载具

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

## 从街道到驾驶席

进入新加坡后默认便装。按 T 在慢步和跑步间切换，慢步约 1.53 米每秒，按住 Shift 冲刺。B 收起或取出装备。自行车、越野车和小艇可保留便装。摩托车和军事载具使用防护装备。

在鱼尾狮公园附近步行，靠近行人按 E 交谈。去宝塔街可以看见摊主理货、游客挑货、食客夹菜。受伤后在露天餐桌旁找到店员，8 金币可换一碗热汤，恢复最多 32 点体力。在勿洛码头，钓客会抬竿、转动摇臂，步行者会在狭窄处让路。沿新加坡河乘船，乘客会环顾两岸，船长的手跟随舵轮，坐姿跟随甲板的起伏。

在开阔地按 6、7、8、9 分别叫摩托车、自行车、选好的汽车和坦克。Shift 加 8 进入车库。到水边朝开阔的水面按 0 叫艇。走近后 E 上下车，W 和 S 前进倒车，A 和 D 转向，空格制动。快艇停稳后按 5 抛竿，用 E 收竿，再按一次 E 离艇。

## 参考与实现

### 人体、骑姿和动作

- [NASA 的人体测量资料](https://ntrs.nasa.gov/api/citations/20000032160/downloads/20000032160.pdf#page=27)和[全盔结构资料](https://www.shoei.com/user-manual/helmet/375-xsprpro.html)用于核对头宽、壳体侧面轮廓、前颌和镜片转轴。防护装备包含全盔，镜片按视角反射天空。手套、指节、袖口、背带扣、织物和飞行背包分别建模。握持装备时保留食指和掌根的体积。
- [新加坡体育局的骑行资料](https://www.sportsingapore.gov.sg/files/Sport%20Education/Sport%20Safety/Resources%20%26%20Useful%20Links/Safe_cycling_Web_version_2017.pdf#page=7)、[MotoGP 的倾身照片](https://www.motogp.com/en/news/2025/07/03/motogp-elbow-dragging-why-do-riders-touch-the-ground-with-their-elbows/753666)、[Triumph Scrambler](https://www.triumphmotorcycles.com/motorcycles/classic/bonneville-scrambler-900/specification)和[Trek District](https://www.trekbikes.com/gb/en_GB/bikes/hybrid-bikes/fitness-bikes/district/district-4-equipped/a/33497/)用于检查车架、车轮和人的相对尺度。握把在转向铰点下移动，外侧肩膀提前送出，手肘向下外张。骑车脚踝跟随曲柄，减速时上身抬起并前移。
- [GDC 上的 Ubisoft 动作衔接演讲](https://gdcvault.com/play/1023280/Motion-Matching-and-The-Road)和[Naughty Dog 的近战动作演讲](https://gdcvault.com/play/1021172/Unsynced-The-Last-of-Us)提供了观察动作连续性、角色间距离和触地时机的依据。游戏采用程序化关键帧和双段肢体逆解。步态按行进距离推进，蹲行降低骨盆、分开双膝，急停时支撑脚短暂保持原来的接地点。
- [《对马岛之魂》开发团队的近战设计文章](https://blog.playstation.com/2020/06/23/ghost-of-tsushima-mastering-the-katana/)和[《荣耀战魂》开发团队的系统说明](https://www.ubisoft.com/en-ca/game/for-honor/news-updates/66WvNXYWFKSpanlTv5rXBQ/testing-grounds-fight-system-improvements)用于检查出手信号、接触瞬间、格挡反馈和收势。近战期依次叠加预备、支撑、送肩、接触、回弹和恢复。格挡期间把护臂和刀口压到交点附近，局部火花与短暂停顿帮助辨认命中。动作修改保留了既有伤害和计时。
- [防护背心图示](https://www.cryeprecision.com/Resources/en/Manuals/CryePrecision-ARMC49-CAGE_Armor_Chassis%28Web%29.pdf#page=3)、[四旋翼外形参考](https://enterprise.dji.com/matrice-350-rtk/specs)、[新加坡装甲兵公开图片](https://www.army.gov.sg/our-forces/formations/armour/)和[新加坡钓鱼线轮资料](https://fish.shimano.com/en-SG/product/reels/spinning/a075f00003iili7qam.html)分别用于检查肩带、带载荷云台、履带和线轮转动时的轮廓。游戏装备、涂装和标记都为虚构。

### 在地人物

[市区重建局的步行空间设计资料](https://www.ura.gov.sg/-/media/Corporate/Resources/Publications/Books/UD-Guidebook-3_Connected-and-Inclusive-City_2024.pdf#page=59)、[乌节路照片](https://www.ura.gov.sg/land-planning/master-plan/master-plan-2025/regional-plans/central-area/diversifying-lifestyle-and-retail-belts/)、[牛车水店铺](https://chinatown.sg/shop/pssa-01/)、[街边餐厅](https://chinatown.sg/dine/chinatown-seafood-restaurant/)和[新加坡河游船船队](https://rivercruise.com.sg/fleet/)用于对照街面活动、服装、街边用餐与游船的座位关系。游戏中的角色和对话都是虚构的。

`cities/singapore/people/people.js` 在实际 OSM 步道上选路，排除建筑物、狭窄冲突点和已登记的设施，靠近车辆时结合车身有向矩形和预测位置调整速度。人行桥上降低人流密度。宝塔街的固定摊位和座椅由 `cities/singapore/people/people-market.js` 对齐到场景的局部坐标。河船上的人物随船体刚性移动，船舵和乘客坐姿的关节在甲板局部坐标中求解。

驳船码头和克拉码头的食客以餐桌中心为参考轮流说话，倾听的一方可以托腮、点头或把手搁到腿上。河边最多布置 20 位食客。

人群按服装合并渲染，每人 14 个骨骼矩阵和八组配色。眨眼和脸型变化借用未使用的颜色通道，阴影沿用角色渲染的骨骼。近景分配较高精度的脸、发型、服装与配饰，远景使用简化形体。街道和渡船可以共享同一批次。有限数量的面孔与发型会重复，高密人群没有完整的全身碰撞，极近距仍能看见关节变形和简化的手指。

### 朋友合照和海湾慢行

在鱼尾狮公园、克拉码头中央喷泉和宝塔街，靠近等着拍照的两位游客。按一次 E 打招呼，听完请求后再按 E 接过手机。C 取景，后退到地面提示附近，转动镜头或调节焦距，按 J 拍照。两个人从头到脚都要入镜，游客指定的地标也要保留。画面裁切、人物过小、距离过近、遮挡和取景方向都有具体的重拍提示。每组首次成功奖励 105 金币。拍摄记录由城市相册接收，重新拍摄可刷新个人最佳分数。任务没有倒计时，靠近后按 E 可以放下任务，上车或远离会清掉临时约定。

场景活动参考了[鱼尾狮公园](https://www.visitsingapore.com/content/visitsingapore/vi_vn/neighbourhood/featured-neighbourhood/marina-bay/merlion-park/)、[新加坡河](https://www.visitsingapore.com/neighbourhood/featured-neighbourhood/singapore-river/)和[牛车水](https://www.visitsingapore.com/neighbourhood/featured-neighbourhood/chinatown/)的游客动线。[市中心骑行动线](https://www.lta.gov.sg/content/ltagov/en/newsroom/2022/11/news-releases/ride_around_CBD_with_new_cycling_paths.html)与[国家公园局的遛狗资料](https://www.nparks.gov.sg/visit/activities/fun-dog)用于区分骑行者、慢跑者、牵犬人和靠岸休息的游客。居民、委托和评分条件由游戏设计。牵犬场景的狗在 Blender 中独立建模，形体参考[新加坡本地混种犬](https://www.timeout.com/singapore/things-to-do/singapore-specials-day-2024)，斜对侧步态参考[犬类小跑图解](https://www.akc.org/wp-content/uploads/2024/05/Samoyed-Illustrated-Standard.pdf#page=15)。四足跟随地形，牵绳接到手腕骨骼，急转弯时仍可见轻微脚滑。

首轮实机按键复测含主动接单、站得太近拍摄失败、向后走调整、拍照和读取已保存的缩略图。三组横屏分数分别为 93、97、95，468 × 884 预览为 92、97、94。测试页面的竖屏窗口不能替代手机实机。滨水四组活动录制共 344 帧。既定路线的相遇检查含 1,371 个采样位置，最少净距约 0.63 米。自动生成的普通步行者与这些路线相遇时仍可能出现短暂遮挡。位于前景的路人保持完整显示，避免固定夜景时受半透明概率影响。

### 如何验证动作和近景

- 横屏角色复查使用 `npm run verify -- launch actor-hd`、`node test/sg-people-production.mjs actor-hd`、`npm run verify -- cleanup actor-hd` 和 `npm run verify -- evidence actor-hd`。等待生产会话打印 `READY` 后再操作。脚本用键盘在鱼尾狮公园步行、靠近游客、应约、开长焦、退后取景和拍照，再下载原图并核对重载后的记录。检查 `test/output/verification/actor-hd/proof/faces/` 中的 1920 × 1080 原图、角色运动序列和操作记录。序列按实际浏览器帧捕获。负载变化会影响帧间隔、步行时长和挥手相位。
- 对照真人时，检查上眼睑外缘、随眼球弧度变窄的边缘、眉毛末端和从拇指根部绕向手腕的掌纹。从原图裁 1:1 局部，同时保留未裁图核对观察距离。步行和慢跑需要看连续落脚与对侧摆臂。对照[眼睑与虹膜实拍](https://commons.wikimedia.org/wiki/File:Human_eye_with_limbal_ring,_anterior_view.jpg)、[成年手掌实拍](https://commons.wikimedia.org/wiki/File:Normal_creases_adult.jpg)和[自然步行摆臂的实测](https://pmc.ncbi.nlm.nih.gov/articles/PMC2817299/)。
- [CMU 运动捕捉库](https://mocap.cs.cmu.edu/)和 [EntVista 清理后的 BVH](https://huggingface.co/datasets/EntVista/metrixel-cmu-mocap-clean)作为线下测量参照，遵循其[数据条款](https://huggingface.co/datasets/EntVista/metrixel-cmu-mocap-clean/blob/main/LICENSE.md)。The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
- `test/sg-people-reference.mjs` 用 Three.js 的 BVHLoader 读取 120 Hz 的样本，统一换算至 0.814 米腿长。`82_08` 第 1383 帧附近的一次步行周期约 160 帧，速度约 0.94 m/s，支撑期约 62%，骨盆起落 3 厘米。`38_03` 第 395 和 494 帧附近的两次跑步周期分别是 99 和 85 帧，约 2.36 m/s，支撑期分别约 31% 和 26%。这些是样本片段的估算，不能代表所有人的步态。游戏文件没有包含或播放外部动作轨道。
- [Naughty Dog 的足部定位](https://media.gdcvault.com/GDC%2B2021/Motion_Matching_In_TLOU2.pdf#page=45)和[《刺客信条》动作系统的生物力学演讲](https://www.gdcvault.com/play/1023316/Fitting-the-World-A-Biomechanical)用于研究落脚点和地形的关系。`src/models/actors/rig-gait.js` 按实际位移确定跨步进度。脚后跟落地后固定在世界坐标，重心越过脚掌后改用脚尖支撑，减速时分开释放两只脚。对斜坡、阶沿、桥面和水面附近的落点限制可达高度差。踝部、骨盆、肩胸和呼吸分开求解。
- [真人通勤服装对照](https://www.straitstimes.com/singapore/singapore-improves-in-oecd-ranking-of-adult-skills-but-atrophy-in-literacy-a-concern)与 Epic 的[眼睛与皮肤着色模型](https://dev.epicgames.com/documentation/en-us/unreal-engine/shading-models-in-unreal-engine)、[实时毛发资料](https://dev.epicgames.com/documentation/unreal-engine/hair-rendering-and-simulation-in-unreal-engine)用于检查高光、眼睑和毛发方向。近景有独立虹膜位置、眨眼、发束纹理与分指手掌。衬衫按自己的布面贴合口袋和挂绳，长袖从肩到袖口保持连续。地铁乘客以车厢地面和座垫为基准，近景用一根独立骨骼控制握杆，手腕与手肘分别求解。
- 近景、中景、远景分档并保留切换缓冲。61° 视角下，约 8.78 米内进入近景，超过 10.56 米改回中景。根据视角余切调整切换距离。地图跳转、长焦切换和无物理更新的拍照镜头，在画面提交前按实时机位再次判断。市场和船上人物中景范围略短。拥挤处的路人靠近镜头时整人渐隐。地铁乘客分批绘制，在 0 与 5 层都可见。
- 1280×720、Apple M5 Pro、Chrome ANGLE Metal，预热后测 36 帧，每帧包含逻辑、渲染和同步读回。宝塔街修改前后分别是 81 和 82 人，角色三角面数约从 48.5 万降至 33.2 万，中位耗时为 11.8 和 11.1 毫秒。河畔均为 25 人，从约 8.72 万面降至 4.83 万面，时间为 14.6 和 14.8 毫秒。期间城市本身也在迭代，整帧耗时仅用于发现明显回退。

补测时给镜头外的行人保留了 4.1 米投影余量，随后在渲染前剔除。沿用 36 帧方法，宝塔街提交的角色由 82 降至 56，角色三角面由 547,484 降至 312,562，整帧中位耗时由 12.6 毫秒降至 10.3 毫秒。鱼尾狮一带由 25 降至 11，角色三角面由 52,222 降至 29,542，整帧中位耗时由 17.6 毫秒降至 14.3 毫秒。场景和主机负载在变化，此处只能说明单机这轮抽测的差异。

驳船码头和克拉码头的近岸餐桌为对坐者生成相同的交谈节奏，双方轮流抬手、说话和倾听。店铺通过 `sg.visitors` 提供柜台地面位置、朝向和 `role: 'staff'`。人物与餐厅食客、地铁乘客和游船乘客共用骨骼和提交批次。工作人员原地理货，玩家从正面靠近时会回望。

### 便装、装备与步态

[新加坡通勤骑行采访](https://www.youtube.com/watch?v=6wLTrW10KrM)和[栗树自然公园的山地车、步行路线实景](https://www.straitstimes.com/singapore/environment/chestnut-nature-park-is-first-with-trails-for-mountain-biking-and-hiking)用于对照上身姿态与轻便衣着。[Epic 的实时发束技术介绍](https://www.unrealengine.com/tech-blog/an-early-look-at-next-generation-real-time-hair-and-fur?lang=en-US)用于比较轮廓、毛发方向和强光表现。主角便装包括针织领短袖、斜背包、腕表、长裤和带鞋带的越野跑鞋。肩背包随脚落地略微摆动，接缝处采用连续蒙皮，轮廓与服装以外的部件共用骨骼。腕部单独控制旋前角，骑车时手指沿约 38 毫米的把手闭合。

侧看慢跑者，初稿大腿最高抬到约 84°，接近坐姿。根据慢跑参照调整抬脚时机，使脚跟先移向臀部，再将膝盖送到前方。身材比例为 1、速度 2.83 米每秒的跑者，峰值现在约 38°。步行和冲刺分别设置不同的脚踝角度与腾空弧线。走下矮路缘时即使物理系统短时判为离地，踏步仍尽可能保持连贯。换武器时保存上一帧的双手和肩关节位置。收起装备、举竿、支撑长枪会分别过渡，射击与格挡仍优先响应玩家输入。

主角的面部细分模型保存在 `art/sg-people-profile.blend`。脚本对面部和颌骨做了局部变形，并烘焙了遮蔽和从头部内部射出的 96 × 34 个头皮半径。游戏用这些半径生成贴合头皮的发束，在相邻帧保留同一根发束的走向。近景有独立眼球、瞳孔与高光、眨眼、鼻唇和胡须明暗。衣装切换瞬间仍更换整套外观，极近处的衣领、后脑、屈肘和折叠手指会有简化与少量穿插。

### 演训场的视觉反馈

[Infinity Ward 的动画设计说明](https://blog.activision.com/ar/call-of-duty/2019-07/Modern-Warfare-Initial-Intel-Detailing-Advancements-in-Animation-and-Authenticity)用于研究瞄具、人员和装备在切换中的接触。[Battlefield 2042 更新说明](https://www.ea.com/games/battlefield/battlefield-2042/news/battlefield-2042-update-notes-7-1-0)用于区分镜头装饰和镜心位置。[World of Tanks 视角操作](https://worldoftanks.com/en/content/guide/newcomers-guide/game_controls/)和[游戏内读数说明](https://modernarmor.worldoftanks.com/support/en/products/wotx/article/34023/?redirect_lang=en)用于考虑视角切换时保留哪些装填和状态信息。镜片、火焰、动画和显示均为本作自行实现，沿用虚构的 17 号演训场与游戏数值。

- 长枪按 K 或右键进入镜内。Shift 屏息缩小呼吸摆动。镜筒、边缘暗影和镀膜反光有惯性，刻线的红点与画面中心重合。高画质沿用颜色缓冲的多级贴图，依据中心深度、画面半径和入镜进度收窄清晰范围。低画质保留镜框和读数，省略这一步景深处理。镜框放大标识为游戏档位。
- 枪托侧弯绕开头盔，枪托垫相对肩部固定。托举时先求解机匣，再按瞄具轴心求视点与头部，最后求解双臂。20、30、60、120 Hz 共 2,784 帧，覆盖站姿、半蹲和蹲姿的俯仰变化。在稳定瞄准阶段，求解后的双手锚点及眼点到瞄具轴线误差均小于 0.001 毫米，伸长最多的前臂为 2.33%。这里测量虚拟骨骼点，不能据此推断每根手指与衣袖均未穿插。
- 炮手视角有方位、距离、速度、装填和剩余中继站读数。炮管快速回缩、液压回位与车体摆动分别计算，履带留在地面。枪焰在枪管局部空间的包围盒内积分，枪口和爆炸照亮周围物体，镜内只留边缘闪光，避免覆盖目标。抛壳时机与机匣和枪机一致。
- 实机连续帧检查涵盖 431 帧突入、屏息、命中、退镜、上车、炮手镜、射击和复位。另检查窄屏 468 × 884、关闭抖动、快速反复开镜与跨地点跳转。回放发现驾驶员头盔曾在退镜首帧遮挡炮手画面，已按退出进度改变机位高度。影像检查包括 1920 × 1080 高清画面和侧面测试机位。浏览器窄屏不代表真机触控或功耗测试。

### 机身、座舱与驾驶员

[新加坡航展](https://www.mindef.gov.sg/news-and-events/latest-releases/31jan26-nr/)及[航展图库](https://www.singaporeairshow.com/media/gallery)、[座舱显示器](https://gdmissionsystems.com/articles/2022/05/26/featured-story-inside-the-nerve-center-of-the-fa-18-super-hornet)、[起落架实拍](https://www.af.mil/News/Photos/igphoto/2000635383/)与[飞行面罩](https://www.misawa.af.mil/News/Photos/igphoto/2001829560/)用于检查机身表面、座椅、显示器、轮胎和面罩的关系。红隼 07、蝠鲼 21、红隼 12 仍是虚构飞机。共同座舱源文件在 `plugins/flight/models/sg-people-jet.blend`。Blender 中的导轨、座椅、控制台、边框与仪表经过倒角、法线和遮蔽烘焙。第一视角使用独立的舱盖框、遮光板和指示器，仪表状态跟随速度、高度、坡度和推力变化。驾驶员的手腕、脚踝跟随机内控制点，面罩连接可弯曲气管。

起落架包含减震、偏转的叉架、收轮关节与胎侧滚动。先前红隼主轮收起时会交错，已改变收轮顺序和转轴。控制台在远景隐藏，近景的动态显示屏受刷新频率限制。E 上下机和跨越车座时，角色先向入口移动，再折腿进入，离开时在载具局部空间过渡至地面。C 切换机内、机外镜头。快速换机和地图跳转会重置过渡。三架飞机的甲板起飞、飞行、返航降落，以及新加坡 V 调度、L 降落、E 离机和重新登机都经过实机复查。20、30、60、120 Hz 的座舱测试检查手脚定位、头盔与舱罩的间距及轮胎运动，仅用于发现明显穿插。

### 车身和艇壳

| 对照 | 设计选择 |
| --- | --- |
| [双门短轴越野车尺寸表](https://www.media.stellantis.com/uploads/em/2019/JEEP/Schede-Tecniche/Wrangler-ENG/190528_Jeep_Rubicon-22-Diesel-2Doors_ENG.pdf#page=2)和[新加坡陆交局车牌配色示例](https://onemotoring.lta.gov.sg/content/dam/onemotoring/pdf/Circulars%20to%20ESAs/2026/Circular%20-%20eDay%20Licence%20and%20Removal%20of%20Red%20Plates%20and%20Sealing%20Requirements.pdf#page=1) | 原创 Strait 短轴右舵车沿用原游戏 2.494 米轴距，配敞篷防滚架、轮眉、越野胎、前白后黄的虚构号牌。四个轮胎分别采样地面，车身的俯仰、回弹和转向侧倾独立求解。 |
| [新加坡沿岸租船实拍](https://www.bearboat.co/)、[中控台小艇配置及照片](https://grn-www.bostonwhaler.com/content/dam/boston-whaler/technical/spec-sheets/my26/bw_190montauk_my26_specsheet.pdf#page=1)和[新加坡海事及港务管理局休闲艇资料](https://www.mpa.gov.sg/singapore-registry-of-ships/register-with-srs/type-of-registrations/registration-of-pleasure-craft) | 原创 Reef 18 的模制船壳长约 5 米，最大宽约 2.35 米。保留原游戏双舷外机，采用白色舷边、蓝色船壳、低风挡、系船柱、海图显示器、木甲板和虚构 SZ 标识。船首、船尾、两舷和中心分别采样海面。提速时船首抬升，转弯时内倾，舷外机和方向盘同步转动。 |

车身、座舱、艇壳和舷外机的控制网格与可编辑修饰器保存在 `art/sg-people-motors.blend`。构建脚本使用 Blender 的倒角、加权法线和环境遮蔽，导出到 `art/sg-people-motors.js`。运行时载入量化的顶点和索引，玻璃、橡胶、皮革、金属、清漆及灯具各自采用不同的反射和粗糙度。号牌、仪表、胎侧字样用本地画布绘制。仪表指针随速度或加速度变化，小屏幕里的路线和航图是美术图案。

驾驶员骨盆贴住座垫，两手随转动的方向盘求解，肩胸和头部对加速、制动、横向负载分别响应。船上钓鱼时双手改握钓竿。原来载具的上下车和碰撞范围不变，悬架和波浪是视觉近似。自行车、摩托车、坦克和小艇有上下车过渡动作。35 款乘用车均可从左右前门上下车。角色等门后缘让开，外脚踏稳，扶住内把手再转入座椅。由左侧上车时会在乘客座落脚，然后抬腿越过中央扶手。镜头在角色经过门框之前先绕向落脚侧。测试方法和代理碰撞范围见[车型库](SG-CARS.md)。

## 资产来源与复查

面部数据 `art/sg-people-head.js` 来自 Blender Studio 的 [Human Base Meshes](https://www.blender.org/download/demo-files/)，[原始 1.4.1 压缩包](https://download.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.4.1.zip)，按 CC0 提供。由 `test/sg-people-head.py` 保留成年写实男、女头部和写实手掌，将面部和掌部简化并烘焙遮蔽，不包含原始人物身体、纹理、动画或外部照片。其他新增角色、装备和车船造型为项目自制，参考图没有随游戏分发。

在项目根目录运行。截图位于 `test/output/sg-people/` 和 `test/output/sg-hunt/` 对应名称目录。预览台采用固定光照，实机脚本另外构建独立测试页并操作键盘、返回值及存档。

```sh
npm run test:plugin -- combat
node --test test/{parking,sg-people-rig}.mjs
node test/sg-people.mjs 28
node test/sg-hunt-play.mjs visitors 1280 socialStroll
node test/sg-hunt-play.mjs vertical 768 socialPhone
node test/sg-hunt-play.mjs loops 702 socialRun
node test/sg-hunt-play.mjs route 702 socialTrack
blender --factory-startup -b --disable-autoexec -P test/sg-people-special.py
node test/sg-people-gait.mjs
node test/sg-people-transfer.mjs
node test/sg-people-airframe.mjs
node test/sg-people-optical.mjs
node test/sg-hunt-play.mjs sight 1920 sights
node test/sg-hunt-play.mjs recoil 1920 sightSide
node test/sg-hunt-play.mjs burst 1920 sightAction
node test/sg-hunt-play.mjs angles 1370 sightAngles
node test/sg-hunt-play.mjs settle 1024 sightMotion
node test/sg-hunt-play.mjs rapid 946 sightRapid
node test/sg-hunt-play.mjs narrow 882 sightMobile
node test/sg-hunt-play.mjs reduced 849 sightLow
node test/sg-hunt-play.mjs snap 1200 sightSnap
node test/sg-people-stage.mjs casual walker 1024
node test/sg-people-stage.mjs jets aircraft 1024
node test/sg-people-stage.mjs jetsMotion airframes 400
node test/sg-hunt-play.mjs field 1088 fieldRun
node test/sg-hunt-play.mjs flights 1920 jets
node test/sg-hunt-play.mjs eye 640 cockpitMotion
node test/sg-hunt-play.mjs seats 640 crossMotion
node test/sg-hunt-play.mjs merlion 800 runner
node test/sg-hunt-play.mjs closeup 1100 cityDetail
node test/sg-hunt-play.mjs switch 640 cityMotion
node test/sg-hunt-play.mjs arrival 1440 instant
node test/sg-hunt-play.mjs riverside 1280 riverSeats
node test/sg-people-stride.mjs all
node test/sg-people-stage.mjs peopleMRT rail 640
node test/sg-people-stage.mjs peopleBlink eyes 512
node test/sg-people-stage.mjs peopleMotion walkers 384
node test/sg-hunt-play.mjs street-foot 1920 streetPlay
node test/sg-hunt-play.mjs street-cost 1280 cityBench
node test/sg-people-market.mjs 107
node test/sg-people-traffic.mjs 64 60
node test/sg-people-stage.mjs gear hero 1024
node test/sg-people-stage.mjs motors coach 1024
node test/sg-people-stage.mjs peopleFerry deck 768
node test/sg-people-stage.mjs motorMotion suspension 384
node test/sg-hunt-play.mjs street 1440 people
node test/sg-hunt-play.mjs pagoda 1440 market
node test/sg-hunt-play.mjs river 1440 ferry
node test/sg-hunt-play.mjs chase 1920 motors
node test/sg-hunt-play.mjs sparring 1440 duel
blender --factory-startup -b --disable-autoexec -P test/sg-people-motors.py
blender --factory-startup -b --disable-autoexec -P test/sg-people-jet.py
blender --factory-startup -b --disable-autoexec PATH/human_base_meshes_bundle.blend -P test/sg-people-profile.py
```

本轮检查覆盖九处街景的 297,360 个行人帧和宝塔街 218,280 个角色帧。交通检查另在 20、30、60 Hz 运行，十个地点各 64 秒，合计 1,612,160 个角色帧。测试没有发现行人中心进入车辆有向包围矩形外扩 0.196 米的范围。另在乌节路、克拉码头、滨海湾金融中心和宝塔街运行蹲行、冲刺与急停，在相邻帧同一鞋跟或脚尖连续贴地时测量 233 组坐标，最大水平滑动低于 0.001 毫米。此项不统计换脚、腾空或脚掌滚动过程。四种可驾驶载具分别按 20、30、60、120 Hz 检查双手与脚踝接触点。打满方向时摩托车外侧前臂的最大伸长由约 17.6% 降至 5.8%。格斗验收在隔离页面加入对手，检查格挡、闪避、拳击与刀击反击、停顿和伤害。游船的近景机位用于检查座垫、驾驶台和栏杆位置。车辆实机检查从富丽敦路和勿洛码头靠近车辆开始，实际完成加速转向、制动、下车、重登、倒车和艇上抛竿。

没有逐条检查新加坡全岛的人行道，也没有在移动设备上测量持续帧率。局部路网断裂、临时遮挡和场景简化仍会影响人群表现。车船的轮胎附着、发动机、尾流和水面受力都不属于工程仿真。
## 酒店和街道近景复查

[莱佛士酒店的官方下午茶说明](https://www.raffles.com/singapore/dining/the-grand-lobby/)给出了茶席时间和着装建议。门童和接待员的衣饰参考[酒店制服介绍](https://x.com/raffleshotels/status/1261243929980276736)和[酒店故事](https://www.raffles.com/singapore/whats-on/the-raffles-stories/)中的实拍。旅客、茶客、服务生和门童均为虚构人物。游戏中的座位数量、制服纹样、客流和停留时间有简化。

大厅有独立的门童、登记台、穿堂访客和两条托盘送茶动线。茶客之间会轮流看向对方、举杯和说话。托盘在手臂转向之后保持水平，茶杯的位置与瓷质把手的实际半径相连。给玩家保留的四个茶席及正面视角始终空出。关门后只保留少数工作人员。

复核脚本 `node test/sg-people-silver.mjs` 检查 1,300 帧手掌、杯把与托盘接触。当前测得的最大掌面穿透约 1.9 毫米。用 `node test/sg-hunt-play.mjs Hotel 1856 lobby` 走完四组入座、斟茶、离场操作。另用 `lobbyMotion` 连续检查端托盘和举杯。正常放大视角下仍可看见表情和手指是预设动作。

### 装备和皮肤

角色上衣和裤子按关节连续蒙皮。随身小包的肩带绕过锁骨，表扣和表带等细小物件按近景绘制。手臂的静脉、骨性隆起和 32 点腕部接缝随肘部旋转。方向盘、刹车握把、步行、篮球和游泳各有不同手型。角色面部叠加经程序生成的毛孔、胡茬和眉毛细节，眼睑、下巴和眼球按呼吸、视线与运动强度轻微变化。

皮肤和头发参考 [Digital Humans](https://dev.epicgames.com/documentation/en-us/unreal-engine/digital-humans?application_version=4.27)、[皮肤着色模型](https://dev.epicgames.com/documentation/unreal-engine/shading-models-in-unreal-engine?lang=en-US)及新加坡[理发店](https://atatcutz.com.sg/index.html)与[实拍造型](https://platinumcutz.sg/barbers/nawaz-clarke-quay-barber-singapore)。游戏采用实时近似材质和固定骨骼，不具备逐根发丝、皮下体积散射或布料动力学。

重烘焙时按 `art/sg-people-grip.py` 文件顶部的方法，用匹配的参数运行 Node 建模输入和 Blender 脚本。`--brake-grip`、`--relaxed`、`--basketball`、`--swim` 分别生成刹车、放松、托球和泳姿的手掌。泳池里使用深蓝色贴身泳衣和泳裤，脚趾到小腿使用 Blender Studio CC0 人体底模的连续网格。该网格通过 `art/sg-people-swim.py` 从与上述头像一致的 Blender Human Base Meshes v1.4.1 提取。普通海面落水时保留原装备。

### 地面和避让

宝塔街地坪和地铁入口的触碰表面跟随可见甲板。城市步行慢速模式、刹车刹把、装备切换及近镜头眨眼均单独做过连续帧抽查。入口测试 `node test/sg-people-entry.mjs` 检查 301 个室外入口，未发现相邻站口甲板彼此重叠。26 条向前延伸四米的采样线触及附近建筑，故自动进出点仍需结合建筑碰撞筛选。在测试的 20 处地面和站口中，慢步时最大的可见脚掌下陷约 4 毫米。没有逐帧检查每一处入口。

行人用载具注册的地面碰撞体检查实际宽度、长度和各段高度。驾驶姿态与碰撞体共用一个位置向量，转弯预测使用后轴偏移和瞬时偏航角速度。行人先减速等候，已在路径内时才侧移。选取位置会避开临近车辆、建筑、陡坡和其余路人。水上碰撞体不占用步行通道。急转、无法预见的重新调头、窄到无法退让的死角仍有可能发生穿插。

```sh
node test/sg-people-clearance.mjs
node test/sg-people-traffic.mjs
node test/sg-hunt-play.mjs HotelApproach 1216 pedestrianValetFleet
node test/sg-hunt-play.mjs Ground 1112 footing
node test/sg-hunt-play.mjs Fingers 1144 dressMotion
```

单车压力测试共 3,264 条路径，包含四个时间步长、六种车身、正反行驶、横穿及单侧有墙的退让。一共 1,082,424 帧，最小行人中心到车身边界距离约 0.62 米。同一测试在鱼尾狮步行线上对比了地面碰撞体、改名后的同一碰撞体、水上碰撞体及无碰撞体。改名后行人轨迹相同，后两者没有触发地面避让。莱佛士酒店真实游戏回归使用车库呼车和常规方向、速度输入。Altis、E200、Alphard 都到达终点且没有碰撞计数，三者最小间距约 0.83 米。测试测量的是整车有向矩形与行人中心的平面距离，对举起的手臂或突出装饰件没有单独检测。

### 南海滩大道

[项目方的南海滩大道介绍](https://southbeach.sg/business/south-beach-avenue/)和[到达指南](https://southbeach.sg/getting-here/)用于核对滨海中心站 F 出口、雨棚和露天餐桌的关系。雨棚下设置四条采样步行线。购物袋悬在手掌下，腕部向前时保留提袋的重力方向。游客、办公人群和三组等候中的同伴有不同步速。夜间人数减少，深夜只保留稀疏通勤者。靠近这些路人可以主动问路。人流数量与对话是场景设计。

`node test/sg-people-aisles.mjs --strict` 覆盖三种步长，每种持续 710 秒，最小行人中心间距约 81 厘米。实机 `node test/sg-hunt-play.mjs SouthBeach 1456 avenue` 另核对约 7,320 帧接地、立柱、转弯和等候。五种横向偏移逐条采样，没有遮挡或楼板高度跳变。测试不保证随机生成的其他路人永远不会从相同位置经过。


### 路口行人、接地与阵雨

过街行为参考[新加坡警察部队的行人提示](https://www.police.gov.sg/knowledge-hub/traffic/road-safety-tips/road-safety-tips-for-pedestrians)及[陆交局的步行交通评估附录](https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Street_Work_Proposals/Guidelines/Addendum_to_2017_TIA_Guidelines_for_Developers-Jan2020.pdf#page=10)。角色先在路缘等候，在行人绿灯常亮且按步速有余量时才出发。绿灯闪烁后只允许已经迈步的人继续过街。游戏将路口简化为 32 秒循环，各处时长与真人流量均为模拟。

每条过街线先检查道路两侧可站立的地面和障碍物。对侧人行灯、等候点和斑马线都存在才生成过街队伍。小型安全岛放不下两股队伍时只保留其中一股。角色除了身体下的大块软阴影，脚底另有一对随落脚、滚动和蹬地变化的贴地阴影。雨具参考[乌节路交叉口雨天照片](https://sg.style.yahoo.com/orchard-road-shibuya-crossing-lost-022137574.html)。遮雨检测复用雨深度图，降雨且附近有行人时，最多每 0.214 秒异步读取一行 32 像素。遇到遮棚即收伞，须连续测到开阔天空才再次撑伞。伞顶不会写入雨深度图。伞柄、伞骨与伞面跟随手腕，收束时手腕往前伸，避免半收的伞面碰到头。人多时靠倾斜和错开伞顶给对方让路，极近的伞沿仍可能重合。

```sh
node test/sg-people-crossings.mjs --strict --sweep
node test/sg-people-umbrella.mjs --strict
node test/sg-hunt-play.mjs Orchard 1456 signalFlowStrict
node test/sg-hunt-play.mjs OrchardRain 1456 rainWalkCoverStrict
```

13 个路口分别以 17、30、60 Hz 运行。一次固定起点的 639,860 个行人帧里有 542 次出发、521 次抵达，结束时另有 21 次尚在路面。没有检测到红灯起步、过时未抵达、掉头和站位重叠。最小行人中心距离约 61 厘米。雨具测试另在乌节路实机检查干燥、起雨、满开、过街和收伞，再把同一名角色放到南海滩大道的雨棚下，验证图形管线确实读到了屋顶。实机录制与人数统计是两个独立的测试。

### 主角与双侧车门的高清复查

使用[短发实拍](https://therighthairstyles.com/haircuts-for-men-with-straight-hair/)对照前额、短鬓角和后颈的长度变化。按照头模的实际半径，发束沿极角插值，避免跨过耳前收口时产生锯齿。167 组短碎发打破额角生硬的边线。跑步时上臂带动前臂，手指绕掌指关节向内收，手腕和肘部的连接位置不变。车门打开时肩背小包随躯干转动，靠到椅背之前压平。背包的收纳是动画简化。

[生成步骤](SG-CARS.md#verification)包含三种复查。浏览器用角色自身的皮肤着色生成圆柱展开，再把关节变形后的网格、材质号和车门角度送入 Blender。Cycles 用独立摄影棚布光，眼睛和细发材质以相同色调近似。它可用于放大检查几何、肩宽、动作轮廓和抓握位置，完整天气、行车屏、镜子和交通互动仍以实机为准。


### 图书馆两层与展厅访客

底层穿行路线、电梯和展览相互独立。位置参考了[国家图书馆无障碍路线图](https://www.nlb.gov.sg/main/main/-/media/NLBMedia/Documents/Visit-Us/Libraries/CLL/Central-Public-Library-Wheel-Chair-Route-MRT-File.pdf#page=6)与[亚洲童书节场地图](https://afcc.com.sg/assets/2024/programme-lowres.pdf#page=100)。游戏把楼上的展厅设为可随时参观，展品组合、手册和接待词都是虚构内容。实际入场取决于馆方安排。

底层 6 位读者使用 4 条相互穿插的通路。在缓角汇入相邻通道前，先让靠近交叉点的读者通过，等鞋跟离开共用区域再继续。16 层有 1 位带着展览册的读者和 4 位驻足访客与接待人员。书芯、封面、手指和翻起的单页共同使用两个道具关节，和双臂分开求解。两层各留出电梯外 3.83 米的操作区。

`node test/sg-hunt-play.mjs Library 1476 libraryMotionStrict` 验证 7 号电梯上下、桌前问候、开合手册与夜间离场。两层各 8,333 步检查楼板与半径 34.9 厘米的墙体碰撞。在这次固定种子测试里，最低净中心间距为 76.4 厘米，移动中的读者单次驻足最长 4.44 秒。另外采集 75 张 30 fps 连续画面看读者低头与手册的衔接。


### 滨海湾看台与扶梯

[金沙的水幕介绍](https://www.marinabaysands.com/attractions/spectra.html)展示海湾、喷水、投影、岸边观众以及每场 15 分钟的安排。本作的喷泉编排与人物动作均为原创，每天 20、21、22 时各有一场，现实场次请以官网为准。23 组观众共用行人骨骼和服装批次，依据木栈道弧度定位，留出两条楼梯和中央拍摄通道。朋友之间有交谈、指向舞台、举手机、转头和鼓掌动作。游客手机上的极小预览借用投影颜色与节拍，画面中的水柱是简化的图形。玩家自己按快门仍由原相机和相册保存现场画面。

- `node test/sg-hunt-play.mjs Audience 1496 plazaMotionStrict` 按 E 等候亮灯，从两个入口各实走 61 帧，检查平台高度、栏杆间距和镜头朝向。复查不同场次、手机前后和连续 37 帧掌声。固定时刻白天 13 人、演出 41 人、凌晨 0 人，这些人数限于下层专门布置的观演者。
- `node test/sg-people-treads.mjs --strict` 跨 24、60 和 120 Hz，在星耀樟宜两组扶梯上模拟上下行。鞋跟和脚尖跟随踏板中心，自主步行按相对踏板的速度计算。36 次不同起始相位共有 58,752 帧。面对行进方向站稳约 1.14 秒后，采样点到踏板中心线最大 14.7 厘米，半踏板宽 17.8 厘米。这个测试不覆盖在运行的扶梯上快速反向、侧身或在扶手上跳跃。


### 克兰芝的双指放花动作

手腕、袖口和手指几何专为这个第一人称动作制作。拇指与食指腹夹住花梗，其他三指自然蜷曲，姿态参考了[手外科资料中的捏握示意图](https://issh.org/assets/pdf/monthly_updates/Grip_Strenght_Evaluation_In_Hand_Suregry.pdf#page=3)。上臂和前臂跟随腕部，袖口保留包边。花放定后，拇指、食指先后松开，再退手。皮肤微纹和石面接触阴影在游戏中计算。

`node test/sg-hunt-play.mjs TributeMotion 1648 tributeMotionStrict` 记录 110 个连续渲染帧，检查献花、离开和返回交互。按手指腹包络与花梗四段的最近距离估算，捏紧时两处接触压入约 0.25 和 0.28 毫米。指尖与手腕均未穿入石板，最低采样点离石面约 26.6 毫米。

### 行人近景、衣料和步伐

- 近景发型沿三种基础头形采样。 `node test/sg-people-scalp.mjs` 从头部几何预计算每个头围 96 个方向、34 个高度的头皮半径，装配短发、短齐发、长马尾时用发丝的真实起点。后束受重力、步伐和转头牵动。[Epic 的 Groom 工具](https://dev.epicgames.com/documentation/metahuman/mh-groom-tools?lang=en-US)和[睫毛工具说明](https://dev.epicgames.com/documentation/metahuman/teeth-and-eyelash-material-tools)提供发束和眼缘的制作参考。未使用其角色或纹理。
- 眼皮沿眼球弧度合拢，眉尾、高光和眼袋跟随头部局部坐标。颈部延续头模边界，逐圈增加锁骨权重。行人可重复使用头脸、手掌和鞋履的静态几何片段，再按衣着合批。脸型和发型仍有限，大量人同框会有重复。
- 鞋子参考 [ASICS 跑鞋结构](https://www.asics.com/sg/en-sg/gel-nimbus-27/p/1011B958-006.html)与 [Crockett & Jones Hallam](https://www.crockettandjones.com/collections/hallam)。分别为跑鞋、便鞋、牛津鞋制作鞋头、鞋带、分层外底和鞋面，保留脚跟及前掌支点。衬衫的开口和翻领、袖山接缝、背带随衣料曲面变化。
- 重新比对前述 CMU 步行和绕圈慢跑样本。慢走阶段减少支撑膝弯曲，延后离地和钟摆过中点。慢跑时手离开腰包纵向范围后才向内收。服务员会按托盘空间的拇指和食指掌指关节位置微调手臂，跟随步态时仍托住盘底。

本轮复测方法和边界如下。

| 命令或输出 | 验证内容 |
|---|---|
| `node test/sg-people-stance.mjs --strict` | 0.94 m/s 步行膝弯约 7.9–52.6°，上臂前后摆幅约 37.7°。2.36 m/s 慢跑肘弯约 81–87°。这是合成步态的实测值。 |
| `node test/sg-people-soles.mjs --strict` | 11,040 个采样姿态覆盖平地与两种坡度，在预测接地时以实际鞋底顶点核对。没有模拟鞋底压缩和碎石。 |
| `node test/sg-people-armspace.mjs --strict` | 五个角色、各五种节奏、五档速度、每步 79 相位，每手 721 点。最小间距 6.5 毫米。以衣服截面包络与跑步腰包为参照，尚未逐三角面检查所有服装。 |
| `node test/sg-people-silver.mjs` | 两个端茶服务员和两个喝茶访客各 325 帧。手掌与盘面估算最大重叠约 0.25 毫米，杯把与手指接触偏差小于 2 毫米。 |
| `node test/sg-hunt-play.mjs PostcardFinal 1820 socialStroll` | 鱼尾狮、克拉码头、宝塔街三次主动接单、构图、拍摄、保存与反馈。核对三项得分、照片和地点记录。 |
| `node test/sg-hunt-play.mjs BanksC 1536 streetTurnOnlyStrict bank19,-4104,-1603,1.39,.056 orch5,-5936,-3491,1.93,.127 bay3,-3005,-599,-1.44,.343` | 从河岸、乌节路树荫和滨海湾金融中心街区落脚，连续按前进键 139 帧。记录相机距离、角色可见性和实际位移。 |


### 百胜楼书廊

参照商会[旧书店介绍](https://www.brasbasahcomplex.com/shop/evernew-book-store/)与实地店铺布局，书廊增加七名顾客，两名沿横廊错身，一名自中庭进入，两名熟人在书摊旁交谈。还有一人查看外侧旧书架，另一人在里侧读书，可以靠近按 E 聊天。店内访客站在阅读台右侧，入口和中间的通道留给玩家。09:30–21:00 是游戏中访客活动的时间窗，不代表现实店铺的营业时间。

`node test/sg-hunt-play.mjs BookshopB 1632 booksStrict` 检验地坪、读者站位、书桌和通廊，与 7 名角色中的目标互动。24 和 60 Hz 分别推进 169 秒，共 14,196 帧。移动者到同场顾客的最小水平中心距约 1.26 米。夜间清空访客。 `booksMotionStrict` 额外检查两位交谈者的说话、摆手、点头和轮流回应。

`node test/sg-people-stage.mjs peopleBench CloseCrowd 900` 只测隔离的五名近景人物，固定镜头，900 方像素。某次 Apple M5 Pro 上 ANGLE Metal 计时的 48 帧中位数，含一次像素回读从 3.4 毫秒到 3.7 毫秒。主通道与阴影合计提交的三角面从 239,066 增至 364,604。CPU 预缓存了同体型的脸、手掌和鞋。机器也在执行其他渲染工作，此数据不代表整城或移动端帧率。


### 樟宜机场酒店前台与星耀餐档

[酒店官方相册](https://www.crowneplaza.com/hotels/gb/en/singapore/sincp/hoteldetail)与[前台实景](https://digital.ihg.com/is/image/ihg/crowne-plaza-singapore-5571022103-3x2)可见深色和莓红色制服、金属胸牌与木质立面。前台两人各自操作键盘，偶尔抬头看向来宾。左侧有一位等待办理入住的旅客，右手握住拉杆箱。靠墙另有两位坐在软垫边沿，脚跟略微抬起。衣着与肢体动作由游戏设计，人物均为虚构。星耀底层餐档的两位师傅面向长柜，左手靠近餐盘边缘，右手往返于主盘与配料碟。盘中食物不会实时增减。

前台、候客区与餐档共七人复用机场的人物动画与材质。拉杆箱右手单独使用握把骨骼，前臂伸向拉杆，手指沿握把轴包住拉杆。机场和建筑入口的 E 交互保持原样。

- `node test/sg-people-inn.mjs --strict` 用四套实际手掌的蒙皮顶点测量，每只手 1,080 个时刻，检查腕部连续性、按键范围、鼠标、盘沿和配料碟。
- `node test/sg-hunt-play.mjs InnC 1440 innMotionStrict` 沿大堂通路每隔约十厘米检测地面阻挡，核对五名旅客及接待员不抢附近互动。两间餐档各有一位师傅。连续渲染 84 帧键盘与 74 帧摆盘动作。
- `node test/sg-people-optics.mjs` 检查驱动手部与脸部的阴影滤波，确认在光源贴图每个像素边界衔接，不受相机像素坐标的旋转噪声影响。


### 离岛中心十几公里时的五官和键盘动作

机场坐标离图原点较远。将路人模型矩阵的原点移到镜头周围 96 米网格后，原来头部特写中眉尾被额头盖掉的情况消失。位移、阴影、遮雨和透明覆盖仍采用同一世界坐标。按 180 次摆放抽样，误差从直接传入全局位置时的最大 185.6 微米降到 1.72 微米，另有镜头过边界和地铁图层测试。可执行 `node test/sg-people-rebase.mjs`、`node test/sg-people-brow.mjs --strict` 复核骨架投影和眉弓贴合。局部变换误差只代表矩阵运算精度，不表示画面的物理测量精度。

参考 [StatPearls 外耳图解](https://www.ncbi.nlm.nih.gov/sites/books/NBK470359/)及[成人耳软骨褶皱示意图](https://anatomypubs.onlinelibrary.wiley.com/doi/full/10.1002/ar.24608)核对耳甲腔、外轮廓、对耳轮的两处分叉与耳屏。依据游戏原有头模的两套耳廓横断面，保留外缘和耳垂，在中间补浅弧面，减少背景泛黑。鬓角的底层贴住头皮，边缘逐渐露出皮色。可见造型仍为几类头模与发型的变形，极近侧面仍能找到成束头发和颈部接缝。

打字姿态的食指、中指和无名指分别绕掌骨弯曲。手指背面增加指甲和横纹，前台衣领闭合到后颈。男、女接待员的动作相位错开，指尖在主键区轻敲，右手间歇移向鼠标。键盘的每个按键不做独立物理模拟。复拍用 `node test/sg-hunt-play.mjs Passport 1920 innStrict`，连续动作另见 InnPrint。

### 滨海堤坝草顶

[新加坡公用事业局的绿色屋顶介绍](https://www.pub.gov.sg/Public/Places-of-Interest/Marina-Barrage/Green-Features)和[草坪放风筝的现场照片](https://commons.wikimedia.org/wiki/File%3AMarina_Barrage_Rooftop_Park.jpg)用于判断草地活动范围和人物视线。五位放风筝的行人抬头看向空中，右手握线轮的竖柄，左手随拉线动作抬起。四组双人访客坐在低矮野餐垫上，单腿收在身侧或自然伸出，随聊天松开膝上的手。

`node test/sg-people-lawn.mjs --strict` 检查 13 名角色各 841 个姿态，测试握柄中心、髋关节与脚跟。握柄检查为关节目标对位，不是每根手指的接触物理。实机检查 `node test/sg-hunt-play.mjs GreenPrint 1632 lawnMotion` 包含 26 个固定机位和两段 60 帧动作。

### 低机位连续动作

`node test/sg-hunt-play.mjs FootHD 1920 sidewalkMotion` 以正常按键驱动散步、冲刺、制动、上车、加速、刹停和下车。仅为检查动作把相机转到侧面，不更改角色位姿或位置。运行 `node test/sg-people-court-film.mjs FootHD --strict --encode` 可复核 352 帧，并生成每秒 30 帧、逐帧保留的半速静音录像。检查腕部轨迹时扣除人物整体平移，在每秒 9.1 米的冲刺状态下，人物重心每个 60 Hz 模拟帧本身就前进约 15 厘米。该组腕部相对身体最大单帧位移约 12.6 厘米，骑车约 10.5 厘米。宝塔街转入冲刺时会有行人穿过镜头，与角色重叠的瞬间未被剪去。

五名近距离人物、900 方像素、48 帧的隔离测试 `node test/sg-people-stage.mjs peopleBench CostFinal 900` 在本机 Apple M5 Pro 与 ANGLE Metal 上记录到主通道和阴影合计 386,028 三角面，含一次像素回读的中位帧耗时 2.3 毫秒。系统负载会影响该值，不可直接外推整个地图的帧率。


### 独立评审后的近景和连续动作

眼睛、脸和头发的工作参考了 [Epic 的数字人资料](https://dev.epicgames.com/documentation/en-us/unreal-engine/digital-humans?application_version=4.27)、[头发分组与轮廓处理](https://dev.epicgames.com/documentation/unreal-engine/creating-hair-cards-and-lods-using-hair-card-generator?application_version=5.9)和[新加坡短发造型照片](https://dailyvanity.sg/news/top-bob-hairstyles/)。表情的设计对照了[视线接触研究](https://pubmed.ncbi.nlm.nih.gov/30714488/)与[笑容中眼周与嘴角的组合](https://pmc.ncbi.nlm.nih.gov/articles/PMC5388439/)。关节参考了 [Blender 蒙皮保体积说明](https://docs.blender.org/manual/en/5.0/modeling/modifiers/deform/armature.html)和[手背伸肌腱解剖](https://pubmed.ncbi.nlm.nih.gov/14707639/)。这些来源用来观察形态，游戏资产仍为现有 CC0 Blender Studio 人模与自制衣物、头发和着色器。

近摄时，瞳孔在眼球曲面上转向，眼角、泪线和眼睫仍贴在上下睑。两眼以实际镜头位置为共同目标，颈部先承担大幅转头，眼球补偿上身摆动。眼睑和眉弓随笑容、眨眼和眼神变化。女性短发由底层、分缝、几组侧发和细发构成，发梢轻微下垂。男式短发有更清晰的发际线、短鬓角、主流向和散发。下巴、鼻翼、嘴唇与脸宽按见面角色和年龄变化。

挥手时，先在前臂方向的垂直平面上找肘位，再把前臂坐标系沿手肘旋转。两人的内侧肘向身后收，降低两条上臂互相穿入的概率。肩部和袖口蒙皮保留体积，手掌通过 44 到 22 点的过渡环接到前臂，手背有肌腱和关节起伏。鱼尾狮公园一人挥手、另一人手搭口袋，克拉码头前一人扶包带，另一人举高手掌。宝塔街则举拇指和两指手势。角色刻意看镜头时保持睁眼，问候和聊天阶段仍各自眨眼。

- 两人问候（本地留档 `test/output/sg-hunt/GreetingSeal/greeting.mp4`）连续保留 312 帧，单位时间 1/60 秒。记录了两次和一次自然闭合，两人没有同帧闭眼。数值见运动记录（本地留档 `test/output/sg-hunt/GreetingSeal/film.json`）。
- 视线与肘部复测（本地留档 `test/output/sg-people/SecondRead/gaze.log`）对三组角色各跑 2,700 帧，移动镜头、交谈、进入或退出合照。内侧手臂骨线最近约 22.44 厘米，腕部两个旋转中心相差不足 0.001 毫米。目标明确且眼睛睁开时，视轴与镜头之间夹角的 95 分位数按三地分别约 1.04°、1.11°、1.05°。这衡量骨骼与虹膜的方向，肉眼效果还受屏幕像素、阴影和睑缘形状影响。独立评审脚本用原来的 2,403 组样本复测，见臂骨最近距离（本地留档 `test/output/sg-people/SecondRead/inner-distance.log`）。
- 相册的 18 张原像素裁图（本地留档 `test/output/sg-people/PhotoSeal/matrix.png`）按行排列正面、偏角、正面久等、反向偏角久等、按键走近后退和 468×884 竖屏。每次先按 E 询问，再确认，打开相机在太近时试拍，按反馈后退拍摄。只有第五行的往返全程逐键行走，其余组使用固定测试站位对照。两组久等分别按人物原本的眨眼节奏对准快门时间。核对两人眼睑、镜头方向、评分和奖励，并从 IndexedDB 读取原图与存档缩略图配对。全图与时间和评分记录（本地留档 `test/output/sg-people/PhotoSeal/export.json`）分开保留。
- 禁止挡脸的判断依据脸部到镜头的射线和站立、坐下的身体包络。行人会为正在取景的方向留空，若仍挡住一人的脸，会提示挪动或稍等。背后的行人仍会进入照片。精确到每束头发、手指和自行车把手的遮挡没有单独计算。
- 普通跟随镜头（本地留档 `test/output/sg-hunt/StrideFilm/street-follow.mp4`）按游戏速度回放，405 帧累计移动 14.44 米，镜头至角色根部距离 3.71–5.27 米。第 96 帧散步 1.53 米/秒，第 154 帧冲刺约 9.04 米/秒，第 195 帧停稳。转身约 179.6° 后切回普通跑。前景和主角之间会出现行人，在镜头和胸部连线前短暂降低像素覆盖度。此次 24 帧测到变化，覆盖度仍高于 55% 的路人与该轴线最小横距约 34 厘米。此设计不取消行人模拟或碰撞。之前的低位机位另在 SideFilm（本地留档 `test/output/sg-hunt/SideFilm/street-replay.mp4`） 重拍，切换到骑行前保留完整步行轨迹。
- 逐帧回放发现起步时承重腿选错，前脚还在向后补步，下一帧脚底突然抬升。改为从双脚支撑过渡到单脚支撑，在 158 毫秒内逐步接入摆动脚曲线。第 23 至 48 帧测量左鞋高度相对前后帧均值的最大上冲量，同输入重播（本地留档 `test/output/sg-people/SecondRead/start.log`）从 23 降至约 0.5 毫米。数值先按毫米取整，反映抬脚曲线的突变，不代表接地精度。
- 在已离地的脚上限制摆动相位变化。回程由散步切至普通跑的第 327 至 339 帧，左脚踝相邻两帧最大位移从 282 降至 194 毫米，位移向量的最大单帧变化从 219 降至 138 毫米。另抽取 24、30、45、60、90、120、144 Hz 各 20 组时机进行升速测试（本地留档 `test/output/sg-people/SecondRead/push.log`），高刷新率仍可见相位差。
- 实机记录（本地留档 `test/output/sg-hunt/StrideFilm/steps.json`）中此次 405 帧与上一版角色位置和镜头位置逐帧一致。速度 0.62 至 1.829 米/秒时，将同一只脚连续两帧脚跟与前掌均离地不足 17 毫米的帧算作平踏。左右各 41 对，脚踝位移中位数均约 0 毫米，左脚最大 11.73 毫米，右脚 12.09 毫米。该方法没有测量转身时脚尖单点接触的滑动。
- 角色模型在近处细分，较远处不使用细手掌和分层眼睫。相同 900 方像素、五人、48 帧隔离场景下，新版采样（本地留档 `test/output/sg-people/FrameSeal/timings.json`）含阴影约 436,504 三角面，旧版 386,028。读取像素测试受 CPU、驱动和同时渲染影响，不能用于宣称游戏帧率或推断手机表现。

角色仍然可以看出实时合成痕迹，尤其是发尾、牙齿、举手时的腋窝与高反差处的眼睑。同一衣着和身材仍可能重复。发丝没有逐根物理碰撞。门把、袖口和大幅手势的接触测试没有穷举全部光照、帧率和机位。
