# 组屋区羽毛球

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

## 参考和取舍

场地与判线依据 [BWF 2025 年《Laws of Badminton》](https://www.badminton.no/contentassets/c0b5fd676d9a4a10bd7a14c673a7bad0/section-4.1---laws-of-badminton---26-april-2025-v5.0-1--1.pdf#page=2)。在双打宽度 6.1 米的场上使用单打的 5.18 × 13.4 米场线。球网中央 1.524 米，两端 1.55 米。短发球线距网 1.98 米，单打长发球线取后场端线。发球时站在对角发球区，偶数从右发，奇数从左发。检查球头投影与边线、球头与网带、发球时球体是否低于 1.15 米。界线算在界内。擦网后越过球网仍然继续，落点重新判断。

动作参考 [BWF Shuttle Time 教师手册](https://badminton.lv/faili/shuttletime_skolotaja_rokasgramata_eng.pdf#page=74) 中的预备步、网前跨步和过头击球后回位。[ActiveSG 的羽毛球入门](https://www.activesgcircle.gov.sg/learn/badminton?tab=overview) 用于对照本地社区运动场景。[Nintendo Switch Sports 的羽毛球介绍](https://www.nintendo.com/my/switch/as8s/badminton/index.html) 用于比较动作时机、轻吊和左右选点的易读性。游戏动作、人物球衣、羽毛球拍、计分与音效是项目实现。

这里是可在漫游中随时离开的短局单打。先得五分且领先两分获胜，九分封顶。没有换边、挑战回放、双打、正式赛会裁判或抛硬币。接发标识和辅助移动可降低入门难度。没有把此模式的分制或辅助当成竞赛规则。

## 怎么打

在地图中前往大巴窑球场或其他有场线和球网的组屋区羽毛球场，站到线内按 E。球拍标识在交互项上出现。玩家穿蓝衣，电脑穿红衣。完成一局后可以立即再打一局。按 E 可以离场，返回原来的步行位置和视角。

| 操作 | 发球 | 回合中 |
| --- | --- | --- |
| J 或鼠标左键 | 发高远球 | 高远球 |
| K 或鼠标右键 | 反手短发 | 轻吊或搓网 |
| 空格 |  | 球点够高时扣杀，较低时平抽或挑高 |
| WASD | 选择角度 | 改变跑位和落点 |
| F | 开关辅助 | 开关辅助 |
| E | 离场 | 离场 |

辅助默认打开。接球前可预先按下击球键，时机越贴近击球点，落点误差越小。辅助在最后一段触球准备中最多将游戏内的比赛时间放慢 21.3%。关掉辅助需要自己到位。屏幕上的落点、过早和击球质量提示不会代替球场判线。电脑会按站位选择空当、吊网、平抽和压后场。长回合中的疲劳会改变起步与回位能力。

## 球路、动作与判定

球路采用 Cohen 等人的 [The physics of badminton](https://doi.org/10.1088/1367-2630/17/6/063001) 里给出的近似空气阻力模型，特征长度 4.6 米，重力加速度 9.81 米每平方秒。使用二阶积分，模拟路径步长为 1/240 秒。高远球向后场快速出拍后明显减速，球头转向下方。根据出拍目标反解初速度与角度。飞行中不能改向。计算过网的球头离地高度、球头半径与网带高度。碰网时损失速度并触发对应网带位置的弹性变形。球头半径取 13 毫米，落地画面保留短暂的反弹和球影。没有加入侧风、湿度、真实羽片挠曲或任意旋转力矩。

双人各有独立的骨架，穿着运动鞋、运动上衣和短裤。持拍手由握柄与腕部方向控制，权重从引拍过渡到击球再到收拍。连续帧沿拍杆方向保留手腕姿态，限制突然翻腕。前脚着地时锁定，跨步与跳杀时释放并重新移交承重脚。网前低球把球拍引到膝盖外侧，回收时缩短前伸，避免穿过下巴和球网。击球前校验球拍与球头的三维距离，出手太晚或跑位不足可能漏球。球场自动选择有退镜空间的一端，镜头预读高球轨迹。日夜使用同一场地，夜间球衣和头部有局部补光。

- `sg-badminton.js` 处理进出场、摄像机、按键映射、音效和存档。
- `sg-badminton-match.js` 处理发接、判罚、走位、击球时间、对手、回位、疲劳和结算。
- `sg-badminton-flight.js` 处理空气阻力、速度反解、越网与边线。
- `sg-badminton-art.js`、`sg-badminton-motion.js` 和 `sg-badminton-ui.js` 处理十六羽球体、编线拍面、握柄、运动与操作提示。
- `rig-racket.js` 与 `rig-court-kit.js` 为球类共用的人体和手臂解算。篮球掌心形状有单独的 Blender 源文件。
- 存档为 `g.save.badminton`，只记完成的对局数、胜局、最长回合、甜区击球数量和上次场地比分。

## 复核

以下命令从项目根目录运行。浏览器测试为独立本地 QA 页面，结果在 `test/output/sg-hunt/<标签>` 下，测试结束后移除私有测试页面。

```sh
node test/sg-badminton.mjs
node test/sg-badminton-practice.mjs --strict
node test/sg-badminton-grip.mjs --strict --sweep
node test/sg-hunt-play.mjs Court 1280 badminton
node test/sg-hunt-play.mjs CourtAll 618 badmintonAll
node test/sg-hunt-play.mjs CourtPhone 879 badmintonPhone
node test/sg-hunt-play.mjs CourtTape 1264 badmintonNet
node test/sg-hunt-play.mjs CourtMotion 1020 badmintonMotion
node test/sg-hunt-play.mjs CourtStudy 1804 badmintonStudy
node test/sg-hunt-play.mjs CourtLift 1460 badmintonRetrieve
```

- 场地初测共 133 处。逐处走了进场操作并看过球场构图，遮挡物和有效落点另在大巴窑站附近集中检查。没有逐场打完整局。
- 42 组飞行参数的最大端点误差约 4.8 毫米。19 组自动输入策略均正常分出胜负。大巴窑实体游戏测试包含长发、短发、接发、吊球、扣杀、擦网、挂网、出界、重赛和离场。
- 拍杆安全间距测试使用 28 个拍面和握柄采样点，对球员头部、下巴、胸部、非持拍手和球网做几何近似检查。49 组 23–120 Hz 的输入序列未见负间距。测试覆盖抽样轨迹，不能证明玩家的所有输入组合都没有穿插。另在 30、60、120 Hz 的四组完整对局记录击球瞬间球头到拍面中心距离，最大约 5.4 厘米。屏幕定格帧可能在触球后，球会已经离开拍面。
- 手机测试用 Chromium 的触控仿真，包含横屏及竖屏、点击发球、辅助、扣杀、离场和重新进入。尚未在手机真机验证手感和性能。

