import {t as msg} from './messages.js'
import {t as core} from '../../../src/engine/messages.js'
import {featured} from '../travel/landmarks.js'
import {mapLandmarks} from '../../../src/client/atlas-content.js'
import {controls} from '../../../src/client/controls.js'
import {$,presentation} from './menu.js'
import {drawingRatio,surfaceOptions} from '../../../src/engine/display.js'
import {fixedLoop,playerTicks} from '../../../src/engine/loop.js'
import {launch} from '../../../src/client/launch.js'
import {loadingError,pack,navText} from '../../../src/client/chooser.js'
import {loadPlaces} from '../../../src/models/places.js'
import * as T from 'three'
import {buildBlock} from '../places/buildings/index.js'
import {hendersonTile} from '../places/parks/henderson.js'
import {replaceFootprints} from '../../../src/engine/survey/surface.js'
import {loadCity} from '../map/load.js'
import {City} from './play.js'
import {AudioBus} from './audio.js'
import {optics} from '../render/optics.js'
import {ready} from '../../../src/models/materials/stone.js'
import {Game} from './game.js'
import {HUD} from './hud.js'

function stage(index,message){
 const bar=$('#progress')
 if(!bar)return
 bar.dataset.rendering=''
 if(__QA__)performance.mark(message)
 bar.style.setProperty('--stage',index+'%')
 bar.setAttribute('aria-valuenow',String(index))
 bar.firstElementChild.textContent=message
}
function present(){
 if(typeof scheduler!=='undefined'&&scheduler.yield)return scheduler.yield()
 return new Promise(resolve=>setTimeout(resolve,0))
}
async function boot(startup){
 stage(9,msg('loading.coast'))
 const canvas=$('#world'),hud=new HUD($('#hud')),audio=new AudioBus()
 let manual=false
 // The HDR target stores surface codes in its spare alpha channel.
 // Three creates an RGBA context even when alpha:false is passed. Request
 // an opaque default buffer explicitly so direct renders and JPEG exports
 // cannot composite those codes as if a stone pavement were transparent.
 const {software,compact,settings}=surfaceOptions()
 if(compact)canvas.dataset.compact=''
 if(software)canvas.dataset.rasterizer='software'
 const context=canvas.getContext('webgl2',settings)
 if(!context)throw new Error(core('error.webgl'))
 const renderer=new T.WebGLRenderer({canvas,context,...settings})
 const paint=optics(renderer)
 // Concurrent packet failures share a single retry button.
 let paused
 const retry=pack.offline?null:error=>{
   if(startup.failed)throw error
   return paused??=new Promise(resume=>{
     loadingError(navText('load.error',{city:pack.city.title}),resume)
   }).finally(()=>{paused=null})
 }
 const sg=await loadCity(pack.survey,{compact,waitForRetry:retry})
 sg.waitForRetry=retry
 replaceFootprints(sg,pack.placements)
 sg.software=software
 stage(36,msg('loading.greens'))
 await present()
 const camera=new T.PerspectiveCamera(61,innerWidth/innerHeight,.05,12800)
 const input={keys:new Set(),taps:new Set(),mx:0,mz:0,dx:0,dy:0}
 let g,viewRatio=1,photoRatio=1
 const resize=()=>{
   const ratio=Math.min(g?.save.quality?1.68:1,Math.sqrt((g?.save.quality?3200000:1100000)/(innerWidth*innerHeight)),devicePixelRatio)
   viewRatio=drawingRatio(innerWidth,innerHeight,ratio,software,compact)
   photoRatio=compact?viewRatio:ratio
   renderer.setDrawingBufferSize(innerWidth,innerHeight,viewRatio)
   if(g)renderer.shadowMap.enabled=!software&&!compact&&!!g.save.quality
   camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();hud.resize()
 }
 g=new Game(pack,renderer,camera,audio,{
  earned:n=>{hud.gain=n;hud.gainTime=g.t+1.4},
  note:s=>{hud.note=s;hud.until=g.t+3.7},resize
 },sg)
 g.hud=hud
 g.software=software
 g.compact=compact
 stage(53,msg('loading.landmarks'))
 await present()
 g.places=await loadPlaces(g,pack)
 sg.community=g.places
 g.places.update(g.p)
 g.touch=matchMedia('(pointer:coarse)').matches
 document.body.classList.toggle('touch',g.touch)
 g.city=new City(g)
 // Graphics can fail before plugin installation finishes. A fatal error
 // owns the reload action even if another packet fails afterwards.
 g.city.graphics.ready.catch(startup.fail)
 g.landmarks=g.city.graphics.landmarks
 await g.install()
 resize()
 window.addEventListener('resize',resize)
 function render(){
   const ratio=g.plugins.capturing?photoRatio:viewRatio
   if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio)
   g.present(paint)
   ui.draw()
 }
 const tick=playerTicks(input,(dt,controls)=>g.tick(dt,controls))
 const loop=fixedLoop({active:()=>g.active&&!manual,tick,render,catchUp:software?.2:.1})
 const ui=controls(g,loop,input,presentation(audio))
 window.addEventListener('pagehide',event=>{
   g.plugins.flush()
   if(!event.persisted){loop.stop();ui.dispose();g.plugins.dispose()}
 })
 if(__QA__){
   const {play,open,pause,resume,clear,push,stop}=ui
   window.qa={featured:[...mapLandmarks(pack.map,[],pack.labels?.tables),...featured],g,hud,input,buildBlock,hendersonTile,Group:T.Group,render,play,open,pause,resume,clear,
     look:(dx,dy)=>g.look(dx,dy),
     go:(x,y,z,yaw=0,pitch=-.19)=>g.arrive({x,y,z,yaw,pitch,raw:true}),
     get playing(){return g.active},
     get locked(){return document.pointerLockElement===canvas},
     step:()=>tick(1/60),advance(n=1){for(let i=0;i<n;i++)tick(1/60);render()},
     manual(v=true){manual=v;clear()},push,stop}
 }
 audio.start(true)
 stage(69,msg('loading.fronts'))
 await ready()
 g.arrive(pack.map.spawn)
 g.city.graphics.update(true)
 const preparation=software||compact?null:paint.prepare(g)
 await present()
 if(!compact&&g.plugins.roadTravel(false))g.guidance.prepare()
 await g.city.graphics.ready
 delete sg.waitForRetry
 stage(83,msg('loading.light'))
 await preparation
 stage(94,msg('loading.render'))
 g.positionCamera(0);g.updateLight()
 render()
 // Wait for the first textured frame and its reflection to leave the GPU
 // queue before a click can reveal the world. This is the only boot fence.
 await new Promise(resolve=>requestAnimationFrame(resolve))
 stage(100,msg('loading.ready'))
 if($('#progress'))$('#progress').hidden=true
 $('#title').classList.add('ready')
 $('#city').disabled=false;$('#city').textContent=navText('tools.explore',{city:pack.city.title})
 loop.start()
 return loop
}
launch(boot)
