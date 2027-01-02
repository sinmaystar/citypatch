import * as T from 'three'
import {transfer,onSite} from './support/airport-diagnostic.js'
import {ready} from '../src/models/materials/stone.js'
import {atmosphere} from '../cities/singapore/render/horizon.js'
import {optics} from '../cities/singapore/render/optics.js'
import {loadCity,loadSurface} from './support/island-preview.js'
import {CityRenderer} from '../cities/singapore/world/world.js'
import {create as wheelRide} from '../plugins/wheel/index.js'
import {create as skytrainRide} from '../plugins/skytrain/index.js'
import {mountProjection} from '../cities/singapore/places/resort/rain-projection.js'
import {layer as wheelLayer} from '../cities/singapore/layers/wheel.js'
import {layer as skytrainLayer} from '../cities/singapore/layers/skytrain.js'
import wheelSettings from '../cities/singapore/plugins/wheel.json'
import skytrainSettings from '../cities/singapore/plugins/skytrain.json'
import {frameCast} from '../src/models/people/cast.js'
import {crowdRenderer} from '../cities/singapore/people/people-pose.js'
import {shuttleSDK} from './support/shuttle-sdk.js'
import {FLYER,stationWorld} from '../cities/singapore/places/resort/orbit.js'

async function montage(renderer,coords,travel=0,count=16,riding=false){
 const canvas=document.createElement('canvas'),frame=document.createElement('canvas')
 const w=384,h=216
 frame.width=w;frame.height=h
 canvas.width=w*4;canvas.height=h*Math.ceil(count/4)
 const ctx=canvas.getContext('2d'),copy=frame.getContext('2d',{willReadFrequently:true})
 let last=null
 const changes=[],tris=[],errors=[]
 for(let i=0;i<count;i++){
   const c=[...coords]
   c[0]+=i*travel;c[7]=(coords[7]??.75)+i/30
   const info=riding?await window.fare('motion_'+1/30,false):window.snap(c,i===0,false)
   tris.push(info.tri)
   if(info.gl)errors.push([i,info.gl])
   copy.drawImage(renderer.domElement,0,0,w,h)
   ctx.drawImage(frame,(i%4)*w,Math.floor(i/4)*h)
   const px=copy.getImageData(0,0,w,h).data
   if(last){
     let delta=0,spikes=0
     for(let k=0;k<px.length;k+=4){
       const d=Math.abs(px[k]-last[k])*.3+Math.abs(px[k+1]-last[k+1])*.59+Math.abs(px[k+2]-last[k+2])*.11
       delta+=d
       if(d>38)spikes++
     }
     changes.push([+(delta/w/h).toFixed(3),spikes])
   }
   last=px
 }
 return {uri:canvas.toDataURL('image/png'),changes,tris:[Math.min(...tris),Math.max(...tris)],errors}
}
window.boot=async ()=>{
 const sg=await loadCity()
 await loadSurface(sg)
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(innerWidth,innerHeight)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 document.body.appendChild(renderer.domElement)
 window.montage=(c,travel)=>montage(renderer,c,travel)
 const camera=new T.PerspectiveCamera(57,innerWidth/innerHeight,.28,12900)
 const scene=new T.Scene()
 const game={scene,sg,camera,renderer,p:new T.Vector3(),vel:new T.Vector3(),swim:false,t:0,save:{quality:1},fx:{impulses:{light:new T.Vector4(0,0,0,0)}}}
 const sky=atmosphere(scene,renderer,sg),paint=optics(renderer)
 const baseWeather=sg.weather?.read()
 // Capture submitted primitives rather than counting all model faces.
 // Count instancing, indexed geometry, active clips and auxiliary passes.
 let record
 const submit=renderer.renderBufferDirect
 renderer.renderBufferDirect=function(camera,scene,geometry,material,object,group){
   if(record&&object?.isMesh){
     const n=Math.min(group?.count??Infinity,geometry.drawRange.count,
         geometry.index?.count??geometry.attributes.position?.count??0)
     const triangles=n/3*(object.isInstancedMesh?object.count:
               geometry.isInstancedBufferGeometry?geometry.instanceCount:1)
     const name=object.name||object.parent?.name||'Other'
     record.set(name,(record.get(name)||0)+triangles)
   }
   return submit.apply(this,arguments)
 }
 window.traceSubmissions=()=>{
   record=new Map()
   paint(game)
   const summary=[...record].sort((a,b)=>b[1]-a[1]).slice(0,36)
   record=null
   return summary
 }
 let project
 window.changeWeather=(hour,mode,cue)=>{
   sg.weather?.set(hour==null?baseWeather:{hour:+hour,mode:mode||'clear',rate:0})
   if(cue&&cue!=='orchid')throw Error('Unknown light cue '+cue)
   if(cue)project??=mountProjection(sg,()=>{})
   project?.(cue?1:0)
 }
 const start=performance.now()
 const city=new CityRenderer(game,{streamIcons:false})
 game.city={graphics:city,active:true,action:{station:{root:new T.Group()}}}
 console.log('City initialized in '+Math.round(performance.now()-start)+' ms')
 await Promise.all([city.ready,ready()])
 const guests=frameCast()
 sg.submitGuest=guests.submit
 let wheel,sdk,passengers,cleanup=[]
 function clearRide(){
   sdk?.ctx.focus.end('reset')
   wheel?.dispose?.()
   for(const close of cleanup.splice(0).reverse())close()
 }
 window.fare=async(params,captureFrame=true)=>{
   const [label,seconds='0',button='',view='',angle='',motion='']=params.split('_')
   if(label.startsWith('ride-APM2')||label.startsWith('ride-APM3')){
     clearRide()
     const gate=transfer[+label.startsWith('ride-APM2')]
     onSite(gate.x,gate.y,gate.z,game.p)
     sdk=shuttleSDK({layer:{skytrain:skytrainLayer(sg,{onDispose:fn=>cleanup.push(fn)})},config:skytrainSettings.config,position:game.p,clock:game.t,camera,scene})
     sdk.state.yaw=gate.sign*.5*Math.PI+.40362;sdk.state.pitch=.04
     wheel=sdk.use(skytrainRide)
     const service=wheel.near()
     if(!service?.fn)throw Error('Skytrain station was not reachable')
     service.fn()
   }else if(!wheel){
     stationWorld(game.p,FLYER.lobby,.113,FLYER.lobbyZ)
     sdk=shuttleSDK({layer:{wheel:wheelLayer(sg,{onDispose:fn=>cleanup.push(fn)})},config:wheelSettings.config,position:game.p,clock:game.t,camera,scene})
     sdk.state.yaw=.908;sdk.state.pitch=.04
     wheel=sdk.use(wheelRide)
     await wheel.ready
     const gate=wheel.near()
     if(!gate)throw Error('Flyer lobby was not reachable')
     gate.fn()
   }
   const count=Math.max(1,Math.round(+seconds*60))
   const dt=+seconds/count
   sdk.input.keys=new Set(motion.split('+'));sdk.input.taps=new Set(button.split('+'))
   if(view!=='')sdk.state.yaw=+view
   if(angle!=='')sdk.state.pitch=+angle
   for(let i=0;i<count;i++){
     guests.beginFrame()
     sdk.step(dt,false)
   }
   game.t=sdk.state.time
   const rider=wheel.eye(camera)
   if(!rider)throw Error('Ride ended at '+label)
   if(guests.poses.length)passengers??=crowdRenderer(scene,144)
   passengers?.([],game.t,camera,[],guests.poses)
   city.update(true);sky(game.t,camera,game.p,null);paint(game)
   if(!captureFrame)return {tri:renderer.info.render.triangles,gl:renderer.getContext().getError()}
   const capture=document.createElement('canvas')
   capture.width=renderer.domElement.width;capture.height=renderer.domElement.height
   const ctx=capture.getContext('2d')
   ctx.drawImage(renderer.domElement,0,0)
   wheel.draw(ctx,capture.width,capture.height)
   return {uri:capture.toDataURL('image/png'),time:+game.t.toFixed(3),phase:+(wheel.state.phase??wheel.state.progress).toFixed(5),tri:renderer.info.render.triangles,gl:renderer.getContext().getError()}
 }
 window.passage=async params=>{
   if(params)await window.fare(params,false)
   return montage(renderer,[0],0,16,true)
 }
 window.snap=([x,y,z,dx,dy,dz,fov=56,time=0],force=true,save=true)=>{
   const t=performance.now()
   game.p.set(x,y,z);game.t=time
   camera.position.copy(game.p)
   const elevated=Math.abs(y-209)<4&&Math.hypot(x+2376,z+954)<181
   camera.near=elevated?.152:Math.min(1.3,Math.max(.21,y*.024))
   camera.fov=fov;camera.lookAt(dx,dy,dz)
   camera.updateMatrixWorld();camera.updateProjectionMatrix()
   city.update(force);sky(time,camera,game.p,null)
   const a=performance.now()
   paint(game)
   const uri=save?renderer.domElement.toDataURL('image/png'):null
   return {uri,generate:Math.round(a-t),render:Math.round(performance.now()-a),draws:renderer.info.render.calls,tri:renderer.info.render.triangles,ground:sg.land(x,z),gl:renderer.getContext().getError()}
 }
}
