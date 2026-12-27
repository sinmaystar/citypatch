# 新加坡 · CityPatch 地理数据

本包附有游戏使用的地图数据库、路网补丁和离线读取程序。包含新加坡本岛和周边海域。游戏用另一组美术模型代替部分地标的默认轮廓。虚构任务、海上训练基地、地下与室内行走高度、海底起伏和许多建筑细节为创作内容。请勿用于实际导航或工程测量。

## 使用

解压至空目录，进入目录后执行下列命令。只需 Python 3 和标准库。

```sh
python3 cities/singapore/geo/features.py
python3 cities/singapore/geo/features.py --name 'Jewel' --out jewel.geojson
python3 cities/singapore/geo/features.py --name 'Orchard Road' --out orchard.geojson
python3 cities/singapore/geo/features.py --out singapore.geojson
```

最后一项会导出全量轮廓和线要素，文件较大。在项目目录或数据包目录内也可以用近期 Node.js 运行 `node test/sg-data.mjs 'Jewel|Orchard Road'`，按游戏方法读取道路、水位和地面。两套读法略有差异，原始矢量中保留了会被运行时特殊码头模型替换的线。

- `cities/singapore/survey.bin.gz` 依次为高程与水深字节栅格、地表类别字节栅格、变长矢量段、点集和 UTF-8 地名表。格网 7680 × 5120，每格 8 米。西北起点为 (−37888, −24576)，投影约定 x 向东、z 向南，x = (经度 − 103.882) × 111290，z = (1.275 − 纬度) × 110575。矢量量化步长 0.125 米并不代表测绘精度。
- `cities/singapore/geo/material.gz` 是年度中值影像推导的地表分类和色调参数。`cities/singapore/geo/distant.gz`、`cities/singapore/geo/atlas.jpg` 分别供远景与概览使用。`cities/singapore/geo/quays.json` 为细化的滨水边线，`cities/singapore/geo/reservoirs.json` 为水库补丁，`cities/singapore/geo/rail.json` 为游戏轨道。地形预处理见 `cities/singapore/geo/ground.py`、`cities/singapore/geo/finish.py` 及 [水库说明](RESERVOIRS.md)。
- `cities/singapore/art/sg-street-markings` 保存车道、转向限制、连接线、步行桥隧和选路索引。公交、停车区、组屋场地及其他地标测绘数据在 `art` 对应子目录。场景、载具与游戏程序另行交付。
- `cities/singapore/geo/stats.json` 为构建计数，含地块、建筑分部和部分特殊结构。建筑记录数不等于独立地址数。高度源按优先级包括标注高度、楼层、组屋资料、遥感校准和类型推算。空间留出验证见 `cities/singapore/geo/accuracy.json`，高层估差尤其大。无街景影像随包分发。

## 数据来源与变更

- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). 街道、建筑、滨水轮廓、交通及地点数据经裁切、重投影、量化、简化、连接和扩充。来自 [OpenStreetMap France](https://download.openstreetmap.fr/extracts/asia/) 的 Singapore 摘录和马来西亚背景。新加坡 PBF 源快照 2026-12-23 00:34:30 UTC，SHA-256 为 `2632fdee42f483fc4dab92d4e3cf85e659bae572ce93595f255bc358db987971`。本包中的衍生地理数据库依 [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。各独立内容保留其各自授权。
- Google Research, [Open Buildings 2.5D Temporal](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_Research_open-buildings-temporal_v1), June 2023. ODbL 1.0. Contains modified Copernicus Sentinel-2 data (2023). 提取高度和存在概率，在已有标注上校准后仅用于缺失高度。
- © [ESA WorldCover project 2021](https://esa-worldcover.org/en/data-access). Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). 从 RGBNIR 年度中值推算植被覆盖和本地材质类别，重采样及量化，见 `cities/singapore/geo/reflectance.py`。
- [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)，Terrarium 第 12 层。陆地参考 [NASA SRTM](https://github.com/tilezen/joerd/blob/master/docs/data-sources.md)。重采样、去噪、海岸修平。水库另用 Copernicus GLO-30，相关声明见下文。
- Contains information from the Housing & Development Board, Singapore, accessed via data.gov.sg, made available under the [Singapore Open Data Licence](https://data.gov.sg/open-data-licence). 使用 [HDB Property Information](https://data.gov.sg/datasets/d_17f5382f26140b1fdae0ba2ef6239d2f/view)、[HDB Existing Building](https://data.gov.sg/datasets/d_16b157c52ed637edd6ba1232e026258d/view) 和 [HDB Carpark Information](https://data.gov.sg/datasets/d_23f946fa557947f93a8043bbef41dd09/view) 做轮廓、层数及停车场匹配。车位布局由游戏估算。


### Reservoir stages

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.

## 巴拉湾近岸

圣淘沙南侧 384 × 320 米窗口保留 2 米采样的海岸线有符号距离。`cities/singapore/art/sg-heritage/palawan-grid.json` 的距离以分米计，内陆为正，范围限制在正负 22 米。由同一份 OpenStreetMap 海岸线经 `cities/singapore/geo/palawan.py` 离线计算。在 `cities/singapore/map/palawan-shore.js` 中恢复沙滩及浅水梯度，混合回原高程。未采集实地测深数据。

