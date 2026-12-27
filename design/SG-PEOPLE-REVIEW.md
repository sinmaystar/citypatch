# CityPatch · 新加坡街头的人与车

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

这是本机审查入口，按工作区目录保存相对路径。可编辑工程包括 35 款乘用车（本地留档 `art/sg-cars/Roads.blend`） 和 滨海艺术中心（本地留档 `cities/singapore/art/sg-durians/Esplanade.blend`）。游戏本身不加载审阅页和录像。复验可在项目根目录运行下列命令。

## 推荐从这里看起

打开本地画面册（本地留档 `test/output/sg-people/review/index.html`），共有 25 组 150 张原图。每组照片上方标出取景方式。点照片可切到原始像素，左右方向键换图，Esc 退出。四段视频为 1920×1080 的无声实机画面，按 60 Hz 模拟顺序保留所有帧。跟随视角和双人近摄按原速播放，低位侧拍与球场特写按半速播放。跟随视角使用游戏中的默认相机，另外三段使用检验机位。

- 普通跟随镜头的 405 帧（本地留档 `test/output/sg-hunt/StrideFilm/street-follow.mp4`）。按 T 散步，按住 Shift 冲刺，再松手停住、右转约 180°、走回街口，切换至普通跑。见实测脚底和镜头位移（本地留档 `test/output/sg-hunt/StrideFilm/steps.json`）。
- 鱼尾狮边的 312 帧（本地留档 `test/output/sg-hunt/GreetingSeal/greeting.mp4`）。两名游客分开挥手、眨眼。镜头从约两米外慢慢移过，近摄单帧见欣怡（本地留档 `test/output/sg-hunt/FaceSeal/face.jpg`）和阿航（本地留档 `test/output/sg-hunt/FaceSeal/lad.jpg`）。
- 街上走跑和骑行的 352 帧（本地留档 `test/output/sg-hunt/SideFilm/street-replay.mp4`）。宝塔街散步、加速、减速，切至鱼尾狮公园，上车、踩踏、刹停和下车。侧面机位在靠近第一对访客前开拍，减少前景遮挡。
- 篮球的 646 帧（本地留档 `test/output/sg-hunt/CourtSeal/court-replay.mp4`）。左右手换球、篮下收球、投篮、夜间出手、单挑和场边的观众。
- 步行与街景（本地留档 `test/output/sg-people/review/walk.jpg`）、公园人群（本地留档 `test/output/sg-people/review/harbour.jpg`）、机场接待与备餐（本地留档 `test/output/sg-people/review/host.jpg`）、草地上的活动（本地留档 `test/output/sg-people/review/green.jpg`）。
- 游戏中车身（本地留档 `test/output/sg-people/review/fleet.jpg`）、两侧车门（本地留档 `test/output/sg-people/review/entry.jpg`）、驾驶和雨夜（本地留档 `test/output/sg-people/review/driver.jpg`）。另有全部 35 款的车头（本地留档 `test/output/sg-cars/GallerySigned/grid-front.jpg`）、侧影（本地留档 `test/output/sg-cars/GallerySigned/grid-side.jpg`）、尾部（本地留档 `test/output/sg-cars/GallerySigned/grid-back.jpg`）和门板（本地留档 `test/output/sg-cars/GallerySigned/grid-door.jpg`）。
- 室外剧场与店面（本地留档 `test/output/sg-people/review/stage.jpg`）、屋顶铝片和玻璃（本地留档 `test/output/sg-people/review/shell.jpg`）、林间追踪（本地留档 `test/output/sg-people/review/nature.jpg`）、水陆载具和战机（本地留档 `test/output/sg-people/review/transport.jpg`）。
- Blender Cycles 棚拍包含 46 张长边 2048 像素的静帧。分组索引为人物姿态（本地留档 `test/output/sg-cars/TownPrint/sheet.jpg`）、车辆（本地留档 `test/output/sg-cars/MetalPrint/sheet.jpg`）、上下车（本地留档 `test/output/sg-cars/KerbPrint/sheet.jpg`）、手和车辆的接触（本地留档 `test/output/sg-cars/GraspPrint/sheet.jpg`）。采用独立灯光和材质，屏幕留空。人物棚拍早于最后一轮耳廓和发际线调整，当前外观用角色近摄（本地留档 `test/output/sg-people/review/cast.jpg`）复核。

## 本轮实际检查

| 范围 | 实测结果 | 复验入口 |
| --- | --- | --- |
| 角色走跑、行人、搭乘 | 10 处人行道，152,460 个脚步更新样本中无相互重叠。另测导航、车流、雨伞、捷运、上下台阶、双侧门、机场和手部动作 | [人物和步态](SG-PEOPLE.md) |
| 相册 | 鱼尾狮 93、克拉码头 97、宝塔街 95，每轮三次合照回传相册，共得 315。另拍偏角、久等及从近处退后取景的照片，六轮共 18 张。见原像素裁图（本地留档 `test/output/sg-people/PhotoSeal/matrix.png`）与记录（本地留档 `test/output/sg-people/PhotoSeal/export.json`）。滨海户外剧场彩排 97 | 相册实测（本地留档 `test/output/sg-hunt/PairFinal/session.json`） |
| 茶席、书店与机场 | 4 个茶位可入座与离席，每席功能测得 100。百胜楼 7 名访客、T3 两位前台及 3 位来客、星耀 2 位备餐员 | 茶席（本地留档 `test/output/sg-hunt/Primer`） · 机场（本地留档 `test/output/sg-hunt/FitInn`） |
| 球场 | 羽毛球单打从发球至 5 比 0 结算，离场后可重开。篮球 196 块场地的自动投影与计分检查，另跑 24 至 144 Hz 共六种帧率的单挑和五点练习 | [羽毛球](SG-BADMINTON.md) · [篮球](SG-BASKETBALL.md) |
| 街车与自驾 | 35 款右驾车。36 个车型和结构测试通过。两侧车门 174,438 帧。雨刮 64,750 个曲面采样点，未检出越界或穿入玻璃 | [车辆制作与实测](SG-CARS.md) |
| 海岸与飞行 | 验证海岸机动艇、越野车以及三架战机的登机、起飞、内外视角、返航、降落和离机 | 海岸（本地留档 `test/output/sg-hunt/DriversHD`） · 甲板（本地留档 `test/output/sg-hunt/Runway`） |
| 榴莲壳与山林 | 户外剧场、前厅、楼梯与屋顶可步行。武吉知马的草径、足迹和拍摄，隔离大型动物误入码头、植物园与岛外港区的情形 | [滨海艺术中心](SG-DURIANS.md) · [野外观察](SG-HUNT.md) |

并行开发期间按功能保留分批实测记录。末轮在 `test/output/sg-people` 记录 32 个以 Complete 开头的通过日志，另在 `test/output/sg-cars` 记录 8 个同前缀车辆日志。最后的游客肩袖修正后重走了鱼尾狮公园、三处合照、机场和堤坝，另做 9 个针对性回归，日志以 Fit 开头。当时的手臂动作修正前后见原肩部（本地留档 `test/output/sg-hunt/SnapFit/face.jpg`）和复拍（本地留档 `test/output/sg-hunt/FitPark/face.jpg`）。用同一动作的 305 个受影响顶点回放，肩袖最大体积补偿由 72.6 毫米降至 14.6 毫米。背带在肩部转折处加宽并抬起，原先被衣料分割开的两段现已连续。

独立复审后又修正了游客眼睑、视线、头发轮廓、肘腕过渡和双人合照姿势。鱼尾狮公园近摄的面部对照（本地留档 `test/output/sg-hunt/FaceSeal/same-lens.jpg`）和手臂对照（本地留档 `test/output/sg-hunt/FaceSeal/elbow-compare.jpg`）均为左侧旧版、右侧复拍，使用相同机位和原始像素，挥手和转头的动作已有变化。同一复审脚本（本地留档 `test/output/sg-people/SecondRead/inner-distance.log`）的 2,403 个样本中，两人内臂骨段最近距离的中位数由约 2.5 厘米增至约 23 厘米。这个距离不包含袖子厚度。另做 8,100 帧转头和视线复测（本地留档 `test/output/sg-people/SecondRead/gaze.log`）及场边观众动作复测（本地留档 `test/output/sg-people/SecondRead/bench.log`）。默认镜头保留原有路线，起步与升速改动见[脚底实测及限制](SG-PEOPLE.md)。独立复审之后的复测由开发者完成。

## 复现主要镜头

在已安装项目依赖和 Chrome 的本机运行。浏览器场景使用私有打包页，测试通过后自动移除临时页面。录像编码和原尺寸裁图需要 ffmpeg。工作区已有 FollowHD 和 StepsSeal 两次历史采集。若缺少这两份记录，起步和跟随测试会检验当前采集，不报告与历史轨迹的差异。

```sh
node test/sg-hunt-play.mjs StrideFilm 1920 sidewalkDefaultTurnMotion
node test/sg-people-court-film.mjs StrideFilm --strict --encode --realtime
node test/sg-people-strike.mjs StrideFilm FollowHD
node test/sg-people-start.mjs --strict
node test/sg-people-push.mjs --strict
node test/sg-hunt-play.mjs GreetingSeal 1920 socialGreeting
node test/sg-people-greet-film.mjs GreetingSeal --strict --encode
node test/sg-hunt-play.mjs SideFilm 1920 sidewalkMotion
node test/sg-people-court-film.mjs SideFilm --strict --encode
node test/sg-hunt-play.mjs CourtSeal 1920 basketMotionStrict
node test/sg-people-court-film.mjs CourtSeal --strict --encode
node test/sg-hunt-play.mjs FaceSeal 1920 socialPark
node test/sg-people-seams.mjs FaceSeal 1191 592 --strict
node test/sg-hunt-play.mjs PairFinal 1920 socialPortrait
node test/sg-hunt-play.mjs PairAngle 1920 socialAngle
node test/sg-hunt-play.mjs PairLong 1920 socialLong
node test/sg-hunt-play.mjs PairOblique 1920 socialAngleLong
node test/sg-hunt-play.mjs PairWalk 1920 socialStroll
node test/sg-hunt-play.mjs PocketFinal 1080 socialPhone
node test/sg-people-prints.mjs
node test/sg-people-gaze.mjs --strict
node test/sg-people-bench.mjs --strict
node test/sg-hunt-play.mjs FitInn 1920 innStrict
node test/sg-hunt-play.mjs FitLawn 1640 lawn
node test/sg-hunt-play.mjs Primer 1760 lobbyStrict
node test/sg-hunt-play.mjs Match 1696 badminton
node test/sg-hunt-play.mjs Encore 1920 duriansShow
node test/sg-hunt-play.mjs Runway 1920 jets
node test/sg-people-stage.mjs peoplePortrait HairSeal 1568
node test/sg-people-stage.mjs peopleDuo MotionSeal 1696
node test/sg-people-stage.mjs peopleDuoSign SignSeal 1536
node test/sg-people-stage.mjs peopleDuoBlink BlinkSeal 1172
node test/sg-people-stage.mjs casual Everyday 1512
node test/sg-cars-play.mjs FleetPrint 2480 altis,ioniq5,alphard,gr86,evoque,huracan gallery-front,side,back,door
node test/sg-people-review.mjs --views
```

最后一条命令读取本机已经拍摄好的所有素材，缺少任何一张会报告路径。这不是从零生成全部图片的命令。它会校验链接、原图解码、四段视频播放和时长，模拟两种宽度下的放大与键盘换图。工作区中的审阅媒体不随游戏发行。

## 留给独立审查的薄弱处

- 水平镜头里，行人与建筑的真实尺度比初版自然，近距离面部仍有合成感。发束、眉眼、颈部与手腕接缝、曲肘内侧的折线和大幅抬手的腋下衣纹最容易看出简化。脸型数量有限，路人会重复。
- 转身时前景路人偶尔靠得很近，镜头和主角之间的访客会短暂淡出。四段录像共 1,715 帧，分别检查眨眼或手腕轨迹及相邻帧亮度。树叶、细线和水中反光的局部闪烁仍可能出现。
- 车身尺寸与轮廓按资料归纳，板件与内饰为原创近似。各车型共用界面体系，夜间无顶灯时手和深色仪表台较暗。接触测试以骨架、关键蒙皮顶点和碰撞包络为主，没有证明所有表面在所有动作下都零穿插。
- 已在本机 Chrome、桌面与模拟触屏视口检查，没有实物手机、长时间热降频、多种显卡或全岛每条路线的实测。街道与场馆细节仍可能随其他模块变化。
