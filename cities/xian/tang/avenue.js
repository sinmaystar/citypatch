import {audience,promenades,theatreVisitors} from './crowds.js'
import {museum} from './museum.js'

const {PI,round}=Math
const axis=1510.1875
const sides=[-1,1]

// Local +Z looks into the street. The hall outlines follow the surveyed
// podiums. The side wings leave the two east-west pedestrian lanes open.
const halls=[
  ['gallery',1448,5358.94,60,62,23,-1],
  ['cinema',1572.31,5358.94,60,62,23,1],
  ['opera',1442.38,5502.25,61,72,26,-1],
  ['concert',1572.38,5502.12,61,62,25,1]
]

// Name board, X/Z centre, length along the street, depth, ridge, side.
const shops=[
  ['west',1455,4928.5,33,32,20,-1],
  ['museum',1456.2,4966,34,30,14,-1],
  ['porcelain',1455.5,5003.4,33,33,22.6,-1],
  ['book',1465,5044,15.6,19,10.2,-1],
  ['tea',1462.3,5085,22.8,21,18.6,-1],
  ['craft',1462.3,5107.7,20.8,21,17.1,-1],
  ['sweet',1466,5146.3,16.5,18,10,-1],
  ['brocade',1463.6,5220,50,27.7,20.4,-1],
  ['hotel',1441,5261.38,38,16.6,15.4,-1,0],
  ['market',1561.9,4948.4,59,23.6,18,1],
  ['restaurant',1561.5,5010,44,24,17.5,1],
  ['dumplings',1562.8,5067,28,21.7,18.2,1],
  ['soup',1562.8,5107.5,27.7,21.7,16.2,1],
  ['photography',1556.3,5185.3,23.6,14.5,14.8,1],
  ['illusion',1557.5,5208.2,19.5,8.4,15.4,1],
  ['electronics',1556.3,5230.4,23.5,14.5,9.2,1],
  // End the western shop at the footway of Tanhua Road (axis 5584.375).
  ['sun',1444,5615.5,23,47,16.8,-1,0],
  ['banquet',1469.5,5636,26,16,17,-1],
  ['food',1469,5665,26,18.6,18.5,-1],
  ['snack',1469.2,5695,26,16.3,16,-1],
  ['jewels',1458,5731.5,38,37,20,-1],
  ['yinA',1435,5862,142,69,23.8,-1],
  ['mall',1565,5602,94,18.6,18,1],
  ['east',1572.5,5690.75,12,25.75,12.9,1,0],
  ['yinB',1551,5724.7,49,18,16.4,1],
  ['silk',1549,5792,49,21.7,17.2,1],
  ['tea',1557,5835,33,20,19.7,1],
  ['gold',1550.2,5873,39.2,17,20.4,1],
  ['noodle',1550.3,5929.2,40,17,19.8,1],
  ['seal',1477.2,6034.8,13.6,5.6,7.25,-1],
  ['tang',1491.95,6056.94,19.86,11.85,18.3,-1],
  ['brocade',1488.81,6088.8,32.6,17.16,15.4,-1]
]

// Secondary wings are smaller than the matching street faces. They keep
// the footprints behind the shops without filling the intervening alleys.
const wings=[
  [1427.2,5094.8,39,117,18],[1438.7,5220,20.5,65,17],[1419,5220,17,66,16],
  [1466.41,5261,11.74,13.2,7.4],[1415.93,5261,11.51,13.25,5.1],
  [1563,5087,17,10,13.5],[1566,5165,17,14,11],[1564,5249,20,11,11],
  [1408.5,5359,19,51,17],[1421,5400.3,51,22,16.5],[1469,5405,10,18,10],
  [1613,5351.5,18,43,17],[1611.5,5403.6,24,20,16],[1550,5405,10,18,10],
  [1391.5,5500,29,75,21],[1369,5512.5,14,55,15],[1413,5460,70,23,16],
  [1472,5458,8,18,7],[1599.5,5460,51,23,19],[1614,5500,21,50,17],[1550,5458,9,18,8],
  [1450,5664,18,83,16.2],[1428,5729,23,36.8,12.6],[1598.5,5602,46.2,93,17],
  // North of the 5672 m side street the rear wing has its own roof.
  [1572.5,5660.375,12,10.5,11.35],
  [1572.8,5809,25,232,17.1],[1594,5807,17,230,15.4],[1580,5939,42,22,13],
  [1449.1,6034.1,16.25,7.51,4.4],[1488,6107.62,10.4,5,6]
]

function streetscape(t){
  const height=(x,z)=>t.data.grade(x,z)+.135
  for(const [name,x,z,w,d,h,side] of halls){
    const site=t.add('hall',x,z,{name,w,d,h,angle:side*PI/2})
    // The public foyer sits under the gallery. A narrow opening in the
    // centre gives a step-free route through the glass doors.
    t.block(site,0,-5,w-1,d-10,h)
    for(const s of sides){
      t.block(site,s*(w-1+15)/4,d/2-5,(w-1-15)/2,10,h)
      t.block(site,s*4.99,d/2-.48,5.1,.28,5.4)
    }
    t.roof(site,0,d/2-5,15,10,h,5.4)
    for(const s of sides)t.block(site,s*4.93,d/2-6.21,1.44,4.08,3.28)
    t.plot(site,w+2,d+3)
    t.plot(site,15,d,height)
    theatreVisitors(t,site,height)
  }
  for(const [name,x,z,w,d,h,side,angle=side*PI/2] of shops){
    const site=t.add('shop',x,z,{name,w,d,h,angle})
    t.plot(site,w+1,d+3)
    if(name==='museum')museum(t,site)
    else if(['book','porcelain','tea','silk'].includes(name)){
      const front=d/2-1.24,back=front-7.6
      const y=(x,z)=>t.data.grade(x,z)+.15
      site.room={front,back,d:7.6,w:9.4,height:y}
      t.block(site,0,-4.42,w,d-8.84,h)
      const mid=front-3.8
      t.roof(site,0,mid,9.4,7.6,h,3.81)
      for(const s of sides){
        t.block(site,s*(w+9.4)/4,mid,(w-9.4)/2,7.6,h)
        t.block(site,s*3.216,front,2.968,.22,3.81)
        t.block(site,s*3.56,mid,1.27,4.2,2.69)
      }
      const [a,b]=t.point(site,0,mid)
      t.plot({x:a,z:b,angle},9.4,7.6,y)
    }else t.block(site,0,-.62,w,d-1.24,h)
  }
  for(const [x,z,w,d,h] of wings){
    const site=t.add('wing',x,z,{w,d,h})
    t.block(site,0,0,w,d,h)
    t.plot(site,w,d)
  }
  for(const side of sides)for(const z of [5424,5437.3]){
    for(let i=0;i<4;i++){
      const x=axis+side*(37.5+7*i)
      const name=['seal','wine','fan','tea'][(i+(side+1))%4]
      const shop=t.add('stall',x,z,{angle:z<5430?0:PI,name})
      t.block(shop,0,0,5.7,3.2,3.7)
    }
  }
}

function avenue(t){
  const height=(x,z)=>t.data.grade(x,z)+.135
  function pave(left,right,top,bottom){
    const n=Math.ceil((bottom-top)/72)
    for(let i=0;i<n;i++){
      const w=right-left,d=(bottom-top)/n
      const site=t.add('paving',(left+right)/2,top+d*(i+.5),{w,d,height,y:0})
      t.plot(site,w,d,height)
    }
  }
  t.plot({x:1511,z:4899,angle:0},37,9)
  pave(1469,1552,4902.25,5291)
  t.plot({angle:0,x:1510,z:5302},39,27)
  // The two lanes north of Yannan 1st Road are below grade. The pair
  // south of it are surface streets, including slight kinks at the crossing.
  pave(1494,1527.75,5313,5320)
  pave(1490.29,1530.08,5320,5969.25)
  pave(1474,1483.49,5320,5578)
  pave(1448,1474,5419,5443)
  pave(1546,1574,5419,5443)
  pave(1536.89,1546,5320,5667.8)
  pave(1474,1483.49,5590,5752)
  pave(1536.89,1546,5677,5969.25)
  pave(1469,1483.49,5776,5969.25)
  pave(1469,1546,5969.25,6103)
  pave(1461,1469,6037,6103)
  pave(1461,1488,6103,6115)
  pave(1488,1532,6103,6139.27)
  t.walk([1491,6010],[1526,6017],height,4.5)
  t.walk([1527,6028],[1493,6036],height,4.6)
  t.walk([1499,6053],[1531,6060],height,4.4)
  t.walk([1527,6097],[1497,6094],height,4.11)
  t.walk([1467.81,6039],[1467.81,6113.5],height,6.73)
  for(const s of sides){
    for(const [a,b,x,spacing] of [[4911,5283,11.9,3.17],[4911,5283,19.3,3.89],
      [5325,5549,12,3.28],[5553,5966,11.3,4.2],[5974,6101,12.05,4.5]]){
      const line=axis+s*x
      const n=round((b-a)/17)
      const sway=x>18 ? .37 : a>5970 ? .43 : 1.13
      const at=k=>[line+sway*Math.sin(1.45*k+line),a+(b-a)*k/n]
      for(let k=0;k<n;k++)t.walk(at(s<0?k:k+1),at(s<0?k+1:k),height,spacing)
    }
    for(const [a,b] of [[5325,5397],[5411,5454],[5468,5548],[5611,5697],[5838,5968]]){
      t.walk([axis+8.95*s,a],[axis+9.17*s,b],height,4.25)
    }
    t.walk([axis+32*s,5430.5],[axis+60*s,5430.5],height,3.15)
    for(const [a,b,x,interval] of [[4916,5278,16.1,12.5],[5329,5529,16.2,13.5],
      [5543,5960,16.2,13.3],[5990,6099,26,12.5]]){
      const n=round((b-a)/interval)
      for(let i=0;i<=n;i++){
        const z=a+(b-a)*i/n,xx=axis+x*s
        if(s<0&&z>6045)continue
        if([5359,5430,5502,6035].some(a=>Math.abs(z-a)<7.3))continue
        const lamp=i%3===0
        const p=t.add(lamp?'lamp':'tree',xx,z,{side:s,seed:i})
        t.block(p,0,0,lamp ? .71 : 2.8,lamp ? .71 : 3.2,lamp ? 8.8 : .53)
        if(!lamp)t.trees.push({x:xx,z,y:p.y+.35,kind:i%5?'scholar':'ginkgo',h:8.4+1.2*Math.sin(i*5)})
      }
    }
  }
  for(const z of [6049.3,6061.4,6077.8,6093.1,6105]){
    const p=t.add('tree',1475.84,z,{seed:round(z*.3)})
    t.block(p,0,0,2.8,3.2,.54)
    t.trees.push({x:p.x,z,y:p.y+.35,kind:'ginkgo',h:8.1})
  }
  for(const z of [4939,4974,5078,5121,5180,5224,5260]){
    for(const side of sides){
      const x=axis+side*29.1
      const shop=t.add('stall',x,z,{angle:side*PI/2,
        name:['fan','tea','seal','wine'][Math.abs(round(z*.071)+side)%4]})
      t.block(shop,0,0,5.7,3.2,3.7)
    }
  }
}

function sculptures(t){
  for(const [name,z,w,d,h] of [
    ['lotus',4948,11.7,16,8.6],['painting',5064.88,10,15.8,6.1],
    ['poetry',5105,11.6,17,6.7],['writing',5148.38,11.6,17,6.6],
    ['science',5191.25,10,15.8,6.8],['sky',5261.88,11.4,6,7],
    ['minister',5490.38,11,17.2,6.6],['tribute',5719.25,12.6,25,7.7],
    ['empress',5835.75,12.6,29,8],['pillar',5888.88,9,9,16],
    ['stele',5940.38,12,6,8],['kaiyuan',6080.38,20,18.6,15.2]
  ]){
    const site=t.add('monument',z<5290?1510.88:axis,z,{name,w,d,h})
    if(['tribute','empress','kaiyuan'].includes(name))audience(t,site)
    t.block(site,0,0,w,d,name==='empress'?2.28:1.17)
    t.block(site,0,0,w*.74,d*.79,h,1.17)
  }
  const rider=t.add('rider',axis,5430.75,{w:13.3,d:31.2,saddles:[-3.74,.845,5.36]})
  t.block(rider,0,0,rider.w,rider.d,2.116)
  t.block(rider,0,0,5.68,6.34,9.997,2.116)
  t.block(rider,0,0,2.42,6.31,16.71,9.997)
  for(const s of sides){
    for(const v of rider.saddles)t.block(rider,s*4.381,v,1.51,4.24,6.16,2.116)
    t.block(rider,0,s*12.71,10.36,2.07,4.61,2.116)
  }
  // Lamps on the plaza, in pairs just beyond each corner of the group.
  // Keep the market crossing clear between the west and east stalls.
  for(const s of sides){
    for(const [distance,z,angle] of [[5.291,5406.41,.221],[5.291,5455.37,.221],
      [17.57,5428.26,1.144],[16.4,5844.63,.994]]){
      const lamp=t.add('lamp',axis+s*distance,z,{side:s,angle:-s*angle,festival:true})
      t.block(lamp,0,0,.724,.724,8.81)
    }
  }
  audience(t,rider)
  const stage=t.add('stage',1510.75,5006.3,{w:14,d:9.6,y:t.data.grade(1510.75,5000)+.135})
  t.block(stage,0,3.6,stage.w,2.4,1.61)
  t.block(stage,0,3.49,7.73,1.21,8.42,1.61)
  t.block(stage,0,3.49,.71,.71,9.15,8.42)
  for(const s of sides){
    t.block(stage,s*6.37,0,1.21,7.8,1.89)
    t.block(stage,s*4.88,-3.824,4.21,.282,1.89)
    t.block(stage,s*4.8,.69,1.39,1.39,2.19)
    t.roof(stage,s*4.8,.42,4.84,7.95,6.19,4.39)
    for(const x of [3.3,6.3])t.block(stage,s*x,-2.34,.34,.34,4.4)
  }
  audience(t,stage)
  t.plot(stage,14,9.6,()=>stage.y+.56)
  for(let i=0;i<3;i++){
    const step=t.add('step',stage.x,stage.z-6.05+i*.5,{w:11,d:.5,
      y:stage.y+.14*(i+1)})
    t.plot(step,11,.5,()=>step.y)
  }
  t.walk([1506.4,5005],[1515.1,5005],()=>stage.y+.56,3.1)
  for(const [z,w,d,x=axis] of [
    [5019,10,11.2],[5373,7,47],[5593.2,12.3,18],[5786.5,5,18.5],
    [6050.86,6.3,25.12,1467.81],[6076.41,6.3,25.12,1467.81],[6101.96,6.3,25.12,1467.81]
  ]){
    const arch=t.add('pavilion',x,z,{w,d,h:6.2,name:z===5593.2?'info':x<1470?'kaiyuan':'tang'})
    t.roof(arch,0,0,w,d,6.2,3.6)
    const n=z===5373?9:round(d/4.5)
    arch.bays=n
    for(let i=0;i<=n;i++)for(const s of sides){
      t.block(arch,(w/2-.67)*s,(d-1.4)*(i/n-.5),.33,.33,3.6)
    }
  }
  for(const s of sides){
    const p=t.add('gate',axis+25*s,6035.46,{w:7.6,d:16.5,h:12})
    t.block(p,0,0,6.6,15,12)
  }
}

function squares(t){
  for(const [z,central,outer] of [[4934.4,7.49,22.54],[6119.9,6.7,13.34]]){
    const p=t.add('portal',axis,z,{name:'tang',central,outer})
    t.roof(p,0,0,central*2,5.43,10.51,6.23)
    for(const s of sides){
      for(const u of [central,outer])t.block(p,s*u,0,1.36,1.54,u===central?8.12:6.31)
      t.roof(p,s*(central+outer)*.5,0,outer-central,5.43,8.21,4.55)
    }
  }
  for(const [x,z,w,d] of [
    [1510.7,5051.3,16.6,8.66],[1510.7,5083.8,16.6,20.11],[1510.7,5126.6,16.6,20],
    [1510.7,5159.6,16.6,4.09],[1510.2,5763.54,16.9,21.58],
    [1504.19,5788.3,4.71,22.27],[1516.19,5788.3,4.71,22.27],
    [1510.2,5873.62,16.9,17.71],[1510.2,5909.58,16.9,27.41],
    [1503.89,6106.49,5.3,9.78],[1516.49,6106.49,5.3,9.78]
  ]){
    const p=t.add('fountain',x,z,{w,d})
    t.block(p,0,0,w,d,.49)
  }
  for(const z of [4920,4951,4968,4987,5033,5056,5088,5111,5142,5161,5196,5214,5252,5273]){
    for(const s of sides){
      const p=t.add('festoon',axis+21.92*s,z,{w:7.97,h:6.26})
      for(const side of sides)t.block(p,side*p.w*.5,0,.52,.53,p.h)
    }
  }
}

// Baked light on the stone stays visible beyond the live street lights'
// 115 m fade. Two channels separate paper lanterns from cool stage strips.
function stoneLight(t){
  const lights=[],paving=[],feet=[]
  function row(x,a,b,r,spacing,gain,cool=false){
    const n=Math.max(1,round((b-a)/spacing))
    for(let i=0;i<n;i++)lights.push({x,z:a+(b-a)*(i+.5)/n,r,cool,gain})
  }
  for(const sites of t.tiles.values())for(const p of sites){
    const {kind,x,z,w,d}=p
    if(kind==='paving')paving.push(p)
    if(kind==='rider'||kind==='monument'||kind==='stage'||kind==='fountain'){
      feet.push({x,z,w:w*.5,d:d*.5,fade:kind==='rider'?1.61:1.037})
    }else if(kind==='tree')feet.push({x,z,w:1.42,d:1.608,fade:.84})
    else if(kind==='lamp')feet.push({x,z,w:.358,d:.358,fade:.535})
    else if(kind==='stall')feet.push({x,z,w:1.618,d:2.854,fade:.861})
    else if(kind==='hall'||kind==='shop')feet.push({x,z,w:d*.5,d:w*.5,fade:1.301})
    if(kind==='tree'||kind==='stall'||kind==='lamp'){
      const pole=kind==='lamp'
      lights.push({x,z,r:pole?16:9,cool:pole||kind==='tree'&&p.seed%5===1,gain:pole?1.29:.78})
    }
    if(kind==='rider'||kind==='monument'||kind==='stage'||kind==='pavilion'||kind==='fountain'){
      for(const s of sides){
        const u=x+(w*.5+.6)*s
        row(u,z-d*.5-1,z+d*.5+1,8.5,5.8,.92,kind==='stage'||kind==='fountain')
        if(kind==='rider')row(x+9*s,z-d*.5-2.1,z+d*.5+2.1,5.5,6,1.22,true)
      }
    }
    if(kind==='shop'||kind==='hall'){
      const u=x-Math.sin(p.angle)*d*.5
      row(u,z-w*.5,z+w*.5,10,6.6,.936,kind==='hall')
    }
  }
  for(const p of paving){
    p.lights=lights.filter(q=>Math.abs(q.x-p.x)<q.r+p.w*.5&&Math.abs(q.z-p.z)<q.r+p.d*.5)
    p.contact=feet.filter(q=>Math.abs(q.x-p.x)<q.w+q.fade+p.w*.5&&Math.abs(q.z-p.z)<q.d+q.fade+p.d*.5)
      .map(q=>({...q,x:q.x-p.x,z:q.z-p.z}))
  }
}

export function boulevard(t){
  avenue(t)
  streetscape(t)
  promenades(t)
  sculptures(t)
  squares(t)
  stoneLight(t)
}
