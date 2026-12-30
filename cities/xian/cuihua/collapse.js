import {random,spotSeed} from '../../../src/engine/sampling.js'
import {slab} from './stone.js'
import {brush} from './woods.js'

const {min,max,hypot,atan2,sin,cos,ceil}=Math
const level=(area,[x,z])=>area.surface(x,z,Infinity,-Infinity)

// The mapped loop is at the foot of the descent named on the summit
// sign. The boulders and exact spans of the two openings are estimates
// from the passages and fractured slopes visible in the walking photos.
function passage(area,a,b,closed){
  const [x,z]=a,dx=b[0]-x,dz=b[1]-z,len=hypot(dx,dz)
  const seed=random(spotSeed(x*16,z*16)),angle=atan2(dz,dx),c=dx/len,s=dz/len
  const count=ceil(len/5.96)
  const floorA=level(area,a),floorB=level(area,b)
  for(let j=0;j<count;j++){
    const t=(j+.5)/count,u=x+t*dx,v=z+t*dz
    const y=level(area,[u,v])
    const width=len/count
    const ceiling=max(y,floorA,floorB)+2.13+seed()*.28
    for(const k of [-1,1]){
      const h=(closed?5.74:3.2)+seed()*4.78
      const depth=3+seed()*4.3
      const w=width*(1.1+seed()*.41),lean=k*(seed()-.58)*2.06
      let buttress
      for(let offset=1;offset<5&&!buttress;offset+=.56){
        const push=k*(offset+.5*depth)
        const p=u-s*push,q=v+c*push
        const low=min(y-1.6,area.soil(p,q)-2.1)
        buttress=slab(area,p,q,w,depth,angle+.56*(seed()-.5),{
          low,top:y+h,tilt:lean,lean:(seed()-.5)*3.2,shade:closed?.64:.86,pad:-.12})
      }
      if(!buttress||closed&&k===1)continue
      const {x,z}=buttress
      if(seed()<.68)area.trees.push({x,z,y:buttress.roof(x,z)-.16,h:.8+seed()*1.5,kind:'shrub'})
      const shift=k*(1.27+.87*seed())
      const p=u-s*shift,q=v+c*shift
      slab(area,p,q,1.52+seed(),1.12,angle+.42*seed(),{
        low:min(y-.68,area.soil(p,q)-.72),top:y+.34+seed()*1.18,tilt:k*.47,pad:-.14})
    }
    if(!closed)continue
    const skew=seed()-.5
    const bottom=min(floorA,floorB)-.12
    slab(area,u,v,width*1.63,10.9+seed()*3.2,angle+skew*.72,{
      low:ceiling+.25,top:ceiling+4.1+seed()*3.2,tilt:skew*3.34,lean:seed()*2.3-1.2,
      ceiling:bottom,shade:.57,check:false})
    for(const k of [-1,1]){
      const offset=(.87+seed())*k
      slab(area,u-s*offset,v+c*offset,width*(.83+.56*seed()),4.82,
        angle+.86*(seed()-.5),{low:ceiling,top:ceiling+5.91,tilt:k*1.8,
          rake:k*.97,dip:seed()-.5,lean:seed()*2.4-1.2,ceiling:bottom,shade:.52,check:false})
    }
  }
  rubble(area,a,b,closed)
}

function rubble(area,[x,z],[u,v],closed){
  const len=hypot(u-x,v-z),c=(u-x)/len,s=(v-z)/len,angle=atan2(s,c)
  const seed=random(spotSeed(x*8,z*8))
  for(const k of [-1,1])for(let t=seed();t<len;t+=.57+seed()*.51){
    const a=x+t*c,b=z+t*s,y=level(area,[a,b])
    const side=(width,offset,depth,height,low)=>{
      const h=offset*k
      const x=a-s*h,z=b+c*h
      return slab(area,x,z,width,depth,angle+(seed()-.5)*1.12,{
        low:min(y-low,area.soil(x,z)-.74),top:y+height,
        lean:(seed()-.5)*width*.71,tilt:(seed()-.4)*depth*k*.8,
        pad:-.21,shade:closed?.55:.89})
    }
    for(let j=0;j<3;j++){
      const boulder=side(1.7,1.71+j*.43,1.92,seed()*.33,.63+seed())
      if(boulder)break
    }
    if(seed()<.32)continue
    const h=.88+(closed?3.3:2.39)*seed()
    for(let j=0;j<3;j++){
      if(side(1.2+seed()*1.66,1.83+j*.52,2.2,h,1.2))break
    }
    if(!closed&&seed()<.67){
      const offset=1.5+seed()
      brush(area,a-s*offset*k,b+c*offset*k,'shrub',1.2+.41*seed(),.72)
    }
  }
}

// Spread the smaller detached blocks below the larger outcrop. Keep
// the paths open and avoid the narrow road behind the debris fan.
export function debris(area,x,z,w,d,angle,size,count){
  const seed=random(spotSeed(x*32,z*32))
  for(let i=0;i<count;i++){
    const r=(seed()-.5)*w,q=(seed()-.5)*d,c=cos(angle),s=sin(angle)
    const a=x+c*r-s*q,b=z+c*q+s*r
    const h=size*(.21+.79*seed()**2)
    const dx=h*(.61+.98*seed()),dz=h*(.47+.84*seed())
    const road=area.data.road(a,b,h*1.3+8)
    if(road&&road.d<road.f.h*.5+h*1.12+1.7)continue
    const floor=area.soil(a,b)
    const edge=min(floor,area.soil(a+dx*.5,b),area.soil(a-dx*.5,b),
      area.soil(a,b+dz*.5),area.soil(a,b-dz*.5))
    const rift=slab(area,a,b,dx,dz,angle+seed()*.75,{
      low:edge-1.3,top:floor+h,tilt:(seed()-.5)*h*.57,lean:(seed()-.5)*h*.7,shade:.78})
    if(!rift)continue
    if(seed()<.39){
      const p=a+.52*dx,t=b-.43*dz
      if(area.clear(p,t,.43))brush(area,p,t,'shrub',1.21+seed()*1.61)
    }
  }
}

export function collapse(area,loop){
  const plaque=area.add('plaque',5846.5,30965.46,{angle:-2.17,y:area.soil(5846.5,30965.46)})
  area.block(plaque,0,0,1.72,.76,1.54)
  area.plot(plaque,2.48,1.72,()=>plaque.y-.13)
  const entry=area.add('cave',5837.15,30967.85,{angle:-1.42,y:area.soil(5837.15,30967.85)})
  area.block(entry,0,0,1.23,.31,1.72)
  area.plot(entry,1.46,1.12,()=>entry.y-.13)
  for(let i=1;i<=19;i++){
    if(i===12||i===13)continue
    passage(area,loop[i],loop[i+1],i>=2&&i<6||i>=15&&i<=17)
  }
  debris(area,5802.4,30978.6,88,97,.47,12.8,83)
  debris(area,5753.1,30940.4,87,42,.51,14.9,49)
  debris(area,5859.4,30930.5,132,74,.37,6.3,67)
  const [foot,road]=[loop[13],[5860.125,30966.375]]
  rubble(area,foot,[5839.125,30961],false)
  rubble(area,[5839.125,30961],road,false)
  const y=plaque.y
  slab(area,5842.35,30968.3,4.74,4.86,-.57,{low:y-1.38,top:y+4.06,tilt:.75})
  slab(area,5841.51,30970.3,7.23,5.72,-1.96,{low:y-1.71,top:y+4.86,tilt:.74,lean:.85})
  const clump=random(58465)
  for(let i=0;i<59;i++){
    const x=5847+clump()*13.4,z=30966.8+clump()*7.5
    if(!area.clear(x,z,.35))continue
    const d=area.soil(x,z)
    if(i%3===1)slab(area,x,z,1.43+clump(),.91+clump(),clump()*4,{
      low:d-1.22,top:d+.28+clump()*.62,tilt:.13,shade:.71})
    brush(area,x,z,i%4?'shrub':'grass',.51+clump()*1.27,.88)
  }
  const seed=random(408666177)
  for(let i=0;i<67;i++){
    const x=5844+seed()*10-5,z=30966.2+seed()*12.7
    if(!area.clear(x,z,.64))continue
    const kind=seed()<.88?'shrub':'scholar'
    brush(area,x,z,kind,kind==='shrub'?1.1+seed()*1.3:7+seed()*4.8,.84)
  }
  for(const sites of area.tiles.values())for(const rock of sites){
    if(rock.kind!=='rock'||rock.x>5900||rock.x<5700||rock.height<4.6||seed()<.47)continue
    const {x,z}=rock
    if(!area.clear(x,z,.76))continue
    const y=rock.roof(x,z)
    if(y>area.soil(x,z))area.trees.push({x,z,y:y-.44,h:3.51+seed()*5.2,
      kind:seed()<.68?'scholar':'pine',width:.81})
  }
  for(const sites of area.tiles.values())for(const site of sites){
    if(site.style==='track'&&area.indoors(site))site.hollow=true
  }
}
