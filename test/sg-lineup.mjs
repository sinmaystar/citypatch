import {gameURL} from './game-url.mjs'
// Vehicle plates for the touch dispatch sheet. Extract the playable
// assets in a temporary scene, preserving their original local offsets.
import {launch} from './launch.mjs'
import {callFromGarage} from './road/garage.mjs'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {mkdirSync,writeFileSync} from 'node:fs'
const out='test/output/sg-lineup/'
mkdirSync(out,{recursive:true})
const bundle=(await build({stdin:{resolveDir:process.cwd(),contents:"import * as T from 'three';window.stage=T"},bundle:true,write:false,format:'iife',minify:true})).outputFiles[0].text
const browser=await launch()
try{
 const p=await browser.newPage({viewport:{width:1092,height:616}})
 await p.goto(gameURL())
 await p.waitForSelector('#city:enabled',{timeout:90000})
 await p.evaluate(()=>qa.manual());await p.click('#city')
 await callFromGarage(p,'altis',{x:-3814.2,z:-313.116,y:2.13,yaw:-1.013,pitch:-.15,raw:true})
 await p.addScriptTag({content:bundle})
 p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,211))})
 for(const kind of ['bike','moto','tank','car','boat','plane']){
   const shot=await p.evaluate(kind=>{
     const {g}=qa,T=window.stage
     const plugin={bike:'cycling',moto:'cycling',tank:'tank',car:'driving',boat:'boating',plane:'flight'}[kind]
     const layer=g.scene.getObjectByName('plugin/'+plugin)
     const plane=g.plugins.states.flight.planes[2]
     const hitbox=g.vehicles.find(body=>body.kind===kind&&(kind!=='car'||body.id==='delivery'))
     const position=kind==='plane'?plane.position:hitbox?.p
     const base=layer.children.find(model=>position&&model.userData.seat&&model.position.distanceTo(position)<.02)
     if(!base)return {err:'Missing '+kind+' at '+JSON.stringify(position)}
     const scene=new T.Scene(),root=new T.Group()
     scene.add(root)
     const render=window.publisher??=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
     render.setSize(1320,608)
     const canvas=render.domElement
     base.updateWorldMatrix(true,true)
     const inv=base.matrixWorld.clone().invert()
     const on=base.visible;base.visible=true
     base.traverse(m=>{if(m.isLOD)m.levels.forEach((q,i)=>q.object.visible=i===0)})
     base.traverseVisible(m=>{
       if(!m.isMesh||m.isSkinnedMesh||/contact|shadow|wake|headlight beam|afterburner/i.test(m.name))return
       if(m.material.opacity<.3||m.material.isShaderMaterial)return
       const mesh=m.isInstancedMesh?new T.InstancedMesh(m.geometry,m.material,m.count):new T.Mesh(m.geometry,m.material)
       if(m.isInstancedMesh)mesh.instanceMatrix=m.instanceMatrix
       mesh.matrix.multiplyMatrices(inv,m.matrixWorld)
       mesh.matrixAutoUpdate=false;root.add(mesh)
     })
     base.visible=on
     const light=(c,l,x,y,z)=>{const a=new T.DirectionalLight(c,l);a.position.set(x,y,z);scene.add(a)}
     scene.add(new T.HemisphereLight(0xfff8eb,0x98b3db,1.297))
     light(0xffe4bd,2.41,-4,5,-4);light(0xd5f1ff,2.16,1,3,3);light(0xfffded,.78,0,1,-3)
     const eye=new T.OrthographicCamera(-1,1,1,-1,.01,135)
     root.rotation.y=({car:1.11,boat:1.02,plane:.87,moto:1.17,bike:1.33,tank:1.147})[kind]-Math.PI
     root.rotation.x=kind==='plane'?.452:kind==='boat'?.314:kind==='tank'?.283:.122
     scene.updateMatrixWorld(true)
     const b=new T.Box3().setFromObject(root,true),span=b.getSize(new T.Vector3()),cen=b.getCenter(new T.Vector3())
     const half=Math.max(span.x*.5,span.y*.5*1320/608)*1.049
     eye.left=-half;eye.right=half;eye.top=half*608/1320;eye.bottom=-eye.top
     eye.position.copy(cen);eye.position.z+=61;eye.updateProjectionMatrix()
     render.render(scene,eye)
     const pic=document.createElement('canvas')
     pic.width=528;pic.height=243;const c=pic.getContext('2d')
     c.imageSmoothingQuality='high';c.drawImage(canvas,0,0,pic.width,pic.height)
     return {j:pic.toDataURL('image/webp',.968).split(',')[1],span:span.toArray(),count:root.children.length}
   },kind)
   console.log(kind,shot.span,shot.count,shot.err||'')
   assert.ok(shot.j&&shot.count>0&&shot.span.every(n=>Number.isFinite(n)&&n>0),shot.err??kind)
   writeFileSync(out+kind+'.webp',Buffer.from(shot.j,'base64'))
 }
}finally{await browser.close()}

