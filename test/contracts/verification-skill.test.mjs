// An out-of-date recipe is a broken interface for the next cold reader.
import test from 'node:test'
import assert from 'node:assert/strict'
import {accessSync,constants,readFileSync,readdirSync} from 'node:fs'
import {installations,available,standardScene} from '../../tools/installation.mjs'
import {registry} from '../../tools/plugins/registry.mjs'
import {catalogue as features} from '../../tools/verification/features.mjs'

const root='.agents/skills/verify-citypatch/'
const read=file=>readFileSync(root+file,'utf8')
const sections=s=>Array.from(s.matchAll(/^## (.+)$/gm),m=>m[1])

test('project-local verification instructions are discoverable and executable',()=>{
  const skill=read('SKILL.md')
  assert.match(skill,/^---\nname: verify-citypatch\ndescription: [^\n]+CityPatch[^\n]+\n---/)
  assert.deepEqual(sections(skill),['Launch','Doctor','Drive','Evidence','Cleanup','Helpers'])
  accessSync('tools/verify.mjs',constants.X_OK)
  for(const cmd of ['launch','doctor','drive','cleanup','evidence'])assert(skill.includes('npm run verify -- '+cmd+' tour01'))
})

test('each plugin ships developer notes, unit tests and a production player journey',()=>{
  for(const id of registry.keys()){
    const folder='plugins/'+id+'/'
    const files=readdirSync(folder,{recursive:true})
    assert(files.includes('README.md'),folder+'README.md')
    assert(files.some(name=>name.endsWith('.test.mjs')),folder+' needs a *.test.mjs file')
    assert.equal(features[id]?.plugin,id,folder+' needs verify.mjs and verification.md')
  }
})

test('every named entry has a real recipe in the verification map',()=>{
  const index=read('features/README.md')
  const names=Object.keys(features).filter(name=>!features[name].plugin&&!features[name].recipe).sort()
  assert(index.includes('plugins/<id>/verification.md'))
  assert(index.includes('tools/verification/regions/<city-id>/'))
  assert.deepEqual(readdirSync(root+'features').sort(),['README.md',...names.map(n=>n+'.md')].sort())
  for(const [name,{entries,plugin,recipe}] of Object.entries(features)){
    const file=recipe??(plugin?'plugins/'+plugin+'/verification.md':root+'features/'+name+'.md')
    const body=readFileSync(file,'utf8')
    if(!plugin&&!recipe)assert(index.includes(']('+name+'.md)'),file+' is not indexed')
    assert.deepEqual(sections(body),['Sub-features','How to get to it (user POV)','Driving it with Playwright','Gotchas'],file)
    assert.match(body,/## Driving it with Playwright\n\nPreconditions:\n/)
    assert(body.includes('npm run verify -- drive tour01 '+name+'`'),file+' must document the entire group with `npm run verify -- drive tour01 '+name+'`')
    assert(body.includes('npm run verify -- evidence tour01 '+name+'\x60'),file+' must check whole-feature coverage')
    const ids=Array.from(body.matchAll(/npm run verify -- drive tour01 ([a-z0-9-]+\/[a-z0-9-]+)/g),m=>m[1])
    const dynamic={
      districts:c=>c.preset==='district',
      selection:()=>true,
      geography:c=>c.preset==='survey'&&standardScene(c.id)
    }
    const profilesByCity={
      language:['desktop','compact','touch'],
      'map-data':['title','atlas'],
      arrival:['button','enter','touch']
    }
    if(profilesByCity[name]){
      const routes=profilesByCity[name]
      const cities=installations().filter(available).filter(c=>name!=='map-data'||c.preset==='survey')
      assert.deepEqual(Object.keys(entries),cities.flatMap(c=>routes.map(id=>c.id+'-'+id)))
      for(const suffix of routes)assert(body.includes('drive tour01 '+name+'/<city-id>-'+suffix))
    }else if(dynamic[name]){
      assert(body.includes('npm run verify -- drive tour01 '+name+'/<city-id>'))
      const cities=installations().filter(available).filter(dynamic[name]).map(c=>c.id)
      assert.deepEqual(Object.keys(entries),cities)
      assert.equal(ids.length,1)
      for(const id of cities)assert.equal(entries[id].city,id)
    }else assert.deepEqual([...new Set(ids)].sort(),Object.keys(entries).map(id=>name+'/'+id).sort())
    for(const [id,recipe] of Object.entries(entries)){
      assert.match(id,/^[a-z0-9-]+$/)
      assert.equal(typeof recipe.drive,'function')
    }
  }
})

test('creator verification is discoverable and distinguishes Blender from a local preview',()=>{
  const dir='.agents/skills/verify-citypatch-studio/'
  const skill=readFileSync(dir+'SKILL.md','utf8')
  const index=readFileSync(dir+'features/README.md','utf8')
  const cli=readFileSync('tools/verify-studio.mjs','utf8')
  assert.match(skill,/^---\nname: verify-citypatch-studio\ndescription: [^\n]+CityPatch[^\n]+\n---/)
  assert.deepEqual(sections(skill),['Launch','Doctor','Drive','Evidence','Cleanup','Helpers'])
  accessSync('tools/verify-studio.mjs',constants.X_OK)
  for(const command of ['doctor','run','evidence'])assert(skill.includes('npm run verify:studio -- '+command))
  const groups=['blender','language','layout','reload']
  assert.deepEqual(readdirSync(dir+'features').sort(),['README.md',...groups.map(key=>key+'.md')].sort())
  for(const name of groups){
    const file=readFileSync(dir+'features/'+name+'.md','utf8')
    assert(index.includes(']('+name+'.md)'))
    assert(cli.includes(name+':()=>import('))
    const harness=(name==='blender'?'Blender and ':'')+'Playwright'
    assert.deepEqual(sections(file),['Sub-features','How to get to it (user POV)','Driving it with '+harness,'Gotchas'])
    assert(file.includes('npm run verify:studio -- run '+name))
    assert(file.includes('npm run verify:studio -- evidence'))
  }
  const scripts=JSON.parse(readFileSync('package.json')).scripts
  assert.equal(scripts['test:studio'],'node tools/verify-studio.mjs run reload layout language','Do not execute contributed .blend files in CI')
})
