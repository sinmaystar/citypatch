import {contains,closest} from '../../../src/engine/survey/data.js'
import {face,position} from '../heritage/layout.js'
import {installCoachStop} from './coach-stop.js'
import {installCourt} from './court.js'
import {northPromenade,onPromenade,walkLevel} from './northWalk.js'
import {installHotel} from './hotel-floor.js'
import {installStores} from './retail.js'
import {installRoofs} from './roofs.js'
import {commercial,fitCommercial} from './north-blocks.js'
import {installLookout} from './lookout.js'

const {PI,abs,max,min}=Math
const key=(x,z)=>x+z*65536
// NW bounds identify each original in the bundled survey. The corner
// department store, hotel and post office have their own diagonal axes.
const lots=new Map([
 ...commercial,
 [-27.125,33.375,'kaiyuan',26,12,68,3*PI/4],
 [-30.75,163.75,'fuhao',22.5],
 [-133,177,'waimao',16.6],
 [-32.25,237.375,'haida',22.5],
 [-210.125,36.375,'hotel',26.45,-129.375,71.1875,Math.atan2(-17.125,-18.25)],
 [-8.5,-121.25,'post',21.25,17.25,-72.5,PI/4],
 [-19.5,-138.375,'north',17.9],
 [-174.875,-275.25,'seasons',17.25],
 [-118.375,-173.5,'ticket',4.82],
 [-122.875,-161.5,'bakehouse',6.46],
 [-138,-151.75,'rooms',19.22],
 [42.5,-52.25,'east',16.4],
 [-325.5,-130.25,'wenbao',16.5],
 [-215.25,-109.375,'dumplings',15.2],
 [-150,-99.5,'cafe',6.6],
 [-149.875,-107.5,'tea',5.1],
 [-122.875,-99.5,'juice',4.6],
 [-191.125,192.75,'coachOffice',7.08],
 [-180.75,193,'coachStore',3.9],
 [-371.375,-40.125,'arcade',6.1],
 [-324.875,-82.25,'kiosk',4.5],[-189.5,-26.25,'kiosk',4.5],
 [-237,-22.375,'kiosk',4.3],[-187.125,-64,'ginwa',4.3],
 // Intersecting roof, corner lanterns and the central diamond skylight.
 [-230.5,-68.75,'lightwell',1.15],[-228.5,-66.75,'terrace',1.3],
 [-228.125,-49.75,'lantern',2.95],[-228.125,-66.375,'lantern',2.95],
 [-211.5,-49.75,'lantern',2.95],[-211.5,-66.375,'lantern',2.95],
 [-226,-64.25,'diamond',4.6]
].map(([west,north,...spec])=>[key(west,north),spec]))

export function claimsZhonglou(f){
 return f.left>=-372&&f.right<115&&f.top>=-391&&f.bottom<359&&lots.has(key(f.left,f.top))
}

function rect(data,frame,x,z,w,d,h,bottom=0){
 const a=w/2,b=d/2
 return data.obstacle([...position(frame,x-a,z-b),...position(frame,x+a,z-b),
  ...position(frame,x+a,z+b),...position(frame,x-a,z+b)],frame.site.y,h,bottom)
}

export const gallery=5.55
export const stairStart=18,stairEnd=29.25
export const porticoBays=[40.76,45.93,51.1,56.27]
export const porticoLine=.862
export const forecourt={left:-25.5,right:9.2,end:26.8}
export const floorAt=v=>max(0,-v-2)*.044

export function rise(v){
 const low=floorAt(-stairStart)
 return low+(gallery-low)*(v-stairStart)/(stairEnd-stairStart)
}

function mall(data,site,trees){
 const frame=face(site,0)
 const block=(...args)=>rect(data,frame,...args)
 const {f,y,h}=site
 const paving=site.paving=(u,v)=>{
  const ground=data.grade(...position(frame,u,v))+.118
  const blend=min(1,max(0,abs(u)-16)*.26+max(0,v)*.135)
  return (ground-y)*blend
 }
 // Projected from the hotel across the circle, all four tree seats
 // fall along the same line parallel to the diagonal shopfront.
 site.seats=[]
 for(let i=0;i<4;i++){
  const u=-18.17+i*6.84,v=20.33
  const base=paving(u,v),height=base+.673
  const [x,z]=position(frame,u,v)
  site.seats.push({u,v,base})
  block(u,v,3.38,2.32,height,base-.061)
  block(u,v+1.393,3.38,.466,base+.456,base)
  trees.push({x,z,y:y+height,kind:'plane',h:4.73+.14*(i%3),width:1.49})
 }
 site.pots=[]
 for(const dir of [-1,1]){
  for(const [x,v,w,depth] of [[9.88,6.96,4.32,1.59],[16.1,6.98,2.48,1.42],[37,7.33,3.37,1.66]]){
   const u=x*dir,base=paving(u,v)
   const height=base+.67
   site.pots.push({u,v,w,depth,height})
   block(u,v,w,depth,height)
   for(const offset of [-.31,0,.31]){
    const [x,z]=position(frame,u+w*offset,v)
    const taller=abs(u)>30&&offset===0
    trees.push({x,z,y:y+height,kind:taller?'scholar':'shrub',h:taller?6.77:.84+.38*offset})
   }
  }
 }
 // Keep the surveyed services wing, opening a double-height entrance hall
 // in the long diagonal. Its outer wall bows out on either side.
 const front=[]
 for(const dir of [-1,1]){
  const start=front.length
  for(let i=-8;i<=8;i++){
   const a=i*.145
   front.push(...position(frame,dir*26+14*Math.sin(a),-7.62+14*Math.cos(a)))
  }
  data.obstacle([...front.slice(start),...position(frame,dir*26+12.84,-2),...position(frame,dir*26-12.84,-2)],y,12.6)
 }
 front.push(...position(frame,57.5,-2))
 site.shell=[...f.pts.slice(0,58),...front]
 const lookout=installLookout(data,frame,block,gallery)
 data.obstacle([...front,...position(frame,57.5,-2.1),...position(frame,-39,-2.1)],y,h,12.6)
 block(0,-19.5,40,35,h,12.6)
 data.obstacle([...f.pts.slice(0,58),...position(frame,-20,-2),
  ...position(frame,-20,-37),...position(frame,20,-37),
  ...site.well.flat(),...position(frame,20,-2),...position(frame,57.5,-2)],y,h)
 for(const dir of [-1,1]){
  block(dir*11.85,-1.84,16.3,.82,12.6)
  for(const x of [6.75,13.4])block(dir*x,2,.92,.92,8.5)
  block(dir*13.25,-18.625,.14,21.25,gallery+1.04,gallery)
  block(dir*16.625,-18.625,6.75,21.25,gallery,gallery-.36)
  for(const z of [-12,-23,-32])block(dir*13.8,z,.8,.8,12.6)
  block(dir*8.8,-29.25,9,.15,gallery+1.04,gallery)
  block(dir*3.78,-23.625,.27,11.25,gallery+1).roofY=railHeight
  block(dir*3.78,-17.9,.36,.42,1.6)
 }
 block(0,-23.625,.4,11.25,gallery+1).roofY=railHeight
 block(0,-33.4,40,7.2,gallery,gallery-.36)
 block(0,-29.32,7.4,.14,gallery-.36)
 block(0,-5,40,6,gallery,gallery-.36)
 block(0,-2.12,7.4,.14,12.6,gallery)
 block(0,-8,26.5,.16,gallery+1.04,gallery)
 block(0,1.82,31,8.32,10.55,8.41)
 for(const u of porticoBays)block(u,porticoLine,.859,.859,10.85)
 block(48.11,-.21,18.8,3.73,5.39,4.43)
 block(48.11,-.35,18.8,3.31,26,10.71)
 function railHeight(x,z){
  const v=frame.s*(x-site.x)-frame.c*(z-site.z)
  return y+rise(v)+1
 }
 const displays=site.displays=[]
 for(const dir of [-1,1]){
  for(const z of [-11.8,-18.4,-25.2]){
   displays.push([dir*9,z,3.45,1.75,1.08])
   displays.push([dir*18.05,z,2.2,4.25,1.22])
  }
  displays.push([dir*5.8,-6.1,1.1,1.1,1.92])
  for(const z of [-14,-24])displays.push([dir*17.75,z,2.4,4.5,1.25,gallery])
  displays.push([dir*8,-33.72,5.4,1.7,1.14,gallery])
 }
 for(const [x,z,w,d,top,base=floorAt(z)] of displays)block(x,z,w,d,base+top,base)
 const store=(x,z,upTo,ground)=>{
  const dx=x-site.x,dz=z-site.z
  const along=frame.c*dx+frame.s*dz,u=abs(along),v=frame.s*dx-frame.c*dz
  if(upTo>=y+gallery)ground=lookout.floor(along,v,upTo,ground)
  if(u<=40&&v<0){
   const terrace=along>=forecourt.left&&along<=forecourt.right&&-v<=forecourt.end
   if(v>=-9.5||terrace)return max(ground,y+paving(along,-v))
  }
  if(u>20||v<0||v>37)return ground
  let top=0
  if(v>=stairStart&&v<=stairEnd&&u<3.78){
   top=rise(v)
  }else if(v>=stairEnd||v>2&&v<=8||v>8&&u>13.25)top=gallery
  return max(ground,y+floorAt(-v),y+top<=upTo?y+top:ground)
 }
 store.inside=lookout.inside
 store.paths=lookout.paths
 return store
}

function portico(data,site){
 const frame=face(site,0)
 rect(data,frame,0,2.65,22.3,5.51,5.22,4.71)
 const pts=site.f.pts
 const shopColumns=site.columns={}
 for(const edge of [19,20,24,25]){
  const [x,z,a,b]=pts.slice(edge*2,edge*2+4)
  const length=Math.hypot(a-x,b-z)
  const wall=face({x:(x+a)/2,y:site.y,z:(z+b)/2,angle:Math.atan2(b-z,a-x)},0)
  const row=shopColumns[edge]=[]
  for(let j=0;j<=3;j++){
   const u=length*(j/3-.5)+(j===0?.41:j===3?-.41:0)
   const w=j===1||j===2?.954:.84
   row.push([u,w])
   rect(data,wall,u,.416,w+.12,.856,5.55)
  }
 }
 const posts=site.posts=[]
 for(const dir of [-1,1]){
  rect(data,frame,dir*11.74,.67,1.3,1.49,6)
  const x=dir*3.39
  posts.push(x)
  rect(data,frame,x,2.97,.24,3.83,1.14)
 }
 // The red runner ends on the same sloping stone as the front doors.
 site.landing=v=>.017-v*.025
 return (x,z,ground)=>{
  const dx=x-site.x,dz=z-site.z
  const u=frame.c*dx+frame.s*dz,v=frame.c*dz-frame.s*dx
  if(abs(u)>6||v<0||v>5.6)return ground
  return max(ground,site.y+site.landing(v))
 }
}

export function installZhonglou(data){
 const tiles=new Map(),sites=[],trees=[]
 function anchor(site){
  const id=data.tile(site.x,site.z).id
  if(!tiles.has(id))tiles.set(id,[])
  tiles.get(id).push(site)
 }
 let store,porch,retail,foyer,coach
 for(const f of data.buildings){
  if(!claimsZhonglou(f))continue
  const [id,h,x=f.x,z=f.z,angle=0]=lots.get(key(f.left,f.top))
  const site={id,x,z,angle,f,h,y:data.land(x,z)+.13}
  site.tiledEaves=id==='arcade'||id==='kiosk'||id==='cafe'||id==='fuhao'
  if(id==='cafe')site.eaveBase=h-.96
  sites.push(f)
  anchor(site)
  if(id==='kaiyuan')store=mall(data,site,trees)
  else if(id==='seasons')retail=installStores(data,site)
  else if(id==='coachOffice')coach=installCoachStop(data,site,rect)
  else if(id==='hotel'){
   porch=portico(data,site)
   foyer=installHotel(data,site,rect)
  }else if(id==='arcade'){
   const body=[...f.pts.slice(0,22),-371.375,-26.75]
   site.f={...f,pts:body}
   data.obstacle(body,site.y,h)
   const m=face(site,0)
   rect(data,m,-368.5-x,-33.26-z,5.8,13.2,4.05,3.17)
   for(const px of [-370.5,-366.8])for(const pz of [-28.7,-35.8])rect(data,m,px-x,pz-z,.26,.26,3.72)
  }else{
   data.obstacle(f.pts,site.y,site.eaveBase??h)
   fitCommercial(data,site,rect)
   if(id==='post')for(const x of [-9.72,9.72])rect(data,face(site,0),x,1.74,.57,.57,1.35)
  }
  installRoofs(data,site,rect)
 }
 const court=installCourt(data,trees)
 anchor(court)
 anchor(northPromenade(data,trees))
 function reserve(x,z){
  if(onPromenade(x,z))return true
  if(x< -379||x>122||z< -395||z>362)return false
  if(x>=-336&&x<=-104&&z>=-90&&z<=-15&&x+z<=-167)return true
  if(x+z>=65&&x+z<134&&abs(z-x-56)<58)return true
  if(x+z>41&&x+z<67&&z-x>19&&z-x<70)return true
  for(const f of sites){
   if(x<f.left-4||x>f.right+4||z<f.top-4||z>f.bottom+4)continue
   if(contains(f,x,z)||closest(f,x,z,16,true))return true
  }
  return false
 }
 return data.zhonglou={tiles,trees,reserve,land:court.land,retail,foyer,coach,
 paths:[...coach?.paths??[],...foyer?.paths??[],...retail?.paths??[],...store?.paths??[]],
 inside(p){return !!(store?.inside(p)||retail?.inside(p)||foyer?.inside(p)||coach?.inside(p))},
 surface(x,z,upTo,y){
  if(coach&&x> -192&&x< -180&&z>187&&z<200)y=coach.surface(x,z,upTo,y)
  if(x> -114&&x< -103&&z> -213&&z< -173){
   const room=retail?.room(x,z)
   if(room&&room.y<=upTo)return max(y,room.y)
  }
  if(onPromenade(x,z)){
   const path=walkLevel(data,x,z)
   return path<=upTo?max(y,path):y
  }
  if(x>=-336&&x<=-104&&z>=-88&&z<=-16)return court.surface(x,z,y)
  if(x>=-179&&x<=-110&&z>=38&&z<=96&&foyer)y=foyer.surface(x,z,upTo,y)
  if(x>=-136&&x<=-119&&z>=61&&z<=77&&porch)return porch(x,z,y)
  if(x>=-30&&x<=68&&z>=30&&z<=136&&store)return store(x,z,upTo,y)
  return y
 }}
}
