# 甘榜格南 · 从巴梭拉街步入门廊

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

地图中的「甘榜格南」面对圆顶和店屋。「苏丹回教堂」更靠近马士吉街。可以沿货摊看皮具，走上台阶，经过柱廊和拱门，再向中轴或右侧回廊看。近处以实际几何表现门廊、肋拱、瓶底、穹顶、吊灯、地毯、栏杆、门扇和前景陈列。

## 位置与资料

- [市区重建局步道图，第 7 页](https://www.roots.gov.sg/-/media/Roots/Files/ura-kampong-glam-trail/urakampongglamtrail19_brochure.pdf#page=7)、[国家文物局的历史资料，第 21 页](https://www.roots.gov.sg/-/media/Roots/Files/kampong-glam-heritage-trail/kampongglamtrail3-brochure.pdf#page=21)与[清真寺访客说明](https://www.sultanmosque.sg/visitors-info/)。建筑跟随 OSM 主轮廓、塔座和分件，圆顶下有一圈深色玻璃瓶底。重复纹样、瓶数和各段高度由照片估计。
- [巴梭拉街立面](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.3020089%2C103.8593056&heading=141&pitch=-2&fov=85)、[转向门廊](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.3020089%2C103.8593056&heading=292&pitch=28&fov=90)及[穹顶近处](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.3020089%2C103.8593056&heading=306&pitch=51&fov=38)，核对时为 2022 年 5 月 Muhammad Fahmi 的全景。留意棕色拱边、三瓣门楣、八角小塔、棕榈、餐桌与铺地分界。
- [侧面与转角](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.3022568%2C103.8594246&heading=258&pitch=19&fov=90)，2016 年 3 月 André Lademann。[大厅中轴](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.302366%2C103.8591896&heading=292&pitch=5&fov=90)与[侧廊](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.302366%2C103.8591896&heading=213&pitch=22&fov=90)，2014 年 9 月 Fazli Mansor。全景链接可能吸附到后来上传的照片。
- [壁龛近照](https://commons.wikimedia.org/wiki/File:Singapore_Sultanmoschee_Innen_Mihrab_2.jpg)。复看之后撤去原来的整块发光板。现在中心凹入，分层的扇形顶与嵌饰、灯和踏步分离。侧窗的磨砂透光、木百叶、竖梃各自受光。以几何花饰表现雕刻层次，没有照抄经文、模拟礼拜或推断非公开空间。

## 复核

- 立面与室内 Blender 工程（本地留档 `test/output/sg-heritage/Gelam.blend`）、巴梭拉街模型（本地留档 `test/output/sg-heritage/Bussorah.blend`）。模型生成器在 `cities/singapore/art/sg-heritage/gelam.py`、`gelam_hall.py`、`gelam_front.py`、`muscat.py` 和 `bussorah.py`。游戏端保留独立的步行表面、分级网格和材质。
- 原夜景（本地留档 `test/output/sg-sun/mus4/ghall-night.png`） → 更正发光和侧窗（本地留档 `test/output/sg-sun/mus6/ghall-night.png`） → 近处（本地留档 `test/output/sg-sun/mus6/gniche-day.png`） → 离线光追（本地留档 `test/output/sg-heritage/Gelam-niche-final.png`）。柱廊、风扇和栏杆的尺度仍有误差。正面金属使用近似的环境反射，室内返光为手工布置。
- 街景里最明显的早期错误是朝着玩家的白墙。小巷的多面店屋原先只认一条临街边。改动前（本地留档 `test/output/sg-sun/mus1/bussorah-day.png`） → 补另一面开间、檐下的桌椅与货架（本地留档 `test/output/sg-sun/mus6/gdoor-day.png`）。具体店铺和在售商品为重构。未取得每个铺面的室内测量。
- `npm run simulate -- sg-sights mus3 Bussorah,Coffee,Bags,Muscat,WestGate,Portico,Aisles,GardenWall 1256` 按输入状态逐步行走，覆盖街巷、商铺、门廊台阶和回廊。夜景材质修正后另录了十个日夜双机位。

