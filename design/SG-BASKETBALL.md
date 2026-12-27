# 在组屋楼下打一场球

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

在 M 里搜“大巴窑篮球场”或“达士岭篮球场”。到场内按 E，另一头的篮架也可以用。进场位置保留到退场。鼠标、键盘和触屏都能完成比赛。R 切换跟拍和高视角。

| 玩法 | 操作 |
| --- | --- |
| 自由投篮 | WASD 移动，Shift 加速，K 跨步换手。按住 J 或鼠标左键，抬手到绿区时松开。靠篮下会抬膝打板，过早偏短，过晚偏长。 |
| F 半场单挑 | 弧内 2 分，弧外 3 分，先到 11 分获胜。每次进攻 14 秒。防守时按 K 抢断，空格封盖或争篮板。抢下对方的球要先带出弧线。得分后双方跑回发球点。每块场地首胜得 85 金币。 |
| 再按 F 五点投篮 | 左底角、左翼、弧顶、右翼、右底角各 3 球。每处球场保存个人纪录，刷新时每增加 1 分奖励 2 金币。 |
| 结束 | J 再来，F 换玩法，E 回到街上。 |

## 实物与手感

- [FIBA 篮球器材手册](https://assets.fiba.basketball/image/upload/documents-corporate-fiba-official-rules-2024-official-basketball-rules-and-basketball-equipment.pdf?k_id=33006b53-3f09-4c0b-923e-d7c12bc66cf8#page=8)用于核对 3.05 米圈高、篮圈和篮板尺寸。球半径 119.4 毫米，黑色压槽把球壳分为八片。对照了 [Wilson 球面实物](https://www.wilson.com/en-us/products/nba-official-game-basketball-wz10025)的皮革、颗粒和嵌缝。球皮在本地生成。
- [NC State 的罚球研究](https://news.ncsu.edu/2009/11/physics-of-free-throws/)用于把握后旋量级。[NBA 2K 制作团队对出手判定的讲解](https://blog.playstation.com/?p=408780)启发了启动脚步、节奏与干扰的关联。模型、动作、界面及数值均为本项目独立实现。
- 出手前在运球峰值收球。手掌和球体共享位置曲线，以手掌法线和切线求手腕姿态。不低于每秒 240 次计算抛体运动、圆环和背板碰撞、薄球壳切向冲量、穿网和弹地。球心从上往下完整穿过圈口才计分。游戏会辅助瞄准。进入绿区并不保证强对抗中的命中。篮网受力和防守者的可触范围为近似。
- 球场沿用 OSM 矩形拟合和达士岭三层平台。小场按可用宽度缩短弧线。场地尺寸、篮架方向和外观不等于每处实地测量结果。单挑是本机对手。

## 复验

- `node test/sg-hoops.mjs` 覆盖 196 处场地、373 个进攻方向，跑完 5595 次定点出手。循环抽查桌面、平板和竖屏的投影边界。另测打板、打铁、投失、落地反弹离开篮网及 30/60/90/120 Hz 手掌触球路径。
- `node test/sg-hoops-motion.mjs studioC 824` 在独立灯光下从几个角度复拍实际动作，包括松手前后的手指。
- 在项目根目录运行 `npm run simulate -- sg-hoops-play corner 1520 desk,port raised`，以 M 地图同一坐标进入达士岭，依次操作单挑、定点训练和离场。去掉 raised 使用大巴窑。模式可选 desk、phone、port、tablet、night、motion。motion 会逐帧导出 135 张截图。

## 出手和换手动作复核

参考 [FIBA WABC 二级教练手册第 139 页](https://assets.fiba.basketball/image/upload/documents-corporate-wabc-coaching-manual-level-2-eng.pdf#page=139)与 [ESBA 的右手上篮分解](https://www.esba.org.nz/index.php/training/165-training-right-hand-layup)。靠近篮筐时按终结侧镜像同侧手和膝，另一脚起跳。最后一次运球的上升段开始收球，辅助手先离开，投篮手指尖沿球面向前卷下。换手由球过中线和再次弹起的时刻驱动。篮下对抗的分离量随帧长约束，减少被挤开时双臂瞬移。鞋底参考[新加坡在售的户外场地篮球鞋结构](https://www.nike.com/sg/t/gt-cut-academy-2-ep-basketball-shoes-wanY8Em6/HV9775-106)，增加橡胶分区、折线底纹和后跟包边。

- `node test/sg-people-hoops.mjs 60 --strict` 用手指蒙皮顶点测七类动作与球、头的最短距离。也在 24、30、90、120、144 Hz 下抽查。
- `node test/sg-people-hoops-match.mjs 60 --strict` 和附加 `--drill` 的版本分别跑完单挑和五点练习。在相同的自动输入下，60 Hz 单挑出现的手部异常运动记录从 62 次减少到 0，腕部峰值速度从 58.6 降到 13.9 米每秒。这个输入用来复现问题，不是对玩家难度的判断。
- `node test/sg-cars-play.mjs PickupSigned 1248 phone,port,tablet hoops half` 用私有网页在带触控模拟的 Chrome 内检查半场、切换玩法、投篮、计分及离场。已与正式构建同步手机封面。没有测试实物手机上的触摸延迟。
- `node test/sg-hunt-play.mjs BasketHD 1920 basketMotionStrict`、`node test/sg-people-court-film.mjs BasketHD --strict --encode` 输出五段游戏实时动画，共 646 张 1920×1080 原图和 21.53 秒半速回放。逐帧抽查图像灰度，五段中相邻两帧平均亮度差最大约 1.05 个色阶。该检查可以排查全屏闪白，不能代替局部纹理闪烁和指尖接触的放大审查。


### 场边观众二次审查

场边来客同时追踪球的真实位置，进球后的反应按角色分成胸前鼓掌、举手庆祝、向同伴点头、较低处拍掌、单手挥臂五种变化。起手有短延时，持续时间与头部运动幅度也会相互错开。手腕目标限制在肩膀能触及的范围，手掌直接跟随前臂终点，避免转头时出现腕部断缝。对战和练习的按钮、规则、计分保持原样。

`node test/sg-people-bench.mjs --strict` 以 82 组角色、每组 125 帧检查手腕、转身和时序。检测日志（本地留档 `test/output/sg-people/SecondRead/bench.log`）中，独立手掌与手腕骨骼位置差最大约 0.00012 毫米。这个数值仅衡量骨骼接合，不能推断所有表面像素的距离。合计 646 帧的篮球半速回放（本地留档 `test/output/sg-hunt/CourtSeal/court-replay.mp4`）末段为三位观众在一次进球后的反应。
