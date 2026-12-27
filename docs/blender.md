# Make a walkable home · 用 Blender 做一栋能走进去的房子

![潮汐小筑的门廊、雕花百叶与五脚基，Blender 独立棚拍](media/veranda.jpg)

这个练习用[一栋虚构的小屋](../models/tide-house)试门口净空、室内镜头和灯光。屋顶、五脚基、楼上百叶的比例参考[新加坡市区重建局对店屋的介绍](https://www.ura.gov.sg/conservation/conservation-resources/understanding-the-shophouse/)和[坤成路街景](https://www.visitsingapore.com/neighbourhood/featured-neighbourhood/katong-joo-chiat/shophouses-koon-seng-road/)。上图是 Cycles 单体渲染。下方是浏览器里换过立面的街区。

## 只给自己玩的家

在根目录完成[安装](../README.md)，准备桌面 Blender。命令优先找 `BLENDER` 环境变量指向的可执行文件，然后找 macOS 默认安装和 PATH 上的 `blender`。

```sh
npm run home:new -- my-house quayside tide-house
# Open .local/models/my-house/house.blend in Blender, edit and save.
npm run model:export -- .local/models/my-house
npm run studio -- quayside --private --place tide-house
```

第一次可以直接试跑。然后给门框换一种材质，或在门廊两边各挂一盏纸灯笼。用米制，Z 轴向上，让门面朝 Blender 的 −Y 方向。保留已有标记。在原位保存，再次执行导出。导出器关闭自动运行，先验证临时文件，成功后才替换 GLB。工作台会提示重新载入。按 W 从门外走到灯下，按 E。退出后刷新页面再走进去，确认灯仍然亮，另一个单元里的灯仍然灭。试试背对门、斜着走和在手机宽度下进出。

`home:new` 在 `.local/cities/<city-id>/models.json` 添加实例覆盖层。省略城市和实例时，优先选用已安装街区里的第一间房屋。命令会打印所选的工作台地址参数。也能明确指定位置，如 `npm run home:new -- my-flat singapore tide-house`，用 `npm run dev:private` 在 4181 预览整岛。私人预览只绑定本机。`.local/`、私人发布树和验证证据不进 Git。请自己备份原始文件。个人户型、真实地址、门禁、家人照片、藏在素材里的 EXIF 都应留在自己的项目里。

## 公开的虚构作品

![新港试作中加上实体灯笼的陶坊，浏览器实际画面](media/lantern.jpg)

这是一次独立贡献演练的画面。运行以下命令会从干净的示例开始，画面中的灯笼需要自己做。新港只在练习中创建。

```sh
npm run city:new -- new-harbour 新港
npm run model:new -- paper-house new-harbour workshop --at=0,0
# Edit models/paper-house/source.blend and model.json
npm run model:export -- models/paper-house
npm run model:check -- models/paper-house
npm run studio -- new-harbour --place workshop
```

`--at` 使用米制 X、Z 坐标，在街区添加新实例。命令会在三份城市词典中填入模型 ID 作为初始名称。为上面的例子取名时，编辑 `cities/new-harbour/locales/` 下每份词典的 `models.workshop.name`，让 `models.json` 里该实例的 `name` 与其中一份一致。

已有 Tide House 示例的街区可以指定旧实例 ID 并省略 `--at`，命令会替换实例并清除该处的调色覆盖。只指定模型名时，命令只创建模型文件。用 [模型清单约定](cities.md) 将其放到地图上。如果需要检查灯光互动，先为城市添加 `plugins/homes.json`，并启用 `homes`。关闭工作台后运行 `npm run check:cities` 和 `npm run verify -- run districts/new-harbour`，检查门前、入户和重载。重新命名材质时同步修改 `finishes` 和所有实例的 `palette`。

## 几何与交互约定

| Blender 对象 | 用途 |
| --- | --- |
| 普通 mesh | 一张活动场景，应用变换。实体窗框、墙厚、门洞和家具都要在 GLB 中。合并同材质的小零件，打包纹理。 |
| `CITYPATCH_SOLID_WallL` | 独立直立长方体。只绕 Z 轴旋转。墙、桌子和较高门槛都要有，保留有效门洞。游戏隐藏这些辅助体。 |
| `CITYPATCH_ZONE_Home` | 室内直立长方体，可分多段。控制进屋后的第一人称过渡和可用开关。 |
| `CITYPATCH_PATH_00` 到 `CITYPATCH_PATH_03` | 依次编号的空物体。第一个在屋外，最后一个在室内。贴地，至少两个。检查沿途碰撞和可视网格。 |
| `CITYPATCH_LIGHT_reading` | 空物体。可交互光源的位置，放在室内触手可及的高度。 |
| `CITYPATCH_GLOW_reading` | 可选发光灯罩网格，与同后缀的光源成对。开灯后的光晕和亮面要能从走入方向看见。 |

标记必须是独立叶节点，后缀只用 ASCII 字母、数字、连字符、下划线。避免 Blender 自动加的 `.001`。导出时 Blender +Z 变成游戏 +Y，−Y 变成 +Z。实例 `yaw` 用弧度。模型原点放在地面。当前是地层步行路径，给二楼画一段台阶不会自动创建可走楼层。

[模型清单](../schema/model.schema.json)声明作者、来源、修改、权利和类型，`home` 要有动线，`landmark` 可做纯外观。可以只提交 GLB、清单和写清制作方法的 `source.md`。设置 `source` 为该文件名。`entryCheck` 是一项可测试的承诺。声明 `{"input":"forward","light":"reading"}` 后，驱动器会从地图落点实际按 W 进屋操作这盏灯。转弯才能到达的布局需要补一条可复现的真人操作路径，不能用改坐标来代替。

[验证器](../tools/models.mjs)要求 glTF 2 的自包含静态 GLB，至多 12 MiB、180,000 个可见三角形、1,400 个节点、96 种材质、400 个绘制调用、24 × 1024² 个纹理像素、240 个实体碰撞体和 6 个开关。构件保持在原点各轴 ±180 米内。不要外链纹理、添加骨骼或动画。网格预算按实例计算，街区中重复摆放仍有绘制成本。

## 试走与导出验证

在标题页选「街区布局」调整朝向和间距。橙色路径是 Blender 标记转换后的米制坐标。点击「从门口试走」后，要从街道走进去，既看脚下的门槛，也看角色、镜头与左右邻居。查看[平面图操作](cities.md#用平面图调整位置)。

改动导出器时，需要额外验证一次真实的 Blender 交付。在已检查并信任的仓库中运行 `npm run verify:studio -- run blender`。它修改临时复制的示例屋、导出、检查材质和新增顶篷，故意删掉一个路径标记，再确认上一次的 GLB 仍可用。详见[验收配方](../.agents/skills/verify-citypatch-studio/features/blender.md)。只运行 `npm run test:studio` 会跳过此项。

## 交付前再看一次源文件

对**自己的可信项目**，打包资源，删除脚本、链接库和个人信息。把文件浏览记录清空后另存一份供复核的副本。下面用 PATH 上的 Blender，输出目标必须还不存在。

```sh
blender -b --factory-startup --disable-autoexec models/paper-house/source.blend \
  --python-exit-code 1 -P tools/blender/privacy.py -- .local/review/paper-house.blend
npm run model:export -- models/paper-house .local/review/paper-house.blend
```

检查副本的图片、对象、材质名和再导出的成品，在本地备份工作文件，用复核过的副本替换公开 `source.blend`。运行 `npm run check:repo`。此工具能查一些泄露痕迹，无法判断户型或室内照片是否能识别住户。陌生人提交的 .blend 和脚本只按[安全指南](../SECURITY.md)审查。完整样屋生成脚本在 [source.py](../models/tide-house/source.py)，日常只改 .blend 不需要重烘焙整栋。

English quick path — start private with `npm run home:new -- my-house`, edit `.local/models/my-house/house.blend`, then export and preview as above. For a public work create a **separate fictional model** with `model:new`. Keep the markers in the table. Check the door from both sides, verify the lit room after refresh and inspect all assets for personal information. See [contribution requirements](../CONTRIBUTING.md).
