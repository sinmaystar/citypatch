import assert from 'node:assert/strict'
import {lstatSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {languages} from '../../src/engine/locale.js'
import {localFile,slug} from '../content-file.mjs'

const recipes=new URL('./regions/',import.meta.url)

export async function regionalRecipes(cities){
  // Game data never specifies a module. Only reviewed pairs here supply code.
  const root=lstatSync(new URL('./regions',import.meta.url),{throwIfNoEntry:false})
  if(!root)return {}
  assert(root.isDirectory(),'Expected an unlinked verification regions directory')
  const groups=new Map()
  for(const folder of readdirSync(recipes,{withFileTypes:true})){
    const city=folder.name
    if(!cities.includes(city))continue
    assert(folder.isDirectory()&&slug.test(city),'Invalid regional verification directory '+city)
    const dir=new URL(city+'/',recipes)
    const names=new Set(readdirSync(dir).filter(file=>/\.(?:md|mjs)$/.test(file)).map(file=>file.replace(/\.(?:md|mjs)$/,'')))
    for(const id of [...names].sort()){
      const driver=new URL(id+'.mjs',dir)
      assert(slug.test(id)&&id!=='all'&&!groups.has(id),'Invalid or duplicate regional verification feature '+driver.pathname)
      localFile(fileURLToPath(driver))
      localFile(fileURLToPath(new URL(id+'.md',dir)))
      const {default:{locale='zh-CN',needsPlugins,entries}={}}=await import(driver)
      assert(entries&&Object.keys(entries).length,driver.pathname+' must default-export {entries}')
      const checked=Object.entries(entries).map(([key,entry])=>{
        const where=driver.pathname+' /entries/'+key
        for(const list of [needsPlugins,entry.needsPlugins,entry.needs]){
          assert(list===undefined||Array.isArray(list)&&list.every(id=>typeof id==='string'&&slug.test(id)),
            where+' expects an array of package identifiers')
        }
        assert(slug.test(key)&&typeof entry.drive==='function',where+' needs a named drive(ui)')
        const language=entry.locale??locale
        assert(languages.includes(language),where+' needs one of '+languages.join(', '))
        return [key,{...entry,locale:language,city}]
      })
      groups.set(id,{city,recipe:'tools/verification/regions/'+city+'/'+id+'.md',needsPlugins,entries:Object.fromEntries(checked)})
    }
  }
  return Object.fromEntries(groups)
}
