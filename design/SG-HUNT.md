# 武吉知马 · 林下追踪

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

## 两条能单独完成的路线

在地图选择林间追踪的武吉知马落点。落点约为世界坐标 `(-11967, -8759)`，初始朝向 0.27 弧度。有蹄迹的地方按 E 辨认，沿着追踪提示找动物。停下来或蹲行可以减小脚步声。风向、动物的朝向、距离和动作都会影响警戒状态。惊跑后先观察蹄迹，动物不会在原位置立即刷新。

- **野生影像**。按 C 取景，按住 K 拉近，按 J 拍摄。侧面、全身入镜、眼睛没有被挡住、动物放松、手持稳定都能得分。雄性水鹿、雌性水鹿、野猪各有独立档案。同类第二次拍摄可以改进分数，不能重复领首拍奖励。
- **模拟追踪标记**。退出相机，按 2 选择远距装备。可以用 Z 或 Ctrl 蹲行，按住 K 放大，Shift 屏息，J 标记。游戏沿视线检查场景和目标，不会穿过整块地面或房屋。受到标记的动物会受惊、逃离并留下追踪信息。场景里没有流血、剥取、交易或击杀奖励。
- 首拍每类 110 金币，三类齐全另得 230。首次标记每类 85，集齐另得 165。两条路线都完成共 980。自动验收还检查了对第二只野猪重复拍摄、重复命中和离开森林后返回的情况。

这是虚构的观察与训练任务，森林分布和动物出现位置由游戏生成。龟屿许愿井附近 370 米不生成大型陆生动物，避免它们穿过庙宇花园和栈道。现实中请保持距离，不追逐或投喂野生动物。新加坡公园局收录了[野生动物相遇指引](https://www.nparks.gov.sg/visit/when-visiting-parks/when-encountering-animals)和[野猪相遇指引](https://avs.nparks.gov.sg/wildlife/encountering-wildlife/wild-boars/)。

## 观察资料与画面取舍

| 参考资料 | 在游戏里检查的细节 |
| --- | --- |
| [新加坡公园局的水鹿资料](https://biodiversitysg.nparks.gov.sg/our-biodiversity/mammals/ungulates-hoofed-animals/sambar-deer/)、[李光前自然历史博物馆的本地水鹿记录](https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/11/2025/12/NIS-2025-0122.pdf#page=1)和[本地照片](https://www.zaobao.com.sg/lifestyle/history-heritage/story20250807-7252207) | 雄鹿的角枝、肩颈和耳朵先决定轮廓。雌鹿无角，体量较小。侧面检查背线、鼻梁及眼周。 |
| [公园局的野猪资料](https://biodiversitysg.nparks.gov.sg/our-biodiversity/mammals/ungulates-hoofed-animals/wild-boar/)和[本地野猪照片](https://www.ourwildneighbours.sg/our-wild-neighbours/wild-boar) | 重心靠前，头低、肩高，鬃毛沿背线分束。口鼻、耳部和短尾分别着色，分趾蹄和副蹄单独建模。 |
| [新加坡森林生态资料](https://biodiversitysg.nparks.gov.sg/our-ecosystems/food-webs/food-webs-in-our-forests/) | 落点使用真实林地覆盖，绕开主路、建筑和已登记树干。入口附近保留便于观察的林下空隙，路线中仍保留树干、低草和坡面。 |
| [theHunter 的追踪和动物感知设计](https://callofthewild.thehunter.com/en)和[PlayStation 的游戏摄影文章](https://blog.playstation.com/2008/12/08/motorstorm-pacific-rift-photography-101/) | 脚步、气味、视线、动物的反应和有限时效的痕迹形成一次追踪。摄影奖励强调时机、轮廓和构图。未引用其他游戏的素材或动作数据。 |

## 资产和运行方式

`art/sg-hunt-study.blend` 是为 CityPatch 制作的水鹿和野猪可编辑源文件，包含体块截面与重拓扑后的皮肤。运行时只读取 `plugins/wildlife/bodies.js` 中经过压缩的顶点、毛色和骨骼权重。Blender 脚本会在 `test/output/sg-hunt/sculpt/` 写出新的工作文件。照片只作造型对照。

`plugins/wildlife/model.js` 将躯干、颈头、耳尾、四肢和蹄部拆分为 22 个关节。着地期间以世界坐标锁定蹄部，离地后放松下肢再伸向下一步。快速移动时调整接地时长和四肢相位。转头、竖耳、低头吃草和呼吸由独立动作叠加。毛皮细节在远处过滤，避免细线在动物转身时闪动。

`plugins/wildlife/index.js` 管理观察范围、蹄迹、评分和奖励，`plugins/wildlife/overlay.js` 绘制取景与追踪提示。野生动物手记和摄影图集各有插件存档。战术插件收集场景内的标记目标，通过遮挡检查后确认命中。画面里的每一片叶子都参与着色，只有登记过的碰撞体参与可见性测试，少数蕨叶或细枝可能挡住镜头但未降低评分。

## 复查方法

在项目根目录运行以下命令。浏览器诊断使用带调试控制的临时页面。正式玩家验证需要从地图入口操作，并在图集中复查存档。

```sh
node test/sg-hunt.mjs
node test/sg-hunt-motion.mjs
node test/sg-people-stage.mjs huntMotion wildlife-motion 384
node test/sg-hunt-play.mjs wildlife 1920 hunt
blender --factory-startup -b --disable-autoexec -P test/sg-hunt-sculpt.py
```

动作测试覆盖三组坡度、三种造型和三档速度。记录每一帧的关节角变化、触地漂移、蹄部最低点与鼻尖离地高度。蹄部穿地上限 1.5 厘米，接地相邻帧偏移上限 2.4 厘米。浏览器诊断覆盖进入林地、确认蹄迹、摄影入册、蹲行、屏息标记、逃离及回访，另外输出三个近景机位供检查毛色与肢体。后者是验收机位。

受限于实时预算，动物是按区域生成的近场种群。远离森林后不会继续模拟它们的迁徙、繁育与昼夜生活。地图落点、动物行为和奖励是游戏设计，不能据此推断野外动物所在位置。

### 城市与高架水岸的边界

将克制的虚拟追踪玩法保留在合适的林地。城市景观使用的粗尺度林地数据可能覆盖公共花园、码头、港区和桥面。龟屿、亨德森波浪桥、植物园和大士货柜区排除大型动物。万态按建筑与栈道的实际占地排除，水库使用各自水位。初始生成、自动铺设的脚印、受惊后的移动目标与逐帧落脚点均遵守这些限制。`node test/sg-hunt.mjs` 复测记录、摄影和虚拟标记，也包含上述场景和模拟栈道的边界测试。

