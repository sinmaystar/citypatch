// Install before the build starts. A dormant package's build script or
// one of its implementation modules may be unavailable in a local checkout.
import {registerHooks} from 'node:module'
import {existsSync,readdirSync,readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'

const city=process.env.CITYPATCH_CITIES
assert.match(city,/^[a-z][a-z0-9-]*$/)
const folder=join('cities',city,'plugins')
const allowed=new Set()
for(const file of existsSync(folder)?readdirSync(folder):[]){
  if(!file.endsWith('.json'))continue
  const {enabled}=JSON.parse(readFileSync(join(folder,file)))
  if(enabled)allowed.add(file.slice(0,-5))
}
const root=pathToFileURL(resolve('plugins')+'/').href
const loaded=new Set()
registerHooks({
  load(url,context,next){
    if(url.startsWith(root)){
      const id=url.slice(root.length).split('/')[0]
      assert(allowed.has(id),'An unselected plugin executed during the '+city+' build: '+url)
      loaded.add(id)
    }
    return next(url,context)
  }
})
process.on('exit',code=>{
  if(code)return
  for(const id of allowed){
    if(existsSync(join('plugins',id,'build.mjs')))assert(loaded.has(id),'Missing build module '+id)
  }
  console.log('Isolated '+city+' build modules: '+[...loaded].sort().join(', '))
})
