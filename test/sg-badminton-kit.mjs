/* global picture */
import {launch} from './launch.mjs'
import {build} from 'esbuild'
import {mkdirSync,writeFileSync as write} from 'node:fs'
import assert from 'node:assert/strict'
const [tag='CourtKit',W='834']=process.argv.slice(2)
assert(/^[a-zA-Z0-9_-]+$/.test(tag))
const width=+W,height=Math.round(width*1.251)
const out='test/output/sg-hunt/'+tag
mkdirSync(out,{recursive:true})
const source=`
import * as T from 'three'
import {makeActor} from './src/models/actors/actors.js'
import {sportPalm,courtPlayer} from './src/models/actors/rig-racket.js'
import {poolKit} from './plugins/swimming/outfit.js'
import {stroke} from './plugins/swimming/stroke.js'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(${width},${height})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
document.body.appendChild(renderer.domElement)
const camera=new T.PerspectiveCamera(36,${width/height},.025,121)
const scene=new T.Scene();scene.background=new T.Color(0x88969a)
scene.add(new T.HemisphereLight(0xe4f4ff,0xd5a785,1.702))
const key=new T.DirectionalLight(0xffebd8,2.293)
key.castShadow=true;key.position.set(3,3,-2);key.shadow.mapSize.set(2048,2048)
key.shadow.normalBias=.002
scene.add(key)
const board=new T.Mesh(new T.PlaneGeometry(52,52),new T.MeshStandardMaterial({color:0x5d8879}))
board.receiveShadow=true
board.rotation.x=-Math.PI/2;scene.add(board)
const ball=new T.Mesh(new T.SphereGeometry(.12,64,48),new T.MeshStandardMaterial({color:0xbc5724}))
ball.castShadow=true;ball.receiveShadow=true;scene.add(ball)
const swimmer=makeActor();scene.add(swimmer)
const player=[courtPlayer({sport:'basketball'}),courtPlayer({sport:'badminton',away:true})]
for(const p of player)scene.add(p.root)
const v=(...p)=>new T.Vector3(...p)
window.picture=(k,angle)=>{
   for(let i=0;i<2;i++)player[i].root.visible=k<5&&+(k>=3)===i
   swimmer.visible=k>=5
   if(swimmer.visible){
     const moving=k===6,rig=stroke()
     const locomotion={outfit:poolKit,frame:moving?rig.frame:()=>{}}
     for(let i=0;i<20;i++)swimmer.userData.pose({t:3.7+i*.017,dt:.017,speed:moving?2.287:0,swim:moving,locomotion})
   }
   const p=player[+(k>=3)]
   ball.visible=k<3
   let left,right,leftQ,rightQ
   const jump=k===2?.274:0
   const offset=k===0?v(0,1.27,-.495):k===1?v(.081,1.789,-.433):v(.113,2.051+jump,-.279)
   const hold=k===0?v(.88,-.22,.334).normalize():k===1?v(.23,-.726,.589).normalize():v(.135,-.926,.323).normalize()
   const guide=k===0?v(-.892,-.218,.371).normalize():k===1?v(-1,.017,.076).normalize():v(-.92,-.34,.189).normalize()
   right=offset.clone().addScaledVector(hold,.145)
   left=offset.clone().addScaledVector(guide,.145)
   rightQ=sportPalm(1,hold.negate(),k===0?v(0,0,-1):v(0,1,-.449))
   leftQ=sportPalm(-1,guide.negate(),v(-.14,.726,-.803))
   if(k===2)left.y-=.154
   ball.position.copy(offset)
   if(k===3){left=v(-.367,1.28,-.473);right=v(.275,1.315,-.497);leftQ=rightQ=null}
   if(k===4){left=v(-.499,1.184,-.336);right=v(.783,1.728,-.128);leftQ=rightQ=null}
   p.pose({dt:0,t:4.235,jump,left,right,leftQ,rightQ,crouch:k===0?.456:k===1?.21:k===3?.432:0,pitch:k===3?-.244:-.012,lookX:.082,roll:k===4?.098:0,turn:k===4?.43:0})
   if(angle===4){camera.position.copy(offset).add(v(.409,.386,-.499));camera.lookAt(offset)}
   else{
      camera.position.set(Math.sin(angle)*3.848,1.309,-Math.cos(angle)*3.848)
      camera.lookAt(0,k===2?1.134:.932,0)
   }
   if(k===7){camera.position.set(.323,.215,-.703);camera.lookAt(0,.134,-.031)}
   renderer.render(scene,camera)
   const palms=p.arms.map((a,i)=>a.hand.getWorldPosition(v()).distanceTo(i?right:left))
   return [renderer.domElement.toDataURL('image/jpeg',.959).split(',')[1],palms]
}`
const code=(await build({stdin:{resolveDir:process.cwd(),contents:source},bundle:true,write:false})).outputFiles[0].text
const b=await launch()
try{
 const page=await b.newPage({viewport:{width,height}})
 page.on('pageerror',e=>console.error(e.message))
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,480))})
 await page.addScriptTag({content:code})
 for(let i=0;i<8;i++){
    let last
    for(const [j,a] of [0,.831,1.571,3.561,...(i<3?[4]:[])].entries()){
       const [raw,dist]=await page.evaluate(([i,a])=>picture(i,a),[i,a])
       write(out+'/pose'+i+'_'+j+'.jpg',Buffer.from(raw,'base64'))
       last=dist
    }
    console.log(i,last.map(x=>+(x*1000).toFixed(4)))
 }
}finally{await b.close()}
