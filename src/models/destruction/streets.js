import {Group,Vector3} from 'three'
import {blastScale} from '../../engine/damage.js'
import {key} from '../../engine/survey/data.js'
import {closestBoxPoint} from '../../engine/destruction/solids.js'
import {advanceStreetFall,streetFall,streetSettlement,streetSolids} from '../../engine/destruction/street-parts.js'
import {CityKit} from '../structures/kit.js'

const durability={lamp:68,sign:36,signal:112,rail:94}
const tileFixtures=Symbol('street fixtures')
const scrapeMomentum=5000,toppleMomentum=9500

function clipSlab(center,axis,lo,hi,range){
  if(Math.abs(axis)<1e-8)return center>=lo&&center<=hi
  let t0=(lo-center)/axis,t1=(hi-center)/axis
  if(t0>t1)[t0,t1]=[t1,t0]
  range[0]=Math.max(range[0],t0)
  range[1]=Math.min(range[1],t1)
  return range[0]<=range[1]
}

function ramContact(part,origin,c,s,sign,hw,minA,maxA,minY,maxY){
  const {center,axes}=part
  const extY=Math.abs(axes[0].y)+Math.abs(axes[1].y)+Math.abs(axes[2].y)
  if(center.y+extY<minY||center.y-extY>maxY)return
  let major=0
  for(let i=1;i<3;i++)if(axes[i].lengthSq()>axes[major].lengthSq())major=i
  const longest=axes[major]
  const uOf=(x,z)=>c*x+s*z
  const aOf=(x,z)=>(x*s-z*c)*sign
  let pu=0,pa=0,py=0
  for(let i=0;i<3;i++){
    if(i===major)continue
    const ax=axes[i]
    pu+=Math.abs(uOf(ax.x,ax.z))
    pa+=Math.abs(aOf(ax.x,ax.z))
    py+=Math.abs(ax.y)
  }
  const dx=center.x-origin.x,dz=center.z-origin.z
  const range=[-1,1]
  if(!clipSlab(uOf(dx,dz),uOf(longest.x,longest.z),-hw-pu,hw+pu,range))return
  if(!clipSlab(aOf(dx,dz),aOf(longest.x,longest.z),minA-pa,maxA+pa,range))return
  if(!clipSlab(center.y,longest.y,minY-py,maxY+py,range))return
  const t=Math.max(range[0],Math.min(range[1],0))
  const hit=center.clone().addScaledVector(longest,t)
  hit.y=Math.max(minY+.05,Math.min(maxY-.05,hit.y))
  return hit
}

function keyOf(tile,kind,x,y,z){
 return `${tile.id}:${kind}:${Math.round(x*128)},${Math.round(y*128)},${Math.round(z*128)}`
}

function fixtureAt(tile,{kind,x,y,z,parts,draw,height,heel,normal,onBreak,show=true},layer){
 const id=keyOf(tile,kind,x,y,z)
 return {id,kind,origin:new Vector3(x,y,z),parts,draw,height,heel,normal,onBreak,show,layer}
}

// A way belongs to its centroid tile. Look up long bridges by the line
// bins at the impact as well as the tiles that own nearby point features.
function unmountedFixtures(data,mounted,position,radius,visit){
 if(!data?.destructionStreetFixtures)return
 const {x,z}=position
 const reach=radius+48,tiles=new Map()
 const add=(i,j)=>{
   const id=key(i,j)
   if(mounted.has(id)||tiles.has(id))return
   const tile=data.blocks.get(id)??data.destructionStreetTile?.(i*256,j*256)
   if(tile)tiles.set(id,tile)
 }
 for(let i=Math.floor((x-reach)/64);i<=Math.floor((x+reach)/64);i++){
   for(let j=Math.floor((z-reach)/64);j<=Math.floor((z+reach)/64);j++){
     add(Math.floor(i/4),Math.floor(j/4))
     for(const f of data.lines.get(key(i,j))??[])add(Math.floor(f.x/256),Math.floor(f.z/256))
   }
 }
 const near=(a,b,height)=>(a-x)**2+(b-z)**2<=(radius+height)**2
 for(const tile of tiles.values()){
   const seen=new Set()
   data.destructionStreetFixtures(tile,{near,add(spec){
     if(!near(spec.x,spec.z,spec.height))return
     const fixture=fixtureAt(tile,spec)
     if(seen.has(fixture.id))return
     seen.add(fixture.id)
     visit(fixture)
   }})
 }
}

export function streetFixtureLayer(root,tile,name,cast=false,supplement){
 const layer={id:tile.id,name,cast,supplement,fixtures:new Map(),group:new Group(),batch:null,
   left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity}
 layer.group.name=name
 return {
   add(spec){
     const fixture=fixtureAt(tile,spec,layer)
     if(layer.fixtures.has(fixture.id))return
     layer.fixtures.set(fixture.id,fixture)
     const {x,z,height}=spec
     layer.left=Math.min(layer.left,x-height);layer.right=Math.max(layer.right,x+height)
     layer.top=Math.min(layer.top,z-height);layer.bottom=Math.max(layer.bottom,z+height)
   },
   finish(){
     if(!layer.fixtures.size)return
     root.userData[tileFixtures]=layer
     root.add(layer.group)
   }
 }
}

function release(object){
 if(!object)return
 object.removeFromParent()
 object.traverse(child=>child.geometry?.dispose())
}

function placeVertices(kit,index,origin,position,turn){
 const v=new Vector3()
 for(let i=index;i<kit.p.length;i+=3){
   v.fromArray(kit.p,i).sub(origin)
   if(turn)v.applyQuaternion(turn).add(position)
   v.toArray(kit.p,i)
 }
}

function paint(layer,states,moving){
 const batch=new Group(),kit=new CityKit()
 const details=layer.supplement?.()
 for(const fixture of layer.fixtures.values()){
   const state=states.get(fixture.id)
   if(moving.has(state)||(!fixture.show&&!state?.pose))continue
   const first=kit.p.length
   fixture.draw(kit,state?.pose?undefined:details,!!state?.pose)
   if(state?.pose)placeVertices(kit,first,fixture.origin,state.pose.position,state.pose.turn)
 }
 kit.put(batch,layer.name,layer.cast)
 details?.put(batch)
 release(layer.batch)
 layer.batch=batch
 layer.group.add(batch)
}

export function streets({data,space,solids,emit}){
 const mounted=new Map()
 const live=new Map()
 const states=new Map()
 const moving=new Set()
 const grounded=new Set()
 const dirty=new Set()
 const surface=(x,z,upTo)=>space.map.surface(x,z,upTo)
 let lightVersion=0,downVersion=0,clock=0

 function placeMesh(fixture,state){
   if(!state.mesh){
     const kit=new CityKit()
     fixture.draw(kit,undefined,true)
     placeVertices(kit,0,fixture.origin)
     state.mesh=kit.put(fixture.layer.group,`Falling street ${fixture.kind}`,fixture.layer.cast)
   }
   state.mesh?.position.copy(state.pose.position)
   state.mesh?.quaternion.copy(state.pose.turn)
 }

 function register(fixture,pose,falling=false){
   fixture.pieces=streetSolids(fixture,pose,falling)
   solids.set(fixture,fixture.pieces)
 }

 function attach(root){
   const layer=root.userData[tileFixtures]
   if(!layer||mounted.get(layer.id)===layer)return
   mounted.set(layer.id,layer)
   let mountedDown=false
   for(const fixture of layer.fixtures.values()){
     const state=states.get(fixture.id)
     if(!fixture.show&&!state?.pose)continue
     live.set(fixture.id,fixture)
     if(state?.pose){
       if(fixture.kind==='lamp'||fixture.kind==='signal')mountedDown=true
       if(!moving.has(state)){
         const support=streetSettlement(fixture,state.pose,surface)
         if(support)state.pose.position.y-=support.gap
         grounded.add(fixture)
       }
     }
     register(fixture,state?.pose,moving.has(state))
     if(moving.has(state))placeMesh(fixture,state)
   }
   if(mountedDown)downVersion++
   paint(layer,states,moving)
 }

 function drop(root){
   const layer=root.userData[tileFixtures]
   if(!layer||mounted.get(layer.id)!==layer)return
   mounted.delete(layer.id)
   dirty.delete(layer)
   let droppedDown=false
   for(const fixture of layer.fixtures.values()){
     if(live.get(fixture.id)!==fixture)continue
     live.delete(fixture.id)
     grounded.delete(fixture)
     solids.set(fixture,[])
     const state=states.get(fixture.id)
     if(state?.pose&&(fixture.kind==='lamp'||fixture.kind==='signal'))droppedDown=true
     if(state?.mesh){
       release(state.mesh)
       state.mesh=undefined
     }
   }
   if(droppedDown)downVersion++
   release(layer.batch)
   layer.batch=null
 }

 function repaint(){
   for(const layer of dirty)paint(layer,states,moving)
   dirty.clear()
 }

 function strike(fixture,{kind,damage,force=0,position,direction}){
   if(kind==='melee'&&fixture.kind!=='sign')return false
   let state=states.get(fixture.id)
   if(state?.pose||!(damage>0))return false
   if(!state){
     state={damage:0}
     states.set(fixture.id,state)
   }
   state.damage+=damage
   if(state.damage<durability[fixture.kind])return false
   state.pose=streetFall(fixture,direction,force,surface)
   fixture.onBreak?.()
   const horiz=Math.hypot(direction?.x??0,direction?.z??0)
   state.fallX=horiz>1e-4?direction.x/horiz:1
   state.fallZ=horiz>1e-4?direction.z/horiz:0
   state.fixture=fixture
   moving.add(state)
   if(fixture.kind==='lamp')lightVersion++
   if(fixture.kind==='lamp'||fixture.kind==='signal')downVersion++
   emit(fixture.kind==='sign'?'metal':'creak',position,.7,direction)
   if(!fixture.layer)return true
   live.set(fixture.id,fixture)
   placeMesh(fixture,state)
   register(fixture,state.pose,true)
   dirty.add(fixture.layer)
   return true
 }

 function impact(event){
   const {owner,position,direction}=event
   if(!owner||live.get(owner.id)!==owner)return false
   emit('metal',position,.42,direction)
   strike(owner,event)
   repaint()
   return true
 }

 // Exclude the target surface itself from the cover ray.
 function traceBeforeContact(origin,direction,distance){
   const before=Math.max(0,distance-.023)
   const hit=space.trace(origin,direction,before)
   return hit>=before-.002?distance:hit
 }

 function explode({position,radius,damage,force=0}){
   const eligible=[]
   const near=new Vector3()
   function consider(fixture){
     const {id,origin,height}=fixture
     if(states.get(id)?.pose||origin.distanceToSquared(position)>(radius+height)**2)return
     let nearest=radius*radius,point,scale
     for(const piece of fixture.pieces??streetSolids(fixture)){
       closestBoxPoint(position,piece,near)
       const d=near.distanceToSquared(position)
       if(d>=nearest)continue
       const exposure=blastScale(traceBeforeContact,position,near,radius)
       if(!exposure)continue
       point=near.clone();scale=exposure;nearest=d
     }
     if(!point)return
     const direction=point.clone().sub(position)
     if(direction.lengthSq()<.0025)direction.subVectors(origin,position)
     eligible.push([fixture,{position:point,direction:direction.normalize(),damage:damage*scale,force:force*scale}])
   }
   const {x,z}=position
   for(const layer of mounted.values()){
     if(x<layer.left-radius||x>layer.right+radius||z<layer.top-radius||z>layer.bottom+radius)continue
     for(const fixture of layer.fixtures.values())consider(fixture)
   }
   unmountedFixtures(data,mounted,position,radius,consider)
   for(const [fixture,event] of eligible)strike(fixture,event)
   repaint()
 }

 function undercut(x,z,reach){
   for(const fixture of grounded){
     const {origin,height}=fixture
     if((x-origin.x)**2+(z-origin.z)**2>(reach+height)**2)continue
     const state=states.get(fixture.id)
     const support=streetSettlement(fixture,state.pose,surface)
     if(!support)continue
     grounded.delete(fixture)
     state.fixture=fixture
     state.pose=support.fall
     moving.add(state)
     dirty.add(fixture.layer)
     if(fixture.kind==='lamp'||fixture.kind==='signal')downVersion++
   }
 }

 function ram({position,yaw,width,length,height,speed,mass,dt,direction}){
   const velocity=Math.abs(speed)
   if(velocity<2.8||dt<=0||!mounted.size)return false
   const effectiveMass=Number.isFinite(mass)&&mass>0?mass:width*length*height*135
   const momentum=effectiveMass*velocity
   if(momentum<scrapeMomentum)return false
   const c=Math.cos(yaw),s=Math.sin(yaw),sign=Math.sign(speed)
   const hw=width*.5+.14,half=length*.5+.16,travel=velocity*dt
   const minA=-half-travel,maxA=half,minY=position.y+.06,maxY=position.y+height+.1
   const reach=Math.hypot(hw,half+travel)+1.5
   const push=direction??new Vector3(sign*s,0,-sign*c)
   const origin=new Vector3(),ray=new Vector3()
   let knocked=false
   for(const layer of mounted.values()){
     if(position.x<layer.left-reach||position.x>layer.right+reach||
       position.z<layer.top-reach||position.z>layer.bottom+reach)continue
     for(const fixture of layer.fixtures.values()){
       if(live.get(fixture.id)!==fixture)continue
       let state=states.get(fixture.id)
       if(state?.pose||state?.ramUntil>clock)continue
       if((fixture.origin.x-position.x)**2+(fixture.origin.z-position.z)**2>(reach+fixture.height)**2)continue
       let contact
       for(const part of fixture.parts){
         const point=ramContact(part,position,c,s,sign,hw,minA,maxA,minY,maxY)
         if(!point)continue
         origin.set(position.x,Math.max(position.y+.3,Math.min(position.y+height*.85,point.y)),position.z)
         ray.subVectors(point,origin)
         const span=ray.length()
         if(span>.05&&traceBeforeContact(origin,ray.multiplyScalar(1/span),span)<span-.023)continue
         contact=point
         break
       }
       if(!contact)continue
       if(!state){
         state={damage:0}
         states.set(fixture.id,state)
       }
       state.ramUntil=clock+.45
       if(momentum<toppleMomentum){
         emit('metal',contact,.35,push)
         state.damage=Math.min(durability[fixture.kind]-1,state.damage+6)
         continue
       }
       const impactDamage=(momentum-toppleMomentum)/170
       const force=Math.min(28,velocity*(effectiveMass>=10000?1.8:1.15))
       emit('metal',contact,Math.min(1.1,.45+velocity*.04),push)
       if(strike(fixture,{kind:'ram',damage:impactDamage,force,position:contact,direction:push}))knocked=true
     }
   }
   repaint()
   return knocked
 }

 function step(dt){
   clock+=dt
   for(const state of moving){
     const source=state.fixture
     const fixture=live.get(source.id)
     const settled=advanceStreetFall(source,state.pose,Math.min(dt,.045),surface)
     if(fixture){
       register(fixture,state.pose,!settled)
       if(!settled)placeMesh(fixture,state)
     }
     if(!settled)continue
     moving.delete(state)
     state.pose={position:state.pose.position,turn:state.pose.turn}
     state.fixture=undefined
     if(fixture){
       grounded.add(fixture)
       release(state.mesh)
       state.mesh=undefined
       dirty.add(fixture.layer)
       emit('metal',state.pose.position,fixture.kind==='sign'?.42:.9)
     }
   }
   repaint()
 }

 function downedBases(eye,radius){
   if(!eye||!live.size)return []
   const max2=radius*radius,list=[]
   for(const fixture of live.values()){
     if(fixture.kind!=='lamp'&&fixture.kind!=='signal')continue
     const state=states.get(fixture.id)
     if(!state?.pose)continue
     const {x,y,z}=fixture.origin
     if((x-eye.x)**2+(z-eye.z)**2>max2)continue
     list.push({id:fixture.id,kind:fixture.kind,x,y,z,fallX:state.fallX??1,fallZ:state.fallZ??0})
   }
   return list
 }

 return {
   attach,drop,impact,explode,ram,step,undercut,downedBases,
   isDown:(tile,kind,{x,y,z})=>!!states.get(keyOf(tile,kind,x,y,z))?.pose,
   get lightVersion(){return lightVersion},
   get downVersion(){return downVersion}
 }
}
