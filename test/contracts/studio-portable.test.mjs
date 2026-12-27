import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cpSync,existsSync,globSync,mkdtempSync,readFileSync,realpathSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {districtContent,newCity} from '../../tools/cities.mjs'
import {createPublicModel} from '../../tools/model-cli.mjs'
import {inspectMarkup,inspectModule} from '../../tools/check-locales.mjs'
import {readCatalog} from '../../tools/locales.mjs'

const read=path=>readFileSync(path,'utf8')

test('the layout editor ships complete catalogs and every static UI label resolves',()=>{
  const dir='tools/studio/locales'
  const {en}=readCatalog(dir,['language','language.change'])
  const sources=globSync('tools/studio/*.{js,html}')
  const errors=[]
  for(const file of sources){
    const body=read(file)
    if(file.endsWith('.html'))inspectMarkup(body,en,problem=>errors.push(file+' — '+problem))
    else errors.push(...inspectModule(file,body,path=>readCatalog(path).en))
  }
  assert.deepEqual(errors,[])
})

function blankStudio(t){
  const base=realpathSync(mkdtempSync(join(tmpdir(),'citypatch-studio-')))
  t.after(()=>rmSync(base,{recursive:true,force:true}))
  const city=newCity('harbour','Harbour',base)
  cpSync('models/tide-house',join(base,'models/tide-house'),{recursive:true})
  return {base,city}
}

test('a public placement opens in a new studio before the author edits its labels',async t=>{
  const {base,city}=blankStudio(t)
  const dir=join(city,'locales'),original=readCatalog(dir)
  createPublicModel('paper-house','harbour','workshop',base,[0,0])
  const {packs}=await districtContent('harbour',{base})
  const labels=readCatalog(dir,['models.workshop.name'])
  assert.equal(packs[0].placements[0].name,'paper-house')
  for(const [code,table] of Object.entries(labels)){
    assert.deepEqual(table,{...original[code],'models.workshop.name':'paper-house'})
  }
})

test('a bad placement catalog leaves the model, layout and all translations untouched',t=>{
  const {base,city}=blankStudio(t)
  const paths=['models.json','locales/en.json','locales/zh-CN.json','locales/zh-TW.json'].map(file=>join(city,file))
  writeFileSync(paths.at(-1),'{"title":"One","title":"Two"}')
  const before=paths.map(read)
  assert.throws(()=>createPublicModel('paper-house','harbour','workshop',base,[0,0]),/Duplicate JSON key/)
  assert(!existsSync(join(base,'models/paper-house')))
  assert.deepEqual(paths.map(read),before)
})
