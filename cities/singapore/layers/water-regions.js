import {waters,outline} from '../art/sg-fish/habitat.js'
import {contains} from '../map/data.js'
import {translator} from '../../../src/engine/locale.js'
import en from '../locales/water-regions/en.json' with {type:'json'}
import cn from '../locales/water-regions/zh-CN.json' with {type:'json'}
import tw from '../locales/water-regions/zh-TW.json' with {type:'json'}

const tables={en,'zh-CN':cn,'zh-TW':tw}

const t=translator('city:singapore:water-regions',tables)

let shorelines
function rings(){
 if(shorelines)return shorelines
 const bytes=Uint8Array.from(atob(outline),c=>c.charCodeAt(0))
 let offset=0
 return shorelines=waters.map(([left,top,right,bottom,k,name,n])=>{
   const pts=new Int16Array(bytes.buffer,offset,n*2)
   offset+=n*4
   return {left,top,right,bottom,k,name:t(name),pts}
 })
}
const region=(name,habitat,zone)=>({name,habitat,zone})
function waterRegion(sg,x,z,depth=sg.water(x,z)-sg.land(x,z)){
 for(const r of rings()){
   if(!contains(r,x,z))continue
   if(r.k===1)return region(r.name,'fresh',depth<3?'lake-shallows':'lake-depths')
   if(r.k===2)return region(r.name,'estuary','estuary')
   return region(t('sea.southern-reef',{name:r.name}),'reef','outer-reef')
 }
 if(z<-13000)return region(t('sea.johor-strait'),'estuary','strait-north')
 if(z>2520&&z<11020&&x<-2900&&x>-20900&&depth<14.3)
   return region(t('sea.southern-islands'),'reef','south-islands')
 if(depth>12.5)return region(t('sea.singapore-strait'),'pelagic','strait-south')
 return region(t('sea.coast'),'shore','seafront')
}

export function layer(scene){
 return Object.freeze({at:(x,z,depth)=>waterRegion(scene,x,z,depth)})
}
