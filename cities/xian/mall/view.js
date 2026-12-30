import {ShapeUtils,Vector2} from 'three'
import {Masonry} from '../heritage/mesh.js'
import {frame,side} from '../zhonglou/architecture.js'
import {M,material} from './material.js'
import {limitFloors,limitGallery} from './visibility.js'
import {parking} from './parking.js'
import {retail} from './retail.js'
import {garden} from './garden.js'
import {gallery} from './gallery.js'
import {frontage} from './frontage.js'
import {west,court,east} from './layout.js'

function deck(m,f){
 const {ring,holes,y,i}=f
 const openings=i===10?[west,court,east,...holes]:holes
 const vector=([x,z])=>new Vector2(x,z)
 const edges=ring.map(vector)
 const cuts=openings.map(([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]].map(vector))
 const vertices=[edges,...cuts].flat()
 const plate=i===10?M.roof:i>8?M.parking:M.floor
 const point=(index,h)=>[vertices[index].x,h,vertices[index].y]
 for(const [a,b,c] of ShapeUtils.triangulateShape(edges,cuts)){
  m.quad(plate,point(a,y),point(b,y),point(c,y),point(c,y))
  if(i>0&&m.level===2)m.quad(M.ceiling,point(a,y-.52),point(c,y-.52),point(b,y-.52),point(b,y-.52))
 }
 if(m.level===2)for(const [a,b,c,d] of holes){
  const shade=[.73,.73,.986,.986]
  for(const z of [b,d])m.wall(a,y-.52,c,y,z,M.fascia,undefined,shade)
  for(const x of [a,c])m.quad(M.fascia,[x,y-.52,b],[x,y-.52,d],[x,y,d],[x,y,b],undefined,shade)
 }
}

export function drawMall(root,data,tile,level,uniforms){
 const site=data.mall.tiles.get(tile.id)
 if(!site)return
 const exterior=new Masonry(level),glazing=new Masonry(level)
 frontage(exterior,glazing,site)
 const m=frame(exterior,0,0,0)
 for(const f of site.floors)if(level===2||f.i===10)deck(m,f)
 if(level===2){
  const ring=site.floors[0].ring
  for(let j=0;j<4;j++){
   const s=side(exterior,0,...ring[j],...ring[(j+1)%4])
   s.wall(-s.span/2,407.9,s.span/2,417.9,0,M.column)
  }
 }
 function add(batch,section,clear=false){
  if(!batch.used)return
  const obj=batch.mesh(material(uniforms,clear,data.mall))
  obj.name='Xiaozhai SAGA / '+section
  obj.castShadow=section==='shell'&&level>=0
  obj.receiveShadow=section==='shell'&&level>=0
  root.add(obj)
  return obj
 }
 add(exterior,'shell')
 if(level===2){
  const inside=new Masonry(level)
  const afterFlights=gallery(inside,glazing,site)
  const rain=new Masonry(level)
  const firstPlant=garden(inside,rain,site)
  add(rain,'cascade',true)
  limitGallery(add(inside,'gallery'),afterFlights,firstPlant)
  const shops=new Masonry(level)
  const starts=[0]
  for(const f of site.floors){
   if(f.i<9)retail(shops,glazing,site,f)
   else parking(shops,site,f)
   starts.push(shops.used)
  }
  limitFloors(add(shops,'stores'),site.floors,starts)
 }
 add(glazing,'glass',true)
}
