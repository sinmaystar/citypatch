// A shared layout prevents inferred foliage, lamps and the cantilevered
// bus shelters from occupying the same space when nearby tiles stream in.
import {kerbHeight} from './kerbs.js'
import {signalSites,expressway} from './signals.js'
import {cadence,occupied} from './kit.js'
const {sin,cos,floor,max,min,abs}=Math
const plans=new WeakMap()
// Surveyed sports grounds of the Padang and the adjoining club pitches.
// The 8 m vegetation samples contain bright turf as well as tree canopy.
export const pitches=[
 [-3353,-1623,-3250,-1565,-3099,-1841,-3169,-1879,-3188,-1843,-3224,-1863,-3276,-1761],
 [-3224,-1863,-3188,-1843,-3168,-1881,-3203,-1901],
 [-3304,-1553,-3275,-1537,-3259,-1564,-3288,-1581],
 [-3335,-1571,-3306,-1554,-3290,-1582,-3319,-1598]
]
export function playingField(x,z){
 if(x< -3355||x> -3098||z< -1902||z> -1536)return false
 for(const p of pitches){
   let hit=false
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)
     if((p[i+1]>z)!==(p[j+1]>z)&&x<p[i]+(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1]))hit=!hit
   if(hit)return true
 }
 return false
}
function protectedSite(sg,x,z){
 if(sg.riverWalk?.overlaps(x,z,1.141)||sg.riverMarket?.clear(x,z))return true
 if(x< -3600||x> -2880||z< -2150||z> -1210)return false
 return playingField(x,z)||sg.heritageY?.(x,z,Infinity)!=null||sg.gardenPlan?.(x,z)
}
export {expressway}
function withinStop(stop,x,z,margin){
 const dx=x-stop.x,dz=z-stop.z
 return abs(dx*stop.ux+dz*stop.uz)<1.89+margin&&abs(dx*stop.uz-dz*stop.ux)<5.48+margin
}
export function streetLayout(sg,tile){
 const exists=plans.get(tile)
 if(exists)return exists
 const stops=[],signs=[],lamps=[],posts=[],names=new Set()
 const post=(x,y,z,radius,height)=>posts.push({x,y,z,radius,height,masonry:true})
 // Keep the original foot clearance. Shots use the narrower pole and its
 // overhead hardware, and a fallen post no longer occupies this cylinder.
 const upright=(kind,x,y,z,radius,height)=>posts.push({
   x,y,z,radius,height,masonry:true,
   get noLens(){return !!sg.destruction?.streets},
   get disabled(){return sg.destruction?.streets?.isDown(tile,kind,this)}
 })
 for(const pt of tile.points){
   if(pt.type!==24)continue
   const q=sg.road(pt.x,pt.z,23)
   if(!q||q.f.flags&3||q.f.type>18&&!pt.bus?.refs.length||expressway(q.f))continue
   const {f}=q,u=cos(q.yaw),v=sin(q.yaw)
   const s=(pt.x-q.x)*u+(pt.z-q.z)*v>0?-1:1
   const d=f.h*.5+2.235,ux=u*s,uz=v*s
   const x=q.x-ux*d,z=q.z-uz*d,y=sg.land(x,z)
   if(y<.16||sg.inside(x,z)||occupied(sg,x,z,1.033,false,f))continue
   if(stops.some(other=>withinStop(other,x,z,2.57)))continue
   const at=(u,t)=>[x+ux*u+uz*t,z+uz*u-ux*t]
   let low=y,high=y,free=true
   for(const i of [-1.47,1.47])for(const j of [-4.5,0,4.5]){
      const [X,Z]=at(i,j),Y=sg.land(X,Z)
      low=min(low,Y);high=max(high,Y)
      if(sg.inside(X,Z)||occupied(sg,X,Z,.076,false,f))free=false
   }
   if(low<.16||high-low>.87||!free)continue
   const bed=high-.026
   stops.push(platformRamp(sg,{f,pt,x,y:bed,z,ux,uz,depth:bed-low}))
   for(const t of [-4,-1.88,1.88,4]){
     const [X,Z]=at(-1.019,t)
     post(X,bed,Z,.117,2.877)
   }
   const [X,Z]=at(1,5.44)
   post(X,bed,Z,.082,3.81)
   // Keep the short row of yellow-topped bollards out of the carriageway.
   for(let j=-3;j<=3;j++){
     const [X,Z]=at(1.41,j*1.49)
     post(X,bed,Z,.094,1.018)
   }
 }
 const signals=signalSites(sg,tile)
 for(const q of signals.posts)upright('signal',q.x,q.y,q.z,.111,3.42)
 for(const f of tile.ways){
   if(f.flags&3||f.type>18||f.h<4)continue
   const high=expressway(f)
   cadence(f,high?37.5:31.4,(x,z,u,v,i)=>{
      const side=(f.flags&4&&f.type===17||i%2===0)?1:-1
      const d=side*(f.h*.5+(high?1.51:.627))
      const X=x-d*u,Z=z-d*v,Y=sg.land(X,Z)
      // The Raffles drive has its own four twin-arm lanterns. Keep the drop-off and lowered crossing clear.
      if(f.name==='Beach Road'&&abs(X+3012.8)<16&&abs(Z+2156.1)<17)return
      if(f.name==='Cecil Street'&&abs((X+3862)*.529318-(Z+333)*.848424-9.6)<13.1)return
      if(Y<.19||sg.parking?.inside(X,Z)||sg.scotts?.clear(X,Z,1.46)||sg.clearT4?.(X,Z)||protectedSite(sg,X,Z)||sg.inside(X,Z)||occupied(sg,X,Z,.218,false,f))return
      if(stops.some(q=>withinStop(q,X,Z,.94))||signals.posts.some(q=>(q.x-X)**2+(q.z-Z)**2<20.44))return
      lamps.push({f,x:X,y:Y,z:Z,ux:u*side,uz:v*side,high})
      upright('lamp',X,Y,Z,.132,high?11.93:8.728)
      if(!f.name||names.has(f.name)||high)return
      const A=X+v*2.7,B=Z-u*2.7,H=sg.land(A,B)
      if(H<.18||sg.parking?.inside(A,B)||protectedSite(sg,A,B)||sg.inside(A,B)||occupied(sg,A,B,.19,false))return
      if(stops.some(q=>withinStop(q,A,B,1.7))||signals.posts.some(q=>(q.x-A)**2+(q.z-B)**2<7.32))return
      signs.push({f,x:A,y:H,z:B,ux:u,uz:v})
      upright('sign',A,H,B,.072,3.019)
      names.add(f.name)
   },.37)
 }
 const plan={stops,lamps,signs,posts,signals}
 plans.set(tile,plan)
 return plan
}
export function obstructs(street,x,z,margin=1.38){
 for(const q of street.signals?.posts||[])if((x-q.x)**2+(z-q.z)**2<(margin+.76)**2)return true
 for(const q of street.stops)if(withinStop(q,x,z,margin))return true
 for(const q of street.lamps)if((x-q.x)**2+(z-q.z)**2<margin*margin)return true
 for(const q of street.signs)if((x-q.x)**2+(z-q.z)**2<(margin+.78)**2)return true
 return false
}

// Surfaces are queried for the player, the wheels and pedestrian feet.
// Look up only the overlapping station platforms in a local 32 m cell.
const halfStop=4.92,rampEnd=7.46
export function platformRamp(sg,q){
 for(const t of [-1,1]){
   const end=u=>sg.land(q.x+u*q.ux+t*rampEnd*q.uz,q.z+u*q.uz-t*rampEnd*q.ux)+.153
   q[t]=[end(-1.611),end(1.611)]
 }
 return q
}
export function installPlatforms(sg){
 const cache=new Map()
 sg.stopY=(x,z)=>{
   const i=floor(x/32),j=floor(z/32),key=i+4096*j
   let stops=cache.get(key)
   if(!stops){
      stops=[]
      const cx=i*32+16,cz=j*32+16
      for(let X=floor((cx-46)/256);X<=floor((cx+46)/256);X++)
      for(let Z=floor((cz-46)/256);Z<=floor((cz+46)/256);Z++){
        const tile=sg.tile(X*256+1,Z*256+1)
        if(!tile.points.some(p=>p.type===24))continue
        for(const q of streetLayout(sg,tile).stops)
          if(abs(cx-q.x)<25&&abs(cz-q.z)<25)stops.push(q)
      }
      if(cache.size>643)cache.delete(cache.keys().next().value)
      cache.set(key,stops)
   }
   for(const q of stops){
     const dx=x-q.x,dz=z-q.z
     const u=dx*q.ux+dz*q.uz,t=dx*q.uz-dz*q.ux
     if(abs(u)>1.614||abs(t)>rampEnd)continue
     const y=q.y+.184
     if(abs(t)<halfStop)return max(y,kerbHeight(sg,x,z)??-Infinity)
     const e=q[t<0?-1:1],v=(abs(t)-halfStop)/(rampEnd-halfStop)
     const Y=e[0]+(e[1]-e[0])*(u+1.611)/3.222
     return max(y+(Y-y)*v,kerbHeight(sg,x,z)??-Infinity)
   }
   return kerbHeight(sg,x,z)
 }
}
