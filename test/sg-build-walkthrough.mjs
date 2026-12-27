// Build a file://-safe field diary from actual keyboard runs. Keep the
// original PNGs untouched. Positions and headings come directly from QA.
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const base=new URL('./sg-build-output/',import.meta.url)
const out=new URL('resort/',base)
mkdirSync(out,{recursive:true})
const routes=[
 {key:'arrival',dir:'inn-F',night:'inn-G',label:'三号航站楼',name:'从酒店走到雨漩涡',
  en:'CROWNE PLAZA   /   FOREST VALLEY',link:'forestLanding',
  note:'从到达厅进酒店，走楼梯上到休息廊，穿过空中连桥。经过最后一扇橱窗后按 Forest Valley 指示转弯，就能从木台阶往下走到水池边。白天和夜间分别走了一个往返。',
  frames:16750,sites:[
   ['Arrivals','到达厅','T3 · L1'],['Entry','酒店入口','酒店 · L1'],['CheckIn','前台','酒店 · L1'],
   ['JewelSign','连桥指引','酒店 · L1'],['Stair','木楼梯','酒店 · L1'],['Gallery','休息廊','酒店 · L2'],
   ['Seats','休息区','酒店 · L2'],['Upper','回到航站楼','T3 · L2'],['Hotel','酒店外墙','T3 · L2'],
   ['JewelBridge','空中连桥','T3 → Jewel'],['JewelDoors','商廊','Jewel · L2'],
   ['Landing','楼梯平台','Jewel · L2'],['ForestValley','森林谷','Jewel · L2'],['Vortex','雨漩涡','Jewel · L1'],
   ['Back','酒店楼梯','酒店 · L2'],['Return','返回到达厅','T3 · L1']]},
 {key:'coffee',dir:'jewel-D',label:'星耀樟宜',name:'坐扶梯下到早餐摊',
  en:'JEWEL   /   B2 FOOD HALL',link:'coffeeCase',
  note:'沿一号航站楼步行通道进入星耀樟宜。站上扶梯后松开方向键，向下乘两段，经过吐司和叻沙柜台。站在透明筒旁可以看到水从上方落入地下。回程沿另一侧的梯道上楼。',
  frames:8799,sites:[
   ['arrival','到达通道','Jewel · L1'],['downOneEntry','踏上扶梯','L1 → B1'],
   ['downOneRun','下行','L1 → B1'],['downOneLeave','第一段出口','B1'],
   ['downTwoEntry','换乘','B1 → B2'],['downTwoRun','第二段','B1 → B2'],
   ['downTwoLeave','到达餐饮层','B2'],['toast','咖椰吐司','B2'],['acrylic','回水筒','B2'],['cup','叻沙','B2'],
   ['upTwoEntry','返程','B2 → B1'],['upTwoRun','上行','B2 → B1'],['upTwoLeave','第一段出口','B1'],
   ['upOneEntry','换乘','B1 → L1'],['upOneRun','第二段','B1 → L1'],['upOneLeave','回到一楼','L1'],
   ['vortex','水池边','Jewel · L1']]},
 {key:'library',dir:'pod-D',label:'国家图书馆',name:'乘七号电梯看城市展览',
  en:'NATIONAL LIBRARY   /   THE POD',link:'podRoom',
  note:'在国家图书馆底层按 E 乘电梯。到十六层后按 C 举起相机，面对展牌读解说，沿弧窗看滨海湾。回到电梯口下楼，再穿过挑高的中庭。展览由游戏设计。',
  frames:1801,sites:[
   ['Atrium','电梯入口','L1'],['Up','展开视野','L16'],['Dome','天窗','L16'],
   ['Stamford','红砖图书馆','L16'],['River','河上搬运工','L16'],['Gates','九道闸门','L16'],
   ['View','窗外的滨海湾','L16'],['Welcome','城市切片','L16'],['Return','电梯返程','L16'],
   ['Down','底层','L1'],['Plaza','中庭','L1'],['Exit','离开图书馆','L1']]},
 {key:'books',dir:'books-Walk',label:'百胜楼',name:'从书架前走上露台',
  en:'BRAS BASAH COMPLEX   /   BOOK ARCADE',link:'readers',
  note:'在地图上搜索百胜楼书廊。到书柜前按 E，左右键翻页。合书后走进骑楼，从侧楼梯一层一层上到露台，再回到街上。书中的文字与插画为游戏原创。',
  frames:3620,sites:[
   ['Entry','街角','L1'],['Front','书廊门面','L1'],['Beneath','柜台','L1'],
   ['River','河上岁月','书页 01'],['Fold','翻页','书页 01 → 02'],['Garden','花园之城','书页 02'],
   ['Tides','南海潮汐','书页 03'],['Letter','老街明信片','书页 04'],['Release','合书','L1'],
   ['Reader','与读者交谈','L1'],['Floor2','二层','L2'],['Floor3','三层','L3'],
   ['Floor4','四层','L4'],['Floor5','五层','L5'],['Roof','露台','L5'],['Road','返回街道','L1']]}
]
function records(dir){
 const a=JSON.parse(read(new URL(dir+'/walk.json',base)))
 assert.deepEqual(a.errors,[])
 assert(a.walk.every(q=>!q.fail&&!q.failed&&!q.air),'Interrupted walk in '+dir)
 return a
}
for(const q of routes){
 const r=records(q.dir)
 const n=q.night?records(q.night):null
 const total=d=>d.walk.reduce((s,w)=>s+(w.frames||w.points.length),0)
 assert.equal(total(r),q.frames,q.dir+' frame count')
 if(n)assert.equal(total(n),q.frames)
 const find=(run,k)=>run.records.find(a=>a.name===k)
 const points=r.walk.flatMap(w=>w.points)
 // Equal area projected game space, north up. Simplification applies only
 // to the display line. It never moves the current camera marker.
 const u=points.map(a=>a[0]),v=points.map(a=>a[2])
 const c=(Math.min(...u)+Math.max(...u))*.5,d=(Math.min(...v)+Math.max(...v))*.5
 const gain=Math.min(200/Math.max(1,Math.max(...u)-Math.min(...u)),148/Math.max(1,Math.max(...v)-Math.min(...v)))
 const pt=p=>[+(120+(p[0]-c)*gain).toFixed(2),+(94+(p[2]-d)*gain).toFixed(2)]
 q.path=[]
 let prev=null
 for(const p of points){
    const b=pt(p)
    if(prev&&Math.hypot(b[0]-prev[0],b[1]-prev[1])<.84)continue
    q.path.push(b);prev=b
 }
 q.sites=q.sites.map(([id,name,level])=>{
   const a=find(r,id)
   assert.ok(a,id)
   const eye=!!find(r,id+'Eye')
   for(const [run,dir] of [[r,q.dir],[n,q.night]])if(run){
      for(const k of eye?[id,id+'Eye']:[id]){
        const frame=find(run,k)
        assert.ok(frame&&frame.gl===0,dir+' '+k)
        assert(Math.hypot(...a.p.map((x,i)=>x-frame.p[i]))<.16,'split view not aligned')
        const f=read(new URL(dir+'/'+k+'.png',base))
        assert(f.readUInt32BE(16)>=1400,'low resolution '+k)
      }
   }
   return {id,name,level,xy:pt(a.p),angle:+(a.yaw*180/Math.PI).toFixed(1),eye}
 })
}

const html=`<!doctype html>
<html lang="zh-Hans"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>新加坡实机走访 · CityPatch</title>
<style>
:root{color-scheme:dark;--bg:#0e1619;--ink:#f6f5ee;--dim:#9aacae;--mint:#83debd;--line:#344345;--bar:#162326;--mono:ui-monospace,SFMono-Regular,Consolas,monospace;font:15px system-ui,-apple-system,sans-serif;color:var(--ink);background:var(--bg)}
*{box-sizing:border-box}
body{margin:auto;max-width:1840px;padding:0 clamp(15px,3.4vw,70px) 32px}
h1,h2,p{margin:0}
button,a{font:inherit;color:inherit;text-decoration:none;white-space:nowrap}
button{border:0;background:none;cursor:pointer;padding:6px 0;color:var(--dim)}
a:hover,button:hover,button[aria-current="true"]{color:var(--mint)}
button:disabled{opacity:.4;cursor:default}
:focus-visible{outline:2px solid var(--mint);outline-offset:2px}
header,nav,.top,.buttons,.status,.details{display:flex;align-items:center;gap:19px}
header{border-bottom:1px solid var(--line);padding:19px 0 16px;justify-content:space-between;font-size:14px}
header strong{letter-spacing:.186em;font-size:14px}
header a{color:var(--mint);font-size:13px}
header small,.code,.num,output,.level{font:12px var(--mono);color:var(--dim);letter-spacing:.05em}
nav{font-size:14px;overflow-x:auto;scrollbar-width:thin;padding:10px 0;gap:27px}
nav button[aria-current="true"]{box-shadow:inset 0 -1px var(--mint)}
nav .num{margin-right:8px;font-size:11px}
nav button[aria-current="true"] .num{color:var(--mint)}
#routes{border-bottom:1px solid var(--line)}
.top{justify-content:space-between;margin:22px 0 18px}
.code{letter-spacing:.086em;color:var(--mint)}
h1{font-size:clamp(23px,2.32vw,39px);font-weight:530;line-height:1.3;margin-top:6px}
.buttons{gap:9px;flex-wrap:wrap;justify-content:end}
.buttons a,.buttons button{font-size:13px;padding:7px 11px;border:1px solid var(--line);border-radius:4px;color:var(--ink)}
.buttons button[aria-pressed=true]{background:#22433b;color:var(--mint);border-color:#3c7561}
.grid{display:grid;grid-template-columns:minmax(0,1fr) clamp(246px,22vw,327px);gap:clamp(18px,2.2vw,42px);align-items:start}
section{min-width:0}
.frame{display:block;aspect-ratio:16/9;width:100%;background:#182529;object-fit:contain;touch-action:pan-y;user-select:none}
#steps{gap:16px;border-bottom:1px solid var(--line);scrollbar-color:#425e5b transparent}
aside{border-top:2px solid var(--mint);padding-top:13px}
.status{justify-content:space-between;gap:10px}
.status .level{padding:4px 7px;background:var(--bar);color:var(--mint)}
h2{font-size:clamp(21px,1.74vw,33px);font-weight:530;margin:9px 0 8px}
aside p{font-size:14px;line-height:1.8;color:#c6d1d0}
.details{font-size:12px;color:var(--dim);margin-top:17px;padding:14px 0 6px;border-top:1px solid var(--line);justify-content:space-between;gap:7px}
svg{width:100%;height:auto;max-height:225px;background:#142125;border-radius:4px;display:block}
svg text{font:9px var(--mono);fill:var(--dim)}
#route{stroke:#7aafac;stroke-width:2.25;stroke-linejoin:round;stroke-linecap:round;fill:none}
#marker circle{fill:var(--mint);stroke:#0b1f22;stroke-width:1.4}
#marker path{fill:var(--mint);opacity:.43}
#controls{display:flex;align-items:center;justify-content:space-between;margin-top:14px;border-top:1px solid var(--line);padding-top:12px}
#controls button{padding:7px 12px;border:1px solid var(--line);border-radius:4px;color:var(--mint);font-size:14px}
#controls a{color:var(--dim);font-size:12px}
footer{margin-top:18px;line-height:1.83;font-size:13px;color:var(--dim);max-width:86em}
@media(max-width:840px){
 header small{display:none}header{padding:15px 0}
 .grid{display:flex;flex-direction:column;gap:13px}
 section,aside{width:100%}
 .top{display:block;margin:17px 0 14px}
 h1{font-size:26px}
 .buttons{justify-content:start;margin-top:12px;gap:8px}
 .buttons button,.buttons a{font-size:13px;padding:7px 9px}
 .grid aside{border-top:none;padding:0;display:flex;flex-direction:column}
 #controls{order:-1;margin:0 0 14px;padding-top:0;border-top:0}
 nav,#steps{font-size:13px;padding:7px 0}nav{gap:18px}
 svg{max-height:198px}aside p{font-size:14px}.code{font-size:10px}
}
@media(max-width:397px){.buttons a,.buttons button{font-size:12px;padding:7px}.buttons{gap:5px}}
</style></head><body>
<header><strong>CITYPATCH</strong><small>SINGAPORE &nbsp; / &nbsp; FIELD NOTES</small><a href="index.html">返回建筑对照 ↗</a></header>
<nav id="routes" aria-label="选择走访路线"></nav>
<div class="top"><div><p class="code" id="code"></p><h1 id="title"></h1></div>
<div class="buttons"><button id="night" title="N 切换时段">夜间</button><button id="eye" title="C 切换实机拍摄视角">相机视角</button><a id="full" target="_blank" rel="noopener">打开原图 ↗</a></div></div>
<div class="grid">
<section><img id="image" class="frame" alt="" draggable="false"><nav id="steps" aria-label="走访位置"></nav></section>
<aside><div class="status"><span id="level" class="level"></span><output id="count"></output></div>
<h2 id="label" aria-live="polite"></h2>
<p id="note"></p><div class="details"><span>实走轨迹 · 俯视</span><span id="measure"></span></div>
<svg viewBox="0 0 240 188" role="img" aria-label="玩家实际路径，圆点与扇面代表当前位置和观察方向，北方在上">
<defs><pattern id="grid" patternUnits="userSpaceOnUse" width="20" height="20"><path d="M0 20 V0 H20" stroke="#2b4246" stroke-width=".62" fill="none"/></pattern></defs>
<rect fill="url(#grid)" width="240" height="188"/><text x="12" y="17">N</text>
<path d="M15 23l-3 9 3-1 3 1z" fill="#89a9a3"/>
<polyline id="route"/><g id="marker"><path d="M0 0L-8 -14A16 16 0 0 1 8 -14Z"/><circle r="4.8"/></g>
</svg>
<div id="controls"><button id="prev">← 上一站</button><a id="compare">建筑对照 ↗</a><button id="next">下一站 →</button></div></aside></div>
<footer><a href="../concourse/index.html" id="concourse">樟宜机场专线 · 步道、双向轻轨与接机厅 ↗</a><br>实机截图保留人物、旅客和游戏界面。用方向键或在画面上横向滑动切换位置。部分位置有昼夜和相机视角，可以按 N 或 C 切换。小地图记录游戏中的移动路线，电梯上下层会在平面上重叠。帧数是模拟步数，不能用于估算设备帧率。</footer>
<script>
const records=${JSON.stringify(routes)}
const id=k=>document.getElementById(k)
const num=x=>String(x).padStart(2,'0')
let r=0,i=0,night=false,eye=false,last=-1
function index(route,stop){return '#'+records[route].key+'/'+records[route].sites[stop].id+(night?'/night':'')+(eye?'/eye':'')}
function change(route,stop){location.hash=index(route,stop)}
function go(d){
 const n=records[r].sites.length
 change(r,(i+d+n)%n)
}
function listing(k,items,active,action){
 const host=id(k)
 host.replaceChildren()
 items.forEach((q,j)=>{
  const button=document.createElement('button')
  button.innerHTML='<span class="num">'+num(j+1)+'</span>'+q
  button.setAttribute('aria-current',j===active)
  button.onclick=()=>action(j)
  host.append(button)
 })
 const b=host.children[active]
 host.scrollLeft=b.offsetLeft-host.offsetLeft-(host.clientWidth-b.offsetWidth)/2
}
function paint(){
 const [route,stop,...flags]=location.hash.slice(1).split('/')
 r=Math.max(0,records.findIndex(t=>t.key===route))
 const q=records[r]
 i=Math.max(0,q.sites.findIndex(t=>t.id===stop))
 const view=q.sites[i]
 eye=flags.includes('eye')
 night=flags.includes('night')&&!!q.night
 if(r!==last){
    listing('routes',records.map(c=>c.label),r,v=>{eye=false;night=false;change(v,0)})
    id('note').textContent=q.note
    id('title').textContent=q.name
    id('code').textContent=q.en
    id('route').setAttribute('points',q.path.map(a=>a.join(',')).join(' '))
    id('measure').textContent=q.frames.toLocaleString('en-US')+' 帧'
    id('compare').href='index.html#'+q.link
    last=r
 }
 listing('steps',q.sites.map(c=>c.name),i,v=>change(r,v))
 id('count').textContent=num(i+1)+' / '+num(q.sites.length)
 id('level').textContent=view.level
 id('label').textContent=view.name
 id('marker').setAttribute('transform','translate('+view.xy.join(' ')+') rotate('+view.angle+')')
 id('eye').hidden=!q.night
 id('eye').disabled=!view.eye
 id('eye').setAttribute('aria-pressed',eye&&view.eye)
 id('eye').textContent=eye&&view.eye?'第三人称':'相机视角'
 id('night').hidden=!q.night
 id('night').setAttribute('aria-pressed',night)
 id('night').textContent=night?'看白天':'看夜间'
 const src='../'+(night?q.night:q.dir)+'/'+view.id+(eye&&view.eye?'Eye':'')+'.png'
 id('image').alt=q.name+' · '+view.name
 id('image').src=id('full').href=src
 document.title=view.name+' · '+q.label+' / CityPatch'
}
id('prev').onclick=()=>go(-1)
id('next').onclick=()=>go(1)
id('night').onclick=()=>{night=!night;change(r,i)}
id('eye').onclick=()=>{eye=!eye;change(r,i)}
let first
id('image').onpointerdown=e=>{
 if(!e.isPrimary)return
 first=[e.clientX,e.clientY];id('image').setPointerCapture(e.pointerId)
}
id('image').onpointerup=e=>{
 if(!first||!e.isPrimary)return
 const x=e.clientX-first[0],y=e.clientY-first[1]
 if(Math.abs(x)>34&&Math.abs(x)>Math.abs(y)*1.5)go(x<0?1:-1)
 first=null
}
id('image').onpointercancel=()=>first=null
addEventListener('hashchange',paint)
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
     e.preventDefault();go(e.key==='ArrowRight'?1:-1)
 }
 if(e.repeat)return
 if(e.key.toLowerCase()==='n'&&!id('night').hidden)id('night').click()
 if(e.key.toLowerCase()==='c'&&!id('eye').hidden)id('eye').click()
})
paint()
</script></body></html>`
write(new URL('walkthrough.html',out),html)
console.log(routes.map(q=>q.name+' '+q.sites.length).join(' / '))

