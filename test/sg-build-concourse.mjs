// Build a portable field guide to the terminal routes. The PNGs are exact
// copies of browser captures. No server, external fonts or fetch required.
import {strict as assert} from 'node:assert'
import {copyFileSync as copy,mkdirSync,readFileSync as read,renameSync as rename,writeFileSync as write,constants} from 'node:fs'
const root=new URL('sg-build-output/',import.meta.url)
const out=new URL('concourse/',root)
mkdirSync(new URL('images/',out),{recursive:true})
const surveys=new Map()
function load(path){
 if(surveys.has(path))return surveys.get(path)
 const report=JSON.parse(read(new URL(path+'/walk.json',root)))
 assert.deepEqual(report.errors,[],path)
 for(const f of report.records)assert.equal(f.gl,0,path+'/'+f.name)
 surveys.set(path,report)
 return report
}
const routes={
 t1:'T1 到达厅',link:'T3 玻璃连桥',arcade:'森林谷商廊',t2:'T2 自动步道',train:'机场轻轨'
}
const origins={
 t:['transfer-D','transfer-E'],h:['inn-F','inn-G'],v:['shuttle-H','shuttle-I'],
 a:['commuters-L'],c:['commuters-K']
}
const book=[
 ['t1','a','Ask1','接机柜台','面向柜台里的服务员按 E。她会告诉你怎么从到达厅走进森林谷，或推荐能看见瀑布的其他楼层。'],
 ['t1','c','T1fork','跟着黄色箭头走','从接机厅往中央直廊走，先经过两座大花池。顺着旅客手里的行李箱看，两股人流分别通往星耀和到达厅。'],
 ['t1','t','Vestibule','穿过两排玻璃墙','在这里找 Jewel 与 Rain Vortex 两块路牌。沿途可以直接步行，不需要切换场景。'],
 ['t1','t','Trees','从屋顶下进入花园','走出低矮的过道，抬头就能看见穹顶。两边都有通往林间商铺的回廊。'],
 ['t1','t','Garden','列车经过落水口','停在前方扶梯之间，看高架列车从水帘前驶过。最后一段路可以走到池边。'],
 ['t1','c','T1gallery','沿柱廊回来','从水池折返时贴着柱廊内侧走。左手是手袋和香氛店，右边通往下行扶梯。'],
 ['t1','c','T1tea','茶叶罐和茶具','隔着橱窗看，茶叶罐摆在高架上，冲泡用的茶具在矮柜。商店用作街景陈列。'],
 ['link','h','Arrivals','举牌接机','三号航站楼的接机点就在酒店门外。黑底绿牌下有人举着姓名牌，也有人推着带行李的手推车。'],
 ['link','a','Ask3','向穿粉色上衣的服务员问路','走到服务员面前，出现问路提示后按 E。去森林谷可以沿二楼步行，也可以上轻轨，隔着车窗看瀑布。'],
 ['link','h','Upper','酒店二楼出口','沿酒店大堂侧面的楼梯上楼，从休息区走回航站楼。透过右侧的玻璃可以看到楼下同一位置的接机处。'],
 ['link','h','JewelBridge','朝玻璃穹顶走','双向自动步道分列连桥两边。可以站上去随人群移动，也可以沿中央通道走。'],
 ['link','t','T3Held1','站在步道上','走上左侧传送带，松开前进键。行李箱和身边旅客随带面一同前行，反向旅客从另一侧经过。'],
 ['link','h','JewelDoors','进入星耀二楼','巧克力店的绿牌就在左手。沿着 Forest Valley 指示牌往前走，能在楼梯平台上看到整片森林谷。'],
 ['arcade','a','Choc','巧克力橱窗','看透明矮柜后面的三层陈列架。柜顶是礼盒，玻璃门两侧挂着产地海报。'],
 ['arcade','a','Time','钟表柜','圆形时钟下是几座独立展台。暖色灯光沿着柜顶、橱窗和门框分层。'],
 ['arcade','a','Trunk','出发前的行李','经过咖啡店和书店，橱窗内陈列着不同尺寸的拉杆箱。'],
 ['arcade','a','Beauty','护理用品','玻璃后有高低两排试用台。靠近时能区分细颈瓶、按压瓶、盒装用品和店员。'],
 ['arcade','h','ForestValleyEye','从林间平台望向瀑布','过最后一扇橱窗再转弯。这里能看清下方的环形水池，还可以沿木台阶下到一楼。'],
 ['t2','a','Ask2','问清下一站','面对 T2 的服务柜台按 E，可轮流询问四号航站楼接驳巴士、步行连桥和高架列车。'],
 ['t2','a','T2belt','玻璃桥上的三条通道','两侧传送带在分段处停下，中间是连续的步行道。站在中央看，两边的旅客朝相反方向移动。'],
 ['t2','t','T2Against3','转身迎着人流走','进入自动步道后转身，沿反方向前进。旅客会给你留出通行位置，拉杆箱也要跟着转向。'],
 ['t2','t','T2Passing1','从带行李的人身边跑过','回身按住 Shift 加速，经过旅客时可以看到他们略微侧身。穿过步道尽头的金属接缝后继续走。'],
 ['train','v','Gate','乘客电梯','在黄色 Skytrain 牌前按 E。白天从 T3 乘到 T2，切到夜间可沿反方向乘回。客梯与站台之间使用短暂转场。'],
 ['train','v','Rail','车厢内侧','用 WASD 在车厢内走动，鼠标环顾。靠窗的旅客一手抓住扶杆，行李立在旁边。'],
 ['train','v','Chair','在窗边坐下','按空格坐下，再按一次起身。车外的站台、室内高架和森林谷会随着车辆移动。'],
 ['train','v','Guide','对座的折页地图','转向对面的座位。旅客手中的折页画着航站楼和星耀的位置。列车转弯时，行李和乘客会一起改变朝向。'],
 ['train','v','Window','从列车上看雨漩涡','按 F 将视线转向瀑布，J 拍照，C 隐藏界面。Q 改变行驶速度，左右方向键可跳转到其他路段。'],
 ['train','v','Leaf','到站开门','拖动下方滑块，观察车门从密封边退出，再沿车身向两侧滑开。站台上的玻璃屏蔽门也同时打开。'],
 ['train','v','Exit','回到公共区','等到列车停稳，电梯会送你回到另一座航站楼。想直接到站，在车上按 E。']
]
let pngs=0
const list=book.map(([route,source,name,title,note])=>{
 const capture=(night,i)=>{
   const paths=origins[source],path=paths[night]||paths[0]
   const k=name+(name==='Leaf'?String(i).padStart(2,'0'):'')+(paths.length===1?night?'Night':'Day':'')
   const report=load(path)
   const f=report.records.find(r=>r.name===k)
   assert(f&&f.p.every(Number.isFinite)&&Number.isFinite(f.yaw),'Missing '+path+'/'+k)
   if(name.startsWith('Ask'))assert.match(f.near,/机场服务员问路/)
   if(name==='Gate')assert.match(f.near,/搭乘机场轻轨前往/)
   if(name==='Leaf')assert.equal(report.walk.find(r=>r.phase==='opening').metrics.frames,84)
   const file=path+'/'+k+'.png',dest='images/'+path+'-'+k+'.png'
   const image=read(new URL(file,root)),w=image.readUInt32BE(16),h=image.readUInt32BE(20)
   assert(w>=1536&&h>=840,'Small original '+file)
   copy(new URL(file,root),new URL(dest+'.tmp',out),constants.COPYFILE_FICLONE)
   rename(new URL(dest+'.tmp',out),new URL(dest,out))
   pngs++
   return {dest,w,h,frame:name==='Leaf'?(i+1)*7:0,p:f.p.map(x=>x.toFixed(3)),yaw:f.yaw.toFixed(4)}
 }
 return {route,name,title,note,shots:[0,1].map(n=>Array.from({length:name==='Leaf'?12:1},(_,i)=>capture(n,i)))}
})
const page=`<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CityPatch · 樟宜机场专线</title>
<style>
:root{color-scheme:dark;--paper:#f9f6e8;--muted:#b1c3bc;--sea:#89d9c0;--line:#34504c;--signal:#ffe09c;--mono:"SF Mono",Menlo,monospace}
*{box-sizing:border-box}body{margin:0 auto;padding:0 min(3vw,68px) 24px;max-width:1980px;color:var(--paper);background:#0d1d1e;font:14px/1.5 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}
button,a,input{color:inherit;font:inherit;cursor:pointer}button{background:none;border:0;padding:0}a{text-decoration:none}a:hover,button:hover{color:var(--signal)}
:focus-visible{outline:2px solid var(--signal);outline-offset:2px}
header,nav,.bar,.switch,.meta,.nav,.lower,.route,.scrub,footer{display:flex;align-items:center}
header{gap:24px;border-bottom:1px solid var(--line);min-height:61px}
header strong{font-weight:750;letter-spacing:.18em;font-size:16px}
header small,footer,.meta,.lower,.nav small{color:var(--muted)}
header a{margin-left:auto;color:var(--sea)}header small,.meta,.route,.nav output{font:12px var(--mono);letter-spacing:.06em}
nav{gap:clamp(22px,3vw,57px);overflow-x:auto;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
nav button{padding:17px 0 15px;color:var(--muted);border-bottom:2px solid transparent;display:flex;gap:10px;align-items:center;white-space:nowrap}
nav button[aria-current=true]{border-color:var(--sea);color:var(--paper)}nav span{font:12px var(--mono);color:var(--sea)}
.bar{justify-content:space-between;padding:16px 0 22px;gap:12px}
h1{font-size:clamp(24px,2.4vw,47px);line-height:1.22;letter-spacing:.02em;font-weight:550;margin:0}
.route{color:var(--sea);margin-bottom:8px}
.switch{gap:7px}.switch button,.nav button,.switch a{border:1px solid var(--line);border-radius:5px;min-height:39px;padding:8px 14px;white-space:nowrap}
.switch [aria-pressed=true]{background:var(--signal);color:#193332;border-color:var(--signal)}.switch a{margin-left:7px}
main{display:grid;grid-template-columns:minmax(0,1fr) clamp(263px,21vw,347px);gap:clamp(18px,2.4vw,44px);align-items:start}
section{min-width:0}img{display:block;width:100%;object-fit:contain;aspect-ratio:16/9;background:#081513;touch-action:pan-y;user-select:none}
aside{border-top:3px solid var(--sea);padding-top:15px;display:flex;flex-direction:column}
.meta,.lower,.nav{justify-content:space-between;gap:11px}
.meta{color:var(--signal);font-size:13px}.route b{font-weight:400}.lower{padding-top:9px;font-size:12px}
#note{font-size:clamp(15px,1.05vw,18px);line-height:1.85;margin:16px 0 19px;color:#dde8e4}
#contents{border-top:1px solid var(--line);padding-top:12px;display:grid;row-gap:3px}
#contents button{min-height:34px;border-radius:4px;color:var(--muted);display:grid;grid-template-columns:28px auto;align-items:center;text-align:left;padding:6px 9px}
#contents [aria-current=true]{color:var(--sea);background:#193637}#contents button:hover{color:var(--signal)}
#contents span{font:11px var(--mono)}#where{font:12px/1.95 var(--mono);color:var(--muted);margin:14px 0}
#where small{display:block;color:var(--sea);font-family:-apple-system,BlinkMacSystemFont,sans-serif;font-size:12px}
.nav{padding-top:14px;margin-top:3px;border-top:1px solid var(--line);color:var(--sea)}.nav output{font-size:11px;color:var(--muted)}.nav button{padding:7px 11px}
.scrub{gap:16px;flex-wrap:wrap;margin-top:14px;padding:11px 14px;background:#173031;color:var(--sea);border-radius:4px}
[hidden]{display:none!important}input{min-width:0;flex:1;accent-color:var(--sea)}#step{font:13px var(--mono)}
footer{margin-top:21px;border-top:1px solid var(--line);padding-top:15px;gap:20px;flex-wrap:wrap;font-size:13px}
footer a{color:var(--sea)}footer span{flex:1;min-width:245px}
@media(max-width:920px){
 body{padding:0 15px 20px}header{min-height:52px;gap:9px}header strong{font-size:14px;letter-spacing:.16em}header small{display:none}
 nav{gap:22px;margin-right:-15px;padding-right:15px}nav button{padding:13px 0 10px;gap:7px;font-size:13px}
 .bar{flex-wrap:wrap;padding:16px 0 12px}.switch{gap:6px}.switch a,.switch button{font-size:13px;min-height:35px;padding:6px 11px}
 main{display:block}aside{border:none;padding-top:9px}.lower{gap:6px;font-size:11px;flex-wrap:wrap}
 .nav{order:-1;padding:0;margin:3px 0 20px;border:none}.meta{border-top:2px solid var(--sea);padding-top:16px}
 #note{margin:10px 0 15px}footer{margin-top:4px;font-size:12px;gap:10px}
 .scrub{gap:10px;padding:9px 10px;font-size:12px}#step{font-size:11px}
}
</style></head>
<body>
<header><strong>CITYPATCH</strong><small>SIN &nbsp; / &nbsp; CHANGI AIRPORT</small><a href="../resort/walkthrough.html#arrival/Arrivals" id="back">实机走访 ↗</a></header>
<nav id="routes" aria-label="机场区域"></nav>
<div class="bar"><div><div class="route" id="route"></div><h1 id="label" aria-live="polite"></h1></div>
<div class="switch"><button id="day">白天</button><button id="night">夜间</button><a id="full" target="_blank" rel="noopener">打开原图 ↗</a></div></div>
<main>
<section>
<img id="image" alt="" draggable="false">
<div class="scrub" hidden id="scrub"><label for="slide">开门进度</label><input type="range" min="0" max="11" value="6" id="slide"><output for="slide" id="step"></output></div>
<div class="lower"><span id="dimension"></span><span>按 N 切换时段，左右键切换地点</span></div>
</section>
<aside>
<div class="meta"><span id="sector"></span><span id="floor"></span></div>
<p id="note"></p>
<div id="contents" aria-label="本区位置"></div>
<div id="where"><small>游戏内位置 &nbsp; (X, Y, Z) · 米</small><span id="position"></span></div>
<div class="nav"><button id="prev">← 上一处</button><output id="count"></output><button id="next">下一处 →</button></div>
</aside>
</main>
<footer><span>画面取自实机昼夜走访和定点观察。轻轨白天从 T3 开往 T2，夜间反向行驶。站内商铺名称、旅客和线路运营为游戏模拟。滑动图片可切换地点。</span><a id="compare" href="../resort/index.html#arrivals">建筑与 Blender 对照 ↗</a></footer>
<script>
const stops=${JSON.stringify(list)},routes=${JSON.stringify(routes)}
const $=id=>document.getElementById(id)
const pad=n=>String(n).padStart(2,'0')
const show=(id,s)=>$(id).textContent=s
let i=0,night=false,frame=6,last=''
const chapters=Object.keys(routes)
function go(n,mode=night){
 const p=stops[(n+stops.length)%stops.length]
 location.hash='#'+p.route+'/'+p.name+(mode?'/night':'')
}
function numbered(parent,n,s,activate){
 const button=document.createElement('button'),code=document.createElement('span')
 code.textContent=pad(n+1);button.append(code,s)
 button.onclick=activate
 $(parent).append(button)
}
chapters.forEach((r,n)=>numbered('routes',n,routes[r],()=>go(stops.findIndex(t=>t.route===r))))
function select(k,n){
 Array.from($(k).children).forEach((b,j)=>{
    b.setAttribute('aria-current',j===n)
    if(k==='routes'&&j===n){
       const left=b.offsetLeft-$(k).offsetLeft
       if(left<$(k).scrollLeft||left+b.offsetWidth>$(k).scrollLeft+$(k).clientWidth)
          $(k).scrollLeft=left-16
    }
 })
}
function display(){
 const q=stops[i],images=q.shots[+night],moving=images.length>1
 const a=images[moving?frame:0]
 $('image').alt=q.title+'，'+(night?'夜间':'白天')
 $('full').href=$('image').src=a.dest
 $('scrub').hidden=!moving
 if(moving){
    show('step',a.frame+' / 84 帧')
    $('slide').value=frame
    $('slide').setAttribute('aria-valuetext','第 '+a.frame+' 帧，共 84 帧')
 }
 show('position',a.p.join('  ·  '))
 show('dimension',a.w+' × '+a.h+'  ·  游戏原图')
}
function render(){
 const [r,key,mode]=location.hash.slice(1).split('/')
 const k=stops.findIndex(q=>q.route===r&&q.name===key)
 i=k<0?Math.max(0,stops.findIndex(q=>q.route===r)):k
 night=mode==='night'
 const current=stops[i],route=current.route,n=chapters.indexOf(route),train=route==='train'
 const section=stops.filter(s=>s.route===route)
 if(route!==last){
    $('contents').replaceChildren()
    section.forEach((s,j)=>numbered('contents',j,s.title,()=>go(stops.indexOf(s))))
    last=route
 }
 select('routes',n);select('contents',section.indexOf(current))
 $('day').setAttribute('aria-pressed',!night);$('night').setAttribute('aria-pressed',night)
 show('route','SIN   /   '+['ARRIVALS','LINK BRIDGE','FOREST VALLEY','TRAVELATOR','SKYTRAIN'][n])
 show('label',current.title);show('note',current.note)
 show('sector',routes[route])
 show('floor',train?(night?'T2 → T3':'T3 → T2'):(+current.shots[0][0].p[1]<7?'L1':'L2'))
 show('count',pad(i+1)+' / '+stops.length)
 display()
}
$('slide').oninput=e=>{frame=+e.target.value;display()}
$('night').onclick=()=>go(i,true);$('day').onclick=()=>go(i,false)
$('prev').onclick=()=>go(i-1);$('next').onclick=()=>go(i+1)
window.onhashchange=render
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key.toLowerCase()==='n')return go(i,!night)
 if(e.target===$('slide'))return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(i+(e.key==='ArrowRight'?1:-1))}
})
let start
$('image').onpointerdown=e=>{
 if(!e.isPrimary)return
 start=[e.clientX,e.clientY]
 e.currentTarget.setPointerCapture(e.pointerId)
}
$('image').onpointercancel=()=>start=null
$('image').onpointerup=e=>{
 if(!start)return
 const x=e.clientX-start[0],y=e.clientY-start[1]
 start=null
 if(Math.abs(x)>37&&Math.abs(x)>1.48*Math.abs(y))go(i+(x<0?1:-1))
}
render()
</script></body></html>`
write(new URL('index.tmp',out),page)
rename(new URL('index.tmp',out),new URL('index.html',out))
console.log('Changi field guide',list.length,'stops',pngs,'browser captures')
