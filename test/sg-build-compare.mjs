// Rebuild the local comparison gallery from the original high-resolution
// PNGs. Keep the PNGs directly openable and use no online scripts or fonts.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const out=resolve('test/sg-build-output/resort')
const arc='https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-2012-issue-1.pdf'
const grove='https://www.gardensbythebay.com.sg/en/things-to-do/attractions/'
const financial='Financial District'
const beach='South Beach'
const airport='Jewel Changi Airport'
const scenes={
  'Changi Airport':airport,'Canopy Park':airport,'Jewel / Dining':airport,
  'Changi Airport Skytrain':airport,'Crowne Plaza Changi Airport':airport,
  'Raffles Place':financial,'Collyer Quay':financial,'Marina Bay Financial Centre':financial,
  'Sky Gardens':financial,'Tanjong Pagar':financial,'Shenton Way':financial,
  'South Beach / Heritage':beach,'Raffles City':beach,'National Library':beach,
  'Carlton Hotel':beach,'Bras Basah Complex':beach
}
const places=[
 ['Marina Bay Sands','滨海湾金沙','沿酒店长轴转动镜头，核对三组倾斜支腿、悬挑船首、错层屋面和崖边泳池。','https://www.safdiearchitects.com/projects/marina-bay-sands-hotel-and-skypark',
  'hull 海湾视角','atrium 东立面','pools 空中泳池','infinitySteps 泳池台阶','infinityEdge 水面视角','aerial 总体鸟瞰','event 活动广场'],
 ['Crystal Pavilion North','北水晶馆','由实测水边折线放样外斜的玻璃墙。沿曲桥和船舷式扶手上楼，可以绕过吊挂展架，隔着幕墙远眺艺术科学博物馆。','https://www.safdiearchitects.com/projects/marina-bay-sands-crystal-pavilions',
  'maison 倾斜的幕墙','northShore 弯桥入口','crystalEntry 木质大楼梯','mezzanine 二层廊台','stateroom 悬挂织帆','leather 皮具与硬箱'],
 ['Apple Marina Bay Sands','南水晶馆','由十道经向立梃和十一层钢环承接一百一十四块玻璃。遮阳环的宽度随高度、方位变化，站到室内中轴仰望可以检查天窗。','https://www.apple.com/newsroom/2020/09/apple-marina-bay-sands-opens-thursday-in-singapore/',
  'dome 水面视角','appleWalk 栈桥转弯处','appleGate 玻璃入口','forum 展厅中轴','oculusGlass 顶部天窗','studio 设备与木桌'],
 ['ArtScience Museum','艺术科学博物馆','十个展厅沿采光井展开。花瓣的剖面彼此不同，天光从指端进入。靠近水边可见反射、莲叶及下部的斜撑。',arc+'#page=24',
  'lotus 海湾远眺','frp 外壳拼缝','petals 十个展厅','pond 荷花池'],
 ['Cooled Conservatories','花穹与云雾林','每座冷室的支撑拱在高度、跨度和倾角上各有变化。横向檩条连接玻璃网壳，屋顶局部展开遮阳帘。','https://wilkinsoneyre.com/projects/cooled-conservatories-gardens-by-the-bay',
  'glasshouses 水岸双馆','forest 云雾林','shells 网壳俯瞰','trellis 近看承重拱'],
 ['Supertree Grove','超级树丛','树冠由钢环、矢向分叉和张拉索组成。登上环形廊台后，沿地图中的步道穿过两座主树。',grove+'ocbc-skyway.html',
  'grove 林下仰望','gg 鸟瞰','trunks 植生柱','walkway 空中走廊'],
 ['Singapore Flyer','新加坡摩天观景轮','轮体绕中央轮轴真实旋转。二十八节座舱各自调平，地面站房与高架登舱层之间有可步行的连接。','https://www.singaporeflyer.com/en/fun-facts',
  'orbit 轮缘与张索','substation 站房体量','flyerEntry 登舱入口','pod 舱体剖面'],
 ['The Helix','双螺旋桥','两组方向相反的管材沿弧形中线展开。透过玻璃顶罩可见外部环桁架与临水观景台。','https://www.coxarchitecture.com.au/project/the-helix-bridge/?discipline=architecture',
  'helix 全桥','tube 桥廊','helixBay 临水平台','helixBoat 水面仰望'],
 ['NS Square 2026','滨海湾浮动平台改建工程','按二〇二六年末工地照片重建施工期轮廓。钢筋、塔吊和临时围挡属于施工阶段，竣工后的看台外观可能不同。','https://commons.wikimedia.org/wiki/File:NS_Square_undergoing_construction_-_Dec_2026_-_1.jpg',
  'worksite 水边工地','works 主看台','eastRaker 斜梁结构'],
 ['Jewel Changi Airport','星耀樟宜','四十米高的雨漩涡穿过森林谷，落到地下二层的透明回水筒里。沿两侧步道登上星空桥，能看到三节轻轨车厢从玻璃穹顶下穿过。两种渲染共用建筑轮廓与落水轨迹，水雾、细流和树叶各自着色。','https://www.safdiearchitects.com/projects/jewel-changi-airport',
  'rainVortex 雨漩涡','domeShell 网壳与天窗','southDoors 南侧入口','arrivalsGarden 一号航站楼方向','l2Arcade 连桥商廊','forestLanding 二楼雨漩涡','trail 森林谷步道','canopyView 星空桥'],
 ['Jewel / Dining','樟宜地下餐饮层','乘扶梯下到地下二层，从环形座位区看落水与透明筒壁，再到餐饮柜台前观察石材、层灯和木构。摊档陈设与菜单由游戏设计。','https://www.jewelchangiairport.com/en/attractions/rain-vortex.html',
  'sublevel 地下二层','diningSteps 自动扶梯','jadeCounter 咖椰吐司摊','coffeeCase 咖啡与吐司'],
 ['Canopy Park','星空花园','从绿篱入口走到塔顶，近看叶片、转角、楼梯和扶手，再到雾气缓慢升起的草坡。迷宫路线和手指谜板是游戏原创的可玩关卡。','https://www.jewelchangiairport.com/en/attractions/hedge-maze.html',
  'hedgeGate 迷宫入口','hedgeLeaf 枝叶与转角','hedgeMaze 塔顶回望','foggy 云雾草坡'],
 ['Changi Airport Skytrain','机场轻轨','三节车厢沿高架进入星耀樟宜。观察车门、行李位、扶杆和行车方向，比较车内外玻璃的透光。演示班次与座位安排为游戏模拟。','https://www.changiairport.com/en/at-changi/transport-and-directions/transferring-between-terminals-jewel.html',
  'jewelTrain 列车过桥','peopleMover 从车窗看瀑布','trainCab 车内布局'],
 ['Changi Airport','樟宜机场航站楼','一号航站楼的到达厅通往星耀樟宜，二、三号航站楼公共区有步行廊桥和机场轻轨。从二号航站楼到达层的一号门乘接驳车，在四号航站楼出发层下车。返程去楼下的巴士候车区。航班屏为游戏内陈设。','https://www.changiairport.com/en/at-changi/transport-and-directions/transferring-between-terminals-jewel.html',
  'arrivals T1到达厅','departures T2出发层','terminalThree T3屋顶天窗','eavesT4 T4入口挑檐','shuttleT2 T2接驳站','shuttleT4 T4巴士候车区'],
 ['Crowne Plaza Changi Airport','樟宜机场皇冠假日酒店','沿三号航站楼出发车道观察扭转铝片、叶形开孔和第二座楼的铜色竖板。酒店一层接抵达厅，二层接连桥。接待区、楼梯和休息区为推定布置，客房和泳池仅供远观。','https://woha.net/project/crowne-plaza-changi-airport/',
  'changiHotel 主翼全景','batik 花格细部','hotelRoad 车道视角','hotelWings 两座楼','hotelJewel 扩建翼','hotelPool 花园泳池','hotelLobby 入口雨棚','hotelDesk 接待台','hotelSeat 大堂休息区','hotelGallery 二层休息廊','hotelT3 航站楼连廊'],
 ['Raffles Place','莱佛士坊','沿新加坡河辨认大华银行和华侨银行的楼体，再回到莱佛士地铁站。河边的半圆核心筒、折角竖框、斜顶和拱门各自独立建模。','https://www.tangeweb.com/works/works_no-77/',
  'boatQuay 驳船码头','uobCrown 大华银行','ocbcHead 华侨银行','oneRaffles 莱佛士坊一号','rafflesGate 地铁入口'],
 ['Collyer Quay','哥烈码头','在滨水建筑之间穿行。观察中国银行石材凹槽、百得利路连廊、海洋金融中心弧形楼冠和临海低楼。','https://www.ouereit.com/oue-bayfront.html',
  'oueDeck 滨水裙房','sixLink 百得利路','bankWhite 中国银行','oceanTop 海洋金融中心'],
 ['Marina Bay Financial Centre','滨海湾金融中心','从海湾一侧辨认三座办公楼、住宅双塔与帆船公寓。高处能看见不同的屋顶削角、设备区和住宅户外平台。','https://www.kpf.com/project/marina-bay-financial-centre',
  'mbfcBay 海湾视角','mbfcRoof 办公楼顶','theSail 帆船公寓','sailPool 住宅露台'],
 ['Sky Gardens','高层花园与滨海盛景','沿凯德新加坡中心的竖向条带看到高层花园，再落到滨海盛景的庭院。悬挂植物从层层退让的楼板垂下，树池间有可步行的通道。','https://www.christophingenhovenarchitects.com/projects/marina-one',
  'springGreen 凯德空中花园','skyOasis 顶层绿化','greenFunnel 红色进风斗','funnelClose 进风斗构造','greenHeart 绿色之心','greenHeartSky 庭院俯视','gardenFalls 林下叠水'],
 ['Tanjong Pagar','丹戎巴葛','从国浩大厦的挑高大厅走往街角，抬头辨别豪亚酒店的红色网格与空中花园。珊顿道八号采用施工期的楼板和塔吊，楼层进度为估计。','https://www.som.com/projects/guoco-tower/',
  'guocoRoom 城市客厅','guocoTop 国浩大厦','oasia 豪亚酒店','shentonWorks 珊顿道工地'],
 ['Shenton Way','珊顿道与亚洲广场','玻璃顶棚跨过两个街区之间的步道。上到屋顶检查阶梯形的塔冠与机房，再看珊顿道一号两种颜色的空中连廊。','https://a61.com.sg/projects/asia-square-tower',
  'asiaSquare 亚洲广场','asiaCube 采光中庭','asiaCrown 塔顶机房','oneShenton 空中连廊','shentonCrown 双塔屋顶'],
 ['South Beach','美芝路双塔','两座楼的屋顶斜面朝向相反，楼层之间嵌入露台花园。雨棚下的步行街把办公楼、酒店和保存建筑连起来。','https://southbeach.sg/about/',
  'beachTowers 双塔全景','jwBalcony 酒店露台','beachWave 起伏雨棚','beachSteps 行人视角','beachBistro 街边餐桌'],
 ['South Beach / Heritage','美芝路历史建筑','查看旧操练厅的浅色外墙、深色退台线脚与两侧低矮拱门，再沿路走到旧宿舍的木百叶窗下。','https://southbeach.sg/about/heritage/',
  'drillHall 原操练厅','quarter 原宿舍'],
 ['Raffles City','莱佛士城','从史丹福路沿街仰看酒店圆弧立面，抬高机位检查深色阳台、竖向隔板、酒店与办公楼之间的退台和屋顶。','https://www.capitaland.com/en/find-a-property/global-property-listing/office/raffles-city-tower.html',
  'stamford 建筑群','stamfordSuite 酒店楼冠','stamfordRoad 史丹福路','fairmont 费尔蒙酒店'],
 ['National Library','国家图书馆','穿过一楼开放街廊，从七号电梯到十六楼。天窗下的展台、书桌和老照片故事构成游戏自设的临时展览。展物图形为原创。','https://www.roots.gov.sg/places/places-landing/places/museums/national-library-singapore',
  'library 全景','libraryFront 遮阳板','libraryPlaza 开放街廊','podRoom 十六楼展厅','tongkang 驳船模型','podBay 俯瞰市区'],
 ['Carlton Hotel','卡尔登酒店','站在百胜路的弧形门廊前，看穿两层挑空的大堂。玫红色灯饰从采光顶垂下，围合座椅和接待台留出一圈通行空间。','https://www.carltonhotel.sg/gallery',
  'carlton 酒店全景','carltonDoors 雨棚入口','carltonGuest 大堂门厅','carltonLobby 悬灯与接待台'],
 ['Bras Basah Complex','百胜楼','穿过红白组屋下的书廊，进入一楼旧书店翻看《百胜楼手记》。沿中庭的四段楼梯能走到五楼。书封、海报与书中故事由游戏设计。','https://www.brasbasahcomplex.com/directory/',
  'bain 街角','bookBlock 住宅外墙','bainShop 旧书店','readers 架间视角','bookCourt 中庭楼梯'],
 ['Changi Airside','樟宜机场控制塔与机坪','控制塔的碗状塔头、登机桥和两个尺寸的客机共用米制场景。停机线取自公开地图，机位占用、涂装和航班动画由游戏生成。Blender 文件中保留三十五秒的客机动画。','https://www.changiairport.com/en/corporate/about-us/business-expertise/systems-and-technology.html',
  'towerHead 控制塔与穹顶','standLoop B区机位','jetNose 地勤牵引车','jetBridge 伸缩登机桥','airborne 离地','flareJet 着陆']
]
const references={
  coffeeCase:'https://www.jewelchangiairport.com/en/dine/ya-kun-kaya-toast.html',
  jadeCounter:'https://www.jewelchangiairport.com/en/dine/toast-box---thye-moh-chan.html',
  diningSteps:'https://www.jewelchangiairport.com/en/dine/food-republic.html',
  hotelSeat:'https://www.ihg.com/crowneplaza/hotels/us/en/singapore/sincp/hoteldetail/photos-tours',
  hotelT3:'https://changiairport.crowneplaza.com/getting-here',
  foggy:'https://www.jewelchangiairport.com/en/attractions/foggy-bowls.html',
  hotelJewel:'https://woha.net/project/crowne-plaza-changi-airport-extension/',
  hotelWings:'https://woha.net/project/crowne-plaza-changi-airport-extension/',
  hotelLobby:'https://changiairport.crowneplaza.com/getting-here',
  hotelDesk:'https://www.ihg.com/crowneplaza/hotels/us/en/singapore/sincp/hoteldetail/photos-tours',
  hotelPool:'https://www.ihg.com/crowneplaza/hotels/us/en/singapore/sincp/hoteldetail/photos-tours',
  boatQuay:'https://group.schindler.com/en/media/references/uob-plaza.html',
  oneRaffles:'https://onerafflesplace.com.sg/orp-tower-one.html',
  ocbcHead:'https://www.arup.com/globalassets/downloads/arup-journal/the-arup-journal-1976-issue-3.pdf#page=3',
  rafflesGate:'https://biblioasia.nlb.gov.sg/all-sections/places-and-buildings-2023-10-john-little-raffles-place-department-store/',
  bankWhite:'https://www.bankofchina.com/sg/aboutus/ab1/201001/t20100122_955881.html',
  sixLink:'https://www.cict.com.sg/office/six-battery-road.html',
  oceanTop:'https://www.lighting.co.jp/en/projects/ocean-financial-centre/',
  theSail:'https://global.ctbuh.org/resources/papers/download/1030-the-sail-at-marina-bay-singapore.pdf#page=3',
  sailPool:'https://global.ctbuh.org/resources/papers/download/1030-the-sail-at-marina-bay-singapore.pdf#page=3',
  springGreen:'https://www.capitaland.com/content/dam/capitaland-newsroom/International/2022/february/capitaspring-marks-completion/CapitaSpring_Design_Fact_Sheet.pdf#page=1',
  skyOasis:'https://www.nparks.gov.sg/-/media/skyriseg---showcase/part-1-skyrise-greenery-showcase-3rd-edition.pdf#page=4',
  greenFunnel:'https://www.capitaland.com/en/find-a-property/global-property-listing/office/capitagreen.html',
  funnelClose:'https://struts.com.sg/portfolio-mst.html',
  gardenFalls:'https://www.gp-b.com/marina-one',
  oasia:'https://woha.net/project/oasia-hotel-downtown/',
  shentonWorks:'https://www.som.com/projects/8-shenton-way/',
  oneShenton:'https://carlosott.com/?project=one-shenton',
  shentonCrown:'https://carlosott.com/?project=one-shenton',
  asiaCube:'https://www.ura.gov.sg/-/media/Corporate/Resources/Publications/Books/Public-Spaces-With-Love.pdf#page=53',
  beachBistro:'https://www.icn-design.com.sg/projects/south-beach/',
  jwBalcony:'https://www.marriott.com/en-us/hotels/sinjw-jw-marriott-hotel-singapore-south-beach/experiences/',
  fairmont:'https://www.fairmont-singapore.com/facilities-services/',
  podRoom:'https://www.nlb.gov.sg/main/-/media/NLBMedia/Documents/Services/Facilities/Book-a-Room-or-Venue/Specifications-of-POD-1-Jul-2024.pdf',
  libraryPlaza:'https://www.lumchang.com.sg/projects_uri/the-national-library-building-singapore/',
  tongkang:'https://biblioasia.nlb.gov.sg/files/pdf/vol-2/issue-2/v2-issue2_Tongkangs.pdf',
  carlton:'https://www.dpfacade.com.sg/projects/carltonhotelnewwing/',
  bookBlock:'https://bras-basah-complex.com.sg/2020/07/17/brief-history-of-bras-basah-complex/',
  readers:'https://curiocity.nlb.gov.sg/digital-stories/bras-basah/bb-books/',
  towerHead:'https://www.changiairport.com/en/corporate/our-media-hub/publications/changi-journeys/2024/five-extreme-spots-in-changi-airport.html',
  airborne:'https://www.airbus.com/sites/g/files/jlcbta136/files/2021-11/Airbus-Commercial-Aircraft-AC-A350-900-1000.pdf',
  departures:'https://www.boiffils.com/changi-t2',
  terminalThree:'https://www.som.com/projects/changi-international-airport--terminal-3/',
  eavesT4:'https://www.benoy.com/projects/terminal-4-changi-airport',
  sublevel:'https://www.jewelchangiairport.com/en/attractions/rain-vortex.html',
  peopleMover:'https://nowboarding.changiairport.com/discover-changi/why-changi-airport-is-a-destination-in-itself--12-best-things-to.html'
}
const shots=[]
const dimensions=file=>{
 if(!existsSync(file))return 'missing'
 const a=readFileSync(file)
 return a.readUInt32BE(16)+'×'+a.readUInt32BE(20)
}
for(const [id,[name,title,description,url,...views]] of places.entries()){
 if(process.argv.includes('--strict')){
   const file=resolve(out,(scenes[name]||name)+'.blend')
   assert.ok(existsSync(file),'Missing Blender source '+name)
 }
 for(const view of views){
  const [key,label]=view.split(' ')
  const a=dimensions(resolve(out,'cycles-'+key+'.png'))
  const b=dimensions(resolve(out,'../'+key+'.png'))
  if(a!=='2304×1296'||b!==a){
    console.log('Preview pair',key,a,b)
    if(process.argv.includes('--strict'))assert.fail(key+' final PNG pair is incomplete')
  }
  if(a!=='missing'&&b!=='missing')shots.push({name,title,description,url:references[key]||url,id,key,label,a,b,scene:scenes[name]||name})
 }
}
const ids=places.map(([name,title])=>[name,title])
const html=`<!doctype html>
<html lang="zh-Hans"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>新加坡建筑对照 · CityPatch</title>
<style>
:root{color-scheme:dark;--mint:#83debd;--fog:#95a7a8;--line:#344143;font-family:system-ui,-apple-system,sans-serif;background:#0e1619;color:#f5f5ed}
*{box-sizing:border-box}
body{margin:0 auto;max-width:1860px;padding:0 clamp(14px,3.5vw,74px)}
header,main,footer{max-width:100%}
header,.row,footer,.files,.part,.arrows{display:flex;align-items:center;gap:14px}
header,footer{justify-content:space-between}
header{padding:24px 0 17px;border-bottom:1px solid var(--line)}
header strong{font:600 14px system-ui;letter-spacing:.19em}
header i{color:var(--mint);font:500 12px ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase}
select{font:500 13px system-ui;color:var(--mint);background:#14252b;border:1px solid #365356;padding:6px 12px;border-radius:5px;min-width:9rem;max-width:49%;text-overflow:ellipsis}
h1,h2,p,figure{margin:0}h1{font-size:clamp(24px,2.5vw,44px);font-weight:530;letter-spacing:.02em}
h2{font:400 clamp(14px,1.3vw,21px) Georgia,serif;color:var(--fog);font-style:italic}
aside{display:flex;justify-content:space-between;align-items:end;margin:21px 0;gap:16px}
aside h2{margin-bottom:4px}
a,button{font:inherit;color:inherit;text-decoration:none;cursor:pointer}
button{padding:6px 0;border:0;background:transparent;color:var(--fog);white-space:nowrap}
button[aria-current=true],button:hover,a:hover{color:var(--mint)}
#places,#views{display:flex;gap:24px;overflow-x:auto;padding:10px 0;white-space:nowrap;scrollbar-width:thin;font-size:14px}
#places{border-bottom:1px solid var(--line)}
#places span{font:12px ui-monospace,monospace;opacity:.7;margin-right:6px}
.row{justify-content:space-between;gap:24px}
#views button[aria-current=true]{box-shadow:inset 0 -1px var(--mint)}
#views button{font-size:14px}
.arrows{gap:5px}.arrows button{font:24px ui-sans-serif;padding:5px 11px}
#count{font:13px ui-monospace,monospace;margin-right:8px;color:var(--fog)}
main{position:relative}
figure{position:relative;width:100%;aspect-ratio:16/9;background:#19292e;isolation:isolate;overflow:hidden;--slide:47%}
figure img{position:absolute;display:block;object-fit:cover;inset:0;width:100%;height:100%;pointer-events:none;user-select:none}
figure span{position:absolute;pointer-events:none;z-index:4;background:#11191dd7;color:#faf7e9;font:12px system-ui;letter-spacing:.04em;padding:6px 10px;top:14px}
#left{left:14px}#right{right:14px}
#wipe .pane{position:absolute;inset:0;overflow:hidden}
#wipe .pane img{transform:scale(var(--zoom,1));transform-origin:var(--u,50%) var(--v,50%)}
#cycleLayer{clip-path:inset(0 calc(100% - var(--slide)) 0 0)}
#wipe.zoomed{touch-action:none;cursor:grab}
#wipe.zoomed:active{cursor:grabbing}
#wipe.zoomed input{pointer-events:none}
#zoom{min-width:4.3em}
.tools{display:flex;align-items:center;gap:13px;font-size:13px}
#rule{position:absolute;pointer-events:none;top:0;bottom:0;left:var(--slide);width:1px;background:#f4f7ed}
#rule:before{content:'‹ ›';display:grid;place-items:center;position:absolute;left:0;top:50%;transform:translate(-50%,-50%);background:#102527cc;border:1px solid #e7f0e6;border-radius:50%;width:41px;height:41px;color:#fff;font:20px system-ui}
input[type=range]{position:absolute;z-index:3;inset:0;width:100%;height:100%;margin:0;cursor:ew-resize;opacity:0}
figure:focus-within{outline:2px solid var(--mint);outline-offset:2px}
figure.side{aspect-ratio:32/9}
#wipe.side .pane{width:50%;clip-path:none}
#wipe.side #gameLayer{left:50%}.side #rule,.side input{display:none}
.part{display:block;max-width:58rem}
.part p{font-size:14px;color:#c7d0cf;line-height:1.8}
.part h3{font:500 18px system-ui;margin:0 0 4px}
.files{justify-content:end;flex-wrap:wrap;font-size:13px;gap:15px}
.files a{padding-bottom:2px;border-bottom:1px solid var(--line)}
footer{align-items:start;margin-top:9px;padding:18px 0;border-top:1px solid var(--line)}
small{display:block;padding:0 0 27px;color:#839496;line-height:1.7}
#mode{color:var(--mint);font-size:13px}
#walk{color:var(--mint);margin-left:auto;font-size:13px}
@media(max-width:490px){#walk{font-size:12px}header{gap:8px}header strong{font-size:12px;letter-spacing:.12em}select{min-width:0;max-width:42%;padding-inline:4px}}
@media(max-width:640px){header i{display:none}header{padding:15px 0 12px}}
@media(min-aspect-ratio:15/9) and (min-width:900px){figure:not(.side){max-width:calc((100vh - 248px) * 16 / 9);margin:auto}}
@media(max-width:760px){header i{font-size:10px}footer{display:block}.files{justify-content:start;margin-top:14px}aside{margin:16px 0}.arrows button{padding:2px 5px}figure.side{aspect-ratio:8/9}#wipe.side .pane{width:100%;height:50%}#wipe.side #gameLayer{top:50%;left:0}.side #right{top:calc(50% + 9px);left:9px;right:auto}figure span{font-size:10px;padding:5px;top:9px}#left{left:9px}#right{right:9px}#count{font-size:11px}.row{gap:8px}}
@media(max-width:490px){#left,#right{font-size:0}#left:after{content:'Blender Cycles';font-size:10px}#right:after{content:'CityPatch 实机';font-size:10px}#views button{font-size:13px}.tools{gap:9px}}
</style>
</head><body>
<header><strong>CITYPATCH</strong><i>Singapore / Architecture</i><a id="walk" href="walkthrough.html">实机走访 ↗</a><select id="jump" aria-label="跳至场地"></select></header>
<nav id="places" aria-label="场地"></nav>
<aside><div><h2 id="name"></h2><h1 id="title"></h1></div>
<div class="arrows"><div id="count"></div><button id="prev" aria-label="上一个机位">←</button><button id="next" aria-label="下一个机位">→</button></div></aside>
<main>
<figure id="wipe"><div class="pane" id="gameLayer"><img id="game" alt="游戏实时渲染"></div><div class="pane" id="cycleLayer"><img id="cycles" alt="Blender 离线渲染"></div><span id="left">Blender Cycles</span><span id="right">CityPatch 实机</span><i id="rule"></i><input id="ratio" type="range" min="0" max="100" value="47" aria-label="左右滑动比较两版"></figure>
<div class="row"><nav id="views" aria-label="同一地点的机位"></nav><div class="tools"><button id="zoom" title="两图同步放大，拖动画面看细节">放大 2×</button><button id="mode">并排查看</button></div></div>
</main>
<footer><div class="part"><h3 id="label"></h3><p id="description"></p></div><div class="files">
<a id="reference" target="_blank" rel="noopener">参考资料 ↗</a><a id="offline" target="_blank">Blender 原图 ↗</a><a id="live" target="_blank">游戏原图 ↗</a><a id="scene" download>源工程 .blend ↓</a></div></footer>
<small>拖动竖线比较同一机位。按 Z 放大后，拖动画面可同时移动两张图。左右方向键切换机位。左侧为独立布光的 Cycles 渲染，右侧为游戏实时画面。这一版建筑对照隐藏了人物与界面。机场内的旅客、商铺、轻轨与自动步道见<a href="../concourse/index.html">樟宜机场专线 ↗</a>。灯光、倒影、植被和周边建筑由两套渲染环境各自生成。建筑依据地理轮廓、现场照片和公开工程资料近似重建。</small>
<script>
const shots=${JSON.stringify(shots)}
const sites=${JSON.stringify(ids)}
const el=id=>document.getElementById(id)
let i=0,last=-1
for(const [id,[,title]] of sites.entries()){
 const first=shots.findIndex(q=>q.id===id)
 if(first>=0)el('jump').add(new Option(String(id+1).padStart(2,'0')+'  '+title,first))
}
el('jump').onchange=()=>point(+el('jump').value)
function point(n){const q=shots[(n+shots.length)%shots.length];location.hash=q.key}
function navi(parent,list,active){
 const root=el(parent)
 root.replaceChildren()
 for(const [caption,n,status] of list){
  const b=document.createElement('button')
  b.innerHTML=caption
  b.onclick=()=>point(n)
  b.setAttribute('aria-current',status)
  root.append(b)
  if(status)root.scrollLeft=b.offsetLeft-root.offsetLeft-(root.clientWidth-b.offsetWidth)/2
 }
}
function paint(){
 resetZoom()
 i=Math.max(0,shots.findIndex(p=>p.key===location.hash.slice(1)))
 const s=shots[i]
 const key=s.key
 el('game').src=el('live').href='../'+key+'.png'
 el('cycles').src=el('offline').href='./cycles-'+key+'.png'
 el('reference').href=s.url
 el('walk').href='walkthrough.html'+({9:'#arrival/ForestValley/eye',10:'#coffee/toast',11:'#arrival/Vortex/eye',12:'#arrival/JewelBridge/eye',13:'#arrival/Arrivals',14:'#arrival/CheckIn',24:'#library/Dome',26:'#books/River'}[s.id]||'')
 el('scene').href='./'+encodeURIComponent(s.scene)+'.blend'
 el('jump').value=shots.findIndex(q=>q.id===s.id)
 for(const name of ['name','title','description','label'])el(name).textContent=s[name]
 el('count').textContent=String(i+1).padStart(2,'0')+' / '+shots.length
 el('left').textContent='Blender Cycles · '+s.a
 el('right').textContent='CityPatch 实机 · '+s.b
 document.title=s.title+' · '+s.label+' / CityPatch'
 if(last!==s.id)navi('places',sites.map((row,id)=>['<span>'+String(id+1).padStart(2,'0')+'</span>'+row[1],shots.findIndex(v=>v.id===id),s.id===id]).filter(t=>t[1]>=0))
 navi('views',shots.map((v,index)=>[v.label,index,index===i,v.id]).filter(t=>t[3]===s.id))
 last=s.id
}
el('mode').onclick=()=>{
 const side=el('wipe').classList.toggle('side')
 el('mode').textContent=side?'滑动对照':'并排查看'
}
el('ratio').oninput=e=>el('wipe').style.setProperty('--slide',e.target.value+'%')
const wipe=el('wipe')
let scale=1,pan=null,u=.5,v=.5
const clamp=x=>Math.max(0,Math.min(1,x))
function reposition(x,y){
 u=clamp(x);v=clamp(y)
 wipe.style.setProperty('--u',(u*100)+'%')
 wipe.style.setProperty('--v',(v*100)+'%')
}
function resetZoom(n=1){
 pan=null;scale=n
 wipe.classList.toggle('zoomed',n!==1)
 wipe.style.setProperty('--zoom',n)
 el('zoom').textContent=n===4?'恢复原图':'放大 '+(n*2)+'×'
 if(n===1)reposition(.5,.5)
}
el('zoom').onclick=()=>resetZoom(scale===4?1:scale*2)
wipe.onpointerdown=e=>{
 if(scale===1||!e.isPrimary||e.button!==0)return
 const r=el('cycleLayer').getBoundingClientRect()
 const divider=!wipe.classList.contains('side')&&Math.abs(e.clientX-r.x-r.width*el('ratio').value/100)<22
 pan={x:e.clientX,y:e.clientY,r,u,v,divider,id:e.pointerId}
 wipe.setPointerCapture(e.pointerId)
 e.preventDefault()
}
wipe.onpointermove=e=>{
 if(!pan||e.pointerId!==pan.id)return
 const {x,y,r,divider}=pan
 if(divider){
    el('ratio').value=clamp((e.clientX-r.left)/r.width)*100
    wipe.style.setProperty('--slide',el('ratio').value+'%')
 }else reposition(pan.u-(e.clientX-x)/r.width/(scale-1),pan.v-(e.clientY-y)/r.height/(scale-1))
}
wipe.onpointerup=wipe.onpointercancel=wipe.onlostpointercapture=()=>{pan=null}
el('prev').onclick=()=>point(i-1)
el('next').onclick=()=>point(i+1)
addEventListener('hashchange',paint)
addEventListener('keydown',e=>{
 if(e.key.toLowerCase()==='z'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)el('zoom').click()
 if(e.key==='Escape')resetZoom()
 if(e.target===el('ratio')||e.target===el('jump'))return
 if(e.key==='ArrowLeft')point(i-1)
 if(e.key==='ArrowRight')point(i+1)
})
paint()
</script></body></html>`
assert.ok(shots.length)
writeFileSync(resolve(out,'index.html'),html)
console.log(shots.length,'registered pairs in',out)

