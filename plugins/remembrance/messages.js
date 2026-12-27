import {translator} from '../../src/engine/locale.js'
import en from './locales/en.json' with {type:'json'}
import cn from './locales/zh-CN.json' with {type:'json'}
import tw from './locales/zh-TW.json' with {type:'json'}

export const t=translator('plugin:remembrance',{en,'zh-CN':cn,'zh-TW':tw})
