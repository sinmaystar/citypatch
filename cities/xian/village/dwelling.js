import {eaves} from './plan.js'

const {abs,min,max,ceil,cos,sin}=Math
const head=-1.934,heel=-5.029,divider=-1.866
export const back=-6.944,shaft=-.159

function core(area,p){
  const a=p.w/2,roof=p.roof
  function wall(left,right,from,to,low,high,surface='plaster'){
    const u=(left+right)/2,v=(from+to)/2,w=right-left,d=to-from
    area.block(p,u,v,w,d,high,low)
    p.panels.push({u,v,w,d,low,high,surface})
  }
  area.block(p,0,(back-p.d)/2,p.w,p.d+back,roof)
  area.block(p,(shaft+a)/2,back/2,a-shaft,-back,p.levels[1])
  area.roof(p,(shaft+a)/2,back/2,a-shaft,-back,roof,p.levels[2]-.144)
  wall(-a,-a+.213,back+.196,-.218,0,roof+2.64)
  wall(-a,a,back,back+.196,0,roof)
  wall(-a,shaft+.107,back,back+.196,roof,roof+2.64)
  wall(divider-.068,divider+.068,heel,head,0,roof)
  wall(shaft-.094,shaft+.107,back+.196,-1.728,0,roof+2.64)
  wall(shaft-.094,shaft+.107,-.388,0,0,roof+2.64)
  for(const [low,high] of [[0,p.levels[1]],[p.levels[1]+2.169,roof],[roof+2.214,roof+2.64]]){
    wall(shaft-.094,shaft+.107,-1.728,-.388,low,high)
  }
  wall(-a,-3.233,-.218,0,0,p.levels[1],'brick')
  wall(-2.011,shaft-.094,-.218,0,0,p.levels[1],'brick')
  wall(-3.233,-2.011,-.218,0,2.343,p.levels[1],'brick')
  wall(-a,shaft-.094,-.218,0,p.levels[1],roof+2.64)
  area.roof(p,(shaft-a)/2,back/2,a+shaft,-back,roof+2.796,roof+2.635)
  const floor=p.levels[1],ceiling=p.levels[2]-.144
  wall(a-.214,a,back,0,floor,ceiling)
  wall(shaft,a,-.183,0,floor,floor+.951)
  wall(shaft,a,-.183,0,floor+2.427,ceiling)
  wall(shaft,.314,-.183,0,floor+.951,floor+2.427)
  wall(2.941,a,-.183,0,floor+.951,floor+2.427)
  area.block(p,1.626,-.068,2.628,.137,floor+2.427,floor+.95)
  wall(shaft+.107,a,-.146,0,roof,roof+.877)
  wall(-a,a,-p.d,-p.d+.171,roof,roof+.877)
  wall(-a,-a+.149,-p.d,back,roof,roof+.877)
  wall(a-.148,a,-p.d,0,roof,roof+.877)
}

// The two flights share a central spine. Extend each tread's step profile
// beyond its edge for the approaching player's collision radius.
function stairs(area,p){
  const a=p.w/2,roof=p.roof
  const c=cos(p.angle),s=sin(p.angle)
  const v=(x,z)=>(z-p.z)*c-(x-p.x)*s
  function floor(l,r,start,end,height,kind='deck'){
    const [x,z]=area.point(p,(l+r)/2,(start+end)/2)
    area.plot({x,z,angle:p.angle,kind},r-l,abs(start-end),
      typeof height==='number'?()=>p.y+height:height)
  }
  function landing(start,end,h){
    const u=(shaft-a)/2,v=(start+end)/2,w=a+shaft,d=end-start
    floor(-a,shaft,start,end,h)
    if(h>0){
      const slab=area.block(p,u,v,w,d,h,h-.125)
      slab.roofY=(x,z)=>{
        const q=(z-p.z)*c-(x-p.x)*s
        return p.y+h-max(0,start-q,q-end)*.813
      }
    }
    const front=start===head
    const margin=front?.218:.196
    p.landings.push({u:u+.1065,v:v+margin*(front?-.5:.5),w:w-.213,d:d-margin,h})
  }
  function flight(left,right,start,end,bot,top){
    const n=ceil((top-bot)/.17)
    const rise=(top-bot)/n,tread=(end-start)/n
    const height=(x,z)=>p.y+bot+rise*min(n,max(0,ceil((v(x,z)-start)/tread)))
    floor(left,right,start,end,height,'stair')
    for(let i=1;i<=n;i++){
      const h=bot+i*rise
      const slab=area.block(p,(left+right)/2,start+tread*(i-.5),right-left,abs(tread),h,h-.147)
      slab.roofY=height
    }
    p.runs.push({left,right,start,end,bot,top,n,tread,rise})
  }
  floor(shaft,a,back,0,p.levels[1])
  floor(shaft,a,-p.d,0,roof)
  floor(-a,shaft,-p.d,back,roof)
  for(const [i,lo] of p.levels.entries()){
    landing(head,0,lo)
    if(lo===roof)break
    const hi=p.levels[i+1],mid=(lo+hi)/2
    landing(back,heel,mid)
    flight(-a+.213,divider-.068,head,heel,lo,mid)
    flight(divider+.068,shaft-.094,heel,head,mid,hi)
  }
  area.block(p,(-a+divider)/2,(head+heel)/2,a+divider,head-heel,.14)
  area.block(p,(divider+shaft)/2,(head+heel)/2,shaft-divider,head-heel,p.levels[1]*.5)
}

function furnish(area,p){
  const floor=p.levels[1]
  function item(kind,u,v,w,d,h,y=floor){
    area.block(p,u,v,w,d,h+y,y)
    p.items.push({kind,u,v,w,d,h,y})
  }
  item('bed',2.54,-3.56,1.376,2.073,.54)
  item('desk',2.418,-.573,1.541,.639,.758)
  item('stool',2.445,-1.411,.416,.412,.449)
  item('wardrobe',2.794,-5.871,1.037,1.481,1.973)
  item('hob',.377,-5.693,.741,1.832,.878)
  item('wash',1.266,-6.289,.866,.638,.845)
  item('line',1.419,-10.322,3.197,1.252,1.613,p.roof)
  item('solar',-1.775,-14.413,2.232,1.693,1.649,p.roof)
}

export function lodging(area,s){
  const [x,z]=area.point(s,0,s.d*.5),roof=s.h+.36
  s.y=area.grade(x,z)+.087
  const levels=[0]
  for(let i=1;i<s.n;i++)levels.push(eaves(i))
  levels.push(roof)
  const p={x,z,y:s.y,w:s.w,d:s.d,angle:s.angle,roof,levels,landings:[],runs:[],panels:[],items:[]}
  s.flat=p
  core(area,p)
  stairs(area,p)
  furnish(area,p)
}
