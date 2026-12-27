# CityPatch

用浏览器漫游新加坡，搭机场轻轨看雨漩涡，骑车穿过街区，或在自己用 Blender 搭的家里开灯。

**[第一次玩](Singapore.md) · [新建城市](docs/cities.md) · [制作小屋](docs/blender.md) · [组合玩法](docs/activities.md) · [给开发者](CONTRIBUTING.md) · [给 Agent](AGENTS.md)**

![星耀樟宜，森林谷底层仰拍雨漩涡](docs/media/vortex.jpg)

在标题页或设置里选择 **English、简体中文、繁體中文**。语言会随你切换城市，存档留在各自的城市。正式演出、站点、建筑高度和道路通行条件以现实为准，游戏地图包含推算、简化与虚构内容，请勿用来导航。

| 城市 | 在这个版本可以做什么 |
| --- | --- |
| 新加坡 · 主推 | 从鱼尾狮公园出发，去樟宜看雨漩涡，试试街区驾驶、茶席、轨道交通与海上演训。城市仍在打磨。 |
| 香港 · 预览 | 在维港散步、钓鱼、乘渡轮或潜水寻找记录仪，在启德起飞。使用实测地理底图与简化建筑，部分地点和路线为游戏设定。 |
| 北京、西安 · 敬请期待 | 两个城区范围的真实测绘数据已入库，可运行[导入和检查工具](docs/surveys.md)。首页保留预告，暂未开放游玩。 |
| 屿湾 · 示例街区 | 在虚构街区试走一间 Blender 小屋，打球、骑车、钓鱼，或用工作台修改布局。 |

## 本地开始

在仓库根目录使用 [.nvmrc](.nvmrc) 指定的 Node.js、npm 和 Python 3.9 以上版本。需要支持 WebGL 2 的浏览器，建议打开硬件加速。首次安装要联网。运行游戏无需服务器账号、地图密钥或 Blender。

```sh
npm ci --ignore-scripts
npm run dev
```

等终端打印地址。默认配置可打开 [新加坡](http://127.0.0.1:4179/)、[香港](http://127.0.0.1:4179/hong-kong/) 或 [屿湾](http://127.0.0.1:4179/quayside/)。按 Ctrl+C 关闭。只重启已有构建可用 `npm start`。

| 想做什么 | 从哪里开始 |
| --- | --- |
| 去樟宜看瀑布 | 在鱼尾狮公园按 **Shift + M**，选「飞行间隙」的乘车站，快速抵达。用 **E** 登车，**F** 望向窗外，出现提示时按 **J**。 |
| 拍一张可下载的照片 | **I** 打开摄影簿，找「大堂吊灯」，点「去取景」。按 **C** 拿起相机，**J** 拍摄。回到摄影簿点照片下载。 |
| 看自己的家 | 进入屿湾，按 **W** 穿过骑楼，到灯旁按 **E**。也能在新加坡按 **M** 搜索 `Tide House`。两处共用模型，灯光状态独立。 |
| 水下看鱼、抄网留影 | 屿湾按 **M** 去「灯影外堤」，**E** 抛竿，**K** 换饵。等「咬钩」再按住 **J**，张力升高时松手。抄网后 **J** 留影、**K** 放流。在地图的渔获图鉴下载原图。 |
| 骑车、打球、沿海集章 | 在屿湾按 **M** 选目的地，再按互动提示开始。**WASD** 移动，拖动转向，**V** 换视角。手机可用屏幕摇杆和按钮。 |

![鱼尾狮公园的原创浪花喷泉](docs/media/wave-bloom.jpg)

公开版在鱼尾狮公园使用为游戏创作的「浪花喷泉」。公园沿用真实地名。这件作品在现实中不存在。
![夜晚的滨海湾水幕](docs/media/show.jpg)

三张照片是新加坡模拟巡游中由游戏相机保存的原图。地图数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 及其他来源，详见[数据说明](cities/singapore/geo/SOURCES.md)。[玩法和制作记录](Singapore.md)列出更多旅程、建筑、车辆、街道和人物。

## 给城市作者

```sh
npm run city:new -- new-harbour 新港
npm run studio -- new-harbour
```

工作台只构建所选街区。点击「街区布局」，可在[平面图](docs/cities.md#用平面图调整位置)拖动排屋、检查入口、试走和下载布局。编辑 `cities/new-harbour/` 里的地图、模型和各个玩法的 JSON，改变地面、入口、建筑组合和互动顺序。街区模板从一片平地开始。接入真实城市可沿用[测绘包导入流程](docs/surveys.md)。主推城市由 [citypatch.json](citypatch.json) 选择。

- [小屋教程](docs/blender.md)带你从 [starter.blend](models/tide-house/starter.blend) 到可互动的 GLB。个人住宅用 `npm run home:new -- my-house`，工作文件留在 `.local/`。
- [创作者验证](.agents/skills/verify-citypatch-studio/SKILL.md)检查两种布局、坏文件恢复和真实 Blender 导出。
- [架构](docs/architecture.md)说明存档、资源和依赖方向。[玩法接口](docs/activities.md)、[三语词典](docs/languages.md)和[实玩验证](docs/plugin-proof.md)说明怎样独立贡献一个插件。
- [验证地图](.agents/skills/verify-citypatch/features/README.md)记录玩家入口和成功条件。用 Chrome 或 `npx playwright install chromium`，然后运行 `npm run verify -- run districts/new-harbour`。
- `npm run check` 检查源文件、依赖、测试和正式构建。`npm run test:regional` 运行已安装城市的区域回归。`npm run verify -- run all` 从空存档验证所有登记入口，会花较长时间。
- `npm run build:offline` 生成新加坡单文件 [使用说明](Launch.txt)。网页发布目录是 `dist/`。参见[交付与 Cloudflare 演练](docs/hosting.md)。

## English quick start

CityPatch is a browser game and a toolkit for community-built places. Play in English, Simplified Chinese or Traditional Chinese. Use the Node version in `.nvmrc` and Python 3.9+. Run `npm ci --ignore-scripts` and `npm run dev`. Open [Singapore](http://127.0.0.1:4179/) for the surveyed island, [Hong Kong](http://127.0.0.1:4179/hong-kong/) for the harbour preview or [Quayside](http://127.0.0.1:4179/quayside/) for a small neighbourhood. Choose a language and enter the city. Move with WASD, drag to look, press E to interact and M for the map. In Quayside walk straight through the front door and try the light.

[Contributing](CONTRIBUTING.md) covers the first change, evidence and review. [AGENTS.md](AGENTS.md) routes automated development. See the [design decision](docs/decisions/0001-platform.md) and [failure review](docs/reviews/platform.md) for the engineering history.

**Public development preview.** The owner has not selected a repository-wide licence. See [rights and attribution](RIGHTS.md) for the terms of the individual inputs. Do not share private home plans. Report sensitive problems [privately](SECURITY.md).
