import {translator} from '../../../src/engine/locale.js'
import en from '../locales/travel/en.json' with {type:'json'}
import cn from '../locales/travel/zh-CN.json' with {type:'json'}
import tw from '../locales/travel/zh-TW.json' with {type:'json'}

const tables={en,'zh-CN':cn,'zh-TW':tw}

export const t=translator('city:singapore:travel',tables)
export const aliasesFor=key=>[...new Set(Object.values(tables).map(table=>table[key]))]
export const distance=m=>m>=1000?
  t.number(m/1000,{style:'unit',unit:'kilometer',minimumFractionDigits:2,maximumFractionDigits:2}):
  t.number(m,{style:'unit',unit:'meter',maximumFractionDigits:0})
