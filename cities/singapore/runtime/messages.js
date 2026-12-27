import {translator} from '../../../src/engine/locale.js'
import en from '../locales/runtime/en.json' with {type:'json'}
import cn from '../locales/runtime/zh-CN.json' with {type:'json'}
import tw from '../locales/runtime/zh-TW.json' with {type:'json'}

export const t=translator('city:singapore:runtime',{en,'zh-CN':cn,'zh-TW':tw})
