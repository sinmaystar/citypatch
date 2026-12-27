import {driverOutfit} from '../plugins/driving/rig/driver.js'
// Convert the actual posed game meshes into a small intermediate for
// Cycles inspection. No alternate high-resolution doubles are used.
import {mkdirSync,writeFileSync as write} from 'node:fs'
import {gzipSync} from 'node:zlib'
import * as T from 'three'
import {makeActor} from '../src/models/actors/actors.js'
import {carSpec,driverRig} from '../src/models/vehicles/fleet/cars.js'
import {doorCrossing} from '../plugins/driving/rig/door.js'
import {mountedActor} from './support/mounts.mjs'
const dest='test/output/sg-cars/Profiles/'
mkdirSync(dest,{recursive:true})
const v=()=>new T.Vector3()
const world=new T.Group(),pos=v(),normal=v(),temp=v(),N=new T.Matrix3(),M=new T.Matrix4()
const round=x=>Math.round(1e6*x)/1e6
const pack=(data,a)=>data.push(round(a.x),round(-a.z),round(a.y))
function mesh(o){
 const g=o.geometry,{position,finish,swatch,comb,color}=g.attributes
 o.skeleton?.update()
 const parts=o.skeleton?.bones.map((b,i)=>new T.Matrix4().multiplyMatrices(b.matrixWorld,o.skeleton.boneInverses[i]))
 const V=[],C=[],jaw=[],normals=[],focus=[],indices=Array.from(g.index.array)
 for(let j=0;j<position.count;j++){
    o.getVertexPosition(j,pos).applyMatrix4(o.matrixWorld)
    pack(V,pos)
    if(parts){
       M.elements.fill(0)
       for(let c=0;c<4;c++){
          const w=g.attributes.skinWeight.getComponent(j,c)
          if(!w)continue
          const matrix=parts[g.attributes.skinIndex.getComponent(j,c)]
          for(let i=0;i<16;i++)M.elements[i]+=w*matrix.elements[i]
       }
    }else M.copy(o.matrixWorld)
    normal.fromBufferAttribute(g.attributes.normal,j).applyNormalMatrix(N.getNormalMatrix(M))
    pack(normals,normal)
    let type=finish?.getX(j)||0
    if(swatch){
       const ink=swatch.getX(j),q=comb.getX(j)
       type=q<-.5&&q>-1.5&&ink===0?12:ink===2?10:ink===1?7:11
       const mx=position.getX(j)-comb.getY(j),my=position.getY(j)+.00087
       if(type===7)focus.push(round(.5+Math.atan2(position.getX(j),.015-position.getZ(j))/(2*Math.PI)),round(.5+position.getY(j)/.28),0)
       else focus.push(round(mx*100),round(my*100),0)
    }
    temp.fromBufferAttribute(color,j)
    if(type===10&&swatch){
       const {smoothstep:S,lerp:L}=T.MathUtils
       const t=comb.getY(j),z=position.getZ(j),y=position.getY(j),x=position.getX(j)
       const clipper=1-S(-z,.044,.078)
       const root=S(t,.526,.953),taper=S(t,.716,.987)
       const scalp=clipper*root,clip=S(t,.727,.941)*clipper
       const atTemple=S(Math.abs(x),.057,.073)*(1-S(y,-.004,.037))
       const fuzz=S(t,.789,.939)*(.268+.438*clipper)
       const scale=.89+.127*Math.cos(526*comb.getX(j)+3*t)
       const pigment=.127*scalp+.307*taper+.359*clip
       const roots=(c,s,r)=>L(L(L(c*scale,s,pigment),s,.273*atTemple),r,fuzz)
       temp.set(roots(temp.x,.253,.284),roots(temp.y,.131,.129),roots(temp.z,.069,.061))
    }
    C.push(round(temp.x),round(temp.y),round(temp.z))
    jaw.push(type)
 }
 return {name:o.name,V,C,normals,jaw,indices,focus}
}
function capture(id,hero,angle=0){
 const sections=[]
 world.updateMatrixWorld(true)
 hero.traverseVisible(o=>{if(o.isMesh)sections.push(mesh(o))})
 write(dest+id+'.gz',gzipSync(JSON.stringify({sections,angle}),{level:5}))
 console.log(id,angle.toFixed(3),sections.map(s=>s.V.length/3).join(' '))
}
function car(id,sign){
 const q=carSpec(id),car=new T.Group(),seat=new T.Group(),hero=makeActor()
 let hinge=0,j
 const {state:g,control,frame}=mountedActor(world,hero)
 world.add(car);car.add(seat)
 const drive=driverRig(seat,q)
 control.seat(seat,{...driverOutfit(seat.userData.rider),position:v(),speed:0,
   transition:doorCrossing(q,(angle,d=1,sample)=>{hinge=d*angle;j=sample})})
 function pose(f){
    drive(0,0,0,0,0,1/60)
    frame(f===0?0:1/60,11.354+f/60)
    return j
 }
 for(let i=0;i<37;i++)pose(i)
 if(sign>0){capture(id+'-drive',hero);capture(id+'-rim',hero)}
 control.unseat();g.p.set(sign*2.18,.049,0)
 let pick=0
 const keys=sign>0?[[.871,'release'],[.634,'pull'],[.442,'driver'],[.137,'latch']]:[[.474,'kerb'],[.351,'approach']]
 for(let i=37;pick<keys.length&&i<184;i++){
    const j=pose(i)
    if(!j||j.u>keys[pick][0])continue
    capture(id+'-'+keys[pick++][1],hero,hinge)
 }
 if(pick<keys.length)throw Error(id+' incomplete transfer')
 world.remove(car);world.remove(hero)
}
const ids=process.argv.slice(2)
for(const id of ids.includes('--walk')?[]:ids.length?ids:['altis','alphard','huracan'])for(const s of [1,-1])car(id,s)
if(!ids.length||ids.includes('--walk')){
 const hero=makeActor();world.add(hero)
 for(let i=0;i<200;i++){
    const speed=i<15?0:i<121?1.53:7.8
    hero.position.z-=speed/60
    hero.userData.pose({t:21+i/60,dt:1/60,casual:true,speed,moveZ:-speed,floorAt:()=>0})
    if([14,92,164].includes(i)){
       const z=hero.position.z;hero.position.z=0
       capture('walker-'+i,hero)
       hero.position.z=z
    }
 }
}
