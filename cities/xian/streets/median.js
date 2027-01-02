import {asphaltMaterial} from '../../../src/models/destruction/asphalt-mask.js'
import {CityKit,hash} from '../../../src/models/structures/kit.js'
import {circle,mouths} from '../geo/roundabout.js'
import {bitumen} from '../render/finishes.js'
import {repairs} from '../xiaozhai/repairs.js'
import {junction} from '../xiaozhai/islands.js'
import {curbReturns} from '../xiaozhai/returns.js'
import {blossoms} from './flowers.js'

const {max,min,sin}=Math
const sides=[-1,1]
const rail=0xeae9da,white=0xcbc8b9
const point=({x,z,y,across},u,h)=>across?[x,y+h,z-u]:[x+u,y+h,z]

function endPost(k,p,tip,close){
  const {x,z,y}=p
  k.box(0x555657,x,y+.046,z,.365,.086,.35)
  k.box(0xbdbbb0,x,y+.119,z,.179,.085,.176)
  k.box(rail,x,y+.564,z,.088,.856,.087)
  if(!close)return
  k.box(white,x,y+.999,z,.124,.039,.122)
  k.box(0x264c78,x,y+.857,z,.096,.124,.094)
  if(tip){
    for(let i=0;i<3;i++)k.box(0x943924,x,y+.206+i*.234,z,.101,.103,.106)
    for(const s of sides){
      if(p.across)k.box(0xf8ba48,x+.061*s,y+.727,z,.021,.101,.094)
      else k.box(0xf8ba48,x,y+.727,z+.061*s,.094,.101,.021)
    }
  }
}

function guard(k,strip,close){
  const {a,b,start,end}=strip
  endPost(k,a,start,close)
  if(end)endPost(k,b,true,close)
  for(const h of [.215,.833]){
    if(close)k.rod(rail,point(a,0,h),point(b,0,h),.023,.023,4)
    else k.face(white,point(a,0,h-.03),point(b,0,h-.03),point(b,0,h+.03),point(a,0,h+.03))
  }
  if(!close)return
  for(let i=1;i<15;i++){
    const t=i/15
    const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t
    const d=.015
    k.face(white,[x,y+.228,z-d],[x,y+.228,z+d],[x,y+.904,z+d],[x,y+.904,z-d])
    k.face(rail,[x-d,y+.228,z],[x+d,y+.228,z],[x+d,y+.904,z],[x-d,y+.904,z])
  }
}

function planting(k,{a,b,i,lane,start,end},close){
  const crown=p=>.591+.057*sin((p.across?p.x:p.z)*.81)+.09*hash(p.x,p.z)
  const color=(i+lane*5)%17
  const shrub=a.across?(color<11?0x536036:0x657843):color<3?0xa4474d:color===4?0xf1ca4f:color<11?0x52662e:0x768536
  const base=0x474135
  const half=p=>max(.21,p.width*.5-.278)
  function pt(p,s,h,cut=0){
    return point(p,(half(p)-cut)*s,h)
  }
  k.face(base,pt(a,-1,.102),pt(a,1,.102),pt(b,1,.102),pt(b,-1,.102))
  for(const s of sides){
    const top=p=>pt(p,s,crown(p),.119)
    k.face(shrub,pt(a,s,.091),pt(b,s,.091),top(b),top(a),.64)
    k.face(shrub,top(a),top(b),point(b,0,crown(b)+.053),point(a,0,crown(a)+.053))
    if(close){
      for(let j=0;j<7;j++){
        const f=(j+.35)/7,r=hash(i,j,s)
        const u=s*(half(a)+(half(b)-half(a))*f-.095)
        const x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f
        const y=a.y+(b.y-a.y)*f+(1-f)*crown(a)+f*crown(b)
        const w=.105+.087*r,l=.04+.11*hash(j,i,lane)
        const leaf=(d,h,v)=>a.across?[x+v,y+h,z-u-d]:[x+u+d,y+h,z+v]
        k.face(shrub,leaf(0,-.2,-w),leaf(s*.065,l*.53,-w*r),leaf(-s*.095,l,w*r),leaf(0,-.17,w),.86+.19*r)
      }
    }
  }
  for(const p of [start&&a,end&&b]){
    if(!p)continue
    k.face(shrub,pt(p,-1,.081),pt(p,1,.081),pt(p,1,crown(p),.119),pt(p,-1,crown(p),.119),.66)
  }
}

// The straight north and east divider surveys end 73 cm and 9 cm
// short of the flared paving. Only extend the asphalt beneath the rail.
function apronJoint(q){
  if(Math.abs(q.x-circle.x)>100||Math.abs(q.z-circle.z)>100)return q
  const d=q.across?q.x-circle.x:q.z-circle.z
  const mouth=mouths[q.across?d>0?0:2:d>0?1:3]
  const gap=Math.abs(d)-mouth.end
  if(gap<=0||gap>1)return q
  const shift=Math.sign(d)*gap
  return q.across?{...q,x:q.x-shift}:{...q,z:q.z-shift}
}

function seams(k,p,detail){
  const {a,b,lane,rail}=p
  const width=q=>q.width*.5+.096
  const at=(q,s)=>point(q,s*width(q),-.005)
  if(!p.approach){
    const l=lane===1?apronJoint(a):a,r=lane===1?apronJoint(b):b
    k.bed.band(p.asphalt??0x64625f,at(l,-1),at(r,-1),at(r,1),at(l,1),a.across?a.x:a.z,b.across?b.x:b.z,width(a),0,7,0)
  }
  if(!detail||lane!==1||!rail)return
  for(const s of sides){
    const ink=(q,d)=>point(q,s*(min(.531,q.width*.38)+d),.04)
    k.mark.face(0xd4cba7,ink(a,-.112),ink(b,-.112),ink(b,.023),ink(a,.023))
  }
}

function cabinet(k,{pts,baseY,h},level){
  const top=[]
  for(let j=0;j<pts.length;j+=2){
    const n=(j+2)%pts.length
    const at=(i,y)=>[pts[i],baseY+y,pts[i+1]]
    const band=(color,a,b)=>k.face(color,at(j,a),at(n,a),at(n,b),at(j,b))
    top.push(at(j,h))
    band(0x7d7768,0,.89)
    band(0x41443f,.89,h-.26)
    band(0x635948,h-.26,h)
    if(!level)continue
    k.rod(0xb3a28a,at(j,.875),at(j,h-.115),.081,.081,5)
    for(const y of [.86,h-.254,h-.069]){
      k.rod(0xb8ac93,at(j,y),at(n,y),.052,.052,4)
    }
    if(level===2){
      for(let y=1.05;y<h-.36;y+=.15)k.rod(0x787563,at(j,y),at(n,y),.029,.029,4)
      const length=Math.hypot(pts[j]-pts[n],pts[j+1]-pts[n+1])
      for(let i=1;i<length*.43;i++){
        const t=i/Math.ceil(length*.43)
        const u=pts[j]*(1-t)+pts[n]*t,v=pts[j+1]*(1-t)+pts[n+1]*t
        k.box(0xa69882,u,baseY+(h+.65)*.5,v,.126,h-.94,.114)
      }
    }
  }
  k.face(0x948c7c,...top)
}

export function drawDividers(root,data,tile,level,u,k){
  const items=data.avenue?.tiles.get(tile.id)
  if(!items)return
  const close=level===2,green=new CityKit()
  k.mark=new CityKit()
  if(tile.x===-256&&tile.z===3840){
    junction(data,k.bed)
    curbReturns(data,k,level)
    repairs(k,data,level)
  }
  for(const f of data.avenue.cabinets)if(f.left>=tile.x&&f.left<tile.x+256&&f.top>=tile.z&&f.top<tile.z+256)cabinet(k.deck,f,level)
  const barriers=k.iron.p.length
  for(const p of items){
    seams(k,p,level>0)
    if(level<=0)continue
    if(p.rail)guard(k.iron,p,close)
    else if(p.shrub)planting(green,p,close)
  }
  k.iron.tag(barriers,0)
  if(green.p.length)green.put(root,'Planted traffic islands',close,blossoms(u))
  k.mark.put(root,'Median lines',false,asphaltMaterial(bitumen(u),data,'terrain'))
}
