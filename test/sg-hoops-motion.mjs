/* global go */
// Actual poses from the match at 120 Hz, photographed from four angles.
import {launch} from './launch.mjs'
import {build} from 'esbuild'
import {mkdirSync,writeFileSync} from 'node:fs'
const [tag='studio',W='620']=process.argv.slice(2)
const width=+W,height=Math.round(+W*1.267)
const out='test/output/sg-hoops/'+tag+'/'
mkdirSync(out,{recursive:true})
const source=`
import * as T from 'three'
import {hoopPlayer} from './plugins/basketball/motion.js'
import {pickup} from './plugins/basketball/match.js'
import {outdoorBall} from './plugins/basketball/art.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(${width},${height})
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.ACESFilmicToneMapping
const cam=new T.PerspectiveCamera(38,${width/height},.028,80)
const scene=new T.Scene();scene.background=new T.Color(0x8eaaa6)
const floor=new T.Mesh(new T.PlaneGeometry(48,48),new T.MeshStandardMaterial({color:0x548275}))
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true
scene.add(new T.HemisphereLight(0xe1f0fc,0xe6aa74,1.26),floor)
const l=new T.DirectionalLight(0xffefd4,2.974)
l.castShadow=true;l.position.set(2.8,3.8,-1.76);l.shadow.normalBias=.002;l.shadow.mapSize.set(2048,2048)
l.shadow.camera.left=l.shadow.camera.bottom=-4;l.shadow.camera.right=l.shadow.camera.top=4
scene.add(l,l.target);l.target.position.set(0,1,4)
const V=(...p)=>new T.Vector3(...p)
const home=hoopPlayer(scene,false),away=hoopPlayer(scene,true)
const ball=outdoorBall(scene),match=pickup({width:15,length:28,arc:6.75}),v=match.state
let last=0
window.go=(i,play=false)=>{
   if(i<last||!i){last=0;match.restart(play?1:0)}
   while(last<=i){
      let shot=v.home.shot
      match.update(1/120,{press:last===72,shoot:!shot||shot.age<shot.ideal-.005})
      home.draw(v.home,v,1/120);away.draw(v.away,v,1/120)
      ball.draw(v.ball)
      last++
   }
   home.avatar.root.visible=!play
   away.avatar.root.visible=play
   ball.mesh.visible=!play
   const p=play?v.away:v.home
   const obj=play?away:home
   const mid=V(p.x,1.017+p.jump*.722,p.z)
   const mats=[.52,1.494,3.452,null]
   const photos=mats.map((theta,k)=>{
      if(theta!==null){
         const a=theta-p.yaw
         cam.position.set(p.x+Math.sin(a)*3.927,1.294,p.z-Math.cos(a)*3.927)
         cam.lookAt(mid)
      }else{
         const o=play?obj.avatar.arms[1].hand.getWorldPosition(V()):v.ball.p
         const a=.933-p.yaw
         cam.position.copy(o).add(V(.691*Math.sin(a),.207,-.691*Math.cos(a)))
         cam.lookAt(o)
      }
      r.render(scene,cam)
      return r.domElement.toDataURL('image/jpeg',.968).split(',')[1]
   })
   return {photos,age:v.home.shot?.age,dh:obj.avatar.arms.map((o,j)=>+o.hand.getWorldPosition(V()).distanceTo(v.ball.p).toFixed(4))}
}`
const code=(await build({stdin:{resolveDir:process.cwd(),contents:source},bundle:true,write:false})).outputFiles[0].text
const b=await launch()
try{
 const p=await b.newPage({viewport:{width,height}})
 p.on('pageerror',e=>console.error(e))
 await p.addScriptTag({content:code})
 for(const play of [false,true])for(const k of (play?[0,54,102,156,174]:[0,9,16,27,39,52,70,77,88,102,114,124,132,138,140,141,142,146,151,159,172,187,201])){
   const a=await p.evaluate(arg=>go(...arg),[k,play])
   a.photos.forEach((jpg,j)=>writeFileSync(out+(play?'guard':'shot')+k+'-'+j+'.jpg',Buffer.from(jpg,'base64')))
   console.log(play,k,a.age?.toFixed(3),a.dh)
 }
}finally{await b.close()}
