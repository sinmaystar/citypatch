import {angle} from './grade.js'

// The survey tags even service sheds in the art district as general
// commercial space. Keep the low rooflines along the old railway.
// First OSM vertex, followed by the occupied rectangles in the mill grid.
const yards=[
  [10014.25,-1306.5,[-61.7,20.6,23.12,47.6,3]],
  [10063.5,-1255.5,[-12.2,44.6,8.63,83.7,3]],
  [10050.875,-1258,[-25.5,44.4,8.66,83.6,3]],
  [10089,-1353.375,[8.3,-13.96,30.6,10.7,3]],
  [10021.75,-1356.375,[-61.8,-12.68,24.6,13.35,3]],
  [10125.625,-1340.25,[48.7,-13.2,35.5,9.98,3]],
  [10144.125,-1122.5,[123.5,196.2,75.75,13.63,5]],
  [10029.375,-1146.25,[-24.87,186.5,13.7,25.8,4],[-11.5,179.77,12.81,11.8,3]],
  [9985.125,-1152.75,[-63,191.2,25.9,18.74,4]],
  [10107.375,-1151,[97,175.6,104.52,13.89,5]],
  [10111.625,-1171.625,[127,151.8,43.66,19.65,3],[75.2,159,59,4.1,2]],
  [10002.25,-1216.75,[-60.1,126.1,19.73,17.8,3]],
  [10002.25,-1235.125,[-61.6,81.1,22.95,71.42,3]],
  [9989.5,-1188.25,[-71.5,150.2,12.23,29.46,4],[-74.01,126.14,7.16,18,3]],
  [10039.5,-1185,[-17.3,142.3,22.45,34.39,4]],
  [10064.75,-1157.5,[9.96,142.38,15.7,28,3],[19.71,170.03,35.7,26,4]]
]

// First OSM vertex, fitted centre, long dimension, yaw and storeys.
const rows=[
  [10389.625,-1035,10421.66,-1040.98,63,.0398,4],
  [10468.125,-1032.25,10482.99,-1037.69,29.3,.0353,4],
  [10384.875,-1002.125,10415.95,-1008.02,61.4,.0446,4],
  [10459.75,-999.125,10483.9,-1005.03,47.7,.0441,4],
  [10380.75,-969.5,10411.84,-975.58,61.8,.0421,5],
  [10456.375,-968.375,10471.79,-973.92,30.1,.0413,5],
  [10376.25,-937.875,10400.06,-944.02,47.1,.0342,6],
  [10425.625,-936.875,10441.16,-943.31,30.07,.0369,6],
  [10457.25,-937.625,10481.24,-943.75,47.6,.0366,5],
  [10428.875,-890.625,10461.18,-896.81,65,.0394,4],
  [10366.875,-892.625,10392.86,-898.75,50.9,.0373,6],
  [10447.875,-849.375,10456.84,-861.73,32.7,1.66,5]
]
export const additions=[...yards,...rows]

function plinth(works,s){
  let grade=s.y
  for(const x of [-s.w/2,s.w/2])for(const z of [-s.d/2,s.d/2]){
    grade=Math.max(grade,works.ground(...works.point(s,x,z)))
  }
  s.y=grade
  works.block(s,0,0,s.w,s.d,s.h)
  works.plot(s,s.w,s.d)
}

export function compounds(works){
  for(const [i,row] of yards.entries())for(const [u,v,w,d,n] of row.slice(2)){
    const s=works.site('depot',u,v,Math.max(w,d),Math.min(w,d),
      {angle:w>d?angle:angle+Math.PI/2,n,h:n*3.48+.72,seed:i})
    plinth(works,s)
  }
  for(const [seed,[,,x,z,w,angle,n]] of rows.entries()){
    const s=works.add('flats',x,z,{angle,w,d:12.36,n,h:n*3.04+.66,seed,entries:[]})
    plinth(works,s)
    s.ends=[-1,1].map(side=>works.ground(...works.point(s,side*w/2,0))-s.y)
    // The road climbs east. Ground-floor entrances drop independently
    // under the level row of flats, with projecting stair and kitchen bays.
    const groups=Math.round(w/15.6),span=w/groups
    for(let i=0;i<groups;i++){
      const c=span*(i+.5)-w/2,d=s.d/2
      s.entries.push(works.ground(...works.point(s,c,d+.82))-s.y)
      works.block(s,c,d+.39,2.86,.78,s.h)
      for(const k of [-2,2])works.block(s,c+k*span/5,d+.598,span*.189,1.196,s.h-.53)
      works.block(s,c-span/5,-d-.598,span*.189,1.196,s.h-.53)
    }
  }
}

function approach(works){
  function path(x,z,u,v,w){
    const angle=Math.atan2(v-z,u-x)
    const s=works.add('paving',(x+u)/2,(z+v)/2,
      {angle,w:Math.hypot(u-x,v-z),d:w,finish:'flags',height:works.ground})
    works.plot(s,s.w,w,works.ground)
    works.paths.push({from:[x,z],to:[u,v],height:works.ground,
      y:s.y,kind:'street',spacing:10.53,open:6.3,close:22.1})
  }
  path(10322.28,-1005.67,10376,-1005.67,6.8)
  path(10375.7,-1009,10374,-955,5.5)
  path(10373.9,-992.7,10451,-989.3,6.1)
  path(10373.3,-960.7,10450,-957.4,5.7)
  path(10375.6,-1025.6,10453.52,-1022.3,4.8)
  path(10376.67,-1025.8,10375.77,-1009,5.5)
  path(10455.65,-1044.53,10449.8,-956.78,4.7)
  const gate=works.add('compound',10329,-1005.67,{w:9.74,d:1.27,angle:Math.PI/2})
  gate.y=works.ground(gate.x,gate.z)
  works.block(gate,0,0,9.74,1.27,5.16,4.25)
  for(const sign of [-1,1]){
    works.block(gate,sign*4.31,0,.98,1.13,4.44)
    works.block(gate,sign*10.8,0,12,.46,1.81)
  }
  for(const [x,z,n,angle,roof] of [[10334.5,-999.94,4,Math.PI,false],[10409.72,-986.07,6,3.184,true],
    [10427.71,-962.84,4,.038,false],[10397.18,-1018.48,4,.044,true]]){
    const w=n*.822+.35,d=2.014
    const s=works.add('parking',x,z,{angle,w,d,n,roof,height:works.ground})
    works.add('paving',x,z,{angle,w:w+.41,d:d+.7,finish:'concrete',height:works.ground})
    works.plot(s,w+.41,d+.7,works.ground)
    works.block(s,0,0,w,d,1.03)
    if(roof)works.block(s,0,0,w,2.39,2.47,2.27)
  }
  for(const [x,z] of [[10333,-1011.5],[10338,-999.8],[10345,-1010.8],[10359,-1010.22],
    [10379,-984.4],[10379,-973],[10383,-1022],[10451,-1006]]){
    works.trees.push({x,z,y:works.ground(x,z)-.17,kind:'plane',h:13.4})
  }
  for(let i=0;i<2;i++)for(let j=0;j<7;j++){
    const x=10386+j*9.26-i*2.26,z=-997.54+i*32.3+j*.378
    works.trees.push({x,z,y:works.ground(x,z)-.14,kind:j%3===1?'scholar':'plane',h:11.5+Math.sin(x)*2.3})
  }
}

// Keep the recess in the long east wall by the loading gate.
export function cottonMill(works){
  const s=works.site('cotton',89.17,354.52,174.82,194.47,{eave:8.8,ridge:12.45})
  const {eave,ridge,w,d}=s
  for(const [u,v,a,b] of [[-4.17,0,w-8.34,d],[w/2-4.17,-58.48,8.34,77.44],[w/2-4.17,58.48,8.34,77.44]]){
    const f=works.block(s,u,v,a,b,ridge)
    f.roofY=(x,z)=>{
      const t=((z-s.z)*Math.cos(angle)-(x-s.x)*Math.sin(angle))*15/d+7.5
      return s.y+ridge-(t-Math.floor(t))*(ridge-eave)
    }
  }
  works.plot(s,w,d)
  for(const [v,d] of [[305.37,66.47],[403.44,69.66]]){
    const wing=works.site('depot',187.75,v,d,9.06,{angle:angle-Math.PI/2,n:4,h:15.19,seed:4})
    plinth(works,wing)
  }
  const office=works.site('headhouse',185.72,353.59,29.61,17.89,{angle:angle-Math.PI/2,h:22.27})
  works.block(office,0,0,29.61,17.89,22.27)
  works.block(office,0,10.81,11.37,3.74,25.14)
  // The landing shares one height function with the three risers. Set
  // their bottom at the uphill edge of the sloping apron outside.
  const nose=15.97,tread=.342,landing=12.685,width=9.48
  const y=works.ground(...works.point(office,width/2,nose))
  const rise=.145
  const top=y-office.y+3*rise
  const depth=nose-landing,mid=landing+depth/2
  const [x,z]=works.point(office,0,mid)
  const steps=works.block(office,0,mid,width,depth,top)
  const c=Math.cos(office.angle),b=Math.sin(office.angle)
  steps.platform=steps.noLens=true
  steps.roofY=(u,v)=>{
    const at=depth*.5-(v-z)*c+(u-x)*b
    return y+rise*Math.max(1,Math.min(3,1+Math.floor(at/tread)))
  }
  office.treads=[0,1,2].map(i=>[nose-i*tread,top-rise*(2-i)])
  works.plot({kind:'step',x,z,angle:office.angle},width,depth,steps.roofY)
  for(const dir of [-1,1])works.block(office,dir*4.36,14.71,.67,.67,4.31)
  works.block(office,0,13.86,11.65,3.17,4.71,4.31)
  works.pave(218.7,353.8,51.2,30.3)
  works.pave(243.85,336.6,20,4.8)
  works.pave(215.66,354,11.8,146.8)
  works.route(203,354,240,354)
  works.route(214.9,288,214.9,406)
  for(let j=0;j<12;j++){
    if(j===5||j===6)continue
    works.tree(209.85,289+j*11.37,13.4+Math.sin(j*4.7)*1.9)
  }
  const gate=works.site('cottonGate',222.17,354.3,21.4,1.44,{angle:angle-Math.PI/2})
  for(const sign of [-1,1]){
    works.block(gate,sign*9.87,0,1.66,1.44,6.7)
    works.block(gate,sign*7.61,0,2.86,.619,1.49)
    works.block(gate,sign*14.9,0,8.7,.64,1.92)
  }
  works.block(gate,0,0,21.4,1.44,6.61,5.19)
  approach(works)
}
