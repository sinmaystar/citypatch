// Offline proof book built exclusively from unretouched game captures
// and Blender renders. Run after the acquisitions in design/SG-PEOPLE-REVIEW.md.
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve,relative} from 'node:path'
import {pathToFileURL} from 'node:url'
import {launch} from './launch.mjs'
import assert from 'node:assert/strict'

const out='test/output/sg-people/review'
mkdirSync(out,{recursive:true})
const groups=[]
const originals=new Set()
function set(id,title,description,group,kind='实机',square=false){
 const pictures=group.map(([folder,file,caption])=>{
   const base=folder.indexOf('/')>0?folder:'hunt/'+folder
   const root='test/output/sg-'+base+'/'+file
   const path=['.jpg','.png'].map(ext=>root+ext).find(p=>existsSync(p))
   assert(path,'File missing at '+root)
   originals.add(path)
   return {url:relative(out,path),name:file,caption}
 })
 assert.equal(pictures.length,6)
 groups.push({id,title,description,kind,square,pictures})
}
set('walk','走出宝塔街','镜头放低到行人高度。依次看鞋底接地、加速、上车和握把。',[
 ['StreetPrint','pagoda-rest','午后的宝塔街'],
 ['SideFilm','stroll055','时速 5.5 公里的散步'],
 ['SideFilm','stroll086','向前加速'],
 ['StreetPrint','clarke-office','克拉码头的上班族'],
 ['SideFilm','pedal051','鱼尾狮公园上车'],
 ['WalkPrint','pedal034','手指与刹车柄']
])
set('follow','沿街跑过再折返','普通跟随镜头。按 T 慢走、按住 Shift 冲刺，松手急停后转身，恢复步行和普通跑。',[
 ['StrideFilm','stroll019','散步'],
 ['StrideFilm','stroll097','起跑'],
 ['StrideFilm','stroll150','冲刺'],
 ['StrideFilm','stroll194','停稳'],
 ['StrideFilm','stroll249','向右转身'],
 ['StrideFilm','stroll365','从另一侧折返']
])
set('neighbors','人行道上的日常','路人的目光、动作和停步地点随街区变化。合照先交谈，完成拍摄后才入册。',[
 ['WalkSignalFinal','Orchard-mid','乌节路的绿灯'],
 ['RainGrid','grip','雨伞下的手'],
 ['RainGrid','shelter','走进廊下'],
 ['PairFinal','portrait-merlion-print','鱼尾狮公园'],
 ['PairFinal','portrait-pagoda-print','宝塔街'],
 ['PairFinal','portrait-quay-print','克拉码头']
])
set('harbour','鱼尾狮公园的人们','狗和牵绳、骑行者的手脚、拍照时的视线与身旁的同伴。',[
 ['FaceSeal','group','聚在一起的游客'],
 ['FaceSeal','phone','举起手机'],
 ['FaceSeal','bikeFace','骑车经过'],
 ['FaceSeal','pet','牵绳和爱犬'],
 ['FaceSeal','jog','从步道跑过'],
 ['FaceSeal','face','结伴出游']
])
set('greet','退后一点，把我们都拍进去','上排为游戏中的近距离招呼。下排从相册读回原始照片，分开检查偏角、等待和步行后取景。',[
 ['GreetingSeal','face033','隔着步道挥手'],
 ['GreetingSeal','face099','放下手臂'],
 ['FaceSeal','lad','交谈中的阿航'],
 ['PairAngle','portrait-quay-print','向一侧挪动机位'],
 ['PairLong','portrait-merlion-print','等候后按下快门'],
 ['PairWalk','portrait-pagoda-print','步行退后取景']
])
set('host','机场与酒店','检查眉弓、耳廓、领口、指尖、小臂与台面接触。机场镜头取自樟宜机场第 3 航站楼与星耀。',[
 ['FitInn','checkIn','办理入住'],
 ['FitInn','face','前台接待员'],
 ['InnPrint','type039','按键动作'],
 ['FitInn','lounge','等候区'],
 ['FitInn','chefA','备餐师傅'],
 ['InnPrint','serve037','在柜台摆盘']
])
set('trip','沿着海湾散步','游戏中的可遇见角色。图书馆和百胜楼有可以走近交谈的读者。',[
 ['Primer','server','莱佛士酒店服务生'],
 ['Primer','porterFace','门廊职员'],
 ['ReadingMotionFinal','reader','国家图书馆'],
 ['BooksGloss','chat','百胜楼书店'],
 ['NightGrid','clap','水幕表演观众'],
 ['TributeMotion','put088','克兰芝献花']
])
set('green','堤坝的草地上','草坪上的野餐、交谈和举线。检查膝盖、草垫阴影、手柄对位与视线。',[
 ['FitLawn','fly4','放风筝的人'],
 ['FitLawn','gripTurn0','握轮姿态'],
 ['GreenPrint','kite039','轮轴与右腕'],
 ['FitLawn','mat7','野餐垫'],
 ['FitLawn','sit6','膝上休息的手'],
 ['GreenPrint','duo035','交谈时的手势']
])
set('stage','榴莲壳下的演出','从户外坡道走到屋顶，再走下看台。彩排灯光台为游戏中的虚构体验。',[
 ['FinalTour','skyline','平台眺望滨海湾'],
 ['FinalStreet','coffee','临街餐饮'],
 ['FinalGate','garden','露台花园'],
 ['Encore','desk','彩排灯光台'],
 ['Encore','singer','舞台上的人'],
 ['Encore','side','从看台望向舞台']
])
set('shell','铝片和弧形玻璃','以 Blender 资产装配于游戏中的场馆，按原地图坐标取景。该组在独立的 WebGL 预览器中渲染。',[
 ['durians/Final','bay','滨水正面'],
 ['durians/Final','roof','屋顶遮阳片'],
 ['durians/Final','study','玻璃和骨架'],
 ['durians/Final','garden','步道'],
 ['durians/Final','fountain~20','前庭水景'],
 ['durians/Final','bay~20','夜景倒影']
],'WebGL 场景')
set('court','球离开指尖的瞬间','同一组动作在回放里以半速播放。留意收球、起跳、出手、落地和防守转身。',[
 ['CourtSeal','scoop070','上篮起跳'],
 ['CourtSeal','scoop079','单手托举'],
 ['CourtSeal','bank074','起身投篮'],
 ['CourtSeal','arc063','夜场出手'],
 ['CourtSeal','mark089','持球突破'],
 ['CourtSeal','crowd155','场边观众']
])
set('pickup','球场与操作界面','上排为篮球实机和触控模拟，下排为大巴窑羽毛球，从发球到结算。',[
 ['hoops/PickupApproved','desk-03','桌面投篮'],
 ['hoops/PickupSigned','phone-08','手机横屏单挑'],
 ['hoops/PickupApproved','night-13','五点定点投篮'],
 ['CourtFinal','play0115','球路判断'],
 ['CourtLiftB','s0_009','网前回球'],
 ['CourtFinal','final','单打结算']
])
set('nature','武吉知马的林间追踪','虚构的野生动物观察训练。踪迹、脚步声、距离和屏息会改变接近的难度，摄影也能完成记录。',[
 ['WildHD','track','跟踪痕迹'],
 ['WildHD','stag','观察雄鹿'],
 ['WildHD','boar','林间野猪'],
 ['WildHD','flee','受惊逃跑'],
 ['WildHD','lens','寻找构图'],
 ['WildHD','captured','完成记录']
])
set('transport','水陆与空中','第三人称的移动和机舱视角。飞行场景是虚构的海上训练区。',[
 ['DriversHD','boat-turn','机动艇转向'],
 ['DriversHD','car-turn','越野车转向'],
 ['Runway','plane0-approach','红隼 07 待命'],
 ['Runway','plane0-speed','离开甲板'],
 ['Runway','plane0-inside','驾驶舱'],
 ['Runway','plane2-touch','红隼 12 返航触地']
])
set('range','近身动作与训练场','前两张为临时调入对手进行的动作测试。后四张在虚构的海上训练区拍摄。',[
 ['Spar','punch-30','拳击交锋'],
 ['Spar','dodge-34','侧闪'],
 ['GlassFinal','rifle009','抬枪'],
 ['GlassFinal','hold021','屏息'],
 ['GlassFinal','tank048','坦克视角'],
 ['GlassFinal','launch009','发射后坐']
])
set('driver','右驾座舱','方向盘与手随转角联动，夜间屏幕、车窗和雨刮共用游戏光照。',[
 ['cars/MorningCabinPrint','altis-005','车库出发'],
 ['cars/MorningCabinPrint','altis-004','握持方向盘'],
 ['cars/MorningCabinPrint','alphard-003','门板与窗控'],
 ['cars/RainTurnFinal','altis-058','雨中掉头'],
 ['motor/StormFinal','rainnight.huracan-wet36','雨夜挡风玻璃'],
 ['motor/StormFinal','rainnight.alphard-drive','夜间行驶']
])
set('entry','靠路缘上下车','先看路缘侧，再检查左右手与门把。低矮的跑车需要更早低头、转胯。',[
 ['KerbSigned','altis-arrive','轿车停靠'],
 ['cars/DoorLeft','altis-044','左侧车门'],
 ['cars/DoorPalm','altis-044','右侧车门'],
 ['cars/DoorPalm','alphard-054','高顶车'],
 ['cars/DoorCatch','gr86-020','双门轿跑'],
 ['cars/DoorPalm','huracan-064','低顶跑车']
])
set('fleet','三十五款乘用车','换到同一光照，核对 C 柱、玻璃转折、前后灯和轮拱。完整车型表可在页面底部打开。',[
 ['cars/FleetPrint','altis-front','Altis'],
 ['cars/FleetPrint','ioniq5-side','Ioniq 5'],
 ['cars/FleetPrint','alphard-back','Alphard'],
 ['cars/FleetPrint','gr86-side','GR86'],
 ['cars/FleetPrint','evoque-door','Evoque'],
 ['cars/FleetPrint','huracan-front','Huracán']
],'实机展台')
set('cast','近景人物','游戏角色在固定日光下的渲染，检查脸、发型和衣料。皮肤纹理、发束和表情由着色器与骨骼生成。',[
 ['people/Everyday','face','主角正面'],
 ['people/Everyday','earL','耳廓和鬓角'],
 ['people/Everyday','shirt','织物与缝线'],
 ['people/HairSeal','office-side','上班族侧面'],
 ['people/HairSeal','facing','柜台职员'],
 ['people/HairSeal','student-close','低头看手机']
],'WebGL 角色',true)
set('contacts','表情与手势','单独渲染与游戏相同的访客，以近景复核眉睫、眼睑和虹膜，观察手掌和手腕在举手时的连接。',[
 ['people/MotionSeal','woman-smile','嘴角与面颊'],
 ['people/MotionSeal','man-turn','头颈转动'],
 ['people/BlinkSeal','man-11','眨眼'],
 ['people/MotionSeal','woman-detailV','手指弯曲'],
 ['people/MotionSeal','woman-wave','肩膀与袖口'],
 ['people/SignSeal','man-outside','拇指与腕关节']
],'WebGL 角色',true)
set('wheels','骑行与驾驶','固定镜头查看前臂与把手、脚踏与车座、腰胯和头盔的关系。',[
 ['people/Pedal','moto-left','摩托车骑姿'],
 ['people/Pedal','moto-wrist','摩托车把手'],
 ['people/Pedal','bike-left','自行车骑姿'],
 ['people/Pedal','bike-wrist','自行车把手'],
 ['people/Coast','boat-driver','船长座位'],
 ['people/Coast','car-hands','手与方向盘']
],'WebGL 角色',true)
set('gear','训练装备','中性日光下的装备材质。军用载具和训练对手均为虚构。',[
 ['people/Hangar','gunner','轻装对手'],
 ['people/Hangar','brute','重装对手'],
 ['people/Hangar','rotor','无人机'],
 ['people/Ramp','tank-front','主战坦克'],
 ['people/Ramp','tank-tracks','履带细节'],
 ['people/FlightDeck','plane-wheel','起落架']
],'WebGL 角色',true)
set('cycles','人物建模','游戏网格导入 Blender 后在摄影棚中渲染。此版早于游戏中最后一轮耳廓与鬓角调整，皮肤和头发使用独立的材质。',[
 ['cars/TownPrint','portrait','肖像'],
 ['cars/TownPrint','profile','侧面'],
 ['cars/TownPrint','kit','装备'],
 ['cars/TownPrint','stroll','行走'],
 ['cars/TownPrint','run','奔跑'],
 ['cars/TownPrint','foot','足部']
],'Blender Cycles')
set('studio','车身建模','以游戏的精细网格检查板件转折、曲率、侧窗和胎壁。Cycles 环境光使用独立的摄影棚。',[
 ['cars/MetalPrint','gr86-front','GR86 前脸'],
 ['cars/MetalPrint','ioniq5-side','Ioniq 5 侧影'],
 ['cars/MetalPrint','e200-rear','E 级尾灯'],
 ['cars/MetalPrint','gr86-wheel','仪表与方向盘'],
 ['cars/KerbPrint','alphard-drive','MPV 驾驶位'],
 ['cars/KerbPrint','huracan-kerb','跑车座舱']
],'Blender Cycles')
set('hands','把手与指节','用于核对关节和手掌接合。此处车机未使用游戏中的动态屏幕。',[
 ['cars/GraspPrint','altis-latch','手指包住把手'],
 ['cars/GraspPrint','alphard-pull','拉动门板'],
 ['cars/GraspPrint','huracan-release','向外让出车门'],
 ['cars/GraspPrint','altis-rim','方向盘'],
 ['cars/GraspPrint','alphard-controls','门把与窗控'],
 ['cars/GraspPrint','huracan-rim','低顶车坐姿']
],'Blender Cycles')
console.log(groups.length+' groups · '+originals.size+' sources')
const clip='../../sg-hunt/CourtSeal/court-replay.mp4',street='../../sg-hunt/SideFilm/street-replay.mp4'
const follow='../../sg-hunt/StrideFilm/street-follow.mp4',greeting='../../sg-hunt/GreetingSeal/greeting.mp4'
const details=[
 ['../../sg-hunt/StrideFilm/steps.json','步行与冲刺 · 鞋底和镜头记录'],
 ['../PhotoSeal/matrix.png','三地合照 · 18 张原像素裁图'],
 ['../PhotoSeal/export.json','拍摄与保存记录'],
 ['../../../../design/SG-PEOPLE-REVIEW.md','审阅说明和复验'],
 ['../../../../design/SG-PEOPLE.md','人物与动作'],
 ['../../../../design/SG-BASKETBALL.md','篮球'],
 ['../../../../design/SG-BADMINTON.md','羽毛球'],
 ['../../../../design/SG-CARS.md','车型与驾驶'],
 ['../../../../design/SG-DURIANS.md','滨海艺术中心'],
 ['../../../../design/SG-HUNT.md','林间观察'],
 ...['front','side','door','back'].map((name,i)=>['../../sg-cars/GallerySigned/grid-'+name+'.jpg','35 款车 · '+['车头','侧面','车门','车尾'][i]])
]
for(const [p] of [[clip],[street],[follow],[greeting],...details])assert(existsSync(resolve(out,p)),p)
const n=i=>(i+1).toString().padStart(2,'0')
const views=groups.map(({id,title,description,kind,square,pictures},i)=>`
<section id="${id}" class="${square?'square':''} ${id==='cycles'?'cycles':''}">
<header><p>${n(i)}　 /　 ${kind}</p><a href="${id}.jpg" aria-label="查看整组图片">整组 ↗</a></header>
<h2>${title}</h2>
<div class="grid">${pictures.map((q,j)=>`<a class="shot" data-i="${i*6+j}" href="${q.url}">
<img width="700" height="394" alt="${q.caption}" loading="lazy" src="${q.url}">
<span>${q.caption}</span></a>`).join('')}</div>
<p class="comment">${description}</p></section>`).join('')
const menu=groups.map(({id,title},i)=>`<a href="#${id}"><b>${n(i)}</b>${title}</a>`).join('')
const footer=details.map(([p,c])=>`<a href="${p}">${c} ↗</a>`).join('')
const html=`<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>CityPatch · 新加坡街头的人与车</title>
<style>
:root{color-scheme:dark;--bg:#10191c;--line:#35454b;--muted:#a0b4b9;--ink:#ecf0eb;--sand:#f6ba78}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.58 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
main{max-width:1696px;margin:auto;padding:0 4vw 4vw}
a{color:inherit;text-decoration:none}a:hover,a:focus{color:var(--sand)}
a:focus-visible{outline:2px solid var(--sand);outline-offset:2px}
small,header p,b{color:var(--sand);font:600 14px/1.25 ui-monospace,monospace;letter-spacing:.05em}
.intro{display:grid;grid-template-columns:minmax(340px,.84fr) 1.31fr;gap:5vw;align-items:center;padding:4vw 0}
video{width:100%;display:block;border-radius:4px;background:#182f36;max-height:64vh}
.intro h1{font-size:clamp(32px,3.5vw,56px);letter-spacing:-.048em;line-height:1.2;margin:18px 0}
.intro p,.comment{color:var(--muted);max-width:66em}
.intro p{max-width:32em}.reels{display:flex;gap:.85em;flex-wrap:wrap;align-items:center}.reels button{border-block-end:2px solid var(--line);padding-inline:0;font-weight:600}.reels button[aria-pressed=true]{border-color:var(--sand);color:var(--sand)}.reels a{color:var(--muted);font-size:14px}
nav{display:grid;grid-template-columns:repeat(4,1fr);gap:7px 16px;padding:24px 0;border-block:1px solid var(--line);font-size:14px}
nav b{padding-right:1em;color:var(--muted);font-weight:400}
section{padding:3.5vw 0 2.1vw;border-bottom:1px solid var(--line)}
header{display:flex;align-items:center;justify-content:space-between}header p{margin:0}
header a{font-size:13px;color:var(--muted)}
h2{font-size:30px;line-height:1.24;letter-spacing:-.032em;margin:9px 0 24px}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:17px 14px}
.shot{display:block;width:100%;cursor:zoom-in}
.shot img,dialog img{width:100%;height:auto;display:block}
.shot img{aspect-ratio:16/9;object-fit:contain;background:#0b1114;border-radius:3px}
.shot:hover img{outline:2px solid var(--sand)}
.square img,.cycles img{aspect-ratio:1}
.shot span{display:block;line-height:1.34;font-size:15px;margin-top:9px}
.comment{font-size:14px;margin:19px 0 0}
footer{padding:30px 0;display:flex;gap:17px;flex-wrap:wrap;font-size:14px}
dialog{margin:0;padding:0;width:100vw;height:100dvh;max-width:none;max-height:none;border:0;background:rgba(6,12,16,.989);color:var(--ink)}
dialog[open]{display:grid;grid-template-rows:minmax(0,1fr) auto}
#box{cursor:zoom-in;overflow:auto}
dialog img{object-fit:contain;height:100%}
#box.full{cursor:zoom-out}#box.full img{width:auto;max-width:none;height:auto;margin:auto}
#controls{display:flex;align-items:center;justify-content:center;gap:1.1rem;padding:.9rem}
#caption{margin-right:auto;font-size:15px}
button,#source{font:inherit;border:0;background:none;color:var(--ink);cursor:pointer;padding:.45em .6em}
button:hover,button:focus{color:var(--sand)}
html:has(dialog[open]){overflow:hidden}
.print section{padding:42px;background:var(--bg);border:0}.print .grid{gap:26px 19px}
.print .shot span{font-size:19px}.print .comment{font-size:17px}.print h2{font-size:36px}
.print section header a{visibility:hidden}.print header p{font-size:17px}
.print a,.print a:hover{outline:none;pointer-events:none;color:inherit}.print main{padding:0;max-width:none}
.print .intro{padding:35px}.print nav{padding-inline:35px}
@media(max-width:890px){
 .intro{grid-template-columns:1fr;gap:18px;padding:9vw 0}.intro p{max-width:none}
 nav{grid-template-columns:repeat(2,1fr);font-size:13px}
 .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:17px 10px}
 section{padding:9vw 0 6vw}h2{font-size:26px}
 .shot span,.comment{font-size:13px}
 #controls{gap:3px;padding:8px}#controls button{padding:10px}
 #caption{max-width:35vw;font-size:13px}
}
@media(max-width:455px){nav b{display:none}nav{column-gap:.4rem}#source{display:none}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style>
<main><div class="intro">
<div><small>CITYPATCH　/　SINGAPORE</small><h1>新加坡街头的人与车</h1>
<p>从宝塔街步行到滨海湾，再到组屋楼下打场球。选一组画面放大，按左右方向键比较原图，点画面切换到原始像素。</p>
<p>四段实机录像均保留每一帧。跟随镜头和游客招呼按原速播放，篮球与骑行放慢一半，便于查看手脚动作。录像未录音。</p>
<div class="reels"><button aria-pressed="true" id="game" data-film="${clip}" data-poster="../../sg-hunt/CourtSeal/scoop070.jpg">篮球 · 半速</button>
<button aria-pressed="false" id="roam" data-film="${street}" data-poster="../../sg-hunt/SideFilm/pedal078.jpg">骑行 · 半速</button>
<button aria-pressed="false" id="real" data-film="${follow}" data-poster="../../sg-hunt/StrideFilm/stroll150.jpg">跟随镜头</button>
<button aria-pressed="false" id="hello" data-film="${greeting}" data-poster="../../sg-hunt/GreetingSeal/face066.jpg">游客招呼</button>
<a id="movie" href="${clip}">放大回放 ↗</a></div></div>
<video controls playsinline muted preload="metadata" poster="../../sg-hunt/CourtSeal/scoop070.jpg" src="${clip}"></video>
</div>
<nav>${menu}</nav>
${views}<footer>${footer}</footer></main>
<dialog aria-label="原图"><div id="box"><img alt=""></div><div id="controls">
<span id="caption"></span><a id="source" target="_blank" rel="noopener">原图 ↗</a>
<button id="previous" aria-label="上一帧">←</button>
<button id="scale">100%</button><button id="next" aria-label="下一帧">→</button>
<button id="dismiss" aria-label="关闭">✕</button></div></dialog>
<script>
const all=Array.from(document.querySelectorAll('.shot')),dialog=document.querySelector('dialog'),box=document.querySelector('#box'),photo=box.querySelector('img')
const el=id=>document.getElementById(id)
let current=0
const player=document.querySelector('video')
document.querySelectorAll('.reels button').forEach(b=>b.onclick=()=>{
 if(b.getAttribute('aria-pressed')==='true'){player.play();return}
 player.pause()
 for(const a of document.querySelectorAll('.reels button'))a.setAttribute('aria-pressed',a===b?'true':'false')
 player.poster=b.dataset.poster
 player.src=el('movie').href=b.dataset.film
 player.play()
})
function show(i){
 current=(i+all.length)%all.length
 const shot=all[current]
 photo.src=shot.href
 photo.alt=shot.textContent.trim()
 el('source').href=shot.href
 el('caption').textContent=(current+1)+' / '+all.length+'　'+photo.alt
 if(!dialog.open)dialog.showModal()
 box.classList.remove('full')
 el('scale').textContent='100%'
}
function zoom(){
 const full=box.classList.toggle('full')
 el('scale').textContent=full?'适应':'100%'
 if(full)box.scrollTo((box.scrollWidth-box.clientWidth)/2,(box.scrollHeight-box.clientHeight)/2)
}
all.forEach((a,i)=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;e.preventDefault();show(i)}))
el('previous').onclick=()=>show(current-1)
el('next').onclick=()=>show(current+1)
el('dismiss').onclick=()=>dialog.close()
box.onclick=el('scale').onclick=zoom
document.addEventListener('keydown',e=>{
 if(!dialog.open)return
 if(e.key==='ArrowLeft')show(current-1)
 else if(e.key==='ArrowRight')show(current+1)
})
</script></html>`
writeFileSync(out+'/index.html',html)
if(!process.argv.includes('--views'))process.exit(0)
const browser=await launch()
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1664,height:960}})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('requestfailed',r=>{if(!r.url().includes('.mp4')||r.failure()?.errorText!=='net::ERR_ABORTED')errors.push(r.url().slice(-143))})
 await page.goto(pathToFileURL(resolve(out,'index.html')).href)
 await page.waitForFunction(()=>document.querySelector('video').readyState>=1)
 const duration=await page.locator('video').evaluate(v=>v.duration)
 assert(Math.abs(duration-646/30)<.05)
 await page.locator('#roam').click()
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v.currentSrc.endsWith('street-replay.mp4')&&v.currentTime>.08})
 const streetTime=await page.locator('video').evaluate(v=>v.duration)
 assert(Math.abs(streetTime-352/30)<.05)
 for(const [id,path,seconds] of [['real',follow,405/60],['hello',greeting,312/60]]){
   await page.locator('#'+id).click()
   await page.waitForFunction(file=>{const v=document.querySelector('video');return v.currentSrc.endsWith(file)&&v.currentTime>.08},path.split('/').at(-1))
   const t=await page.locator('video').evaluate(v=>v.duration)
   assert(Math.abs(t-seconds)<.05)
   console.log(id+' '+t.toFixed(3)+' s')
 }
 await page.locator('#game').click()
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v.currentSrc.endsWith('court-replay.mp4')&&v.currentTime>.08})
 await page.locator('video').evaluate(v=>{v.pause();v.load()})
 console.log('Street replay '+streetTime.toFixed(3)+' s')
 const state=await page.evaluate(()=>Array.from(document.querySelectorAll('[href]')).length)
 console.log(state+' links · video '+duration.toFixed(3)+' s')
 await page.waitForFunction(()=>document.querySelector('video').readyState>=1)
 await page.screenshot({path:out+'/opening.jpg',quality:92,clip:await page.locator('.intro').evaluate(e=>({x:0,y:0,width:document.documentElement.clientWidth,height:Math.round(e.getBoundingClientRect().bottom)}))})
 for(const w of [1456,393]){
   await page.setViewportSize({width:w,height:852})
   const fails=await page.evaluate(()=>document.body.scrollWidth>window.innerWidth)
   assert(!fails)
   await page.locator('.shot').first().click()
   await page.keyboard.press('ArrowRight')
   await page.locator('dialog img').evaluate(i=>i.decode())
   await page.locator('#scale').click()
   assert(await page.locator('#box.full').count())
   await page.keyboard.press('Escape')
   assert.equal(await page.locator('dialog[open]').count(),0)
 }
 await page.setViewportSize({width:1792,height:1800})
 await page.evaluate(()=>{document.activeElement?.blur();document.documentElement.classList.add('print')})
 await page.mouse.move(0,0)
 const selected=process.argv.slice(3)
 const sizes={}
 for(const {id,kind} of groups){
   if(selected.length&&!selected.includes(id))continue
   const group=page.locator('#'+id)
   await group.scrollIntoViewIfNeeded()
   sizes[id]=await group.evaluate(async node=>{
     const imgs=[...node.querySelectorAll('img')]
     for(const i of imgs){i.loading='eager';await i.decode()}
     await document.fonts.ready
     return imgs.map(q=>[q.naturalWidth,q.naturalHeight])
   })
   await group.screenshot({type:'jpeg',quality:94,path:out+'/'+id+'.jpg'})
   console.log(id,kind,sizes[id].map(row=>row.join('x')).join(' '))
 }
 if(!selected.length)writeFileSync(out+'/sizes.json',JSON.stringify(sizes))
 assert.deepEqual(errors,[])
}finally{await browser.close()}
