# 圣淘沙 · 巴拉湾吊桥与海峡观景塔

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

地图中选择「圣淘沙」。沿木板桥走到岛端，面向木牌左、右两侧的入口都可上楼。半层平台折返，首层连桥可以换到对面一塔。穿过塔下到海边可走上短栈桥。按 C 取景，按 J 拍摄，在 I 摄影簿里选择「圣淘沙双塔」可以导航、去取景和保存照片。键盘 T 在慢步、跑步间切换。

## 形体和位置

以[圣淘沙官方说明](https://www.sentosa.com.sg/en/things-to-do/attractions/southernmost-point-of-continental-asia/)确认用途，按 [Palawan Beach 航拍](https://www.dronestagr.am/palawan-beach-sentosa-singapore/)核对海滩、潟湖和外侧沙洲的位置。地表及路径来自 [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)。表中为核对朝向的公开取景坐标。全景会更新，点开后可能需要切回历史时相。建筑模型、材质及标牌在工程中重建，没有把全景裁成游戏背景。

| 核对内容 | 观察位置与取舍 |
|---|---|
| 桥头 | [入桥处向西南](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2486606%2C103.8220331&heading=226&pitch=3&fov=82) 的浅色混凝土锚座和两侧浓密的林下层。|
| 桥跨 | [桥上](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2484939%2C103.8218622&heading=224&pitch=6&fov=90) 的网边弧垂和[近岛侧](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2482979%2C103.8216601&heading=226&pitch=-5&fov=68) 的四道深色承重索、白色链、侧网和横向木板。|
| 岛端 | [岛端入口](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.248088%2C103.8214481&heading=224&pitch=19&fov=90) 右手木牌、棕榈和卵石岸。|
| 双塔与栈桥 | [高处朝西北](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2479885%2C103.8213667&heading=315&pitch=-24&fov=90) 和[相反方向](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2479885%2C103.8213667&heading=158&pitch=20&fov=90) 的木构折梯、栏杆、两段坡屋顶。朝海可见远处船只。|

模型用本次打包矢量的建筑序号 149258 和道路序号 269892、269901、269902 对齐。序号为游戏内部索引。两锚中心距约 89.38 米，包含两段引桥。桥跨用 427 块独立木板、交替方向的链环、三股拧绳、收头和套结。绳索近景局部为毫米量化，边缘使用相同顶点的法线。双塔各两段折返楼梯，每段 26 级，每级约 176 毫米。平台、门洞与栏杆按游戏碰撞体逐层设置。踏步数、各层高度、材料、种植与轻微风摆均为照片推算或艺术选择，没有现场实测。部分照片为 2015 年旧貌。

## 重建和检查

`cities/singapore/geo/palawan.py` 从与全岛相同的地图切片提取岸线，生成 2 米间距、正负 22 米截断的签名距离场。游戏和 Blender 共用海滩坡度及植栽坐标，岩石采用游戏近景网格。浅海坡度仅供渲染。

```sh
node cities/singapore/art/sg-heritage/palawan.mjs
blender -b --factory-startup --python-exit-code 2 -P cities/singapore/art/sg-heritage/palawan.py -- --spatial --clouds --sunx=.88 --suny=.7 --fine --width=2124 --samples=33 --views=walk,chains,knot,sea,skywalk,entrance,towers,high,porch,tread --suffix=final
```

在测试服务器上运行 `npm run simulate -- sg-sights coast Palawan,Lagoon,EastTower,WestTower,TowerDown,PalawanJetty,SkyWalk 1216`。首轮半层回转镜头碰到了上层的虚构厚板。改用实际板底，继续在下楼短暂离地时保留楼梯的肩后视角。`test/output/sg-sun/palE` 为日间、斜阳和夜景实机。`test/output/sg-heritage/Palawan.blend` 可编辑。离线灯光、远景和微表面与运行时有差异，游戏中另有行人和船只。

