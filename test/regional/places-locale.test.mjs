import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {test} from 'node:test'
import {readCatalog} from '../../tools/locales.mjs'
import {languages} from '../../src/engine/locale.js'

const catalogs=readCatalog('cities/singapore/locales/places')
const reader=readCatalog('cities/singapore/locales/book-art')
const signs=readCatalog('cities/singapore/locales/pagoda-workshop')
const chapters=['bumboat','gardens','tides','postcards']
const stations=['gift','press','bar','seat']
const samples={
 en:{heading:'By the River',line:'At low tide',press:'Print a postcard'},
 'zh-CN':{heading:'河上岁月',line:'退潮以后',press:'套印明信片'},
 'zh-TW':{heading:'河上歲月',line:'退潮以後',press:'套印明信片'}
}

for(const locale of languages){
 test('Book pages and workshop station prompts display '+locale,()=>{
   const probe=execFileSync(process.execPath,['--input-type=module','-e',`
     Object.defineProperty(globalThis,'navigator',{value:{languages:[process.argv[1]]}})
     const {layer}=await import('./cities/singapore/layers/book-art.js')
     const {layer:workshop}=await import('./cities/singapore/layers/pagoda-workshop.js')
     const {pages,illustrationHeader,textHeader,footer}=layer()
     const {stations}=workshop({pagodaHouse:{}})
     console.log(JSON.stringify({pages,illustrationHeader,textHeader,footer,stations}))
   `,locale],{encoding:'utf8'})
   const view=JSON.parse(probe),messages=catalogs[locale],sample=samples[locale]
   for(const key of ['textHeader','illustrationHeader','footer']){
     assert.ok(view[key])
     assert.equal(view[key],reader[locale]['book.'+key])
     assert.equal(messages['book.'+key],undefined)
   }
   assert.equal(view.pages[0].heading,sample.heading)
   assert.ok(view.pages[0].lines[0].startsWith(sample.line))
   assert.deepEqual(view.pages.map(page=>page.heading),chapters.map(id=>messages['book.'+id+'.heading']))
   for(const [index,page] of view.pages.entries()){
     const key='book.'+chapters[index]
     assert.equal(page.title,messages[key+'.title'])
     assert.equal(page.lines.join('\n'),messages[key+'.body'])
     assert.equal(page.lines.length,8,'The open spread reserves eight rows')
   }
   assert.deepEqual(view.stations.map(({id,sign})=>[id,sign]),stations.map(id=>[id,signs[locale]['pagoda.station.'+id]]))
   assert.equal(view.stations[1].sign,sample.press)
 })
}
