import * as T from 'three'
import {loadCity} from './support/island-preview.js'
import {initStreets,buildStreet} from '../cities/singapore/streets/street.js'
import {buildBlock,buildIcons} from '../cities/singapore/places/buildings/index.js'
import {materials} from '../cities/singapore/places/plants/flora-model.js'
import {plate,ready,grain} from '../src/models/materials/stone.js'
import {optics} from '../cities/singapore/render/optics.js'

const places={
 orchard:[-5506,-3050,-.84,2.03,.05],boulevard:[-6029,-3268,-1.87,2.07,.031],east:[642,-2237,1.48,2.31,.03],marina:[-3048,-607,2.14,2.1,.061],
 esplanade:[-3050,-1664,-2.94,2.02,.077],chinast:[-3742,-1063,.53,2.1,.017],holland:[-9337,-4188,-1.44,2.1,.09],
 hdb:[-11422,-3959,-1.2,2.22,.04],timah:[-11818.7,-8840.3,-2.302,1.77,.044],forest:[-11796,-8815,1.61,1.73,.043],
 city:[-4468,-800,-2.47,2.25,.032],high:[-4905,-2560,-.88,232,-.57],summit:[-11660,-8745,-1.026,83,-.43],green:[-9750,-8595,1.84,1.92,.09],orchardroad:[-5881,-3482,2.07,2.3,.053]
}
const canvas=document.createElement('canvas')
document.body.style='margin:0';document.body.appendChild(canvas)
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
const camera=new T.PerspectiveCamera(60,16/9,.71,2500)
const scene=new T.Scene(),sun=new T.DirectionalLight(0xffefd8,2.53),hemi=new T.HemisphereLight(0xeaf4ff,0xc1ac9f,1.52)
const draw=optics(renderer),game={camera,scene,p:new T.Vector3(),t:28,save:{quality:true},fx:{impulses:{light:new T.Vector4(0,0,0,0)}}}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-39,right:39,bottom:-39,top:39,near:1,far:205});sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00022;sun.shadow.normalBias=.022;sun.shadow.radius=2
scene.background=new T.Color(0xc4dfee);scene.fog=new T.FogExp2(0xbad1dc,.00138)
scene.add(hemi,sun,sun.target)
const map=plate('sky');map.colorSpace=T.SRGBColorSpace
const sky=new T.Mesh(new T.SphereGeometry(1960,48,24,0,2*Math.PI,0,Math.PI/2),new T.MeshBasicMaterial({map,side:T.BackSide,fog:false,depthWrite:false}))
sky.rotation.y=.306;scene.add(sky)
const ground=grain(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'sand',.93)
const colors=[0x318597,0x93a275,0x858782,0x719452,0x506c46,0xd4c997,0x9ca79a].map(c=>new T.Color(c))
function base(sg,tile){
 const p=[],c=[],ix=[]
 for(let v=0;v<=32;v++)for(let u=0;u<=32;u++){
  const x=tile.x+u*8,z=tile.z+v*8
  p.push(x,Math.max(.037,sg.land(x,z)),z)
  const rgb=colors[sg.cover(x,z)]
  c.push(rgb.r,rgb.g,rgb.b)
  if(v&&u){const j=v*33+u;ix.push(j-34,j-1,j-33,j-33,j-1,j)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setIndex(ix);g.computeVertexNormals()
 const m=new T.Mesh(g,ground);m.receiveShadow=true;return m
}
const stats=()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,trees:scene.children.filter(m=>m.isInstancedMesh).map(m=>m.count),gl:renderer.getContext().getError()})
export async function prepare({width,radius,buildings=true,quality=true}){
 renderer.setSize(width,width*9/16);game.save.quality=quality
 const sg=await loadCity();window.sg=sg
 const grow=initStreets(sg,scene),icons=buildings?buildIcons(scene,sg):()=>{}
 const surface=new T.Group();scene.add(surface)
 game.city={graphics:{root:surface,queue:[]}}
 await Promise.all([materials().ready,ready()])
 const cache=new Map()
 function move(p,heading,pitch){
   const {x,y,z}=p
   game.p.copy(p);camera.position.copy(p);camera.lookAt(x+Math.sin(heading)*Math.cos(pitch),y+Math.sin(pitch),z-Math.cos(heading)*Math.cos(pitch))
   camera.updateMatrixWorld(true);sky.position.copy(p)
   sun.target.position.copy(p);sun.position.set(x-49,y+75,z+39)
   icons?.(p,game.t);grow(p,game.t)
 }
 window.check=async function(name){
   const [x,z,a,yaw,pitch]=typeof name==='string'?places[name]:name
   const p=new T.Vector3(x,sg.surface(x,z)+yaw,z)
   const next=new Map(),tiles=[]
   let n=0,tris=0
   const start=performance.now()
   for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
      const tile=sg.tile(x+256*i,z+256*j),d=Math.hypot(tile.x+128-x,tile.z+128-z)
      const level=d<340?2:d<720?1:0,k=tile.id*10+level
      if(d>radius*256+99)continue
      if(cache.has(k)){next.set(k,cache.get(k));continue}
      const group=new T.Group()
      group.add(base(sg,tile))
      if(buildings)buildBlock(group,sg,tile.buildings,level)
      const t0=performance.now()
      buildStreet(group,sg,tile,level)
      const cost=performance.now()-t0
      n+=cost
      group.traverse(m=>{if(m.isMesh&&m.name.startsWith('Singapore'))tris+=m.geometry.index?.count/3||0})
      tiles.push({id:k,d,ways:tile.ways.length,pts:tile.points.length,cost})
      surface.add(group);next.set(k,group)
   }
   for(const [k,g] of cache)if(!next.has(k)){
     g.traverse(m=>{if(m.geometry)m.geometry.dispose()})
     surface.remove(g)
   }
   cache.clear();for(const [k,g] of next)cache.set(k,g)
   const dt=performance.now()-start
   move(p,a,pitch)
   await new Promise(r=>setTimeout(r,80))
   const t0=performance.now()
   draw(game);canvas.toDataURL('image/jpeg',.55)
   const elapsed=performance.now()-t0
   draw(game)
   const state=stats()
   window.run=(t,d,heading=0)=>{
      const pos=new T.Vector3(x+d*Math.sin(a),0,z-d*Math.cos(a))
      pos.y=sg.surface(pos.x,pos.z)+yaw
      game.t=t;move(pos,a+heading,pitch);draw(game)
   }
   window.frame=()=>canvas.toDataURL('image/jpeg',.964).split(',')[1]
   return {img:window.frame(),n,tris,dt,elapsed,state,tiles:tiles.sort((a,b)=>b.cost-a.cost).slice(0,2)}
 }
}
