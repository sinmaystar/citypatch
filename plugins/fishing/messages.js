import {translator} from '../../src/engine/locale.js'
import en from './locales/en.json' with {type:'json'}
import cn from './locales/zh-CN.json' with {type:'json'}
import tw from './locales/zh-TW.json' with {type:'json'}

export const t=translator('plugin:fishing',{en,'zh-CN':cn,'zh-TW':tw})

export function measure(value,unit,digits=0){
  return t.number(value,{style:'unit',unit,minimumFractionDigits:digits,maximumFractionDigits:digits})
}

export const catchWeight=kg=>kg<1?measure(kg*1000,'gram'):measure(kg,'kilogram',2)
