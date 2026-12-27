/* global setModel, study */
// Fast material and joint review without waiting for a Cycles pass.
// python3 art/sg-cars/coach.py --study altis alphard huracan
// node test/sg-cars-studio.mjs DoorAudit 1440 altis,alphard inside,controls,hand,hinge
import {mkdirSync,readFileSync as read,writeFileSync as write} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {launch} from './launch.mjs'
const [tag='DoorAudit',w='960',cars='altis',views='inside,controls,hand,hinge']=process.argv.slice(2)
assert(/^[a-zA-Z0-9_-]+$/.test(tag))
const base='test/output/sg-cars/',out=base+tag
mkdirSync(out,{recursive:true})
const surfaces={sky:'data:image/jpeg;base64,'+read('art/surfaces/sky.jpg').toString('base64')}
const width=+w,height=Math.ceil(width*9/16)
const {outputFiles:[bundle]}=await build({
   plugins:[{name:'study',setup(api){
      api.onResolve({filter:/^\.\/cars-list\.js$/},()=>({path:resolve(base+'study-list.js')}))
   }}],
   stdin:{resolveDir:process.cwd(),contents:`
   import * as T from 'three'
   import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
   import {makeActor} from './src/models/actors/actors.js'
   import {carSpec,garage,readCars,driverRig} from './src/models/vehicles/fleet/cars.js'
   import {driverOutfit} from './plugins/driving/rig/driver.js'
   import {doorCrossing} from './plugins/driving/rig/door.js'
   import {mountedActor} from './test/support/mounts.mjs'
   import packet from './test/output/sg-cars/study.gz'
   window.study={T,RoomEnvironment,makeActor,carSpec,garage,readCars,driverRig,doorCrossing,driverOutfit,mountedActor,packet}`},
   bundle:true,write:false,format:'iife',minify:true,target:'es2021',loader:{'.gz':'binary','.jpg':'dataurl','.webp':'dataurl'},
   define:{__SURFACES__:JSON.stringify(surfaces)}
})
const browser=await launch()
try{
   const page=await browser.newPage({viewport:{width,height}}),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,600))})
   await page.addScriptTag({content:bundle.text})
   const ids=await page.evaluate(async({width,height})=>{
      const {T,RoomEnvironment,makeActor,carSpec,garage,readCars,driverRig,doorCrossing,driverOutfit,mountedActor,packet}=study
      const stream=new Blob([packet]).stream().pipeThrough(new DecompressionStream('gzip'))
      const {roadCar,cabin}=readCars(new Uint8Array(await new Response(stream).arrayBuffer()))
      const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,width/height,.012,40)
      const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
      r.setSize(width,height);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
      r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.98
      scene.background=new T.Color(0x979ca0)
      const studio=new RoomEnvironment(),gen=new T.PMREMGenerator(r)
      scene.environment=gen.fromScene(studio,.035).texture;scene.environmentIntensity=1.2
      const key=new T.DirectionalLight(0xffeee1,2.29)
      key.position.set(-3,5,4);key.castShadow=true;key.shadow.mapSize.set(2048,2048)
      Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.01,far:16});key.shadow.bias=-.000112;key.shadow.normalBias=.0009
      const ground=new T.Mesh(new T.PlaneGeometry(30,30),new T.MeshStandardMaterial({color:0xc3c6cc,roughness:.739}))
      ground.rotation.x=-Math.PI/2;ground.receiveShadow=true
      scene.add(key,ground)
      const V=(...p)=>new T.Vector3(...p)
      let group,hero,bundle,seat,drive,rig,spec,frame,door,hinge,hand,sign,atlas,doorOpen,j
      const metal=[.133,.074,.04,.142,.82,.777,.38,.156]
      const rough=[.723,.63,.584,.414,.251,.218,.494,.517]
      function geom(body,cab){
        const {position:p,door:d,treatment:t,color:c}=body.attributes
        const index=body.index.array
        const byKey=new Map()
        const q=body.clone(),rgb=q.attributes.color
        const color=new T.Color()
        for(let i=0;i<p.count;i++){
           color.fromBufferAttribute(c,i)
           if(cab&&t.getX(i)===13)color.multiplyScalar(t.getZ(i))
           if(t.getX(i)===1)color.multiply(new T.Color(0xb04829))
           rgb.setXYZ(i,color.r,color.g,color.b)
        }
        for(let j=0;j<index.length;j+=3){
           const k=index[j],mode=t.getX(k)
           const kind=mode===13?Math.round(8*t.getY(k)):mode===1?8:mode===2?9:mode===3?4:1
           const attached=d.getX(k)===sign
           const key=kind+(attached?16:0)
           if(!byKey.has(key))byKey.set(key,[])
           byKey.get(key).push(k,index[j+1],index[j+2])
        }
        for(const [key,indices] of byKey){
           const code=key%16,glass=code===9
           const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:rough[code]??.193,metalness:metal[code]??.41,transparent:glass,opacity:glass?.314:1,depthWrite:!glass,side:T.DoubleSide})
           const buff=new T.BufferGeometry()
           for(const [label,att] of Object.entries(q.attributes))buff.setAttribute(label,att)
           buff.setIndex(indices)
           const mesh=new T.Mesh(buff,mat);mesh.castShadow=!glass;mesh.receiveShadow=true
           if(key>=16){mesh.position.copy(hinge).negate();door.add(mesh)}
           else bundle.add(mesh)
        }
      }
      function step(){
         drive(0,0,0,0,0,1/60)
         rig.frame(frame===0?0:1/60,11.354+frame++/60)
         return j
      }
      window.setModel=(id=0,side=1)=>{
         if(group){
           rig.control.unseat()
           rig.frame(0)
           scene.remove(hero,group)
           group.traverse(o=>{if(o.userData.study){o.geometry?.dispose();o.material?.dispose()}})
         }
         group=new T.Group();bundle=new T.Group();door=new T.Group()
         seat=new T.Group();hero=makeActor()
         sign=side;frame=0;spec=carSpec(id);hinge=V(...spec.hinge)
         hinge.x*=sign;door.position.copy(hinge)
         group.add(bundle,door);scene.add(group)
         geom(cabin(id),true);geom(roadCar(id,2),false)
         group.traverse(o=>{if(o.isMesh)o.userData.study=true})
         group.add(seat)
         rig=mountedActor(scene,hero)
         drive=driverRig(seat,spec)
         const transition=doorCrossing(spec,(angle,_side,sample)=>{door.rotation.y=sign*angle;j=sample})
         rig.control.seat(seat,{...driverOutfit(seat.userData.rider),position:V(),speed:0,transition})
         for(let i=0;i<37;i++)step()
         rig.control.unseat();rig.state.p.set(sign*2.19,.039,0)
         doorOpen=null
      }
      window.draw=(mode)=>{
         if(/^[upqgh][0-9]/.test(mode)){
           const threshold=+mode.slice(1)/1000
           if(doorOpen===null||doorOpen.u<threshold)setModel(spec.id,sign)
           for(let i=0;i<147;i++){
             if(doorOpen&&doorOpen.u<=threshold)break
             doorOpen=step()
             if(!doorOpen)break
           }
         }else door.rotation.y=0
         const P=V(...spec.pull);P.x*=sign
         const pos=p=>p.sub(hinge).applyQuaternion(door.quaternion).add(hinge)
         const cam=(a,b,d,f=40,head=P)=>{
            camera.position.copy(pos(head.clone().add(V(a*sign,b,d))))
            camera.lookAt(pos(head.clone()))
            camera.fov=f
         }
         bundle.visible=false;hero.visible=false;door.visible=true
         const wheel=V(...spec.wheel)
         if(mode==='inside')cam(-1.349,.038,.014,35,P.clone().add(V(0,-.137,.035)))
         if(mode==='angle')cam(-.938,.374,.728,29,P.clone().add(V(0,-.055,.025)))
         if(mode==='controls')cam(-.474,.499,-.121,24,P.clone().add(V(.029*sign,-.065,-.129)))
         if(mode==='pull')cam(-.336,.073,.284,28)
         if(/^[upqgh][0-9]/.test(mode)){
            hero.visible=true
            if(mode[0]==='p')cam(-.032,.184,-.353,32)
            else if(mode[0]==='q')cam(-.135,-.042,.452,30)
            else if(mode[0]==='g')cam(-.173,.346,.152,28)
            else if(mode[0]==='h'){
               const centre=V(...spec.handle);centre.x*=sign
               cam(.339,.208,-.192,33,centre)
            }else cam(-.573,.269,.326,33)
         }
         if(mode==='hand'||mode==='hinge'){
            setModel(spec.id,sign)
            let j=step()
            while(j&&j.u>(mode==='hand'?.664:.438))j=step()
            doorOpen=j
            if(mode==='hinge')cam(-.437,.301,-.291,39)
            else cam(-.477,.308,.379,39)
            bundle.visible=mode==='hinge'
         }
         if(mode==='glass'||mode==='upper'||mode==='bpost'||mode==='shell'){
            bundle.visible=true
            const a=spec.latch
            const z=mode==='bpost'?a:a+.182
            const p=V(-spec.width*.5,spec.height*.809,z)
            camera.position.copy(p).add(V(...(mode==='upper'?[-1.667,.438,-.876]:mode==='glass'?[-2.325,.143,1.208]:mode==='bpost'?[-.85,-.01,.041]:[-4.38,.452,1.771])))
            camera.lookAt(mode==='shell'?V(0,.742,.121):p)
            camera.fov=mode==='bpost'?35:mode==='shell'?36:31
         }
         camera.updateProjectionMatrix();r.render(scene,camera)
         const out=r.domElement.toDataURL('image/jpeg',.971)
         return {pic:out.split(',')[1],gl:r.getContext().getError(),angle:door.rotation.y}
      }
      return garage.map(q=>q.id)
   },{width,height})
   for(const id of cars==='all'?ids:cars.split(',')){
      await page.evaluate(id=>window.setModel(id),id)
      for(const v of views.split(',')){
         const {pic,gl}=await page.evaluate(v=>window.draw(v),v)
         assert.equal(gl,0);write(out+'/'+id+'-'+v+'.jpg',Buffer.from(pic,'base64'))
      }
      console.log(id,views)
   }
   assert.equal(errors.length,0,errors.join('\n'))
}finally{await browser.close()}

