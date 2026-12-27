import {translator} from '../../../src/engine/locale.js'
import en from '../locales/places/en.json' with {type:'json'}
import cn from '../locales/places/zh-CN.json' with {type:'json'}
import tw from '../locales/places/zh-TW.json' with {type:'json'}

export const t=translator('city:singapore:places',{en,'zh-CN':cn,'zh-TW':tw})
