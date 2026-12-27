# 新加坡的建筑和公共空间

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

公开版保留鱼尾狮公园地名与河口步道，主喷泉及小型喷泉均为 CityPatch 原创「浪花喷泉」。在游戏里可用花瓣和水弧取景。参见[使用说明](../RIGHTS.md)。

[新加坡旅游局的标志性建筑页](https://www.visitsingapore.com.cn/things-to-do/top-things-to-do/iconic-architecture/)将下列十处归入 Iconic Architecture。星耀樟宜在同一页的 City in Nature 分类，本工程将它单独纳入核对。以街道坐标、建筑轮廓和公开实景照片定位。所有由照片推断的尺度、色调、建筑内部、运营细节都有误差。街景仅供人工核对，不进入游戏的材质库。

| 名称 | 补充依据 |
| --- | --- |
| 星耀樟宜 | [Jewel](https://www.jewelchangiairport.com/en.html) |
| 艺术科学博物馆 | [官方](https://www.marinabaysands.com/museum.html) |
| 赞美广场 | [CHIJMES](https://chijmes.com.sg/) |
| 滨海艺术中心 | [Esplanade](https://www.esplanade.com/) |
| 亨德森波浪桥 | [NParks](https://www.nparks.gov.sg/visit/parks/telok-blangah-hill-park/special-features/henderson-waves) |
| 克兰芝阵亡战士纪念碑 | [CWGC](https://www.cwgc.org/visit-us/find-cemeteries-memorials/cemetery-details/2004200/kranji-war-cemetery/) |
| 滨海湾金沙 | [MBS](https://www.marinabaysands.com/) |
| 旧禧街警察局 | [MDDI](https://www.mddi.gov.sg/who-we-are/ohsps/) |
| 达士岭组屋 | [Pinnacle at Duxton](https://www.pinnacleduxton.com.sg/) |
| 莱佛士酒店 | [Raffles](https://www.raffles.com/singapore/) |
| 新加坡摩天观景轮 | [Flyer](https://www.singaporeflyer.com/) |

## 旧禧街警察局

[新加坡数码发展及新闻部](https://www.mddi.gov.sg/who-we-are/ohsps/)说明整幢建筑共有 927 扇窗，前四层与上方两层的颜色强度不同。[国家文物局资料](https://www.roots.gov.sg/places/places-landing/places/landmarks/police-heritage-trail/old-hill-street-police-station-140-hill-street)和[建筑摄影](https://dominikgehl.com/singapore-old-hill-street-police-station)用于比对正立面和高宽关系。2026 年 12 月在 Chrome 中人工查看如下位置。链接使用公共坐标，在线图像可能随采集时间改变。

- [余东旋街，2022 年 12 月](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2901933%2C103.8482863&heading=345&pitch=20&fov=97)。正门五开间，中央三联红窗，左右依次是橙、黄和绿。两层高的石柱、三角门楣、绿篱及竖向金属雕塑。
- [禧街 140 号，2022 年 12 月](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.290745%2C103.848628&heading=299&pitch=26&fov=100)。两翼上层有窄拱和弯曲牛腿，局部五楼外挑。百叶在窗框两边对开。
- [河谷路，2024 年 6 月](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2902657%2C103.847846&heading=24&pitch=23&fov=100)。下层有部分填充窗、蓝色小门、钢索吊挂的玻璃雨棚、石材人行道。
- [路口夜景，2024 年](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.290103%2C103.848349&heading=345&pitch=17&fov=103)。底层较暗，窗间墙和主柱向上泛光，窗内散射暖光。

## 丝丝街与麦卡南街路口

控制点来自 OpenStreetMap，在实地一米对应游戏一米的坐标中制作。横轴沿丝丝街朝东北，纵轴向停车场一侧。原来的通用模型依赖地块高度，容易把裙房和主楼合成一个体块。校对后另建三组相邻塔楼、裙房和公共界面。模型文件为 `cities/singapore/art/sg-heritage/cecil.py`、`capital.py` 和 `curtain.py`，安装在 `cities/singapore/places/bay/icons.js`。设计依据如下。

- [Frasers Tower 业主资料](https://www.frasersproperty.com/sg/our-portfolio/commercial/frasers-tower)、[DP Architects 项目](https://www.dpa.com.sg/projects/frasers-tower/)、[建筑照片](https://architectureprize.com/winners/winner.php?compID=12789&id=1241&mode=hm)和[另一组外观照片](https://betterfutureawards.com/NYC19/project.asp?ID=18723)。约 235 米，双折玻璃翼、下部大开口收窄成中缝，设置斜顶咖啡亭、金属檐口和树池字牌。
- [SBF Center 设计方](https://www.dpa.com.sg/projects/sbf-center/)、[CTBUH](https://www.skyscrapercenter.com/building/sbf-center/16128)与[商场资料](https://www.fareastmalls.com.sg/globalassets/media-library/Project/RBG/shared/Factsheets/Mall-Factsheet_SBF-Center.pdf#page=1)。约 141 米。楼层和屋面高度分开，九层花园留空，裙房折线横梁绕过转角。原来高达 187 米的通用体量已替换。
- [Capital Tower 业主资料](https://www.cict.com.sg/office/capital-tower.html)和[另一组照片](https://www.capitaland.com/sg/en/lease/businesspark-industrial-logistics/campaign/global-property-listing/commercial/capital-tower.html)。约 254 米。停车场上设置深窗、机房通风格栅和圆柱形百叶。按立面位置保留两个车行洞口，内部车位与商户为游戏设计，未取得竣工图。
- [丝丝街路口，向东北看](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2780153%2C103.8472991&heading=32&pitch=21&fov=95)、[向停车场看](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2780153%2C103.8472991&heading=119&pitch=16&fov=95)、[向 SBF 看](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2783279%2C103.847491&heading=118&pitch=27&fov=96)、[回看 Frasers](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2783279%2C103.847491&heading=287&pitch=12&fov=96)。在 Chrome 人工查看 2024 年 6 月的影像。按照片修正了树行、公交线、细杆灯、种植岛与街边的高差，出口采用降低的路缘。标线参考 [LTA 街道采集标准 3.3](https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Street_Work_Proposals/Standards_and_Specifications/GIS_Data_Hub/gis_data_hub_data_collection_specification_v3.3.pdf#page=72)。标线、窗口尺寸、图案、灯光和树种均有推断。
- 对照镜位以 `test/sg-sun.mjs` 中的 `creal`、`creal2`、`cgreen` 和 `cgate` 为准。游戏相机和街景的投影不同，不能要求逐像素一致。面向丝丝街的玻璃按周围有限窗口面和高度栅格估计反射，省略反射中经过的行人或车辆。


## 赞美广场和原修道院礼堂

[市区重建局的保护区资料](https://www.ura.gov.sg/conservation/find-a-building/conservation-portal/023-ccch/)、[1997 年修复奖记录](https://www.ura.gov.sg/-/media/Corporate/Get-Involved/Conserve-Built-Heritage/AHA/1997/AHA-1997----Chijmes.pdf#page=1)、[场地的历史步道](https://chijmes.com.sg/heritage/)与[礼堂室内照片](https://www.watabe-wedding.com.sg/chijmes-hall/)用于辨认立面、柱头、花窗、肋拱和室内格局。参照[场地页](https://chijmes.com.sg/spaces/chijmes-hall/)与[旅游局会展指南](https://www.visitsingapore.com.cn/content/dam/mice2-0/tools-and-resources/guide-downloads/meeting-planners-guide/stb-meeting-planners-guide.pdf#page=60)的空间尺度。婚礼布置由游戏自行设计，礼堂常开用于探索，现实有活动及开放时间限制。

- [正门透视](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2953791%2C103.8516194&heading=117&pitch=31&fov=95)。以厅前实景的尖塔、玫瑰窗、双边龛、三孔门廊和阶梯为标记。游戏的 `conref` 镜位在实际全景吸附到的位置。视野按实际图像比例做近似匹配。
- [南侧](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2950795%2C103.85175&heading=34&pitch=17&fov=85)与[对侧](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2953121%2C103.8519057&heading=268&pitch=25&fov=92)。白色百叶、双层拱廊、带花板的窗间墙、红色步道。材质按实景色调独立制作。
- Blender 脚本 `cities/singapore/art/sg-heritage/chijmes.py`、`lancet.py`、`cloister.py`、`ceremony.py`。空间边界与楼层逻辑见 `cities/singapore/places/heritage/convent.js`。彩色日光依太阳角度和上下排窗孔计算，玻璃图案简化，没有逐块临摹历史彩绘玻璃。原宿舍和考德威尔楼以外观为主。地下一层及商户室内没有逐家测绘。
- 六条路线用 `npm run simulate -- sg-sights pass3 Nave,Door,Aisle,Gallery,East,Side 888` 验证。在这次测试里，主入口到后殿实走约 57 米，原路返回 54 米。另测东西侧庭院、正面回廊及边廊。检验路径把起点放在地图上，后续仅调整方向和移动按键。


## 莱佛士酒店

[酒店历史档案](https://www.raffles.com/singapore/about/)、[市区重建局的保护资料](https://www.ura.gov.sg/conservation/find-a-building/conservation-portal/020-rfht/)和[修复奖记录](https://www.ura.gov.sg/-/media/Corporate/Get-Involved/Conserve-Built-Heritage/AHA/2022/Winners/Raffles-Hotel.pdf#page=1)用于理解不同年代的增建。参考[主楼彩色照片](https://www.cntraveller.com/bc/article/raffles-singapore)和[下午茶厅照片](https://www.333travel.nl/singapore/tour/traditionele-afternoon-tea-bij-raffles-singapore)。在 Chrome 人工查看街景的记录如下，年代不同的布置以较新版本为主。

- 美芝路 1 号，2024 年 3 月，[正面全景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2944859%2C103.8549788&heading=304&pitch=14&fov=90)、[门楣和窗](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2944859%2C103.8549788&heading=302&pitch=13&fov=33)、[右侧立灯及旅人蕉](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.294675%2C103.8550622&heading=270&pitch=14&fov=87)、[左侧围墙](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2942385%2C103.8547909&heading=342&pitch=12&fov=82)。两层斜角端楼白墙，门楣中央双开间，两侧各两开间，二楼扇窗，三楼三联拱，陶瓦顶和屋脊花铁。门廊是带镂空角撑的细铸铁柱，两支成对。花坛边缘为两层修剪绿篱。入口侧墙外有红色地砖路面、铸铁街灯和草地。
- [2019 年 10 月的夜景近照](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2946756%2C103.85467&heading=306&pitch=20&fov=89)。双入口铺有红毯，中间三重柱头，门廊边有四角壁灯及铸铁彩色花饰。
- [棕榈庭院](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2953917%2C103.8545761&heading=225&pitch=17&fov=88)、[北桥路的禧年堂](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.295964%2C103.8537205&heading=144&pitch=17&fov=90)、[后庭咖啡座](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2952222%2C103.8538208&heading=126&pitch=9&fov=88)。前后庭的旧照片拍于翻新前，庭院桌椅、陈设位置和非公开处的内部布局为推测。


- 补充用[楼层平面图](https://ttgplanner.2017.ttgasia.com/wp-content/uploads/sites/4/2022/07/RHS-Hotel-Floorplan-Level-1-to-3.pdf#page=1)核对大堂方向、棕榈庭院、禧年堂和后区的相对位置，以[灯具制造方的记录](https://www.preciosalighting.com/raffles-singapore)估算水晶吊灯约 5 米宽、4 米高。这里采用独立制作的吊灯造型。原图不打包。


## 从参考相片到可走动、可操作的空间

下面是本轮调整用到的补充依据。各处 Google Maps 链接为人工核对时的经纬度、方向、俯仰和视角。街景更新或手机端自动吸附可能显示另一个月份。只保留观察笔记和原创网格，未将街景照片贴到建筑上。

### 星耀樟宜与航站楼

- [设计方 WET](https://prod.wetdesign.com/creations/jewel-rain-vortex-at-changi-airport) 和 [Jewel 雨漩涡](https://www.jewelchangiairport.com/en/attractions/rain-vortex.html) 用来核对约 40 米的落差、顶部开口、落水形态以及昼夜差异。近看水边、远看穹顶、隔着亚克力看地下层要分别判断。实机让水丝随下落加速，喷雾与水滴分开绘制，地面透光受透明筒边界约束。原有的环形投影延伸进筒内，现已按其轮廓裁切。光水演出有游戏自己的颜色、时长和节奏，玩家在森林谷一楼正对水柱互动等候，再用相机完成「兰花雨」。日间和夜间的水景保持可用，现场开放安排以官网为准。
- [机场集团年报第 61 页](https://www.changiairport.com/content/dam/cacorp/publications/Annual%20Reports/2019/CAG-AR2019-Full.pdf#page=61) 和 [Crystal Mover 车内照片](https://commons.wikimedia.org/wiki/File:CrystalMover-Changi-Int.JPG) 用于比较轨道、窗高、贯通道和横向座椅。测试覆盖候车、门开合、登车、换视角、看见水幕、拍照和下车。T1、T2、T3 连通区域是为游戏步行设计的近似通道，不模拟通关或实际换乘规定。
- [五楼绿篱迷宫](https://www.jewelchangiairport.com/en/attractions/hedge-maze.html) 的园景与观景台决定空间关系。内部转弯和三块游戏谜牌重新设计。验证路径见 `test/sg-hedge.mjs`。详情及工程位置见 [樟宜与滨海湾](SG-RESORT.md)。

### 海湾、文物区与酒店

- 用 [金沙的技术资料](https://www.marinabaysands.com/content/dam/singapore/marinabaysands/master/main/home/company-information/media-centre/factsheets/spectra-light-and-water-show.pdf#page=1)、[水幕秀现场](https://www.marinabaysands.com/attractions/spectra.html) 和 [2020 年 10 月的广场视线](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.2841385%2C103.8582264&heading=302&pitch=3&fov=90) 确认 12 米棱镜与看台相对尺度。在游戏湖面分开绘制水雾幕、喷柱、扇形水束、光束与倒影。演出采用自编光水段落，没有复刻现场配乐或影像。
- [鱼尾狮公园步道](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.286713%2C103.854378&heading=109&pitch=4&fov=91) 用来检查基座、踏步和前排观景高度。改成径向分缝石板及四级可走台阶。对照[市建局浮尔顿资料](https://www.ura.gov.sg/conservation/find-a-building/conservation-portal/071-fltbdg/)、[皇后坊](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.28794%2C103.85214&heading=304&pitch=18&fov=92)、[国家美术馆](https://www.nationalgallery.sg/sg/en/architecture-and-history.html) 与[圣安德烈路](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.29032%2C103.85226&heading=301&pitch=16&fov=105) 复查河岸天际线、柱列和立面深度。[维多利亚钟楼史料](https://biblioasia.nlb.gov.sg/files/pdf/1biblioasia_oct_dec_2023_low_res_5mb_spread.pdf#page=13) 用于核对钟面。去除静态指针，四面八针跟随游戏时钟。
- 对照[酒店三层](https://ttgplanner.2017.ttgasia.com/wp-content/uploads/sites/4/2022/07/RHS-Hotel-Floorplan-Level-1-to-3.pdf#page=3)、[池畔一端](https://mainlymiles.com/2019/10/13/review-raffles-hotel-singapore/) 和[另一端](https://destinasian.com/singapore-hotels-raffles-singapore)，复核池边白伞、躺椅遮挡与更衣亭。植物的叶柄和弧面见[莱佛士盆栽](SG-RAFFLES-PLANTS.md)。[北桥路门面](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.295964%2C103.8537205&heading=144&pitch=11&fov=90) 用于核对禧年堂入口的开间、深绿色细部和前方车辆尺度。另查[大堂](https://www.raffles.com/singapore/dining/the-grand-lobby)和[茶席](https://restaurantsandbars.accor.com/en/restaurant/A5E1_R005)，调整吊灯、座椅、茶具与入座高度。
- [克兰芝纪念地史料](https://biblioasia.nlb.gov.sg/all-sections/vol-14-issue-3-oct-dec-2018-honour-of-war-heroes/)、[正面阶梯](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.4187463%2C103.7581563&heading=170&pitch=11&fov=90)、[台面弧线](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.4183987%2C103.7581471&heading=170&pitch=-89&fov=90) 和[背面格栅](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=1.4192756%2C103.7580166&heading=350&pitch=1&fov=90) 用于核对 12 座支墩、塔身、花岗岩与阶梯。墓园排列是示意，未逐人对应姓名。留有无积分的献花互动。
