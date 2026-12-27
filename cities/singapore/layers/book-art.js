import {boundPages} from '../places/buildings/bindery.js'
import {translator} from '../../../src/engine/locale.js'
import en from '../locales/book-art/en.json' with {type:'json'}
import cn from '../locales/book-art/zh-CN.json' with {type:'json'}
import tw from '../locales/book-art/zh-TW.json' with {type:'json'}

const t=translator('city:singapore:book-art',{en,'zh-CN':cn,'zh-TW':tw})

export function layer(){
 return {
    pages:boundPages(),
    illustrationHeader:t('book.illustrationHeader'),
    textHeader:t('book.textHeader'),
    footer:t('book.footer')
 }
}
