import {key} from '../../../src/engine/survey/data.js'
import {slab} from '../overhead/foundations.js'
import {point} from './routes.js'

const {abs,hypot,floor,max,min}=Math

// Align each hood with the two surveyed running lines at their junction
// with the underground ways. The mouth is on the positive local X side.
function portal(data,rails,start,end){
  const a=point(start,0),b=point(end,end.distance)
  const d=point(start,32),len=hypot(d.x-a.x,d.z-a.z)
  const c=(d.x-a.x)/len,s=(d.z-a.z)/len
  const span=c*(b.z-a.z)-s*(b.x-a.x),shift=c*(b.x-a.x)+s*(b.z-a.z)
  const x=a.x-s*span*.5,z=a.z+c*span*.5
  const y=min(a.y,b.y)
  const u=max(0,shift)+21.67,w=u+15.6,r=abs(span)/2+2.47
  const low=min(-.98,shift-.54)
  const front=point(start,w),other=point(end,end.distance-w+shift)
  const grade=max(front.y,other.y)-y
  const underside=grade+6.25,top=underside+.906
  const q={portal:true,line:start.line,x,y,z,c,s,r,low,w,u,underside,top,grade,span}
  // The last covered car is entirely out of view before its root is
  // released. The blind section is a solid back wall for pedestrians.
  const back=slab(data,q,(low+u)*.5,0,u-low,2*r,-2.6,top)
  back.portal=true
  slab(data,q,(w+u)*.5,0,w-u,2*r,underside,top)
  for(const side of [-1,1]){
    slab(data,q,(w+u)*.5,side*(r-.19),w-u,.38,-2.6,top)
  }
  for(const f of rails.get(key(floor(d.x/64),floor(d.z/64)))??[]){
    if(f.rapid===start.line)(f.hoods??=[]).push(q)
  }
  const {tiles}=data.overhead,id=data.tile(d.x,d.z).id
  if(!tiles.has(id))tiles.set(id,[])
  tiles.get(id).push(q)
  return q
}

export function railPortals(data,rails){
  const list=data.railPortals=[]
  for(const run of data.railLines){
    if(!run.outbound)continue
    const back=data.railLines.find(b=>b.line===run.line&&!b.outbound&&b.eastern===run.eastern)
    for(const high of [false,true]){
      if(!run.eastern&&data.turnouts.some(t=>t.line===run.line&&t.high===high))continue
      list.push(portal(data,rails,high?back:run,high?run:back))
    }
  }
}
