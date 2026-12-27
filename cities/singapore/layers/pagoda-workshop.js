import {translator} from '../../../src/engine/locale.js'
import en from '../locales/pagoda-workshop/en.json' with {type:'json'}
import cn from '../locales/pagoda-workshop/zh-CN.json' with {type:'json'}
import tw from '../locales/pagoda-workshop/zh-TW.json' with {type:'json'}
import {M,stations,rounds,islands} from '../places/heritage/market-plan.js'
import {Fit,brass,bronze,teak,cane,mahogany,metal,china,woven,stone,grain,screen,opal} from '../places/heritage/market-work.js'
import {cup,teapot,tumbler} from '../places/heritage/market-retail.js'
import {contactBatch} from '../places/heritage/market-contact.js'

const t=translator('city:singapore:pagoda-workshop',{en,'zh-CN':cn,'zh-TW':tw})

function counter(id,index,z){
 const [,at,,,top]=islands[index]
 return {id,x:stations[id].x,z,yaw:Math.PI,counter:at,top}
}

export const service=[
 counter('gift',0,5.071),counter('press',1,10.172),counter('bar',2,8.331),
 {id:'seat',x:-1.65,z:5.096,yaw:-Math.PI/2}
].map(s=>Object.freeze({...s,sign:t('pagoda.station.'+s.id)}))

const fittings={Fit,brass,bronze,teak,cane,mahogany,metal,china,woven,stone,grain,screen,opal,cup,teapot,tumbler,contactBatch}

export function layer(scene){
  const shop=scene.pagodaHouse
  return {
    frame:M,stations:shop?service:[],table:rounds[1],fittings,
    finishes(){
      if(shop?.folio)return {folio:shop.folio,material:shop.material,clear:shop.clear}
    }
  }
}
