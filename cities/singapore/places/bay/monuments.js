import {palawanBeach} from '../parks/palawan.js'
import {bussorah} from '../heritage/gelam.js'
import {apartments} from '../../world/parcels.js'
import {gallerySite} from '../heritage/civic.js'
import {iconicSites} from './icons.js'
import {contains} from '../../map/data.js'
export const fullertonName='The Fullerton Hotel'
function portico(sg){
 sg.customBuildings??=new Set()
 for(const f of sg.buildings)if(f.name===fullertonName){
  f.h=36.6
  sg.customBuildings.add(f)
 }
 // Suppress duplicate sub-masses and the swimming-pool roof tagged
 // separately from the hotel. Track these by outline, independent of row IDs.
 for(const f of sg.buildings){
   if(f.x< -3278||f.x>-3172||f.z< -1310||f.z>-1165)continue
   if((f.flags&2)&&f.left>=-3260&&f.right< -3190||f.type===1&&Math.abs(f.left+3268)<1&&Math.abs(f.top+1302)<1){
    sg.customBuildings.add(f)
    if(f.type===1){f.h=5.96;f.bot=3.55}
   }
 }
 // Ground-floor perimeter of the hotel's entrance portico.
 for(const s of [-1,1])for(const d of [3.46,7.99]){
  const x=-3217.4375+s*7.312+d*.196,z=-1177.625-s*1.462+d*.981
  sg.obstacle([x-.59,z-.59,x+.59,z-.59,x+.59,z+.59,x-.59,z+.59],2,4.96)
 }
}

// The OSM parent rings cover walkable courtyards and colonnades. Replace
// only the physical blockers of a custom model, retaining the source rows
// for atlas drawing, addresses, building counts and the LOD0 database.
export function monumentSites(sg){
 portico(sg)
 apartments(sg)
 const sites=[],drop=new Set(),paving=[]
 sg.landscape=[]
 const plots=[]
 sg.gardenPlan=(x,z)=>plots.some(f=>f(x,z))
 const remove=f=>{sg.customBuildings.add(f);drop.add(f)}
 function custom(name,mesh,origin,span=3200,extra=[],key){
   const f=key==null?sg.buildings.find(b=>b.name===name):sg.buildings[key]
   if(!f)throw new Error('Missing OSM footprint for '+name)
   const parents=[f,...sg.buildings.filter(b=>extra.includes(b.name))]
   for(const p of parents)remove(p)
   for(const b of sg.buildings)if((b.flags&2)&&parents.some(p=>contains(p,b.x,b.z)))remove(b)
   return {...outdoor(name,mesh,origin,span),source:f}
 }
 function outdoor(name,mesh,origin,span){
   sites.push([name,mesh,0,[span,Math.min(780,span),247,126]])
   const [x,z,y,ca,sa]=origin
   const point=(a,b)=>[x+a*ca+b*sa,z-a*sa+b*ca]
   function box(u,b,w,d,top,bottom=0){
     const s=w*.5,t=d*.5
     return sg.obstacle([...point(u-s,b-t),...point(u+s,b-t),...point(u+s,b+t),...point(u-s,b+t)],y,top,bottom)
   }
   const floor=(test,radius=100)=>paving.push((a,b,limit)=>{
    if(Math.abs(a-x)>radius||Math.abs(b-z)>radius)return
    const h=test((a-x)*ca-(b-z)*sa,(a-x)*sa+(b-z)*ca,limit-y)
    if(h!=null&&y+h<=limit+.015)return y+h
   })
   return {box,point,floor}
 }
 {
  const norm=Math.hypot(.477,.879)
  const {box,floor,point}=custom('Buddha Tooth Relic Temple','tooth',[-4203,-717,2,.477/norm,.879/norm],2310)
  plots.push((x,z)=>{
   if(Math.abs(x+4168)>28||Math.abs(z+698)>29)return false
   const a=(x+4203)*.477-(z+717)*.879,b=(x+4203)*.879+(z+717)*.477
   return Math.abs(a)<16.6&&b>32&&b<53
  })
  for(const s of [-1,1]){
    for(const [u,b,scale] of [[7.79,40.88,.236],[12.83,40.96,.221],[8.36,40.896,.161]]){
     const [x,z]=point(u*s,b)
     sg.landscape.push([x,z,1,scale])
    }
    box(7.73*s,40.91,3.01,2.67,.895)
    box(12.84*s,40.91,3.05,2.67,.895)
    box(6.24*s,37.17,1.28,1.11,3.53)
    for(const x of [4.899,2.738,1.92])box(x*s,34.686,.185,1.92,4.22)
  }
  for(const s of [-1,1])box(4.168*s,27.305,1.921,3.219,1.79)
  box(0,24.884,1.61,1.585,1.704)
  box(0,21.59,7.463,1.18,1.173)
  box(0,.32,19.56,41.84,22.8)
  box(0,-.43,8.59,8.63,30.9,20)
  box(0,-30.39,24.23,15.66,6.91)
  for(const s of [-1,1]){
   for(const b of [-18.28,19.32]){
    box(8.32*s,b,10.32,10.88,21.3)
    box(8.32*s,b,6.42,6.39,25.65,21)
   }
   box(11.904*s,30,1.4,13.11,3.81)
   box(8.76*s,27.05,6.965,5.197,4)
   box(8.76*s,32.53,5.8,5.81,10)
   box(8.76*s,35.5,7.36,1.024,3.65)
   for(const x of [5.44,2.318])for(const b of [-2.34,2.39])box(s*x,b+34.6,.683,.683,5.38)
  }
  box(0,34.6,14.23,7.641,7.26,4.19)
  floor((u,b)=>{
   if(Math.abs(u)>15.54||Math.abs(b)>39)return
   if(b>21&&b<23.64&&Math.abs(u)<3.49)return .711-.124*Math.min(4,Math.max(0,Math.floor((b-21.99)/.326)))
   const step=Math.abs(34.6-b)
   if(Math.abs(u)<=6.045&&step<2.909)return .728
   if(Math.abs(u)<5.49&&step<4.24)return .18*Math.max(1,Math.min(4,Math.ceil((4.24-step)/.38)))
   return .141
  },52)
 }
 {
   const c=Math.cos(.968),s=Math.sin(.968)
   const {box,point,floor}=custom('Victoria Theatre and Concert Hall','victoria',[-3385-2.348*c,-1479+2.348*s,2,c,s],3100)
   for(const side of [-1,1]){
     box(18.91*side,-1.174,28.936,54.752,17.74)
     box(18.91*side,-.212,26.52,48.321,20.8,17.67)
     box(33.8*side,21.87,6.936,8.64,17.79)
     box(33.71*side,-16.98,6.849,13.008,17.79)
     box(3.621*side,21.97,2.239,8.672,6.1)
     box(21.274*side,29.642,15.419,7.176,18.321,5.604)
     box(21.274*side,31.379,15.012,1.096,5.823)
     for(const sx of [-1,1]){
       box(21.274*side+sx*7.185,27.011,1.784,1.749,5.704)
       box(21.274*side+sx*7.185,32.311,1.784,1.749,5.704)
     }
     for(let j=0;j<11;j++)box(3.397*side,-28.005+4.51*j,.641,.628,5.86)
   }
   box(-16.425,-13.391,22.119,19.53,26.99,17)
   box(0,21.809,9.444,8.692,40.99,5.371)
   box(0,21.809,8.2,7.989,47.1,40.87)
   box(0,21.809,6.028,6.025,52.56,47.01)
   box(0,-5.44,9.333,45.62,16.423,15.882)
   for(const b of [-20.21,-6.35,8.72])box(0,b,9.443,3.164,7.931,6.036)
   box(.891,46.875,2.692,2.783,3.225)
   box(.891,46.875,1.224,1.224,5.66,3.221)
   floor((u,b)=>{
    if(Math.hypot(Math.max(0,Math.abs(u-1.951)-4.665),b-52.124)<2.867)return .604
    if(Math.hypot(Math.max(0,Math.abs(u-1.951)-6.049),b-52.124)<4.91)return .181
    if(Math.abs(u)<4.603&&b> -28.49&&b<29.98)return .12
    if(Math.abs(u)<14.47&&b>29.15&&b<43.086)return .128
    if(Math.abs(u)<14.842&&b>25.969&&b<39.67||Math.abs(u)<9.57&&b>38.98&&b<45.71)return .086
    if(Math.abs(Math.abs(u)-21.26)<7.709&&b>25.955&&b<33.013)return .191
   },66)
   plots.push((x,z)=>{
    if(Math.abs(x+3350)>94||Math.abs(z+1448)>107)return false
    const a=(x+3385)*c-(z+1479)*s+2.348,b=(x+3385)*s+(z+1479)*c
    return Math.abs(a)<40&&b>-30&&b<43||b>39&&b<94&&Math.abs(a)<30
   })
   for(const side of [-1,1])for(const [u,b,k] of [[34.57,46.821,1.29],[37.991,64.207,1.5],[36.971,85.47,1.45]]){
     const [x,z]=point(side*u,b)
     if(!sg.inside(x,z)&&sg.land(x,z)>0)sg.landscape.push([x,z,1,k])
   }
 }
 gallerySite(sg,custom,plots)
 iconicSites(sg,custom,plots,remove)
 bussorah(sg,outdoor,plots)
 palawanBeach(sg,plots,custom)
 for(const [index,features] of sg.walls){
   if(features.some(f=>drop.has(f)))sg.walls.set(index,features.filter(f=>!drop.has(f)))
 }
 sg.heritageY=(x,z,limit)=>{for(const f of paving){const h=f(x,z,limit);if(h!=null)return h}}
 return sites
}

