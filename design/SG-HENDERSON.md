# 亨德森波浪桥与南部山脊

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

在地图中定位亨德森波浪桥即可直接到达主跨。沿桥向东走到花柏山广场，可朝凉亭下行去亨德森路，也可顺主径继续走向花柏山路。向西接直落布兰雅山径及一条短支路。桥上有七处供玩家停留的座位，靠近后按 **E** 坐下，用鼠标看风景或按 **空格** 依次转向东端、山谷和西端。再按 **E** 回到步行道。另有十一处长凳空间供游人使用。

## 可追溯资料与尺度取舍

- 由 [新加坡旅游局的建筑清单](https://www.visitsingapore.com.cn/things-to-do/top-things-to-do/iconic-architecture/) 定位特色桥梁。道路方向、亨德森波浪桥与两端步道的连接点来自项目已有的新加坡 [OpenStreetMap](https://www.openstreetmap.org/#map=18/1.2760/103.8155) 数据。原始几何由 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) 提供，遵循 ODbL。
- 取 [国家公园局的 274 米桥长与七道波浪](https://www.nparks.gov.sg/visit/parks/telok-blangah-hill-park/special-features/henderson-waves)、[新加坡建设局 2011 年奖项说明第 3 页](https://www.bca.gov.sg/Publications/others/BCAAwards2011_CPA_projects.pdf#page=3) 的约 8 米外宽，保留 [政府项目资料](https://www.ctrlshift.gov.sg/stories/engineering-marvels/southern-ridges/) 给出的约 36 米桥面至路面高差。桥名标记只覆盖部分有效长度，西端需要延伸到相接山径。
- [结构工程师 Tyréns AKT](https://tyrensakt.com/projects/henderson-waves/) 描述了黄巴劳木、渐缩桥墩、双曲面钢结构与 57 米主跨。其项目页记载的长度与公园局版本有出入，游戏采用后者。结合 [Southern Ridges 案例](https://casestudies.uli.org/wp-content/uploads/2016/06/Southern-Ridges-PDF.pdf#page=3)、[RSP 项目图](https://rsp.design/project/henderson-waves/)、[新加坡总统设计奖实照](https://pda.designsingapore.org/award-recipients/2009/henderson-waves/) 和 [横截面图](https://en.wikiarquitectura.com/building/henderson-wave-bridge/) 重建主跨 57 米、其余六跨各 24 米、四上三下交替的轮廓。两端引桥从桥面剩余长度分配。龙骨按约 0.5 米排布。
- 逐张观察实景的 [西端入口](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.276989%2C103.814338&heading=132&pitch=0&fov=90)、[第一处弯肋](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.276760%2C103.814584&heading=134&pitch=0&fov=90)、[中央木凳与扶手](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.276051%2C103.815416&heading=113&pitch=0&fov=89)、[迎西的低谷段](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.275878%2C103.815895&heading=288&pitch=0&fov=90)、[花柏山广场与凉亭](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.275731%2C103.816271&heading=56&pitch=-3&fov=90) 和 [亨德森路仰角](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.276750%2C103.815746&heading=213&pitch=21&fov=90)，比对树篱、栏高、座面和坡向。实景仅用于比对，模型、标识和材质均由本项目生成。

桥面绝对高程、立柱、栏板与灯具细部、指示牌、广场座凳和楼梯级数按照片及地形推估，未经现场测量。入口树形接近真实肉豆蔻树，叶脉未按植物学特征区分。桥侧高程标识随游戏地形计算。夜间光照沿灯带和钢肋分布，人物主要接受环境光，部分座位仍偏暗。

## 制作和复现

- 在项目根目录运行 `blender --background --factory-startup --python-exit-code 1 --python cities/singapore/art/sg-street-henderson/sculpt.py` 即可重建 `Henderson.blend` 和 `parts.js`。Blender 5.2.1 已验证。以桥轴弧长、横距和高度参数生成桥面、钢梁、曲肋翼缘、螺栓、扶手、斜撑网、木座和 Y 形桥墩。将五种可重复段和一组桥墩分别烘焙双精度档。离线网页只打包压缩后约 246 KB 的模块，Blender 工程保留供编辑。
- `cities/singapore/places/parks/henderson-grid.js` 将步行碰撞、行人路径和视点与渲染使用的桥轴对齐。`cities/singapore/places/parks/henderson.js` 从同一钢肋截面重扫空间曲线。近景 247,375、远景 44,586 个三角形。木板错缝、划痕、磨损、湿润与背光在片元阶段计算。钢网单独绘制，按像素足迹积分两向细丝覆盖率，以免细线在远景变成闪烁的白点。`cities/singapore/places/parks/henderson-paths.js` 和 `cities/singapore/places/parks/henderson-park.js` 共用两端地形采样与台阶高程。
- `cities/singapore/geo/henderson.py` 的 `refine` 已接入整岛数据终加工。谷底旧地形将桥下公路抬高约 20 米。新剖面保留道路交叉口并平滑坡脚。首次修正改变 3,571 个地形样本。`test/output/geo/env/bin/python cities/singapore/geo/henderson.py` 可只读检查已有数据包。地面网格以 8 米采样，边坡局部形态仍有限制。
- `node test/sg-street-henderson-check.mjs` 覆盖桥面 2,741 个纵向站位，每站位测四条横距，验证行走面、纵坡、桥下多层地面、坡道和模型索引。桥面最大纵坡约 4.70%，横跨实际公路的样点距路面 35.16 至 36.64 米。
- `node test/sg-street-game.mjs ridge-check 832 ridgeway=0 ridge_across ridge_stairs ridge_faber ridge_hill ridge_across_reverse ridge_stairs_reverse ridge_faber_reverse ridge_hill_reverse` 在完整游戏中逐帧控制 W 和冲刺，按目标点改方向。四段往返都走通，无卡死、穿桥或 GL 报错。`perch=0 bench bench_1 bench_2 nightBench_2 benchWest benchEast` 测坐下、转向和退出。`walk=112 highland wave section landing` 检查 448 帧移动，栏网从清晰网格平滑缩为透光薄灰，入口的快速转场主要来自经过树叶和木牌。
- `test/output/sg-street/ridge-final/` 有 1920 × 1080 的日间和夜间取景。`ridge-motion` 中的逐帧指标包含场景和读回开销，仅供同机回归。高密树冠和走入花柏山林下时的细叶仍有亚像素闪动，未在移动真机验证。

| 视点 | X | Z | 地面 Y | yaw | pitch |
|---|---:|---:|---:|---:|---:|
| 主跨 | −7428.063 | −126.056 | 66.895 | 1.811 | −0.046 |
| 暖色灯带 | −7428.193 | −125.841 | 66.895 | 1.900 | −0.029 |
| 西端钢肋 | −7508.291 | −198.168 | 71.506 | 2.284 | −0.127 |
| 西望下弯 | −7368.435 | −99.984 | 64.123 | 5.137 | −0.009 |
| 空中侧影 | −7472.776 | −9.008 | 97 | 0.494 | −0.249 |
| 广场 | −7314.453 | −81.988 | 61.692 | 1.527 | −0.051 |

表内相机按站立眼高另加约 1.65 米，yaw 和 pitch 单位为弧度。

## 林冠与桥面复查

`cities/singapore/art/sg-street-henderson/finish.py` 按跨向与木条自身的铺设方向分配纹理坐标，在横向接头处保持连续，肋间木条保留小幅色差。导出桥面尺寸和游戏网格均与调整前一致。

`context.mjs` 从游戏重新取样周边 4 米网格、亨德森路和树群，`forest.py` 将 33,489 个高程点与 1,076 株实例连接到 Cycles 场景。旁侧道路和林木来自游戏数据。视野外的远楼与周边完整城区未在此独立结构渲染中展开，`profile.png` 最远角落可见裁切边界。完整城区请看实机侧影 `test/output/sg-street/review-bridge/bird.png`。

```sh
node cities/singapore/art/sg-street-henderson/context.mjs
blender -b cities/singapore/art/sg-street-henderson/Henderson.blend -t 3 --python-exit-code 1 --python test/sg-street-henderson.py -- 1792 shoulder profile steel bench
blender -b --factory-startup -t 3 --python-exit-code 1 --python test/sg-street-grove.py -- 1728
```

采用 CPU 三线程、24 样本上限、自适应采样与降噪。四张检查图在 `test/output/sg-street/ridge-cycles-1792/`。`shoulder.png` 可看交错的横肋、连续木条和步行视角，`bench.png` 可看落座区构造，`steel.png` 可看桥下的钢梁。`test/output/sg-street/grove-1728/` 提供同一植被库 20 样本上限的掌状叶和独株展示。游戏中远近植被切换、风向、人物、音效与灯光需另看 WebGL。

