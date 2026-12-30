import {random,spotSeed,tau} from '../../../src/engine/sampling.js'
import {freeOfWalls,clearOfRoads} from '../streets/verge.js'
import {lamp,plant,seat} from '../chanba/parks.js'

const {sin,cos,atan2,hypot,abs,max}=Math

// Surveyed water edges are rounded to 4 m cells on the terrain. Project
// planting strips onto that contour so the bank keeps its open-water gaps.
function bank(park,[x,z],[u,v],finish){
  const {data}=park,{shore}=data
  const d=hypot(u-x,v-z),dx=(u-x)/d,dz=(v-z)/d
  const pebble=finish==='stone',river=finish==='river'
  const rng=random(spotSeed(x,z))
  for(let s=0;s<d;s+=(pebble?1:1.32)+rng()*.94){
    let a=x+dx*s,b=z+dz*s
    const nx=shore.signed(a+.92,b)-shore.signed(a-.92,b)
    const nz=shore.signed(a,b+.92)-shore.signed(a,b-.92)
    const mag=hypot(nx,nz)
    if(mag<.25)continue
    const stone=pebble?rng()<.73:rng()<(river?.33:.157)
    const depth=stone?rng()*1.35-.23:rng()*2.6-1.64
    for(let j=0;j<2;j++){
      const move=(depth-shore.signed(a,b))/mag
      a+=move*nx;b+=move*nz
    }
    if(abs(shore.signed(a,b)-depth)>.51||park.reserve(a,b,1.05))continue
    const y=data.land(a,b),angle=atan2(-nx,nz),seed=rng()*tau
    if(stone){
      const r=.38+.7*rng(),h=r*(.37+.19*rng())
      const site=park.add('shingle',a,b,{angle,r,h,seed,y})
      if(h>.26)park.block(site,0,0,1.52*r,r,h*.87,-.44).platform=true
    }else{
      const r=.74+.81*rng(),h=(river?1.38:1.03)+.96*rng()
      park.add('reed',a,b,{angle,h,r,seed,y})
    }
    if(river||stone||rng()>.117)continue
    const c=a-3.65*nx/mag,e=b-3.65*nz/mag
    if(!park.reserve(c,e,1.33)&&shore.signed(c,e)<-1.48){
      park.add('lotus',c,e,{seed,y:shore.level(c,e)})
    }
  }
}

function edge(park,finish,line){
  for(let i=1;i<line.length;i++)bank(park,line[i-1],line[i],finish)
}

function shallows(park){
  // Wetland ponds 1263388830, 832–836 and the two mapped shingle banks.
  for(const line of [
    [[-4193,-16005],[-4147,-16035],[-4131,-16043],[-4125,-16049]],
    [[-4110,-16054],[-4092,-16058],[-4081,-16072],[-4062,-16078],[-4033,-16068]],
    [[-4009,-16072],[-3992,-16092],[-3979,-16100]],
    [[-3983,-16058],[-3949,-16064]],
    [[-4073,-16024],[-4050,-16035]],
    [[-4132,-15993],[-4147,-15977],[-4192,-15964]],
    [[-4210,-15962],[-4224,-15960],[-4242,-15973],[-4224,-15984]],
    [[-4250,-15973],[-4284,-15946]],
    [[-4368,-15994],[-4387,-15964],[-4401,-15969],[-4372,-16007]],
    [[-4418,-15956],[-4458,-15925]],
    [[-4588,-15852],[-4610,-15864],[-4637,-15854]],
    [[-4698,-15854],[-4662,-15815]],
    [[-4711,-15856],[-4758,-15875]],
    [[-4774,-15895],[-4728,-15917],[-4704,-15910]],
    [[-4845,-15898],[-4870,-15862]],
    [[-4901,-15846],[-4880,-15850]]
  ])edge(park,'pond',line)
  edge(park,'stone',[[-4129,-15994],[-4120,-16006],[-4094,-16019],[-4070,-16026]])
  edge(park,'stone',[[-4042,-16041],[-4005,-16066],[-3994,-16065]])
  edge(park,'river',[[-4237,-15851],[-4191,-15873]])
  edge(park,'river',[[-4165,-15886],[-4070,-15933]])
  edge(park,'river',[[-4042,-15947],[-3980,-15978]])
  const {shore}=park.data
  for(const [x,z,angle] of [
    [-4099,-16016.5,2.86],[-4093.5,-16018.75,-1.46],[-4075,-16024.5,2.76],
    [-4149.25,-16035,1.96],[-4043.25,-16038.75,.08],[-4038.75,-16041,2.32],
    [-4117.25,-15909,2.96],[-4119,-15908.5,.09],[-4144.5,-15896,1.07],[-4379,-15974,.767]
  ]){
    const d=shore.signed(x,z)
    if(d< -1.23||d>.44||park.reserve(x,z,.58))continue
    park.add('egret',x,z,{angle,y:max(shore.level(x,z),park.data.land(x,z))})
  }
}

function garden(park,x,z,r,angle,swatch){
  const rng=random(spotSeed(x,z)),c=cos(angle),s=sin(angle)
  for(let j=0;j<2*r;j++){
    const d=j-r,v=2.58*rng()-1.29
    const u=x+d*c-v*s,w=z+d*s+v*c
    if(park.reserve(u,w,.73)||park.data.shore.signed(u,w)<2||!freeOfWalls(park.data,u,w,.62))continue
    park.add('meadow',u,w,{angle,seed:tau*rng(),h:.44+.42*rng(),swatch,y:park.data.land(u,w)})
  }
}

export function planting(park,path){
  const {data}=park
  shallows(park)
  // Garden 1472472890 between the running path and the north edge of the pond.
  for(const bed of [
    [-4104,-16065,11,-.37,0],[-4086,-16073.5,7,-.39,1],[-4061,-16084,16,-.34,2],
    [-4032,-16093,12,-.32,0],[-4000,-16104,9,-.31,1],[-3970,-16110,12,-.22,2],
    [-3925,-16114,8,.43,0],[-3913,-16103,9,.79,1],
    [-4170,-16149,8,-.13,2],[-4090,-16155,13,-.31,1],[-4128,-15933,8,-.89,0],
    [-4428,-15977,9,-.86,1],[-4388,-15999,11,-.57,2]
  ])garden(park,...bed)
  function tree(x,z,h,kind){
    if(park.reserve(x,z,1.97)||data.shore.signed(x,z)<3||!freeOfWalls(data,x,z,2.11)||
      !clearOfRoads(data,x,z,2.26)||!clearOfRoads(data,x,z,h*.38,park.overpasses))return
    plant(park,x,z,kind,h)
  }
  for(const [x,z,h] of [
    [-4151,-16039,9.32],[-4179,-16022,10.8],[-4103,-16061,9.63],[-4066,-16084,11.7],
    [-4031,-16080,9.1],[-4096,-16008,8.26],[-4079,-16012,10.58],[-4057,-16025,11],
    [-4144,-15972,10],[-4165,-15962,11],[-4113,-15919,10.99],[-4153,-15901,11.76],
    [-4131,-15953,9.33],[-4434,-15953,9.8],[-4407,-15958,9.5],[-4387,-15984,10.5],
    [-4445,-15960,8.67],[-4625,-15867,9.48],[-4663,-15861,11.3],[-4787,-15877,9.2]
  ])tree(x,z,h,'willow')
  const rng=random(131086)
  let next=16
  for(const {x,z,dx,dz,l} of path){
    if(l<next)continue
    next=l+7.65
    if(sin(l*.026)<-.69)continue
    const a=x+dx*8.63,b=z+dz*8.63
    const tall=sin(.0137*l)>.037
    tree(a,b,tall?12.28+3.4*rng():8.57+2.18*rng(),tall?'poplar':'scholar')
    for(let j=0;j<3;j++){
      const offset=(j-1)*1.05,r=6.63+.65*rng()
      const u=x+r*dx+offset*dz,v=z+r*dz-offset*dx
      if(park.reserve(u,v,.69)||!freeOfWalls(data,u,v,.85)||!clearOfRoads(data,u,v,1))continue
      plant(park,u,v,'shrub',.72+.51*rng())
    }
  }
}

export function rests(park){
  const {data}=park
  for(const [x,z,angle] of [
    [-4040,-16100.37,-.33],[-4101.21,-16078,-.38],[-4167,-16047.42,-.44],
    [-4312.48,-16057.69,.1],[-4410,-16005,-.57],[-4518,-16026.6,-.99],[-4662,-15907,-.82],
    [-4911,-15885,-.61],[-4121,-15944,.65]
  ]){
    if(park.reserve(x,z,.34)||!freeOfWalls(data,x,z,2.3))continue
    seat(park,x,z,angle,3.22,data.land(x,z)+.068)
    lamp(park,x+cos(angle)*2.53,z+sin(angle)*2.53,angle,3.84)
  }
}
