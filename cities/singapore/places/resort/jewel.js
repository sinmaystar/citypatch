// Jewel has seven public levels, two below the surrounding terrain.
// The boundaries here are the very rings tessellated in Blender.
import * as T from 'three'
import {site,volumes,palette,geometry,trees,signs} from '../../art/sg-resort/jewel.js'
import {sections} from './model.js'
import {placeSurvey} from './garden.js'
import {jewelPlanting} from './canopy.js'
import {airSigns} from './jewel-signs.js'
import {jewelMaterials,rainCurtain} from './vortex.js'
import {b2SeatMaterial} from './b2-seats.js'
import {airside,surveyAirside} from './airside.js'
import {geometry as apron} from '../../art/sg-resort/airside.js'
import {prepareModel} from '../../map/model-load.js'
import {airportShell} from './airport-shell.js'
import {t} from '../messages.js'
import {airportAccess} from './forecourt.js'
import {parkStairs,parkHeight} from './canopy-park.js'
import {hedgeShoots} from '../parks/hedge-tips.js'
import {bowlVapour} from './foggy.js'
import {movingSteps} from './escalator.js'
import {installLinks} from './link.js'
import {concourse} from './concourse.js'

export const JEWEL=site
const {X,Z,yaw,slabs,staircases,rows}=site
const {cos,sin,sqrt,floor,ceil,abs,max,min,hypot}=Math
const c=cos(yaw),s=sin(yaw)
export const airportPoint=(x,z)=>[X+x*c-z*s,Z+x*s+z*c]
export const terminalPoint=(x,z)=>[(x-X)*c+(z-Z)*s,-(x-X)*s+(z-Z)*c]
const initialized=new WeakSet()
const finishes=new WeakMap()
export function airportFinish(sg){
 let finish=finishes.get(sg)
 if(!finish){
   finish={mats:{...jewelMaterials(sg),PebbleSeat:b2SeatMaterial(sg,yaw)},terminalSurfaces:[]}
   finishes.set(sg,finish)
 }
 return finish
}
const ceramicPanels=new WeakMap()
function panelCoordinates(geometry){
  let faceted=ceramicPanels.get(geometry)
  if(faceted)return faceted
  faceted=geometry.index?geometry.toNonIndexed():geometry
  // Preserve the actual triangular courses around the oculus. Each
  // panel gets three edge distances and one corner-independent seed.
  const n=faceted.getAttribute('position').count
  const edge=new Uint8Array(n*4)
  for(let i=0;i<n;i++){
    edge[4*i+i%3]=255
    edge[4*i+3]=Math.imul(Math.floor(i/3),1664525)>>>20
  }
  faceted.setAttribute('fritCorner',new T.BufferAttribute(edge,4,true))
  faceted.boundingBox=geometry.boundingBox
  faceted.boundingSphere=geometry.boundingSphere
  ceramicPanels.set(geometry,faceted)
  return faceted
}
function polygon(ring){
  // Index by height in the plan, keeping tests at most a few edges long.
  const table=new Map()
  let xMin=1e5,zMin=1e5,xMax=-1e5,zMax=-1e5
  for(let i=0;i<ring.length;i++){
     const [a,b]=ring[i],[u,v]=ring[(i+1)%ring.length]
     xMin=min(xMin,a);xMax=max(xMax,a);zMin=min(zMin,b);zMax=max(zMax,b)
     if(b===v)continue
     const k=(u-a)/(v-b),piece=[min(b,v),max(b,v),a-b*k,k]
     for(let j=floor(min(b,v));j<=floor(max(b,v));j++){
        let row=table.get(j)
        if(!row){row=[];table.set(j,row)}
        row.push(piece)
     }
  }
  return (x,z)=>{
    if(x<xMin||x>xMax||z<zMin||z>zMax)return false
    const row=table.get(floor(z))
    if(!row)return false
    let inside=false
    for(let i=0;i<row.length;i++){
      const q=row[i]
      if(z>=q[0]&&z<q[1]&&x<q[2]+q[3]*z)inside=!inside
    }
    return inside
  }
}
const surfaces=slabs.map(f=>{
 const hit=polygon(f.bounds),holes=f.holes.map(polygon)
 return {y:f.y,under:f.y-f.d,hit:(x,z)=>hit(x,z)&&!holes.some(h=>h(x,z))}
})
function roofAt(x,z){
  // The weir is offset 12 m from the centre of the outer support ring.
  // Interpolate in the same toroidal sections as the triangulated roof.
  const signed=q=>hypot(x/q[0],(z-q[2])/q[1])-1
  let low=0,hi=rows.length-1
  if(signed(rows[hi])>.005)return
  if(hypot(x,z)<5.431)return
  while(low+1<hi){
    const mid=(low+hi)>>1
    if(signed(rows[mid])<0)hi=mid
    else low=mid
  }
  const a=rows[low],b=rows[hi]
  const p=signed(a),q=signed(b)
  return a[3]+(b[3]-a[3])*min(1,max(0,p/(p-q)))
}
function treadAt(f,x,z){
  const [a,b,v,y0,y1,n,w]=f
  if(abs(z-v)>w*.5+.074||x<min(a,b)-.022||x>max(a,b)+.022)return null
  return y0+(y1-y0)*min(1,max(0,ceil(n*(x-a)/(b-a))/n))
}
const disk=(x,z)=>x*x/(103.993**2)+(z+12.36)**2/(78.177**2)<=1
const gateway=(x,z)=>abs(x)<9.15&&z<-84.617&&z>-135.11
const footprint=(x,z)=>disk(x,z)||gateway(x,z)
const inside=(X0,Z0)=>{
 if(X0<X-117||X0>X+118||Z0<Z-147||Z0>Z+80)return false
 return footprint((X0-X)*c+(Z0-Z)*s,-(X0-X)*s+(Z0-Z)*c)
}
function floorY(steps,X0,Z0,upTo=Infinity){
 const x=(X0-X)*c+(Z0-Z)*s,z=-(X0-X)*s+(Z0-Z)*c
 if(!footprint(x,z))return
 const r=hypot(x,z)
 if(gateway(x,z)&&z<-95.36&&upTo>=10.09){
   // The departures kerb continues over the Jewel passage. Match
   // its sloping road edge here as well as in the airport floor mesh.
   if(z<-125.853-.008131*(x+9.719)&&z>-132.219&&upTo>=10.21)return 10.213
   return
 }
 if(upTo>27.06){
   const roof=roofAt(x,z)
   if(roof!=null&&roof<=upTo)return roof
 }
 let high=r<=38?slabs[0].y:4.053
 if(gateway(x,z))high=4.18
 for(const q of surfaces)if(q.y<=upTo&&q.y>high&&q.hit(x,z))high=q.y
 for(const f of staircases){
    if(f[3]-.04>upTo||f[4]<high)continue
    const h=treadAt(f,x,z)
    if(h!=null&&h<=upTo)high=max(high,h)
 }
 const carriage=steps.shelf(x,z)
 if(carriage!=null&&carriage<=upTo)high=max(high,carriage)
 return high<27.18?high:(parkHeight(x,z,upTo)??high)
}
function ceilingY(steps,X0,Z0,y){
 const x=(X0-X)*c+(Z0-Z)*s,z=-(X0-X)*s+(Z0-Z)*c
 if(!footprint(x,z))return
 const roof=roofAt(x,z)
 let low=roof!=null&&roof-.214>y+.56?roof-.214:Infinity
 if(gateway(x,z)&&y<8.43)low=min(low,8.712)
 for(const q of surfaces)if(q.under>y+.61&&q.under<low&&q.hit(x,z))low=q.under
 for(const f of staircases){
   if(f[4]-.313<y+.61||f[3]>low+.58)continue
   const h=treadAt(f,x,z)
   if(h!=null&&h>y+.897)low=min(low,h-.311)
 }
 const carriage=steps.shelf(x,z)
 if(carriage!=null&&carriage>y+.897)low=min(low,carriage-.319)
 return low===Infinity?undefined:low
}
export function installAtrium(root,sg){
 if(initialized.has(sg))return
 initialized.add(sg)
 sg.inJewel=inside
 const steps=sg.jewelSteps=movingSteps(site)
 sg.jewelFloor=floorY.bind(null,steps)
 sg.jewelCeiling=ceilingY.bind(null,steps)
 sg.canopyStairs=parkStairs(terminalPoint)
 airportAccess(sg)
 installLinks(sg)
 // These three mapped tenant polygons are inside the mall. Extruding
 // them as free-standing buildings puts rooftop equipment through L2.
 // The two round service buildings retain their mapped centre and roof.
 placeSurvey(root,sg,f=>f.name==='Jewel Changi Airport'||f.name==='Changi Airport Terminal 1'||
   (site.hotelKeys&&(abs(f.x-11787.05)<.15&&abs(f.z+9244.675)<.15||
                      abs(f.x-11832.75)<.15&&abs(f.z+9358.)<.15))||
   (f.name==='Samsonite'&&abs(f.x-11944.719)<.17&&abs(f.z+9372.156)<.17)||
   (f.name==='FairPrice'&&abs(f.x-11924.04)<.17&&abs(f.z+9446.118)<.17)||
   (f.name==='The Coffee Bean & Tea Leaf'&&abs(f.x-12036.089)<.17&&abs(f.z+9430.589)<.17)||
   (abs(f.x-11985.547)<.15&&abs(f.z+9310.281)<.15)||
   (abs(f.x-11915.766)<.15&&abs(f.z+9340.586)<.15),870,[])
 // Both the rendered shells and the collision are derived from the
 // same projected OSM rings, including passenger and rail openings.
 for(const f of sg.buildings){
   if(f.x<11000||f.x>12550||f.z> -6560||f.z< -10150)continue
   // T4 maps the upper storey separately and the 19.48 m projecting
   // eave as a roof. Both are already present in the terminal mesh.
   if(((f.flags&2)&&abs(f.x-11329.833)<1&&abs(f.z+6988.854)<1)||
      (f.type===5&&abs(f.x-11213.469)<1&&abs(f.z+7001.188)<1)||
      (f.type===5&&f.name==='Terminal 4 Pickup Point')){
      f.resortIcon=true
      continue
   }
   const id=abs(f.x-12087)<4&&abs(f.z+9742)<4?1:
     f.name==='Changi Airport Terminal 2'?2:f.name==='Changi Airport Terminal 3'?3:
     f.name==='Changi Airport Terminal 4'?4:0
   if(!id)continue
   const terminal=site.terminals?.[id-1]
   if(!terminal||terminal.n*2!==f.pts.length)continue
   f.resortIcon=true
   f.baseY=terminal.base
   f.h=terminal.height
   f.pts=new Float32Array(terminal.pts.flatMap(([x,z])=>airportPoint(x,z)))
 }
 for(const [bottom,top,ring] of volumes){
   const base=bottom-.005
   const f=sg.obstacle(ring.flatMap(([x,z])=>airportPoint(x,z)),base,top-base,.005)
   f.platform=true
 }
 for(const f of sg.ways){
   if(f.left>X+226||f.right<X-256||f.bottom<Z-149||f.top>Z+389||f.type<19)continue
   const [x,z]=terminalPoint(f.pts[0],f.pts[1])
   const [u,v]=terminalPoint(f.pts.at(-2),f.pts.at(-1))
   if(f.type===22){
     if(abs(z+14)<.73&&abs(abs(x)-101.6)<.86||abs(v+14)<.73&&abs(abs(u)-101.6)<.86){
        f.civic='Skytrain';f.civicY=()=>16.171
     }
   }else if(f.type===20&&f.flags&1){
     if(hypot(x-96.6,z-31.3)<.6||hypot(x+101.9,z-33.7)<.6){
       f.civic='Jewel';f.civicY=()=>10.10
     }
   }else if(footprint(x,z)&&footprint(u,v))f.civic='Jewel'
 }
}
export function jewel(root,sg,stream,radius){
 installAtrium(root,sg)
 surveyAirside(root,sg)
 if(!stream)return buildAirport(root,sg)
 let update,shell
 stream.add((p,approaching)=>hypot(p.x-X,p.z-Z)<radius+(approaching?3400:600),async()=>{
   await Promise.all([prepareModel(geometry),prepareModel(apron)])
   if(shell){
     root.remove(shell)
     shell.geometry.dispose()
     shell.material.dispose()
     shell=null
   }
   update=buildAirport(root,sg)
   // Skytrain and the moving steps keep these meshes for the life of the city.
   return {bytes:0}
 },()=>t('airport.retry'))
 return (d,t,p)=>{
   if(update)return update(d,t,p)
   if(!shell)root.add(shell=airportShell())
 }
}
function buildAirport(root,sg){
 const all=sections(root,sg,geometry,palette)
 const finish=airportFinish(sg),{mats,terminalSurfaces}=finish
 const local=new T.Vector3(),vault=[]
 for(const m of root.children){
   // T4 is more than 2 km south of the centre of the airport. Individual
   // terminal envelopes use their own bounds while the core fades first.
   if(/^(Jewel|Roof|Cladding|Viaduct) \/ /.test(m.name)&&!all.some(q=>q.mesh===m))
      all.push({mesh:m,span:3300})
   if(['Terminal / wayfinding and soffits','Cladding / terminal hall glazing',
       'Terminal / landside transfer halls'].includes(m.name))terminalSurfaces.push(m)
   const group=m.name.split(' / ')[0]
   const t=m.name.endsWith('guard glass')?'Guard':group==='Water'?m.name.slice(8):
     m.name==='Jewel / B2 polished pebble seats'?'PebbleSeat':group
   m.material=t==='Land'?mats.Glass:mats[t]||mats.Jewel
   if(t==='Roof')m.geometry=panelCoordinates(m.geometry)
   if(t==='acrylic column'){
      // The sleeve faces inward. Draw the far wall before the jet writes
      // depth, otherwise tables behind it show through the spray in a
      // rectangular gap. The near wall stays in front of the droplets.
      const farWall=new T.Mesh(m.geometry,mats['acrylic interior'])
      farWall.name='Rain Vortex / inner return wall'
      farWall.renderOrder=4.5
      m.add(farWall)
   }
   if(m.material.transparent){
      m.renderOrder=t==='Guard'?9:t==='free fall'?5:t==='acrylic column'?7:t==='Aperture'?2:3
      if(t==='Roof'||t==='Cladding')vault.push(m)
      m.castShadow=false
   }
 }
 finish.openPlatforms?.()
 for(const part of all){
    const {mesh}=part
    part.terminal=/^(Apron|Lamps) \/ T[1-4] /.test(mesh.name)||mesh.name.startsWith('Terminal / ')
    part.park=/^(Hedge|Jewel \/ (circular canopy lookout|lacquered balusters))/.test(mesh.name)
    // From L1 and above, the overhead plate screens these B1 and
    // B2 fittings. Keep them live beside the waterfall and escalator
    // floor cuts, where oblique sightlines can reach the lower gallery.
    part.dining=/^(Stores \/ chairs and bistro tables|Jewel \/ (plates,|B2 ))/.test(mesh.name)
    if(mesh.name==='Stores / baffle soffit'){
       // The same packed mesh ends with the L2 link ceiling. Above B1
       // discard only the lower dining-room rings. Leave the battens,
       // light channels and shelf exposed on both public approaches.
       const {index,attributes}=mesh.geometry
       let i=0
       while(i<index.count&&attributes.position.getY(index.getX(i))<7)i+=3
       part.linkStart=i
    }
    if(part.terminal||part.park)part.area=mesh.geometry.boundingBox
 }
 const cuts=hedgeShoots(root,sg)
 const rain=rainCurtain(root,sg)
 const chain=sg.jewelSteps.install(root,root.children.find(m=>m.name.startsWith('Tread / ')))
 const field=bowlVapour(root,sg)
 const signsGroup=airSigns(root,signs)
 const hall=concourse(root,sg,mats)
 const foliage=jewelPlanting(root,sg,trees)
 const aprons=airside(root,sg)
 return (d,t,p)=>{
   local.set((p.x-X)*c+(p.z-Z)*s,p.y,-(p.x-X)*s+(p.z-Z)*c)
   for(const m of vault)m.renderOrder=d<112&&p.y<39.7?0:10
   const core=local.y<31.7&&local.x**2/5184+(local.z+9.2)**2/2916<1
   const opening=local.x**2+local.z**2<18.9**2||
                 (local.y<8.16&&Math.abs(local.x-7.1)<9.4&&Math.abs(local.z+24.86)<16.2)
   const closed=p.y>3.96&&(!opening||local.y>21.7)
   for(const {mesh,span,area,terminal,park,dining,linkStart} of all){
      if(linkStart){
         const first=closed?linkStart:0,geometry=mesh.geometry
         if(geometry.drawRange.start!==first)geometry.setDrawRange(first,geometry.index.count-first)
      }
      if((park&&p.y<20.2&&d<87.76)||(terminal&&core)||
          (dining&&closed)||
          (mesh.name==='Jewel / pressure plates'&&p.y<30.7&&d<87.81)){
         mesh.visible=false
         continue
      }
      mesh.visible=(area?area.distanceToPoint(local):d)<span+(mesh.visible?16:0)
   }
   aprons(local,t,d)
   hall(local,t)
   foliage(local,d)
   chain(local,t)
   field(local)
   cuts(local)
   if(signsGroup)signsGroup.visible=d<3128
   rain(d,t,p)
 }
}


