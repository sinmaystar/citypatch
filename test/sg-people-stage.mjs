/* global assets, capture, timePeople */
// Isolated, fixed-lens daylight studio. Run from repo root, e.g.
// node test/sg-people-stage.mjs gear A 960 or wheels A 960.
import {launch} from './launch.mjs'
import {readFileSync,mkdirSync,writeFileSync,existsSync} from 'node:fs'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
const [mode='gear',tag='current',size='864']=process.argv.slice(2)
assert(/^[a-z0-9_\-]+$/i.test(tag))
const dir='test/output/sg-people/'+tag
mkdirSync(dir,{recursive:true})
const width=+size
const surfaces={sky:'data:image/jpeg;base64,'+readFileSync('art/surfaces/sky.jpg').toString('base64')}
const includePeople=mode.startsWith('people')
const {outputFiles:[bundle]}=await build({
 stdin:{resolveDir:process.cwd(),contents:`
  import * as T from 'three'
  import {makeActor} from './src/models/actors/actors.js'
  import {makeVehicle} from './src/models/vehicles/actors-vehicles.js'
  ${existsSync('plugins/boating/models/speedboat.js')?"import {boatModels} from './plugins/boating/models/speedboat.js'":'const boatModels=null'}
  import {heroGear,makeOpponent} from './plugins/combat/rig/index.js'
  import {mountFlightRig} from './plugins/glider/rig/index.js'
  import {createRodGesture} from './plugins/fishing/models/rod.js'
  import {makeCycle} from './src/models/vehicles/garage-cycles.js'
  import {makeTank} from './plugins/tank/model.js'
  import {makeFalcon} from './plugins/flight/models/falcon.js'
  import {makeInterceptor} from './plugins/flight/models/interceptor.js'
  import {pilotPose} from './plugins/flight/mounted-pose.js'
  import {pilotGear} from './plugins/flight/rig.js'
  import {fieldWear} from './src/models/mounts/field-clothes.js'
  import {cycleRider} from './plugins/cycling/rig.js'
  import {driverOutfit} from './plugins/driving/rig/driver.js'
  import {plate,ready} from './src/models/materials/stone.js'
  import {optics} from './cities/singapore/render/optics.js'
  ${mode.startsWith('hunt')?"import {makeAnimal} from './plugins/wildlife/model.js'":'const makeAnimal=null'}
  ${includePeople?"import * as citizens from './cities/singapore/people/people.js'":'const citizens={}'}
  ${mode==='peopleLawn'?"import {kiteHandler} from './cities/singapore/places/barrage/kite-pose.js'":'const kiteHandler=null'}
  window.assets={T,makeActor,makeVehicle,boatModels,heroGear,makeOpponent,mountFlightRig,createRodGesture,makeCycle,makeTank,makeFalcon,makeInterceptor,pilotPose,pilotGear,fieldWear,cycleRider,driverOutfit,plate,ready,optics,citizens,makeAnimal,kiteHandler}
 `},
 bundle:true,write:false,format:'iife',minify:true,target:'es2021',
 loader:{'.jpg':'dataurl','.webp':'dataurl','.png':'dataurl','.glb':'dataurl'},
 define:{__SURFACES__:JSON.stringify(surfaces)}
})
const browser=await launch()
try{
 const page=await browser.newPage({viewport:{width,height:width}}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',e=>{if(e.type()==='error'){errors.push(e.text().slice(0,1200));console.log(errors.at(-1))}})
 await page.addScriptTag({content:bundle.text})
 const info=await page.evaluate(async({width,mode})=>{
   const {T,makeActor,makeVehicle,boatModels,heroGear,makeOpponent,mountFlightRig,createRodGesture,makeCycle,makeTank,makeFalcon,makeInterceptor,pilotPose,pilotGear,fieldWear,cycleRider,driverOutfit,plate,ready,optics,citizens,makeAnimal}=assets
   const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
   renderer.setSize(width,width)
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
   document.body.style.margin='0';document.body.appendChild(renderer.domElement)
   const camera=new T.PerspectiveCamera(31,1,.016,100),scene=new T.Scene()
   const key=new T.DirectionalLight(0xffefd8,2.53),hemi=new T.HemisphereLight(0xeaf4ff,0xc1ac9f,1.52)
   key.position.set(-4,6.1,-3.7);key.castShadow=true;key.shadow.mapSize.set(2048,2048)
   Object.assign(key.shadow.camera,{left:-4,right:4,bottom:-4,top:4,near:.05,far:24})
   key.shadow.bias=-.00021;key.shadow.normalBias=.003
   const floor=new T.Mesh(new T.PlaneGeometry(180,180),new T.MeshStandardMaterial({color:0xb0b4b4,roughness:.74}))
   floor.rotation.x=-Math.PI/2;floor.receiveShadow=true
   scene.background=new T.Color(0x87949e);scene.add(key,hemi,floor)
   const sky=plate('sky');sky.colorSpace=T.SRGBColorSpace
   await ready()
   const env=document.createElement('canvas')
   env.width=512;env.height=256
   const ctx=env.getContext('2d'),ramp=ctx.createLinearGradient(0,128,0,256)
   ramp.addColorStop(0,'#9ebac6');ramp.addColorStop(.15,'#577886');ramp.addColorStop(1,'#4b5d54')
   ctx.fillStyle=ramp;ctx.fillRect(0,127,512,129);ctx.drawImage(sky.image,0,0,512,128)
   const map=new T.CanvasTexture(env)
   map.mapping=T.EquirectangularReflectionMapping;map.colorSpace=T.SRGBColorSpace
   scene.environment=map;scene.environmentIntensity=.39
   const g={scene,camera,renderer,city:{graphics:{root:new T.Group(),queue:[]}},save:{quality:true},fx:{impulses:{light:new T.Vector4(0,0,0,0)}},t:1.2,p:new T.Vector3(),yaw:0}
   const paint=optics(renderer)
   const ride={}
   const hero=makeActor();g.hero=hero;scene.add(hero)
   heroGear().mount(hero.userData)
   let flightState={}
   const flight=mountFlightRig({avatar:hero.userData,get time(){return g.t},camera:{view:camera},stage:{
      add:object=>scene.add(object),remove:object=>scene.remove(object),plume:()=>{}
   }},()=>flightState)
   const rod=createRodGesture()
   const jetGear=pilotGear(hero.userData),kit=hero.userData.outfit(fieldWear)
   if(['wheels','motion','tank','cycles','sit','motors','motorMotion'].includes(mode))Object.assign(ride,{moto:makeCycle(true),bike:makeCycle(false),tank:makeTank(),...(boatModels?{boat:boatModels({registrationPrefix:'SZ',sternLabel:'S I N G A P O R E'}).make()}:{}),car:makeVehicle(),plane:makeFalcon()})
   if(mode==='casual')ride.bike=makeCycle(false)
   if(mode.startsWith('jets')){
      Object.assign(ride,{plane:makeFalcon(),vtol:makeFalcon(1),manta:makeInterceptor()})
      key.position.multiplyScalar(2)
      Object.assign(key.shadow.camera,{left:-8,right:8,bottom:-8,top:8,near:.05,far:40})
      key.shadow.camera.updateProjectionMatrix()
      camera.far=360;camera.updateProjectionMatrix()
   }
   for(const m of Object.values(ride))scene.add(m)
   const V=(...a)=>new T.Vector3(...a)
   let stage
   if(mode.startsWith('people')){
     hero.visible=false
     stage=citizens.peopleStudio(g,mode,assets.kiteHandler)
     if(mode==='peopleLawn'){
       const rug=new T.Mesh(new T.BoxGeometry(4.08,.023,1.46),new T.MeshStandardMaterial({color:0xd9b578,roughness:.89}))
       rug.receiveShadow=true;rug.position.set(-1.32,.0115,-.293);scene.add(rug)
       const cord=new T.MeshStandardMaterial({color:0x363c41})
       for(let i=1;i<=2;i++){
           const thread=new T.Mesh(new T.CylinderGeometry(.0021,.0021,1.6,5),cord)
           thread.position.set(1.32*i+.37,1.37+.8*Math.cos(.81),-.35-.8*Math.sin(.81))
           thread.rotation.x=-.81;scene.add(thread)
       }
     }
     if(mode==='peopleMRT'){
        const steel=new T.MeshStandardMaterial({color:0xa5a8ab,roughness:.23,metalness:.84})
        const seat=new T.MeshStandardMaterial({color:0x438889,roughness:.34})
        for(let i=-1;i<2;i++){
           const m=new T.Mesh(new T.CylinderGeometry(.018,.018,2.3,28),steel)
           m.position.set(i+.245,1.15,-.37);m.castShadow=m.receiveShadow=true;scene.add(m)
        }
        for(let i of [-2,2])for(const [y,z,h,d] of [[.423,0,.064,.47],[.693,.27,.5,.067]]){
           const m=new T.Mesh(new T.BoxGeometry(.48,h,d),seat)
           m.position.set(i,y,z);m.castShadow=m.receiveShadow=true;scene.add(m)
        }
     }
     if(mode==='peopleFerry'){
        const mat=new T.MeshStandardMaterial({color:0x604937,roughness:.55})
        for(let i=-2;i<3;i++){
            for(const [y,z,h,d] of [[.398,0,.064,.466],[.655,.27,.5,.067]]){
              const m=new T.Mesh(new T.BoxGeometry(.671,h,d),mat)
              m.position.set(i,y,z);m.castShadow=m.receiveShadow=true;scene.add(m)
            }
        }
        const wheel=new T.Mesh(new T.TorusGeometry(.203,.021,10,36),mat)
        wheel.position.set(0,.844,-.468);scene.add(wheel)
     }
   }
   if(mode.startsWith('guard')){
      hero.visible=false
      const cast=['gunner','brute','boss','drone'].map(makeOpponent)
      for(const model of cast)scene.add(model)
      stage=(dt,{type=0,...state}={})=>{
         for(let i=0;i<cast.length;i++)cast[i].visible=i===type
         cast[type].position.y=type===3?1.1:0
         cast[type].userData.pose({...state,dt,t:g.t})
      }
   }
   if(mode.startsWith('hunt')){
      hero.visible=false
      const models=[0,1,2].map(type=>makeAnimal(type))
      for(const model of models)scene.add(model.root)
      const a={p:new T.Vector3(),pig:false,scale:1,phase:.236,speed:0,yaw:0,alert:.157,grazing:0,look:.02,moment:.32}
      stage=(dt,{type=0,...state}={})=>{
         for(let i=0;i<3;i++)models[i].root.visible=i===type
         models[type].pose({...a,style:type,pig:type===2,scale:type===1?.908:1,...state},g.t,null)
      }
   }
   window.capture=({angle=2.6,h=1.3,y=.928,d=3.83,x=0,z=0,seat='',n=30,state={},drive={},side=1,display,quality=true,reset=true})=>{
      key.position.z=side*-3.7
      if(!stage)hero.visible=!drive.hidden
      for(const [kind,m] of Object.entries(ride))m.visible=kind===seat
      const vehicle=ride[seat]
      if(!stage)(vehicle?.userData.seat||scene).add(hero)
      if(vehicle&&mode.startsWith('jets')){
        vehicle.rotation.x=drive.airTilt||0
        vehicle.position.y=(drive.alt??0)-(drive.compression||0)
        vehicle.userData.deckHeight=0
      }
      camera.position.set(x+d*Math.sin(angle),h,z+d*Math.cos(angle))
      camera.lookAt(x,y,z);camera.updateMatrixWorld(true)
      for(let i=0;i<n;i++){
        const t=reset?1.3+i/60:g.t+1/60
        g.t=t
        vehicle?.userData.pose({dt:1/60,t,driver:true,speed:8.1,turn:.22,...drive})
        if(!stage){
          const gesture=state.rod?{...rod.pose(t,1/60,!!seat,state.rod),outfit:kit.token}:null
          const mountedKind=mode.startsWith('jets')?'plane':seat
          flightState={thrust:!!state.jet,gliding:!!state.soaring,launched:!!(state.jet||state.glide)}
          const mount=vehicle?.userData.seat.userData
          const rider=mount?.controls?pilotPose(mount.controls,undefined,undefined,jetGear.outfit):
            seat==='car'?driverOutfit(mount.rider):
            seat==='bike'?cycleRider(vehicle.userData.seat,false):
            ['moto','tank'].includes(seat)?{...mount.rider,outfit:kit.token}:mount?.rider
          hero.userData.pose({t,dt:1/60,rider,...state,animation:state,gesture})
          jetGear.update(!!mount?.controls)
          flight.afterPose(1/60,{airborne:!!state.air,seated:!!mountedKind,swimming:!!state.swim})
        }
        else stage(1/60,display)
      }
      g.save.quality=quality
      paint(g)
      return {data:renderer.domElement.toDataURL('image/jpeg',.965).split(',')[1],gl:renderer.getContext().getError(),...renderer.info.render}
    }
    window.timePeople=async count=>{
      const gl=renderer.getContext()
      camera.position.set(.27,1.6,-6.3);camera.lookAt(0,.86,0)
      camera.updateMatrixWorld(true)
      const draw=()=>{
        const t=performance.now()
        g.t+=1/60
        stage(1/60)
        paint(g)
        const d=performance.now()
        gl.finish()
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
        return [d-t,performance.now()-t,renderer.info.render.triangles]
      }
      for(let i=0;i<12;i++)draw()
      const a=Array.from({length:count},draw).sort((a,b)=>a[1]-b[1])
      const p=q=>a[Math.round(q*(a.length-1))]
      const extension=gl.getExtension('WEBGL_debug_renderer_info')
      return {width,samples:a.length,p25:p(.25),median:p(.5),p75:p(.75),p90:p(.9),
        mean:a.reduce((s,k)=>s+k[1],0)/count,gpu:extension?gl.getParameter(extension.UNMASKED_RENDERER_WEBGL):null}
   }
   let tris=0,draws=0,bytes=0
    hero.traverseVisible(m=>{
      if(!m.isMesh)return
      const geo=m.geometry
      tris+=(geo.index||geo.attributes.position).count/3
      bytes+=Object.values(geo.attributes).reduce((s,a)=>s+a.array.byteLength,geo.index?.array.byteLength||0)
      draws++
    })
    return {tris,draws,bytes}
 },{width,mode})
 console.log(info)
 const shots=[]
 const snap=async(name,args)=>{
   const result=await page.evaluate(args=>capture(args),args)
   const {data,...other}=result
   assert.equal(other.gl,0);shots.push({name,...other})
   writeFileSync(dir+'/'+name+'.jpg',Buffer.from(data,'base64'))
 }
 const specs={
  crouch:{angle:1.67,h:.872,d:3.31,y:.701,z:-.421,state:{crouch:1,weapon:1,aim:true}},
  creep:{angle:.698,h:.971,d:3.642,y:.689,state:{crouch:1,weapon:0,speed:1.5}},
  front:{angle:3.06},rear:{angle:.07,side:-1},flank:{angle:1.38},
  helmet:{h:1.703,y:1.67,d:.794},nape:{angle:-.52,h:1.745,y:1.66,d:.94,side:-1},
  jacket:{angle:3.64,h:1.42,y:1.304,d:1.47},pack:{angle:.378,h:1.504,y:1.27,d:1.53,side:-1},
  shoes:{angle:2.1,h:.4,y:.33,d:1.45},gun:{angle:1.98,h:1.55,y:1.322,d:2.2,z:-.25,state:{aim:true,weapon:1}},
  light:{angle:3.75,h:1.3,d:3.92,state:{weapon:3}},blade:{angle:3.95,y:.97,d:4.2,state:{weapon:2}},
  spool:{angle:4.544,h:1.287,y:1.385,d:1.663,z:-.376,state:{rod:{stage:2,tension:.69,phase:1.5}}},
  edge:{angle:1.462,h:1.261,y:1.239,d:2.614,z:-.681,state:{weapon:2}},
  rod:{angle:1.45,y:1.27,d:4.9,z:-.84,state:{rod:{stage:2,tension:.69,phase:1.5}}},
  jet:{angle:.85,h:1.64,y:.86,d:3.91,side:-1,state:{jet:true,speed:16,air:true,vy:3}},
  sprint:{angle:1.68,h:1.16,d:3.89,state:{speed:8.7},n:31},
  block:{angle:4.27,h:1.41,y:1.1,d:3.94,state:{weapon:3,block:.226}},
  contact:{angle:1.42,h:1.18,y:.92,d:3.85,state:{weapon:3,combo:2,attack:.57}}
 }
 if(mode==='albedo'){
   // Transport the same diffuse shader into the offline material study.
   // Cylindrical projection preserves the cheeks at grazing incidence.
   const tex=await page.evaluate(n=>{
      const {T,makeActor}=assets
      const actor=makeActor()
      actor.userData.pose({casual:true,t:11.354,dt:1/60})
      const original=actor.getObjectByName('Explorer • portrait')
      const mat=original.material.clone(),setup=original.material.onBeforeCompile
      mat.customProgramCacheKey=()=>'Three studio atlas'
      mat.onBeforeCompile=shader=>{
          setup(shader)
          shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',
             '#include <project_vertex>\n gl_Position=vec4(atan(p.x,.015-p.z)/3.14159265,p.y/.14,surface==1.?p.z:2.,1.);')
          shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',
             'gl_FragColor=linearToOutputTexel(vec4(diffuseColor.rgb,1.)); return;\n #include <roughnessmap_fragment>')
      }
      mat.side=T.DoubleSide
      const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
      const head=new T.Mesh(original.geometry,mat)
      head.frustumCulled=false
      scene.background=new T.Color(0x976146);scene.add(head)
      const target=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true})
      target.setSize(n,n/2)
      target.render(scene,camera)
      const png=target.domElement.toDataURL('image/png')
      target.dispose()
      return png
   },width)
   writeFileSync(dir+'/skin.png',Buffer.from(tex.split(',')[1],'base64'))
 }else if(mode==='gear'||mode==='quick'){
   for(const [name,args] of Object.entries(specs)){
     if(mode==='quick'&&!['front','rear','helmet','flank','pack'].includes(name))continue
     await snap(name,args)
   }
 }else if(mode==='jetsMotion'){
   for(const seat of ['plane','manta']){
      for(let i=0;i<78;i++){
         const t=i/60,u=Math.max(0,t-.232)
         const speed=Math.max(0,28-u*24),compression=.084*Math.sin(15*u)*Math.exp(-5*u)
         const alt=Math.max(0,.232-t)*2.41,airTilt=.058*Math.exp(-12*u)
         await snap(seat+'-landing-'+String(i).padStart(3,'0'),{seat,h:.632,y:.624,d:2.386,angle:1.929,
            x:seat==='manta'?1.038:1.26,z:seat==='manta'?1.026:1.163,reset:false,n:1,drive:{speed,compression,airTilt,alt}})
      }
      for(let i=0;i<64;i++){
         const canopy=.5+.5*Math.cos(Math.PI*Math.min(1,i/48))
         await snap(seat+'-canopy-'+String(i).padStart(3,'0'),{seat,h:2.831,y:2.438,d:4.992,angle:1.739,z:-2.319,
            reset:false,n:1,drive:{canopy,speed:0}})
      }
      for(let i=0;i<66;i++){
         const u=Math.min(1,i/59),gear=1-u*u*(3-2*u)
         await snap(seat+'-gear-'+String(i).padStart(3,'0'),{seat,h:1.842,y:2.918,d:5.72,angle:2.337,
            x:.994,z:1.042,reset:false,n:1,drive:{gear,speed:28,alt:2.068,mode:'launch'}})
      }
   }
 }else if(mode==='jetsCockpit'){
   for(const seat of ['plane','manta']){
     const zz=seat==='manta'?-2.549:-2.383,yy=seat==='manta'?1.955:2.008
     for(const [name,angle,h,y,d,z,side=1,drive={},x=0] of [
       ['pilot',2.28,1.01,.518,1.44,-.066,1,{canopy:1}],
       ['knees',1.774,.854,.234,1.549,-.22,1,{canopy:1}],
       ['stick',2.038,.497,.228,.761,-.279,1,{canopy:1},.206],
       ['lever',4.29,.55,.208,.788,-.286,1,{canopy:1},-.196],
       ['panel',0,.637,.159,.671,-.555,1,{canopy:1,hidden:true}],
       ['bank',0,.591,.161,.586,-.553,1,{gear:0,speed:136,boost:1,throttle:1,bank:.59,pitch:.52,hidden:true}],
       ['mask',3.73,.761,.647,.851,.002,1,{canopy:1}],
       ['station',1.981,1.154,.36,3.01,-.061,1,{canopy:1}],
       ['closed',3.896,.883,.427,2.421,-.153,1,{gear:0,speed:140,boost:1,throttle:1,bank:.68,pitch:.51}]
     ])await snap(seat+'-'+name,{seat,angle,h:h+yy,y:y+yy,d,x,z:z+zz,drive,side})
   }
 }else if(mode==='jets'){
   for(const seat of ['plane','vtol','manta']){
     for(const [name,angle,h,y,d,z,side=1,drive={},x=0] of [
       ['profile',1.963,3.67,1.664,23.82,-.25],
       ['approach',3.683,3.272,1.582,17.6,-.01],
       ['deck',3.936,9.3,1.651,20,-.43],
       ['belly',2.91,.489,.98,10.79,-.88],
       ['canopy',2.146,3.1,2.253,4.948,-2.29],
       ['open',1.992,3.248,2.402,3.494,-2.42,1,{canopy:1}],
       ['instruments',-.424,3.487,2.21,2.476,-2.641,-1,{canopy:1,hidden:true}],
       ['nose',1.823,.62,.641,2.76,-2.719],
       ['wheel',1.735,.68,.663,2.944,1.122,1,{},1.13],
       ['burner',.38,1.908,1.81,6.622,4.518,-1,{throttle:.86}],
       ['takeoff',-.678,6.63,1.85,17.368,.57,-1,{throttle:1,speed:96,gear:.59}],
       ['boost',.194,7.227,1.587,17.84,.125,-1,{boost:1,speed:130,gear:0}],
       ['top',0,22.753,1.513,.61,-.34],['far',3.356,20,1.5,164,-.36]
     ])await snap(seat+'-'+name,{seat,angle,h,y,d,x,z,drive,side})
   }
 }else if(mode==='heroBlink'){
   for(const [j,angle] of [2.75,3.344,3.91].entries())for(let i=0;i<24;i++)
      await snap('canthus-'+j+'-'+String(i).padStart(3,'0'),{angle,x:j?-.014:.016,h:1.677,y:1.67,d:.368,z:-.097,reset:i===0,n:i?1:9,state:{casual:true}})
 }else if(mode==='casual'){
   for(const [id,angle,h,y,d,z=0,state={},seat=''] of [
    ['front',3.09,1.296,.916,3.75],['rear',.207,1.49,.916,3.73],['side',1.739,1.576,.912,3.69],
    ['ear',1.5,1.634,1.619,.453,-.039],['earL',-1.98,1.635,1.615,.434,.044],['face',3.12,1.688,1.675,.66,-.011],['brow',3.82,1.68,1.638,.719,-.02],
    ['shirt',2.844,1.324,1.321,1.434,-.024],['sling',.19,1.489,1.26,1.514,.09],
    ['shoes',2.147,.153,.189,1.16,-.071],['walk',2.501,1.589,.933,3.76,0,{speed:1.48}],
    ['sprint',1.397,1.321,.882,3.71,0,{speed:8.8}],
    ['lean',3.643,1.45,.714,3.6,0,{crouch:1}],['bicycle',1.871,1.361,.868,4.46,-.148,{},'bike']
   ])await snap(id,{angle,h,y,d,z,seat,state:{casual:true,...state},side:Math.cos(angle)>.27?-1:1})
 }else if(mode==='gait'){
   for(const [step,speed,crouch] of [['stroll',.94,0],['jog',2.35,0],['sprint',9.1,0],['crouch',2.15,1]]){
     for(let i=0;i<(speed<1?90:45);i++){
       await snap(step+'-'+String(i).padStart(3,'0'),{angle:1.762,h:.94,y:crouch?.673:.921,d:crouch?3.41:3.868,z:-.038,reset:false,n:i?1:49,state:{speed,crouch}})
     }
   }
 }else if(mode==='guardMotion'){
   for(const hz of [20,60])for(let i=0;i<24;i++){
     await snap('spin-'+hz+'-'+String(i).padStart(2,'0'),{angle:2.59,h:2.871,y:1.101,d:2.983,z:0,display:{type:3},reset:false,n:i?60/hz:27})
   }
 }else if(mode==='guards'){
   for(const [id,angle,h,y,d,z,type=0,display={}] of [
     ['gunner',2.759,1.43,.98,4.02,-.124],
     ['carbine',1.889,1.63,1.297,2.821,-.374],['visor',3.624,1.745,1.699,.937,-.038],
     ['shell',3.953,1.42,1.341,1.917,-.125],['g-rear',.381,1.593,1.188,3.638,0],
     ['brute',3.548,1.45,1.091,4.686,-.154,1],['shield',2.447,2.056,1.988,1.216,-.079,1],
     ['impact',1.804,1.562,1.19,4.876,-.467,1,{combo:0,wind:.95}],
     ['kick',3.814,1.483,1.121,4.773,-.502,1,{combo:2,wind:.973}],
     ['heavy',2.84,1.531,1.426,3.08,-.219,1],['armor',.438,1.666,1.273,3.982,0,1],
     ['commander',3.674,1.96,1.63,6.749,-.266,2],['rotor',2.69,1.69,1.098,3.919,0,3],
     ['rotor-detail',1.18,1.367,1.116,2.291,0,3]
   ])await snap(id,{angle,h,y,d,z,display:{type,...display},side:Math.cos(angle)>.27?-1:1})
 }else if(mode==='hunt'){
   for(const [id,angle,h,y,d,z,type=0,display={}] of [
      ['stag',1.58,1.49,1.32,5.491,-.261],['prince',3.61,1.77,1.32,5.454,-.323],
      ['stag-back',.602,1.32,1.31,5.51,-.32],['deer-eye',2.254,1.848,1.734,1.122,-1.197],
      ['stag-face',3.317,1.921,1.955,2.904,-1.055],['graze',1.536,1.448,.78,6.073,-.725,0,{grazing:1}],
      ['doe',2.139,1.352,.926,4.335,-.274,1],['doe-alert',2.789,1.528,1.234,3.554,-.189,1,{alert:1,look:.42}],
      ['pig',1.589,.873,.539,3.797,-.124,2],['pig-front',3.821,.738,.477,3.111,-.269,2],
      ['pig-eye',2.17,.598,.565,1.031,-.749,2],['rooting',1.82,.697,.457,3.883,-.163,2,{grazing:1}],
      ['pig-back',.601,.839,.49,2.956,-.19,2],['pig-run',1.39,.553,.481,3.866,-.173,2,{speed:6.1}],
      ['leap',1.58,1.23,1.214,5.61,-.397,0,{speed:7.1,phase:.655}]
   ])await snap(id,{angle,h,y,d,z,display:{type,...display},side:Math.cos(angle)>.27?-1:1})
 }else if(mode==='huntMotion'){
   for(const type of [0,2]){
     for(let i=0;i<84;i++){
        const speed=i>=36?6.114:i>0?1.194:0
        const phase=(i<36?i/36:(i-36)/16)%1
        await snap('animal-'+type+'-'+String(i).padStart(2,'0'),{angle:1.879,h:1.35,y:type===2?.516:1.154,d:type===2?3.754:5.515,z:-.275,display:{type,phase,speed},reset:false,n:1})
     }
   }
 }else if(mode==='tank'){
   for(const [name,angle,h,y,d,z] of [
      ['rear',.543,3.872,1.39,11.86,.036],['front',-2.494,2.1,1.49,11.713,-.654],
      ['broadside',1.572,1.64,1.468,13.45,-.866],['hatch',3.64,3.764,2.624,4.699,-.124],
      ['stowage',.365,3.18,2.33,4.254,1.108],['face',-2.78,1.436,1.238,6.42,-1.525],
      ['deck',2.659,5.858,1.858,8.846,0],['tracks',1.379,.865,.536,5.21,0],
      ['back',.042,3.915,1.976,8.632,-.304]]){
      await snap('tank-'+name,{seat:'tank',angle,h,y,d,z,side:Math.cos(angle)>0?-1:1})
   }
 }else if(['wheels','cycles','sit'].includes(mode)){
   for(const seat of mode==='cycles'?['moto','bike']:mode==='sit'?['car','boat','plane']:['moto','bike','tank','car','boat','plane']){
     const [y,z]=seat==='plane'?[2.42,-2.35]:seat==='tank'?[2.74,.1]:seat==='boat'?[1.2,.1]:[1,.03]
     for(const [id,a] of [['left',-1.61],['front',3.42],['back',.46],['wrist',-1.82]]){
       const macro=id==='wrist'
       await snap(seat+'-'+id,{angle:a,h:y+.19,y:macro?y+.259:y,d:macro?1.7:seat==='tank'||seat==='plane'?5.5:4.63,z:macro?z-.23:z,side:id==='back'?-1:1,seat})
     }
   }
 }else if(mode==='motors'){
   for(const seat of ['car','boat']){
    const boat=seat==='boat'
    for(const [name,angle,h,y,d,x,z] of [
     ['nose',-2.514,boat?2.93:1.87,boat?.59:.87,boat?10.68:8.77,0,0],
     ['tail',.626,boat?3.04:2.31,boat?.58:.88,boat?10.7:8.71,0,0],
     ['broad',1.572,boat?1.62:1.07,boat?.66:.923,boat?11.25:8.36,0,0],
     ['deck',-.383,boat?6.72:4.8,boat?.622:1.114,boat?7.49:5.778,0,.041],
     ['dash',boat?-.459:-.19,boat?1.906:1.592,boat?1.042:1.128,boat?2.207:1.012,boat?0:.192,boat?-.516:-.327],
     ['driver',1.82,boat?1.43:1.594,boat?1.113:1.315,3.05,boat?0:.42,.043],
     ['hands',1.082,1.932,boat?1.089:1.307,1.357,boat?0:.42,-.172],
     ['face',2.727,.891,boat?.583:.767,boat?2.873:3.934,.106,boat?-2.22:-1.795],
     ['stern',.201,1.34,boat?.57:.864,boat?3.453:3.78,0,boat?2.11:1.793],
     ['side',-1.342,boat?1.012:.584,boat?.531:.516,boat?3.32:1.993,boat?-1.075:-.93,boat?.251:-1.281],
     ['lockL',.963,1.743,boat?1.042:1.327,1.962,boat?0:.333,-.096],
     ['lockR',1.119,1.862,boat?1.042:1.327,1.823,boat?0:.362,-.124],
     ['travel',.038,3.624,boat?.89:1.167,boat?8.74:7.0,0,0],
    ]){
     const drive=['nose','tail','deck','dash','face','stern','side'].includes(name)?{hidden:true,speed:0,turn:0}:{speed:16.2,turn:name==='broad'?0:name==='lockL'?-1:name==='lockR'?1:.34}
     await snap(seat+'-'+name,{angle,h,y,d,x,z,side:Math.cos(angle)>0?-1:1,seat,drive})
    }
   }
 }else if(mode==='motorMotion'){
   for(const seat of ['car','boat']){
     for(let i=0;i<=130;i++)await snap(seat+'-'+String(i).padStart(3,'0'),{angle:1.268,h:2.14,y:seat==='car'?1.087:.945,d:seat==='car'?6.05:7.134,seat,drive:{speed:Math.max(0,Math.min(17.5,.48*i,(111-i)*.67)),turn:Math.sin(i*.066),brake:i>86&&i<114},reset:false,n:i?1:1})
   }
 }else if(mode==='motion'){
   for(const seat of ['moto','bike','']){
     for(let i=0;i<66;i++)await snap((seat||'run')+'-'+String(i).padStart(2,'0'),{angle:1.87,h:1.32,y:.967,d:4.47,seat,drive:{speed:7.64,turn:.5*Math.cos(i*.115)},state:{speed:6.14},reset:false,n:i?1:25})
   }
 }else if(mode.startsWith('peopleDuo')){
   const pair=JSON.parse(readFileSync('test/sg-people-duo.json','utf8'))
   for(const [who,actor] of Object.entries(pair)){
     const up=actor.values.height*1.598
     const z=-.08,prefix=who+'-'
     if(mode==='peopleDuoBlink'){
       const r=actor.values.rhythm,cycle=.196+.043*Math.sin(2*r)
       const phase=r+(actor.values.fitted?0:.128)
       const shut=(Math.floor(actor.t*cycle+phase)+1.242-phase)/cycle
       for(let i=0;i<23;i++){
         await snap(prefix+String(i).padStart(2,'0'),{angle:3.27,h:up+.037,y:up-.007,d:.394,x:.006,z,n:1,display:{actor,clock:shut+(i-11)/90,values:{smile:.423}}})
       }
       continue
     }
     if(mode==='peopleDuoSign'){
       const values=who==='man'?{stance:2,gesture:1,greeting:0}:{stance:1,bias:1,gesture:1,greeting:0}
       const h=who==='man'?1.383:1.15,x=who==='man'?.196:.015,s=who==='man'?-1:1
       for(const [label,angle,d] of [['front',3.14159,.682],['three',3.14159-s*.744,.676],['outside',3.14159+s*1.075,.669],['pose',3.14159,1.879]]){
          await snap(prefix+label,{angle,h:h+.08,y:h,d,x,z:-.267,n:1,display:{actor,values}})
       }
       for(let j=0;j<=12;j++){
         const v=j/12
         await snap(prefix+'change'+j,{angle:3.23,h:1.447,y:1.141,d:1.846,x:0,z,n:1,display:{actor,values:{...values,gesture:v,greeting:1-v}}})
       }
       continue
     }
     if(mode==='peopleDuoMotion'){
       for(let i=0;i<168;i++){
         const d=1.497-.5*Math.sin(i*.044),angle=Math.PI+.43*Math.cos(.036*i)
         await snap(prefix+String(i).padStart(3,'0'),{angle,h:up+.042*Math.cos(.055*i),y:up-.073,d,x:0,z,n:1,display:{actor,clock:actor.t+i/60}})
       }
       continue
     }
     for(const [id,angle,h,y,d,x=0,a=z,values={}] of [
        ['portrait',Math.PI,.019,-.033,.537],['smile',Math.PI,.019,-.033,.537,0,z,{gesture:1,smile:.928}],['laugh',3.581,.027,-.043,.514,0,z,{smile:.891,chat:1}],['macro',Math.PI,.02,0,.359],['cheek',3.677,.023,-.019,.476],
        ['turn',2.631,.041,-.033,.679],['upper',3.324,.278,-.031,.722],['side',1.769,.056,-.013,.576],
        ['right',4.66,.013,-.041,.58],['rear',.714,.035,-.023,.619],
        ['pose',Math.PI,.037,-.109,1.619,0,z,{gesture:1,smile:.817,greeting:1}],
        ['wave',3.207,.118,-.137,1.398,-.161,z,{greeting:1}],
        ['detailV',3.141,.09,.045,.467,-.321,-.233,{stance:2,gesture:1,greeting:0}],
        ['sideV',3.909,.09,.045,.467,-.321,-.233,{stance:2,gesture:1,greeting:0}],
        ['palmSide',2.168,.071,.038,.523,-.371,-.215,{gesture:1,greeting:0}],
        ['fingers',3.206,.031,.018,.476,-.399,-.246,{gesture:1}],
        ['peace',3.081,.109,-.092,1.403,-.131,-.069,{stance:2,gesture:1,smile:.886,greeting:0}],
        ['wrist',3.37,.008,-.072,.724,-.402,-.221,{greeting:1}],
        ['arm',3.93,-.179,-.199,.829,-.36,-.183,{greeting:1}],
        ['elbow',4.591,-.275,-.275,.826,-.293,-.163,{greeting:1}],
        ['threeQuarter',3.859,.102,-.019,.718,.019,z,{gesture:0,greeting:0}],
        ['crown',3.215,.552,-.072,.389,0,0,{gesture:0,greeting:0}]
     ]){
       if((mode==='peopleDuoFace'&&['arm','wave','wrist','elbow','rear','crown'].includes(id))||(mode==='peopleDuoArm'&&!['arm','wave','wrist','elbow','pose','detailV','sideV','fingers','palmSide'].includes(id)))continue
       if(who==='man'&&['arm','wave','wrist','elbow','detailV','sideV','fingers','palmSide'].includes(id))continue
       await snap(prefix+id,{angle,h:up+h,y:up+y,d,x,z:a,n:1,display:{actor,values}})
     }
   }
 }else if(mode==='peoplePortrait'){
   for(const [name,angle,h,y,d,x,z] of [
    ['student',3.04,1.437,1.456,.625,0,-.033],['student-side',1.81,1.511,1.47,.796,0,-.023],
    ['phone',2.473,1.286,1.233,.823,-.193,-.276],['office',3.32,1.561,1.524,.689,-1,-.042],
    ['clerk',2.997,1.52,1.468,.661,-2,-.041],['clerk-side',1.841,1.577,1.481,.69,-2,-.019],
    ['clerk-back',.374,1.544,1.426,.827,-2,-.014],['bag',2.887,1.526,1.51,.829,2,-.028],
    ['hair',.742,1.573,1.481,.827,0,-.031],['runner',3.17,1.422,1.41,.847,1,-.092],
    ['lanyard',2.56,1.386,1.196,1.246,-1,-.042],['hand',3.785,.81,.774,.827,-.711,-.075],
    ['shoulder',3.744,1.416,1.261,1.258,0,-.077],['pack',.493,1.431,1.254,1.421,0,.084],
    ['athlete',2.723,1.423,1.238,1.276,1,-.109],
    ['nape',-.39,1.48,1.46,.661,0,-.037],['profile',3.71,1.61,1.469,.673,-2,-.024],
    ['ear',1.496,1.489,1.469,.467,-1,.013],['earL',-1.75,1.497,1.467,.464,-1,.002],['office-close',3.032,1.472,1.465,.571,-1,-.074],['office-side',1.492,1.506,1.486,.691,-1,-.061],
    ['student-close',3.24,1.418,1.503,.528,0,-.067],['facing',3.25,1.51,1.448,.532,-2,-.073],
    ['oxford',1.765,.156,.082,.703,-1,-.085],['oxford2',3.039,.177,.089,.843,-1,-.109],
    ['trainer',1.85,.149,.087,.698,0,-.077],['run-shoe',3.433,.253,.144,.929,1,-.128]
   ])await snap(name,{angle,h,y,d,x,z,n:1})
 }else if(mode==='peopleLawn'){
    for(let i=0;i<5;i++){
       const x=(i-2)*1.32
       for(let k=0;k<4;k++){
          await snap('entry'+i+'-'+k,{angle:[2.177,3.219,.609,4.31][k],x,h:i>2?1.198:.722,y:i>2?.931:.462,d:i>2?3.186:2.38,z:-.151,n:1,display:{person:i}})
       }
       if(i>2)for(let k=0;k<3;k++)await snap('grip'+i+'-'+k,{angle:[1.229,3.664,.029][k],x:x+.37,h:1.42,y:1.37,d:.671,z:-.35,n:1,display:{person:i}})
    }
 }else if(mode==='peopleArm'){
   for(const [id,x,style] of [['student',0,1],['office',-1,0],['clerk',-2,3],['runner',1,2],['traveller',2,4]]){
     for(let i=0;i<6;i++)await snap(id+'-'+i,{angle:.167+1.028*i,h:1.282,y:1.126,d:1.457,x,z:-.103,n:1,display:{style}})
   }
 }else if(mode==='peopleShoes'){
   for(const [id,x,style] of [['trainer',0,1],['oxford',-1,0],['clerk',-2,3],['runner',1,2]]){
     for(let i=0;i<7;i++)await snap(id+'-'+i,{angle:.824+.85583*i,h:.184+.123*Math.sin(1.49*i),y:.093,d:.727,x,z:-.067,n:1,display:{style}})
   }
 }else if(mode==='peopleRound'){
   for(const [id,x,y,z,style] of [['student',0,1.458,-.051,1],['office',-1,1.438,-.039,0],['clerk',-2,1.427,-.042,3],['runner',1,1.408,-.099,2],['traveller',2,1.447,-.046,4]]){
     for(let i=0;i<10;i++)await snap(id+'-'+i,{angle:.078+.628319*i,h:y+.055,y,d:.783,x,z,n:1,display:{style}})
   }
 }else if(mode==='peopleBlink'){
   for(let i=0;i<24;i++){
     await snap('eye-'+String(i).padStart(3,'0'),{angle:3.241,x:0,h:1.443,y:1.599,d:.631,z:-.081,reset:false,n:1,display:{style:1,seed:i?null:1}})
   }
 }else if(mode==='peopleMotion'){
   for(const [caption,x,angle] of [['runner',1,1.271],['walker',-1,1.983]]){
     for(let i=0;i<74;i++){
        await snap(caption+'-'+String(i).padStart(3,'0'),{angle,x,h:1.16,y:.871,d:3.618,reset:false,n:1,display:{style:caption==='runner'?2:0}})
     }
   }
 }else if(mode==='peopleBench'){
   const result=await page.evaluate(()=>timePeople(48))
   console.log(result)
   writeFileSync(dir+'/timings.json',JSON.stringify(result,null,2))
 }else if(mode==='peopleMRT'){
   for(const [id,angle,h,y,d,x,z] of [
      ['carriage',3.142,1.48,.842,9.046,0,0],['office',4.121,1.31,1.22,2.264,0,-.091],
      ['grip',2.441,1.383,1.342,.353,.245,-.37],['grip2',.641,1.417,1.342,.396,.245,-.37],
      ['left',2.475,1.249,1.331,.966,-.755,-.37],['right',1.667,1.137,1.325,.966,1.23,-.37]
   ])await snap(id,{angle,h,y,d,x,z})
 }else if(mode==='peopleFerry'){
   for(const [id,angle,h,y,d,x,z] of [
      ['group',3.142,1.48,.842,9.046,0,0],['driver',4.121,1.086,.79,2.539,0,-.091],
      ['passenger',2.675,1.249,.731,2.685,1,-.128],['legs',1.436,.59,.407,1.919,2,-.229],
      ['profile',1.631,1.009,.694,3.137,2,-.139],['face',3.3,1.272,1.142,.974,0,-.111]
   ])await snap('ferry-'+id,{angle,h,y,d,x,z})
 }else if(mode==='peopleDock'){
   for(const [id,angle,h,y,d,z] of [
      ['profile',1.541,1.36,1.066,5.94,-1.397],['reel',2.162,1.33,1.19,1.414,-.328],
      ['sailor',.93,1.549,1.01,4.192,-.17],['front',3.394,1.613,1.32,2.167,-.04]
   ])await snap('dock-'+id,{angle,h,y,d,z})
 }else if(mode.startsWith('people')){
   for(const [id,angle,h,y,d,x,z,n] of [
    ['line',3.1,1.52,.934,7.82,0,0,1],['side',1.08,1.56,1.09,6.07,0,0,1],
    ['close',2.9,1.62,1.451,1.6,0,0,1],['office',3.37,1.58,1.13,3.73,-.99,0,1],
    ['athlete',2.65,1.23,1,3.71,1,0,1],['traveller-shoe',2.32,.195,.114,1.411,0,0,1],['grey',3.49,1.613,1.559,.974,-1,-.016,1],['young',3.47,1.567,1.458,.941,.013,-.024,1],['city-trouser',2.681,.466,.419,1.457,-1,0,1],['flank',1.47,1.27,.946,3.89,2,0,1]
   ])await snap('people-'+id,{angle,h,y,d,x,z,n})
 }
 writeFileSync(dir+'/stats-'+mode+'.json',JSON.stringify({info,shots,errors},null,2))
 assert.deepEqual(errors,[])
 console.log(shots.length+' shots saved. '+dir)
}finally{await browser.close()}
