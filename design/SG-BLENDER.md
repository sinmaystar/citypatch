# CityPatch · 新加坡模型工程

> 这是早期 Blender 单独交付包的索引。Git 仓库保留生成程序和游戏资源，未包含文中的整岛工程或交付压缩包。编辑随仓库提供的样屋见 [Blender 指南](../docs/blender.md)。

使用 Blender 5.2.1 LTS 打开。先解压，直接打开下表里的工程。关闭自动运行脚本也能查看。查看器较慢时先用实体显示，隔离一座建筑，再打开材质预览。整岛场景约 579 MiB，打开、撤销和渲染需要更多内存。想看机场细节，建议直接打开 Jewel 工程。

| 想看什么 | 从哪里开始 |
| --- | --- |
| 星耀樟宜森林谷、穹顶、瀑布与地下层 | `test/sg-build-output/resort/Jewel Changi Airport.blend`，10,549 个对象，88 部相机，224 盏灯 |
| 航站楼与高架列车 | 同目录的 `Changi Airside.blend` 和 `CrystalMover.blend` |
| 金沙、莲花、摩天轮、双螺旋桥和温室 | 同目录的 `Marina Bay Sands.blend`、`ArtScience Museum.blend`、`Singapore Flyer.blend`、`The Helix.blend`、`Cooled Conservatories.blend` |
| 达士岭、亨德森、滨海艺术中心 | `cities/singapore/art/sg-street-pinnacle/Duxton.blend`、`cities/singapore/art/sg-street-henderson/Henderson.blend`、`cities/singapore/art/sg-durians/Esplanade.blend` |
| 莱佛士、赞美广场、旧禧街、克兰芝、维多利亚、骑楼 | `test/output/sg-heritage/` 下的 Raffles、CHIJMES、HillStreet、Kranji、Victoria、Bussorah 等工程 |
| 浪花喷泉与皇后坊 | `test/sg-build-output/Wave Bloom.blend` 和 `test/output/sg-island/empress.blend` |
| 全岛空间关系 | `test/output/sg-island/Singapore.blend`，16,049 个对象，2,196 个网格，11 部相机 |
| 街车、公共交通、轨道和鱼 | `art/sg-cars/Roads.blend`、`cities/singapore/art/sg-street-fleet/Transit.blend`、`cities/singapore/art/sg-rail/EastWest.blend` 和 `test/sg-fish-output/Singapore-fishes.blend` |

## 查看和编辑

- 在大纲视图搜索相机或物体。选中网格后用小键盘句点聚焦，斜杠切换局部视图。部分资产库没有相机和灯光。打开场景时请保留原单位，修改共享网格前确认是否要影响全部实例。
- 城市总图适合检查平面、空间密度与地标位置。单体工程保留高精度构件。两者的层级不同，近处的乘客、水粒子、镜头反射、动态光照、交互及碰撞在 Three.js 内完成。直接按 F12 会看到当前工程的渲染设置，不能据此预览所有游戏效果。
- `CityPatch-Blender.zip` 内的 `Scenes.json` 列出 56 个工程及其对象、网格、灯光与相机数量。所有工程均用后台模式逐一打开检查。11 个外部图像依赖和达士岭的树木库打进各自交付副本后又重开一次，源文件保留原状。没有逐一渲染所有工程的全部相机。
- 数据依据见 `cities/singapore/geo/SOURCES.md` 和 `Singapore-Data.zip`。街景照片仅用于观察，无街景全景图包。公共建筑和地形存在简化、推断和年代差异。附带 Python 脚本供查看建模方式。需要重新导出时用完整源码、对应的缓存和构建脚本，直接编辑 .blend 不会改写已发布的游戏。
- 各设计文档的测试路径相对于原项目。整个测试缓存、临时导出和开发期逐帧序列没有随压缩包分发。成品图和两个分辨率的短片另在 `CityPatch-Portfolio.zip`。
