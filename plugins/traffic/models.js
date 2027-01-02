import {wear} from '../../src/gameplay/driving/damage.js'
import {t as msg} from './messages.js'
// Original vehicle bodies. All dimensions are metres. Local -Z is forward.
// Each family has a single instance batch per level of detail. A per-vertex
// pivot keeps wheels, steering and sliding doors in the same draw submission.
import * as T from 'three'
import {roadContacts} from '../../src/models/vehicles/fleet/contacts.js'
import {installWheel,taxiCabin,observationDeck} from './cabins.js'
import {busConsole,passengerMedia} from './displays.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {finish} from '../../src/models/vehicles/fleet/finish.js'
import {CityKit,rgb,tau,mix} from '../../src/models/structures/kit.js'
const {sin,cos,min,max,abs,hypot,sqrt,PI,floor}=Math
const coat=0xf7f8f9,glass=0x223537,chrome=0xb8bfc5,stop=0xc11017,head=0xe4faff,amber=0xd57718,
      stamp=0xffffff,black=0x10161b,rubber=0x1c2125,ivory=0xdce4e6,shade=0x353d40,slate=0x657679,
      pale=0xa0a8ad,asphalt=0x1d252a,lime=0x83b837
const surface=new Map([[coat,1],[glass,2],[chrome,3],[stop,4],[head,5],[amber,6],[stamp,7]])
const none=[0,0,0,0]
class Shell extends CityKit{
  constructor(detail){super();this.skin=[];this.pivots=[];this.pivot=none;this.high=detail}
  vertex(color,p,shade=1,u=0,v=0){
    const n=this.p.length/3
    this.p.push(p[0],p[1],p[2])
    const c=rgb(color)
    this.c.push(c.r*shade,c.g*shade,c.b*shade)
    this.skin.push(surface.get(color)||0,u,v)
    this.pivots.push(...this.pivot)
    return n
  }
  face(c,a,b,d,e,k=1){
    const n=this.vertex(c,a,k)
    this.vertex(c,b,k);this.vertex(c,d,k)
    this.ix.push(n,n+1,n+2)
    if(e){this.vertex(c,e,k);this.ix.push(n,n+2,n+3)}
  }
  // Four-corner label. The first two points are lower left/right.
  label(index,a,b,c,d){
    if(!this.high)return
    const n=this.vertex(stamp,a,1,.016,index+.053)
    this.vertex(stamp,b,1,.984,index+.053)
    this.vertex(stamp,c,1,.984,index+.947)
    this.vertex(stamp,d,1,.016,index+.947)
    this.ix.push(n,n+1,n+2,n,n+2,n+3)
  }
  // Smoothly connected longitudinal sections, ordered port to starboard.
  loft(colour,sections,closed=false){
    let previous
    for(const section of sections){
      const row=section.map((p,i)=>this.vertex(colour,p,p[3]??1))
      if(previous)for(let i=1;i<row.length;i++)this.ix.push(previous[i-1],row[i-1],row[i],previous[i-1],row[i],previous[i])
      previous=row
    }
    if(closed){
      const fill=(a,flip)=>{
       const centre=[0,(a[0][1]+a[a.length>>1][1])*.5,a[0][2]]
       for(let i=1;i<a.length;i++)this.face(colour,centre,flip?a[i]:a[i-1],flip?a[i-1]:a[i],null,.971)
       this.face(colour,a[0],centre,a.at(-1),null,.847)
      }
      fill(sections[0],false);fill(sections.at(-1),true)
    }
  }
  geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
    g.setAttribute('treatment',new T.Float32BufferAttribute(this.skin,3))
    g.setAttribute('pivot',new T.Float32BufferAttribute(this.pivots,4))
    g.setIndex(this.ix);g.computeVertexNormals()
    return g
  }
}

// A common low-profile taxi pod with a weather seal, stepped acrylic
// shell and passenger-door fleet markings. Preserve the garage mesh so
// ordinary traffic can use this same body without the taxi fittings.
function taxiPod(body,s,lod){
 const k=new Shell(lod>0),y=s.roofY,z=s.roofZ
 const shape=(a,b,w,h)=>[
    [-w,y-.014,z+a],[-w,y+.076,z+b],[-w*.926,y+h-.012,z+b],
    [-w*.788,y+h,z+b],[-w*.522,y+h+.004,z+b],[w*.522,y+h+.004,z+b],
    [w*.788,y+h,z+b],[w*.926,y+h-.012,z+b],[w,y+.076,z+b],[w,y-.014,z+a]]
 k.box(rubber,0,y-.017,z,.542,.087,.191)
 k.box(rubber,0,y+.012,z,.606,.056,.293)
 k.loft(0xd2e6df,[shape(-.133,-.117,.293,.162),shape(-.049,-.046,.303,.165),
                    shape(.049,.046,.303,.165),shape(.133,.117,.293,.162)],true)
 for(const a of [-1,1]){
   const x=.229*a,Z=z+a*.132
   k.face(black,[-x,y+.036,Z+.034*a],[x,y+.036,Z+.034*a],[x,y+.146,Z],[-x,y+.146,Z])
   k.label(2,[-x,y+.044,Z+.042*a],[x,y+.044,Z+.042*a],[x,y+.141,Z+a*.014],[-x,y+.141,Z+a*.014])
   if(!lod)continue
   const panel=(u,h,depth)=>[a*(s.doorX+depth),s.doorY+h,s.doorZ-a*u]
   k.face(0xe6f1ef,panel(-.346,-.099,0),panel(.346,-.099,0),panel(.346,.096,0),panel(-.346,.096,0))
   k.label(51,panel(-.331,-.082,.003),panel(.331,-.082,.003),panel(.331,.082,.003),panel(-.331,.082,.003))
   if(lod>1){
     k.box(black,a*.292,y+.069,z,.016,.043,.117)
     k.box(0x43b58a,a*.301,y+.073,z,.007,.024,.063)
     const B=(u,h)=>panel(u,h-.144,.005)
     k.face(0xffb82c,B(-.346,-.014),B(.346,-.014),B(.346,.014),B(-.346,.014))
   }
 }
 const pod=k.geometry()
 // Extra garage channels (door hinge, trim masks) stay neutral on the
 // independent roof fixture. Never mutate a body shared with the player.
 for(const [key,attr] of Object.entries(body.attributes))if(!pod.hasAttribute(key)){
    const values=new attr.array.constructor(pod.attributes.position.count*attr.itemSize)
    pod.setAttribute(key,new T.BufferAttribute(values,attr.itemSize,attr.normalized))
 }
 const merged=mergeGeometries([body,pod])
 merged.computeBoundingSphere()
 return merged
}

// One typographic atlas for all moving objects, including fictional
// registrations. Dynamic brake and indicator colour is evaluated per car.
function lettering(config){
 const prefix=config.platePrefix??'CP',signs=config.signRows??{}
 const canvas=document.createElement('canvas')
 canvas.width=384;canvas.height=64*64
 const ctx=canvas.getContext('2d')
 ctx.textBaseline='middle';ctx.textAlign='center'
 const print=(i,word,bg,ink,size=49)=>{
   const y=canvas.height-(i+1)*64
   if(bg){ctx.fillStyle=bg;ctx.fillRect(0,y,384,64)}
   ctx.fillStyle=ink;ctx.font='bold '+size+'px Arial, sans-serif'
   ctx.fillText(word,192,y+34,354)
 }
 print(2,msg('taxiLivery'),'#071e17','#a0ffc7',53)
 print(3,signs[3]??msg('cityLink'),'#101617','#ffaf38',52)
 print(4,msg('electricLivery'),'#93c63c','#f5f8e5',46)
 print(5,msg('taxiLivery'),null,'#f1faf8',49)
 print(6,signs[6]??msg('city'),'#151817','#ff9e2b',59)
 print(7,msg('entrance'),'#111919','#ddedea',45)
 print(8,msg('exitSign'),'#101617','#ffcf63',46)
 for(let i=0;i<11;i++){
   const number=prefix+String.fromCharCode(72+(i*3)%15)+String.fromCharCode(68+i)+' '+(1375+i*628)+String.fromCharCode(71+i)
   print(9+i,number,'#e7e7dc','#192027',55)
   print(20+i,number,'#e6bb41','#131e22',55)
 }
 // Printed livery and local service lettering. No operator or maker logos.
 print(38,signs[38]??msg('cityLinkAlt'),'#101517','#ffb249',50)
 // High-contrast access symbol on the front mask and accessible doors.
 ctx.save()
 ctx.translate(0,canvas.height-40*64);ctx.scale(6,1)
 ctx.fillStyle='#135493';ctx.fillRect(0,0,64,64)
 ctx.fillStyle='#fff';ctx.strokeStyle='#fff';ctx.lineWidth=4.3;ctx.lineCap='round'
 ctx.beginPath();ctx.arc(24,12,5.1,0,6.2832);ctx.fill()
 ctx.beginPath();ctx.arc(26,41,13.6,.024,4.36);ctx.stroke()
 ctx.beginPath();ctx.moveTo(24.9,19);ctx.lineTo(27.1,34);ctx.lineTo(41.1,34);ctx.lineTo(48.1,49.7);ctx.lineTo(53.1,47)
 ctx.moveTo(26,26.3);ctx.lineTo(37,26.3);ctx.stroke()
 ctx.restore()
 print(40,msg('islandLink'),null,'#1b3437',49)
 print(41,msg('electricLivery'),null,'#f2fbf3',51)
 print(42,msg('hybridLivery'),null,'#144449',51)
 print(43,msg('islandLinkAlt'),null,'#dce3df',43)
 print(44,'!',null,'#a72f2b',51)
 print(45,'60',null,'#292e34',52)
 print(46,msg('airportLink'),'#222d3a','#efeadc',46)
 print(47,msg('islandParcel'),'#ecf2ed','#204d6a',52)
 print(48,msg('coastLogistics'),'#e1e6e1','#166074',51)
 print(49,signs[49]??msg('marketLivery'),null,'#1c5b70',46)
 print(50,signs[50]??msg('localLivery'),null,'#1a3654',49)
 print(51,msg('cityCab'),null,'#12313a',51)
 print(52,msg('taxiWide'),null,'#eef4f8',57)
 print(53,signs[53]??msg('cityLivery'),null,'#f1f0e6',41)
 // Class-specific, invented display plates. Both faces share a row to
 // preserve the one 384×4096 traffic atlas even on lower-end hardware.
 const boards=config.specialPlates??Array.from({length:10},(_,i)=>prefix+' '+(2039+519*i)+String.fromCharCode(74+i))
 for(let i=0;i<boards.length;i++){
    const y=canvas.height-(55+i)*64
    for(let j=0;j<2;j++){
       ctx.fillStyle=j?'#e5b62f':'#dfe0d9';ctx.fillRect(192*j,y,192,64)
       ctx.fillStyle='#12181c';ctx.font='bold 47px Arial, sans-serif'
       ctx.fillText(boards[i],96+192*j,y+33,169)
    }
 }
 const map=new T.CanvasTexture(canvas)
 const shown=[]
 map.userData.board=(row,line)=>{
   if(!line||shown[row]===line.id)return
   const y=canvas.height-(32+row)*64
   shown[row]=line.id
   ctx.save()
   ctx.fillStyle='#101517';ctx.fillRect(0,y,384,64)
   ctx.fillStyle='#ffb249';ctx.font='bold 53px Arial, sans-serif'
   ctx.fillText(line.ref,53,y+34,91)
   ctx.textAlign='left';ctx.font='bold 35px Arial, sans-serif'
   ctx.fillText(line.display.toUpperCase(),109,y+33,264)
   ctx.fillStyle='rgba(22,19,13,.21)'
   for(let x=6;x<381;x+=4)ctx.fillRect(x,y,1,64)
   for(let j=3;j<62;j+=4)ctx.fillRect(0,y+j,384,1)
   ctx.restore();map.needsUpdate=true
 }
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
const tints=[0xd3d5d2,0x455664,0x36566f,0xb8bec0,0xecdccb,0xe9e6df,0x8b2c2a,0x6c8189,0x9b9d98,0x26333c,0x202933,0x405659,0xe5ebed]
const cabBlue=0x0079c2,cabYellow=0xedb317,busGreen=0x95c831
function fleetColor(v,vehicles){
 if(v.bodyPaint)return v.bodyPaint
 if(v.kind==='bus')return rgb(busGreen)
 if(v.kind==='truck'||v.kind==='van'||v.kind==='shuttle')return rgb([0xe8e9e6,0xe5ebe9,0xd6dcdd,0xe5e3df,0xb8c2c4,0xdfe4df,0x365f72][v.seed%7])
 if(v.kind==='taxi')return rgb([cabBlue,cabBlue,cabYellow,0x8b192a,cabBlue,0x293246,cabYellow,0x61707e][(v.seed>>>8)%8])
 // Keep a common neutral palette, but avoid identical demonstrator
 // finishes across a row of the same model. Assign just once, without
 // consuming a random sample from the route and driver simulation.
 let picked=rgb(v.model?.paint&&(v.seed>>>8)%5<2?v.model.paint:tints[v.seed%tints.length])
 const others=[]
 for(const car of vehicles){
   if(car===v||!car.bodyPaint||car.model!==v.model||car.p.distanceToSquared(v.p)>146**2)continue
   others.push(car.bodyPaint)
 }
 if(others.length){
   let best=-1
   for(let j=0;j<7;j++){
     const c=j?rgb(tints[((v.seed>>>4)+j*5)%tints.length]):picked
     let score=1
     for(const p of others){
       const dr=sqrt(p.r)-sqrt(c.r),dg=sqrt(p.g)-sqrt(c.g),db=sqrt(p.b)-sqrt(c.b)
       score=min(score,dr*dr+.7*dg*dg+.5*db*db)
     }
     if(score>best){best=score;picked=c}
     if(best>.091)break
   }
 }
 v.bodyPaint=picked
 return picked
}
// The closest coaches and rigid trucks use real openings in the
// bodyshell. Keep the shell and panes on one InstancedMesh, so there
// is just one set of transforms, paint colours and articulated parts.
function fleetGlass(lighting,atlas){
 const film=finish(lighting,atlas,null,true)
 const setup=film.onBeforeCompile
 film.customProgramCacheKey=()=>'fleet-window'
 film.onBeforeCompile=shader=>{
   setup(shader)
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       float incidence=abs(dot(normalize(vViewPosition),normal));
       diffuseColor.a=.551+.447*pow(1.-incidence,2.7);
       outgoingLight*=.847;
       #include <opaque_fragment>`)
 }
 return film
}
function splitWindows(body,geo){
 const {treatment}=body.attributes,indices=body.index.array
 const order=new Uint16Array(indices.length)
 let a=0,b=order.length
 for(let i=0;i<indices.length;i+=3){
   const pane=treatment.getX(indices[i])===2
   const offset=pane?(b-=3):a
   order[offset]=indices[i];order[offset+1]=indices[i+1];order[offset+2]=indices[i+2]
   if(!pane)a+=3
 }
 geo.setIndex(new T.BufferAttribute(order,1))
 geo.addGroup(0,a,0);geo.addGroup(a,order.length-a,1)
}
const viewOrientation=new T.Euler(0,0,0,'YXZ')
export function trafficModels(ctx,network,meshAssets,movingCapacity,title){
 const stage=new T.Group()
 ctx.stage.add(stage)
 const capacity=movingCapacity
 const {roadCar}=meshAssets,{geometry,lighting}=network.assets
 const uniforms=network.assets.weatherUniforms
 const atlas=lettering(ctx.config),material=finish(lighting,atlas),batches=new Map()
 const panes=fleetGlass(lighting,atlas)
 const shadow=roadContacts(stage,capacity,{roadY:network.roadY,land:ctx.terrain.land,weather:ctx.weather,uniforms})
 const m=new T.Matrix4(),q=new T.Quaternion(),scale=new T.Vector3(),position=new T.Vector3()
 const cabinBus=cabin(stage),cabinTaxi=taxiCabin(stage,meshAssets),upper=observationDeck(stage)
 installWheel(cabinBus)
 const media=passengerMedia(cabinBus,cabinTaxi,upper,network,title,ctx.config.signRows?.[6]??ctx.config.platePrefix??'CP')
 const create=(id,v,lod)=>{
   const {kind,model}=v,high=lod>0
   const base=model.category?roadCar(model,lod):geometry(model,lod)
   const body=kind==='taxi'?taxiPod(base,model,lod):base
   const geo=new T.BufferGeometry()
   for(const [key,attr] of Object.entries(body.attributes))geo.setAttribute(key,attr)
   geo.setIndex(body.index);geo.boundingSphere=body.boundingSphere
   const attr=(key,n)=>{
     const stream=new T.InstancedBufferAttribute(new Float32Array(capacity*n),n).setUsage(T.DynamicDrawUsage)
     geo.setAttribute(key,stream)
     return stream
   }
   const paint=attr('paint',4),drive=attr('drive',4),fleet=attr('fleet',2)
   const opened=lod===2&&model.pilot
   if(opened)splitWindows(body,geo)
   const mesh=new T.InstancedMesh(geo,opened?[material,panes]:material,capacity)
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.frustumCulled=false;mesh.receiveShadow=high;mesh.castShadow=high
   mesh.name=title+' • '+(model?.title||kind)+[' • road',' • moving',' • coachwork'][lod]
   mesh.count=0
   stage.add(mesh)
   const batch={mesh,paint,drive,fleet,springs:attr('springLoad',4)}
   batches.set(id,batch)
   return batch
 }
 function draw(vehicles,eye,time,viewer){
   for(const {mesh} of batches.values())mesh.count=0
   upper.visible=cabinBus.visible=cabinTaxi.visible=false
   const {yaw}=eye,FX=sin(yaw),FZ=-cos(yaw)
   const blink=time%1.029<.462?1:0
   const occupied=vehicles.reduce((m,v)=>v.service&&v.slot!==undefined?m|(1<<v.slot):m,0)
   let available=occupied
   for(const v of vehicles){
     const model=v.model
     if(!model)continue
     const p=v.p,d=(p.x-eye.x)**2+(p.y-eye.y)**2+(p.z-eye.z)**2
     viewOrientation.set(v.pitch,-v.yaw,v.roll,'YXZ')
     if(v===viewer){
       const interior=v.upper?upper:v.kind==='bus'?cabinBus:cabinTaxi
       if(v.kind==='taxi')cabinTaxi.userData.fit(v,fleetColor(v,vehicles))
       else if(!v.upper)cabinBus.userData.steer(v)
       interior.position.copy(p);interior.rotation.copy(viewOrientation);interior.visible=true
       continue
     }
     if(!viewer&&d>78**2&&(p.x-eye.x)*FX+(p.z-eye.z)*FZ< -29)continue
     const low=!ctx.stage.quality
     const lod=d<(low?69:118)**2?d<(low?19:39)**2?2:1:0
     const {kind}=v
     const id=(kind==='taxi'?'taxi':'vehicle')+'/'+model.id+'/'+lod
     const {mesh,paint,drive,fleet,springs}=batches.get(id)??create(id,{model,kind},lod)
     if(v.service){
       if(v.slot===undefined){
         for(let n=0;n<7;n++)if(!(available&(1<<n))){available|=1<<n;v.slot=n;break}
       }
       if(v.slot!==undefined)atlas.userData.board(v.slot,v.service.line)
     }
     const i=mesh.count++,colour=fleetColor(v,vehicles)
     paint.setXYZW(i,colour.r,colour.g,colour.b,wear(v))
     drive.setXYZW(i,v.spin,v.steer,v.backing>0?1.121:+v.brake,v.signal*blink)
     const plate=kind==='bus'?11+v.seed%3:kind==='taxi'?14+v.seed%3:
        kind==='truck'?17+v.seed%2:model.category?v.seed%11:19+v.seed%2
     fleet.setXY(i,plate+(v.slot??7)*.125,v.doors)
     if(v.springs)springs.array.set(v.springs,i*4)
     else springs.setXYZW(i,0,0,0,0)
     position.copy(p)
     q.setFromEuler(viewOrientation);scale.set(1,1,1)
     mesh.setMatrixAt(i,m.compose(position,q,scale))
     if(d<164**2)shadow.put(v,d)
   }
   for(const {mesh,paint,drive,fleet,springs} of batches.values()){
     mesh.visible=!!mesh.count
     if(!mesh.visible)continue
     mesh.instanceMatrix.needsUpdate=paint.needsUpdate=drive.needsUpdate=fleet.needsUpdate=springs.needsUpdate=true
   }
   shadow.finish()
   media.draw(viewer,time,ctx.stage.quality,viewer?.kind==='bus'?cabinBus:cabinTaxi)
 }
 function dispose(){
   shadow.dispose();media.dispose();atlas.dispose()
   const geometry=new Set(),materials=new Set()
   stage.traverse(object=>{
     if(object.geometry)geometry.add(object.geometry)
     if(object.material)for(const material of [object.material].flat())materials.add(material)
   })
   for(const item of geometry)item.dispose()
   for(const item of materials)item.dispose()
   ctx.stage.remove(stage)
 }
 return {draw,rear:media.mirror,dispose}
}
function cabin(scene){
 const k=new CityKit()
 const w=1.187,h=2.656
 const panel=0x202b30,cloth=0x435155,rail=0xd0a347
 {
   k.box(0x3c4f4e,0,.295,0,2.483,.188,11.547)
   k.box(0xced2c8,0,h,0,2.494,.096,11.578)
   busConsole(k)
   k.box(0x283639,0,.746,-5.534,2.41,.929,.571)
   k.box(0x49595c,0,1.212,-5.521,2.394,.049,.613)
   for(const side of [-1,1]){
     const u=w*side
     k.box(panel,u,.64,-3.861,.116,.729,3.732)
     k.box(rubber,u,1.592,-5.661,.137,2.163,.19)
     k.box(rail,u*.95,1.467,-4.151,.058,2.395,.064)
     k.rod(panel,[u*.725,1.32,-5.783],[u*.582,1.709,-5.802],.016,.016,5)
     k.rod(black,[u*.923,1.49,-5.808],[u*.325,1.913,-5.808],.012,.012,5)
   }
   k.rod(rail,[-1.091,1.153,-4.725],[.077,1.153,-4.725],.026,.026,8)
   k.rod(rail,[.077,.29,-4.725],[.077,2.632,-4.725],.027,.027,8)
   k.box(0x515e60,.616,.861,-4.436,.551,.187,.597)
   k.box(cloth,.616,1.267,-4.199,.559,.836,.213)
   k.box(0x374249,0,.866,-5.163,2.22,.437,.078)
   k.box(0x465153,.604,.477,-4.508,1.058,.083,1.204)
 }
 const mesh=k.put(scene,'Bus • passenger cabin',false)
 mesh.visible=false
 return mesh
}
