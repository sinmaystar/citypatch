import {compounds,cottonMill,additions} from './compounds.js'
import {street,shopCorners} from './street.js'
import {spotSeed} from '../../../src/engine/sampling.js'
import {District} from '../tang/layout.js'
import {angle,position,across} from './grade.js'

const corners=[...shopCorners,...additions,[10019.375,-892.125],[10200.75,-875.125],
  [10078,-1244.75],[10075.125,-1218.625],[10218.25,-1179.75],[10093.75,-1186.125]
]

export function claimsFangzhi(f){
  return f.left>9950&&f.right<10530&&f.top> -1400&&f.bottom< -790&&
    corners.some(([x,z])=>f.pts[0]===x&&f.pts[1]===z)
}

export const bay=6.15,span=11.85
export const aisle=11.5*bay
export const cut=4.5*span
const width=24*bay,depth=8*span

class Works extends District{
  staff=[]
  get vendorLimit(){return this.staff.length}
  vendors(visible,eye,hour){
    if(hour<9||hour>=21.5)return
    for(const person of this.staff){
      const d=(person.x-eye.x)**2+(person.y-eye.y)**2+(person.z-eye.z)**2
      if(d<33**2)visible.push(person)
    }
  }
  ground=(x,z)=>this.data.grade(x,z)+.138
  site(kind,u,v,w,d,options={}){
    const [x,z]=position(u,v)
    return this.add(kind,x,z,{angle,w,d,y:this.ground(x,z),...options})
  }
  pave(u,v,w,d,finish='concrete'){
    const s=this.site('paving',u,v,w,d,{finish,height:this.ground})
    this.plot(s,w,d,this.ground)
  }
  fixture(kind,u,v,w,d,h,turn=0,props){
    const s=this.site(kind,u,v,w,d,{angle:angle+turn,...props})
    this.block(s,0,0,w,d,h)
    return s
  }
  staffAt(s,u,v,style=7){
    const [x,z]=this.point(s,u,v)
    this.staff.push({x,y:s.y,z,yaw:s.angle+Math.PI,role:'vendor',
      seed:spotSeed(x*16,z*16),style})
  }
  route(u,v,a,b,spacing=8,kind='market'){
    const from=position(u,v),to=position(a,b)
    this.paths.push({from,to,height:this.ground,y:this.ground(...from),spacing,kind,open:7,close:22})
  }
  tree(u,v,h,kind='plane'){
    const [x,z]=position(u,v)
    this.trees.push({x,z,y:this.ground(x,z)-.04,h,kind})
  }
}

function dyehouse(works){
  const s=works.site('mill',width/2,depth/2,width,depth,{eave:7.27,ridge:12.45})
  const block=(u,v,w,d,top,bottom)=>works.block(s,u-width/2,v-depth/2,w,d,top,bottom)
  // One open east-west gallery and one perpendicular aisle. Reserve the
  // other workshops as solids, leaving four functioning loading doors.
  const half=bay/2
  for(const [l,r] of [[0,aisle-half],[aisle+half,width]]){
    for(const v of [1.5*span,6.5*span])block((l+r)/2,v,r-l,span*3,s.eave)
  }
  for(const u of [0,width]){
    for(const [l,r] of [[3*span,cut-2.52],[cut+2.52,5*span]])block(u, (l+r)/2,.52,r-l,s.eave)
    block(u,cut,.52,5.04,s.eave,4.94)
    block(u===0?-1.22:width+1.22,cut,2.76,7.1,5.28,5.02)
  }
  for(const v of [0,depth]){
    for(const dir of [-1,1])block(aisle+dir*(half+2.05)*.5,v,half-2.05,.54,s.eave)
    block(aisle,v,4.1,.54,s.eave,4.35)
  }
  for(let i=1;i<24;i++)block(i*bay,4*span,.62,.62,s.eave)
  for(let i=0;i<8;i++){
    const cap=block(width/2,(i+.5)*span,width,span,s.ridge,s.eave-.46)
    cap.roofY=(x,z)=>s.y+s.ridge-(s.ridge-s.eave)*Math.min(1,Math.max(0,across(x,z)/span-i))
    works.shelter(cap)
  }
  works.route(-3.25,cut,width+6,cut,8.4)
  works.route(aisle,-2.4,aisle,98.8,9)
  works.route(4,3.5*span,143,3.5*span,9.6)
}

function annex(works,u,v,w,d,h,eave){
  const s=works.site('shed',u,v,w,d,{ridge:h,eave})
  const block=works.block(s,0,0,w,d,h)
  block.roofY=(x,z)=>s.y+h-(h-eave)*Math.min(1,Math.abs((across(x,z)-v)*2/d))
}

function boundary(works){
  // The diagonal edge of OSM w765179803 approaches the sign from
  // the northwest. The retained brick wall steps with the terrain.
  const du=24.06,dv=28.68,w=Math.hypot(du,dv)/12
  for(let i=0;i<12;i++){
    const t=(i+.5)/12,u=149.42+du*t,v=-15.68+dv*t
    const s=works.site('railing',u,v,w,.47,{angle:angle+Math.atan2(dv,du)})
    works.block(s,0,0,w,.47,1.878)
    for(const j of [-.75,.75]){
      works.tree(u+1.06+j*.64,v-.83+j*.764,1.05+.23*Math.cos(i*3.4+j),'shrub')
    }
  }
  works.pave(162.51,-9.18,26.62,12.4,'flags')
  works.tree(163.31,-4.83,15.11)
  works.tree(170.32,2.86,11.7)
  works.tree(176.32,8.38,14.3)
  works.tree(176.32,23.86,13.2)
  for(let i=-6;i<=6;i++)works.tree(175.29+.34*Math.cos(i),16+i*1.51,.86+.23*Math.cos(i*2.87),'shrub')
}

function yard(works){
  works.pave(73,57,153,120)
  works.pave(73,124,153,14)
  works.pave(165.5,64,32,134,'flags')
  works.pave(186.53,4.12,10.06,8.24,'flags')
  works.pave(190,34.62,17,52.76,'flags')
  works.pave(208,48,19,12,'flags')
  works.route(2,98.4,154,98.4)
  works.route(151.58,7,151.58,49.4,8.1)
  works.route(154,49.4,154,98.5,7)
  works.route(152,52.8,215,50.2,6)
  works.route(184.5,50,184.5,3,7.1)
  boundary(works)
  for(const [v,h] of [[3,14.8],[29.5,13.1],[40.2,13.7],[60,14.1]]){
    works.tree(181.6,v,h)
  }
  works.tree(169,15.4,12.7,'pine')
  works.tree(160,26,13.7)
  works.tree(158,6.5,14)
  const letters=works.site('letters',178,16,19.4,2.2,{angle:angle-Math.PI/2})
  works.block(letters,0,0,19.4,2.2,3.11)
  for(let k=-4;k<=4;k++){
    const s=works.site('post',180.38,16+k*2.21,.16,.16)
    works.block(s,0,0,.17,.17,.81)
  }
}

function utilities(works){
  const pipes=works.site('lines',73.8,95.39,135.3,.32)
  works.block(pipes,0,0,pipes.w,pipes.d,6.11,5.42)
  for(const [u,panel] of [[20.88,'district'],[56.1],[96.82],[132.93,'factory']]){
    const rack=works.site('pipes',u,98.66,1.72,7.85,{panel})
    works.block(rack,0,0,rack.w,rack.d,5.47,4.37)
  }
  const pool=works.fixture('basin',155.68,36.8,16.95,4.18,.651,Math.PI/2)
  for(let i=-1;i<=1;i++)works.block(pool,i*2.842,i*.492,1.41,1.22,3.61-Math.abs(i)*1.145)
  for(const v of [32.28,39.17,44.72])works.fixture('bench',148.8,v,2.71,.71,.87,-Math.PI/2)
}

function exhibits(works){
  const train=works.site('shangyou',167.6,91.8,29.43,3.79,{angle:angle+Math.PI/2})
  works.block(train,0,0,train.w,train.d,.51)
  works.block(train,-3.66,0,12.98,3.12,4.43)
  works.block(train,6.81,0,7.17,3.03,3.61)
  works.block(train,-8.359,0,.65,.65,5.02)
  works.route(162.8,67,162.8,120,6.4)
  works.route(171.6,68,171.6,113,8.5)
  for(const v of [71,83,96,108,122])works.tree(177.3,v,12.6+1.3*Math.cos(v))
  for(const i of [1,6,9,13,16,20,22]){
    const u=(i+.5)*bay
    if(i%2===0)works.fixture('loom',u,47.4,3.25,1.92,1.76)
    else works.fixture('bench',u,47.4,2.71,.71,.87)
  }
  for(const [u,v,turn] of [[132.225,57.265,Math.PI],[46.125,37.575,0],[83.025,57.265,Math.PI]]){
    const desk=works.fixture('table',u,v,3.76,1.15,1.06,turn)
    works.staffAt(desk,0,-1.24,turn?8:7)
  }
  for(const i of [2,5,10,14,17,19,21,23]){
    const u=(i+.5)*bay
    works.fixture('art',u,i%2?37.19:57.62,1.46,1.26,1.92,i%2?0:Math.PI,{index:i})
  }
  for(let i=0;i<7;i++){
    const x=13.5+i*19.6
    works.fixture('pot',x,95.67,.88,.88,.98)
    works.fixture('pot',x+6,101.68,.86,.86,.77)
    if(i!==3)works.fixture('bench',x+2.4,95.68,2.71,.71,.87)
  }
}

export function installFangzhi(data){
  if(data.fangzhi)return data.fangzhi
  const works=new Works(data)
  yard(works)
  dyehouse(works)
  annex(works,79.69,111.7,157,18.36,9.84,6.22)
  annex(works,131.62,127.96,53,14,7.52,5.52)
  annex(works,61.63,139.04,73,21.35,8.42,5.76)
  exhibits(works)
  utilities(works)
  compounds(works)
  cottonMill(works)
  street(works)
  return data.fangzhi=works
}
