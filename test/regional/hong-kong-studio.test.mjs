import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {cpSync,existsSync,mkdtempSync,readdirSync,readFileSync,realpathSync,rmSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {discover} from '../../tools/cities.mjs'
import {studio} from '../../tools/studio.mjs'

const read=path=>readFileSync(path,'utf8')

test('a Hong Kong-only installation scaffolds and previews a separate, plugin-free district',async t=>{
  const base=realpathSync(mkdtempSync(join(tmpdir(),'citypatch-studio-portable-')))
  t.after(()=>rmSync(base,{recursive:true,force:true}))
  cpSync('cities/hong-kong',join(base,'cities/hong-kong'),{recursive:true})
  cpSync('schema',join(base,'schema'),{recursive:true})
  const run=(tool,...args)=>execFileSync(process.execPath,[resolve('tools',tool+'.mjs'),...args],{
    cwd:base,encoding:'utf8',stdio:['ignore','pipe','pipe']
  })
  await assert.rejects(studio({base}),/No installed district.*city:new/)
  assert.match(run('cities','new','orchard-lane','Orchard Lane'),/Created cities\/orchard-lane/)
  const root=join(base,'cities/orchard-lane')
  assert.deepEqual(readdirSync(join(base,'cities')).sort(),['hong-kong','orchard-lane'])
  assert.deepEqual(readdirSync(root).sort(),['city.json','locales','map.json','models.json'])
  const {packs,models}=await discover({base})
  const district=packs.find(({city})=>city.id==='orchard-lane')
  assert.equal(district.city.preset,'district')
  assert.equal(district.map.lots.length,2)
  assert.deepEqual(district.plugins,[])
  assert.deepEqual(district.placements,[])
  assert.equal(models.size,0)

  const app=await studio({base,watchFiles:false})
  try{
    const html=await (await fetch(app.url)).text()
    assert.match(html,/<meta name="citypatch-city" content="orchard-lane">/)
    assert.match(await (await fetch(app.url+'plan.html')).text(),/id="studio-data"/)
    const manifest=await (await fetch(app.url+'release.json')).json()
    assert.deepEqual(manifest.pages,{'orchard-lane':'index.html'})
    assert(Object.keys(manifest.hashes).every(path=>!/(hong-kong|survey|tide-house)/.test(path)))
  }finally{await app.close()}

  cpSync('models/tide-house',join(base,'models/tide-house'),{recursive:true})
  assert.match(run('model-cli','new','paper-house','orchard-lane','workshop','--at=0,0'),/models\/paper-house/)
  assert.match(run('model-cli','check','models/paper-house'),/paper-house · \d+ triangles/)
  assert.match(run('model-cli','home','my-workshop'),/orchard-lane --private --place workshop/)
  const publicRows=JSON.parse(read(join(root,'models.json')))
  const privateRows=JSON.parse(read(join(base,'.local/cities/orchard-lane/models.json')))
  assert.deepEqual(publicRows,[{id:'workshop',model:'paper-house',name:'paper-house',x:0,y:0,z:0,yaw:0}])
  assert.deepEqual(privateRows,[{...publicRows[0],model:'my-workshop',name:'my-workshop'}])
  assert(!existsSync(join(base,'cities/quayside'))&&!existsSync(join(base,'cities/singapore')))
})
