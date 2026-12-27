import {translator} from '../../src/engine/locale.js'
import en from './locales/en.json' with {type:'json'}
import cn from './locales/zh-CN.json' with {type:'json'}
import tw from './locales/zh-TW.json' with {type:'json'}

export const t=translator('plugin:basketball',{en,'zh-CN':cn,'zh-TW':tw})
export const modeKeys=['mode.free','mode.duel','mode.drill']

export function readText(key,data){
  if(!key)return ''
  const params={...data}
  if(params.kind)params.shot=t('shot.'+params.kind)
  if(Number.isFinite(params.meters))params.meters=t.number(params.meters,
     {minimumFractionDigits:1,maximumFractionDigits:1})
  if(Number.isFinite(params.contest))params.contest=t.number(params.contest,{style:'percent'})
  return t(key,params)
}
