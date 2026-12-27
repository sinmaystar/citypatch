import {locale,translator} from '../../src/engine/locale.js'
import en from './locales/en.json'
import cn from './locales/zh-CN.json'
import tw from './locales/zh-TW.json'

export const t=translator('studio',{en,'zh-CN':cn,'zh-TW':tw})

export function languageURL(path){
  const url=new URL(path,location.origin)
  if(new URLSearchParams(location.search).has('lang'))url.searchParams.set('lang',locale)
  return url.href
}

const cityText=new WeakMap()

export function placementName(pack,item){
  const key='models.'+item.id+'.name'
  const {labels}=pack
  if(!labels.bindings.some(([,label])=>label===key))return item.name
  if(!cityText.has(labels))cityText.set(labels,translator('city:'+pack.city.id,labels.tables))
  return cityText.get(labels).template(key)
}
