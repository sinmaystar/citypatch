# 新加坡水下生境与路亚

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

## 两次实机出钓

* 勿洛码头的抛竿点水深约 4.31 米。按抛投（本地留档 `test/sg-fish-output/bedok-cast.png`）、入水（本地留档 `test/sg-fish-output/bedok-enter.png`）、咬钩（本地留档 `test/sg-fish-output/bedok-hook.png`）、抄网（本地留档 `test/sg-fish-output/bedok-hold.png`）和放流（本地留档 `test/sg-fish-output/bedok-swim1.png`）的顺序查看。图鉴导出的黄带鲹照片（本地留档 `test/sg-fish-output/bedok-photo.jpg`）保留鱼身、鳍条和网面，记录体长 20.5 厘米和估重 95 克。
* 滨海蓄水池的抛竿点水深约 2.81 米。可看水下试探（本地留档 `test/sg-fish-output/bay-feint.png`）、提竿后向外游动（本地留档 `test/sg-fish-output/bay-hook.png`）和抄网前的水面（本地留档 `test/sg-fish-output/bay-surface.png`）。图鉴导出的孔雀鲈照片（本地留档 `test/sg-fish-output/bay-photo.jpg`）对应体长 33.5 厘米和估重 526 克。

两次测试均使用 1920 × 1080 的 Chromium 游戏画面。为便于复拍，脚本在咬钩前指定了鱼种并固定随机序列，操作仍经游戏的输入和存档逻辑。水深、体长和重量属于模拟结果。可编辑的鱼体 Blender 工程（本地留档 `test/sg-fish-output/Singapore-fishes.blend`）与连续帧记录（本地留档 `test/sg-fish-output/motion-sequence.json`）一并保留。

## 玩家操作

使用 5 号钓竿，在码头、岸边或停稳的船上朝向开阔水面。键盘和手机沿用同一套动作时机。

| 环节 | 操作 | 反馈 |
| --- | --- | --- |
| 抛竿 | 左键或 J | 从竿尖抛出木浮漂，鱼线下垂，镜头越过栏杆、贴近水面，再跟随拟饵下沉 |
| 选饵 | 等鱼时点右键或 K | 仿生虾适中，浅潜米诺偏向中上层掠食鱼，沉水铁板探底。原来的鱼游开，拟饵收起后更换 |
| 诱鱼 | 点左键或 J 后停顿约一秒 | 合理的停顿能使鱼提前跟饵。试探轻啄时抢提会惊鱼，持续按住也无法自动中鱼 |
| 提竿 | 真咬钩时再按左键或 J | 钩口出现计时圈，窗口随鱼种和跟饵程度变化 |
| 争夺 | 按住左键或 J 收线，紧张时松开 | 绿色张力带更有效。冲刺前按右键或 K 压竿可卸力，长时间压竿会损失收线速度。持续松线会脱钩 |
| 出水 | 收线满后自动提网 | 新加坡钓点的圆网沿水下鱼群一侧切入。鱼身转向，贴网一侧的鳍条收起，鱼背浮出水面。显示体长、估重、地点和纪录 |
| 拍照 | 左键、J 或 C，触屏点「留影」 | 在 I 图鉴的「放流留影」里查看和下载，每种鱼保留最近一张，照片没有操作提示 |
| 放流 | 等待几秒或点右键、K | 网兜沉回水中，鱼从网缘游走。按 E 可直接回到岸上视角 |
| 离开 | E、移动或跳跃 | 中途收竿，允许重抛。触屏按钮随阶段改变 |

原有六格 `save.fish`、首获奖励、基础价值和旧离岛任务保留。`save.fishBest[i]` 可选，记录 `{cm,kg,site}`。老存档不需要迁移。稀有度、咬钩概率、长度、估重系数、冲刺频率和积分都是游戏设定。

## 实地依据与取舍

| 图鉴 | 观察依据 | 游戏处理 |
| --- | --- | --- |
| 莫桑比克罗非鱼 · *Oreochromis mossambicus* | [新加坡国立大学淡滨尼河记录](https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/10/2022/01/NIS-2022-0011.pdf#page=1) 和 [夏威夷州资料照片](https://dlnr.hawaii.gov/ais/mozambique-tilapia/) | 橄榄背、侧斑、长背鳍，淡水贴底回游 |
| 黄带鲹 · *Selaroides leptolepis* | [新加坡国立大学观察](https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/11/app/uploads/2017/04/sbr2015-072-073.pdf#page=1) 和 [Fishes of Australia 水下照片](https://fishesofaustralia.net.au/home/species/2989) | 体侧黄带、鳃盖黑斑、银色腹面、分叉尾，近岸成群短冲 |
| 孔雀鲈 · *Cichla orinocensis* | [PUB 水道与蓄水池生物多样性](https://www.pub.gov.sg/-/media/PUB/PDF/Biodiversity_of_our_Waterways_and_Reservoirs.pdf#page=7) 和 [实里达下段调查](https://www.pub.gov.sg/-/media/PUB/Public/WaterLoop/Sustainability/EIAFramework/LSR-FPV_DRAFT_EIA-Report_Final.pdf#page=186) | 三个体侧眼斑和尾柄斑，红褐眼，淡水追击后甩头 |
| 点带石斑鱼 · *Epinephelus coioides* | [新加坡国立大学本地记录](https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/11/2024/09/NIS-2024-0072.pdf#page=1) 和 [实拍图集](https://www.inaturalist.org/taxa/100089-Epinephelus-coioides) | 厚嘴、橙点延伸到鳍膜、宽尾，偏好河口和岸礁，冲刺向下钻 |
| 尖吻鲈 · *Lates calcarifer* | [NParks 本地钓点资料](https://www.nparks.gov.sg/visit/activities/fishing) 和 [新加坡国立大学研究](https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/11/app/uploads/2017/06/64rbz290-301.pdf#page=6) | 下颌前突、双背鳍、亮银鳞，河口及沿岸向上冲 |
| 黄金鲹 · *Gnathanodon speciosus* | [新加坡国立大学勿洛码头幼鱼记录](https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/10/2022/02/NIS-2022-0018.pdf#page=1) | 金色调、深色斜带、狭长胸鳍，海区长程横冲 |

- [PUB 滨海堤坝资料](https://www.pub.gov.sg/public/places-of-interest/marina-barrage) 说明滨海蓄水池已淡水化。游戏用 [OpenStreetMap](https://www.openstreetmap.org/copyright) 的水库、水道、海岸线和礁区生成 141 个简化环。滨海湾按淡水处理，河口、柔佛海峡、南部岛屿和深水海峡使用不同鱼种权重。个别无名支流、填海岸线、河口交界只作近似。
- [新加坡国立大学 2024 年勿洛码头记录](https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/10/2024/02/NIS-2024-0017.pdf#page=1) 提到约 4 米水深、粉砂和稀疏珊瑚碎屑。游戏把码头横段附近原约 18 米的推演深水改成约 4.3 米的缓坡。其他水深沿用游戏地形，不能用于现实航行或潜水。
- [NParks 海岸与海洋生态资料](https://www.nparks.gov.sg/nature/ecosystems/coastal-marine/)、[姐妹岛及龟屿鹿角珊瑚照片](https://mothership.sg/2024/05/2nd-marine-park-lazarus-kusu-islands/)、[韩都岛潜水实拍](https://www.straitstimes.com/lifestyle/travel/go-on-a-pulau-hantu-dive-and-try-to-spot-some-local-marine-critters) 和 [桶海绵照片](https://www.straitstimes.com/singapore/environment/singapore-hunts-for-giant-sea-sponge-to-save-species-from-extinction) 用于校对色彩、浑浊感、珊瑚生长方式与植被密度。游戏适度增加能见度和鱼群密度，以便判断鱼口和拍照。实拍只用于观察，未打包外部照片。
- [PUB 垂钓说明](https://www.pub.gov.sg/Public/Places-of-Interest/Our-Reservoirs-and-Waterways/ABC-Waters/PUB-Fishing) 与 [2026 年水域活动及垂钓指引](https://www.pub.gov.sg/-/media/PUB/Public/Places-of-interest/Marina-Barriage/Forms/Vessel_Water-Activities_Fishing-Guidelines-2026.pdf#page=5) 提供了人工拟饵的背景。游戏允许自由探索，未逐段模拟现实许可和禁钓边界。

交互研究查阅了 Fishing Planet 的[受力指示](https://wiki.fishingplanet.com/Indicators)、[路亚手法](https://wiki.fishingplanet.com/Lure_fishing)、[玩家评论](https://store.steampowered.com/app/380600/) 与 The Angler 的[鱼种习性说明](https://cotwtheangler.com/de/guides/fish-species-golden-ridge-reserve/)。提取的设计经验是让玩家能从鱼体动作预判风险，让停顿、选饵和卸力都有可见结果。模型、数值、镜头和代码均在本项目内重新创作。

## 抄网、镜头和光照

- 参照 [Ranger 码头圆网](https://rangernets.com/products/pier-and-bridge-drop-nets/) 的环箍和三点索具布置，以及 [NOAA 放流说明](https://www.fisheries.noaa.gov/national/resources-fishing/catch-and-release-fishing-best-practices) 对鱼体支撑和离水时间的描述。为了在游戏里看清鱼鳍和眼睛，网兜做浅。体长不超过 46.3 厘米用半径 40.5 厘米的网，较大的鱼用半径 71.2 厘米的网。两种实体量尺分别标到 60、110 厘米。收线结束到恢复控制需要约 4.48 秒。旧离岛战役保留原有的甩竿上鱼。
- 以 [澳大利亚博物馆鱼类资料库的点带石斑标本照](https://fishesofaustralia.net.au/home/species/4512) 复核头长、眼径、下颌、尾柄、软背鳍和斑纹。第二次雕刻减小了背部隆起，收窄眼眶，调暗横带。将鳞片的反光限制在鱼鳞弧缘，减少方格状高光。
- 每条经纬绳、网边缠绳和浮子均有几何体。网面由 26 × 26 个网孔组成，横纵交点交错。水珠聚集在结点下方，下落时按米和秒计算重力。水面斜率叠加提网与回落产生的两列短波。固定在镜头上的游戏照明让夜钓的近景比远处清楚。
- `src/models/angling/landing-net.js` 以鱼体 39 段截面的各 22 个方向求支撑点。顶点着色器让接触网面的柔软鳍条弯折。这里将绳网近似成连续的浅碗曲面，未模拟单根绳的拉伸和鱼鳞与网线之间的摩擦。
- 提网和回落时，共用岸上的鱼、网和相机相对位置，在水下坐标系中统一缩放。水线经过鱼头时两边的投影应当相接。竖屏镜头会根据甲板和船体向开阔水面退让。留影时，原分辨率 JPEG 写入浏览器的 IndexedDB，存档另保留缩略图。浏览器拒绝持久存储时可能只能取到缩略图。
- 真实水域的准入和允许使用的钓具以[国家公园局](https://www.nparks.gov.sg/visit/activities/fishing)和当地告示为准。游戏的虚构互动不能作为现实垂钓许可或操作指引。

## 制作与复核

- `art/sg-fish/specimens.py` 与 `pigment.py` 在 Blender 5.2 中按各物种截面建立鱼体、口腔、眼眶、鳃盖、侧线及鳍膜，烘焙局部遮挡，导出各自网格。可运行 `blender --background --factory-startup --python art/sg-fish/specimens.py -- --final` 生成可编辑的 `Singapore-fishes.blend`、2250 × 1830 的 Cycles 总图以及局部特写。实时材质独立计算鳞纹、虹膜、鳍条和反光，因此离线与实机不会逐像素相同。
- `plugins/diving/models/angling-reef.js` 的 `createDiveReef()` 同时提供 `local`、`seaFloor` 和 `specimens`。自由潜水使用半米采样的两三角形插值海床、12 米地块和 144 米浮动原点，码头桥桩与岸上共用道路坐标。摄像机转动不会重置鱼群。钩下特写压缩水柱并放大近景鱼，帮助看清嘴部、倒刺和拟饵。
- 观察第一组逐帧实机时发现，镜头会穿过栈桥铺地、切换岸上曝光，水花也像白点圈。已改为根据实际甲板边缘抬升镜头，沿用岸上光照通道，并加入带重力的细小飞沫和破碎波纹。放大后又调整了鱼嘴弧线、鳃盖开合、鳍条弯曲权重、手机取景范围、砂床接触阴影和海扇枝杈。
- `node test/sg-fish-check.mjs` 在地图库验证了 126 次上鱼、五种水域、试探、自动提竿防误触、压竿、断线、松线、切换拟饵、船速和保存记录。`node test/economy.mjs` 的六项原测试与 `node test/requests.mjs` 通过。
- `node plugins/fishing/net.logic.test.mjs 1` 在 60 Hz 复算两端体长共 12 种组合，用变形后的 Blender 顶点测量鱼腹和鱼鳍相对网兜曲面的净距。第 60 到 154 帧，16,016,050 次采样，最低净距约 1.78 毫米。这个数值是相对交错网绳中心线的近似外包面的距离。测试也检查鱼体是否浮离网面。
- `npm run simulate -- sg-fish-play 896 motion` 使用固定 60 Hz 模拟，记录 474 帧，输出 16 组分镜和相邻帧亮度变化。较长动作每两帧取样，其余逐帧取样。复看入网（本地留档 `test/sg-fish-output/motion-surface.png`）、提网出水（本地留档 `test/sg-fish-output/motion-lift.png`）和重新入水（本地留档 `test/sg-fish-output/motion-release.png`），最大变化出现在水线扫过鱼身时，鱼头、眼和背鳍持续沿网面移动。斜向细网绳在抬升时仍可见少量亚像素抖动。
- `npm run simulate -- sg-fish-play 1920 bedok` 与 `npm run simulate -- sg-fish-play 1920 bay` 复核真实游戏循环。`node test/sg-fish-preview.mjs 1600 shore1 reef3 fresh2 dive0 dive1 dive3 dive4` 单独检查水下环境。测试页强制指定部分鱼种和相位以便构图复核，自然分布和三种拟饵权重由模拟测试覆盖。手机使用 393 × 852 和 852 × 393 的 Chromium 触控视口，尚未在真实手机 GPU 上测试。

