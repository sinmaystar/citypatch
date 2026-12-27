# Build a district · 新建街区

目标是在不修改引擎的情况下，加一座玩家能进、能玩、能保存进度的城市。下面用虚构的新港示范。默认模板是一块有步道和绿地的 64 米见方街区。

## 先跑通一条街

在仓库根目录完成 [安装](../README.md)，然后执行下列命令。

```sh
npm run city:new -- new-harbour 新港
npm run studio -- new-harbour
```

打开终端的本地地址，进入街区后沿步道行走，按 **M** 检查入口。工作台默认使用 4182，可通过 `PORT=4184 npm run studio -- new-harbour` 改端口。按 Ctrl+C 关闭。省略城市时，工作台在安装清单中选择第一个可玩的 `district`。只有测绘城市时，使用 `npm run dev`，或先创建一个街区用工作台编辑。

新建街区独立生成地图、空的模型清单和三套语言包，默认只提供探索。通过 [Blender 指南](blender.md) 放置第一间屋，或参考 [屿湾示例](../cities/quayside) 添加球场、站点和玩法。编辑器可通过 [.vscode/settings.json](../.vscode/settings.json) 读取本地 JSON Schema。

| 文件 | 负责什么 | 示例 |
| --- | --- | --- |
| [city.json](../schema/city.schema.json) | 稳定 ID、预设、显示名称、作者、来源 | 把 `name` 改成地名原文，在 `locales/{en,zh-CN,zh-TW}.json` 设置各语言的标题与说明。 |
| [map.json](../schema/map.schema.json) | 出生点、范围、铺地、街景、建筑块、球场、载具和停靠点 | 在 `stops` 加入名称与描述，并将对应文案加入城市语言包。 |
| [models.json](../schema/models.schema.json) | 模型实例和它在地图里的位置、朝向、材质覆写 | `model` 可多次使用，`id` 每个实例独立。保留原 ID 可以保留这扇门里的开关状态。 |
| [plugins/&lt;id&gt;.json](../schema/plugin-settings.schema.json) | 每个玩法独立启用，数值越大互动优先级越高 | 为已有房屋添加 `plugins/homes.json`，设置 `"enabled": true` 即可启用室内灯具互动。 |

工作台只编译所选街区和用到的模型。修改清单、重新导出 GLB 或改动共享代码后，标题页自动刷新。游戏中需要点「重新载入」，不会在投篮途中强制重开。失败时红色提示会指出错误，继续使用上一版。首次启动就失败则先修正输入再重启。脚本、依赖、架构或构建器变更请重启工作台。

## 用平面图调整位置

![屿湾工作台里的街道、五栋排屋、球场和入户路径](media/layout.png)

从标题页进入「街区布局」。也可以打开控制台打印的 `PLAN` 地址。图中的墙体来自 GLB 碰撞体，绿色区域表示室内，橙线连接 Blender 的进门路径标记。图按站立角色能碰到的高度切开，不画天花板。树冠和街道设施只表示大致范围。

在已安装的屿湾示例中，按下面的步骤试用编辑器。

1. 选择「海风客舍」，点「看户型」。试着把 X 调到 10.75。相邻的门会被堵住，此时不能下载或试走。点「复原位置」。
2. 试试 X 12.9、Z 0.1、角度 1.5°。也可以拖动房子，或选中平面图后按方向键微调。拖空地平移，滚轮缩放。编辑器把角度转换成清单需要的弧度。它和打包器共用门前、墙体、车辆与落脚点检查。
3. 点「从门口试走」，用正常按键或摇杆入户。回到标题页可返回布局或使用原稿。试走只在当前标签页保存坐标草稿，直接打开工作台根地址会使用磁盘布局。进度仍按这座城市和实例 ID 存储。
4. 点「下载布局」。逐项比对下载的 `models.json`，确认后放到面板标明的路径。普通模式导出所选街区全部实例。`--private` 只允许选择和导出个人覆盖层里的实例，文件放在 `.local/cities/<id>/`。两种模式都不会从浏览器直接写仓库。如果工作台发现源文件已更新，先检查磁盘上的改动，再重新载入。

当前编辑器用于调整已有实例。新模型、新地图或新增互动可通过对应内容文件添加。标题页和布局编辑器共用语言偏好，支持英语、简体中文、繁体中文。切换语言时保留当前标签页通过校验的布局调整。界面文案维护在 `tools/studio/locales/`，城市和地点文案维护在城市包里。修改工作台时按[创作者验收步骤](../.agents/skills/verify-citypatch-studio/SKILL.md)验证公开和私人布局。

## 地图约定

- 一个单位一米。X 向东，Y 向上，Z 向南。`yaw` 使用弧度，0 朝北，π/2 朝东。平地为 Y = 0。以 Blender 制作的建筑面向本地 +Z 时，玩家从南向北进入。检查侧墙和门框时也要试一个非直角旋转。
- 地图边界是 `west < east` 和 `north < south` 的矩形，每边大于 12 米且不超过 4,096 米。先在边界内铺设 `lots`，再安排 `blocks`、`plants`、`furnishings` 和可进入的模型。出发点、球场入口、站点和门前要有净空。贴着路边的树冠可以遮阳，树干会挡人。
- `lots` 是地面矩形，`blocks` 是带碰撞的背景建筑。可进入模型只放在 `models.json`。在相同位置再放一个建筑块会堵住整栋屋。验收时让角色从街道走到后院。
- `courts` 用数字 ID 和米制长宽。篮球场和羽球场分别试用 17 × 17 和 10 × 17。场地会计算球网、立柱、篮圈和出生位置。先给四周留出余量。在城市的 `plugins/<id>.json` 内用 `vehicles` 声明停车位。骑行支持 `bike` 和 `moto`。可省略编号以使用插件名和局部序号，也可指定城市内唯一的整数 `id`。`site` 引用同一配置中的场地，移除场地包也会撤掉相应车辆。两侧至少留一处可下车的净空。
- 每个 `stop` 要有独立 ID、名称、描述、位置与朝向。印记按 ID 存储，调整顺序不清零。多个互动区重叠时玩家先看到排序靠前的动作。避开球网、车座和别的印记区域。
- 钓点放在 `map.fishing`，在玩法清单加 `"fishing"`。例如屿湾南岸的 `{"id":"breakwater","name":"灯影外堤","x":0.97,"z":31.4,"yaw":3.142,"habitat":"shore","depth":4.2}`。角色站在岸上面向海面。`depth` 是水深（米），`habitat` 选 `shore`、`reef`、`estuary` 或 `pelagic`，决定鱼种权重。检查器会沿实际鱼线方向试投，确认落点属于这个钓点。走到附近试一次，再从地图传送试一次。
- 覆盖 `palette` 时用 Blender 里完全一致的材质名和 `#rrggbb`。颜色属于实例，不改变共享 GLB。用 [Blender 指南](blender.md) 创建新模型。

把可交互场地和停放的载具写进所属玩法的 `plugins/<id>.json`。地图可以保留与玩法无关的街道和公共建筑。关掉玩法后，专属车位、按钮、提示与资源也应消失。给有些楼层才开放的场地标明高度。从地图传送时先落在家具旁边，等玩家选择入座再移动人物。用 [区域测试](../test/fixtures/README.md) 覆盖数据变化。

## 从工作台走到网页

```sh
npm run check:cities
npm run verify -- run districts/new-harbour
npm run dev
```

最后一条会重建正式网页并启动服务。访问 [新港](http://127.0.0.1:4179/new-harbour/) 或从首页选择「切换城市」。验证器使用另一个临时地址和空存档，读取每个新街区的菜单、活动状态、门前画面和重新载入结果。完整覆盖用 `npm run verify -- run districts`。新增玩法仍要补充[专门的玩家验证](../.agents/skills/verify-citypatch/features/README.md)。

## 当前边界

`district` 支持平坦街区、静态建筑、步行与有限载具。它不会根据街道名下载现实地图，也不提供自动路网、站点时刻表或任意楼层寻路。`survey` 使用[同一套导入与分块流程](surveys.md)处理实际城市的投影、地形、海岸和道路。香港使用通用场景，新加坡另有审查过的精细场景。北京和西安保留测绘数据，在 `city.json` 设置 `status` 为 `coming-soon`，首页会显示预告。为场地[翻译名称](languages.md)后即可用 JSON 组合[已有玩法](activities.md)。详见[架构](architecture.md)。

English quick path — run `npm run city:new -- my-port "My Port"`, then `npm run studio -- my-port`. Edit the city, map and model files. Enable each activity under `plugins/`. Run `npm run check:cities` and `npm run verify -- run districts/my-port`. The public route becomes `/my-port/` after `npm run dev`. Survey cities use the game preview from `npm run dev`.
