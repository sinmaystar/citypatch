import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import Ajv from 'ajv'
import {installations} from '../../tools/installation.mjs'
import {mediaReview} from '../../tools/media.mjs'
import {createHash} from 'node:crypto'
import {gzipSync,zstdCompressSync} from 'node:zlib'
import {checkBytes,checkLinks,checkLock,checkPath,blendContents} from '../../tools/workspace.mjs'

test('public review catches forced private additions, output trees and unreviewed Blender copies',()=>{
  for(const name of ['.local/models/home/model.glb','test/output/portrait.png','play/index.html',
    'cities/test/.dev.vars','keys.pem','work/house.blend','models/tool/backup.blend1','../tmp/other',
    'screens/.env.production','dist/_headers','art/proof.zip'])assert.throws(()=>checkPath(name,10))
  checkPath('models/lantern/source.blend',2000000)
  assert.throws(()=>checkPath('art/huge.gz',48*1024**2))
  assert.throws(()=>checkPath('docs/study.png',5*1024**2))
  const secret=Buffer.from(['github','pat','X'.repeat(36)].join('_'))
  assert.throws(()=>checkBytes('settings.json',secret),/credential/)
})

test('inspect later compressed Blender frames, even across a path boundary',()=>{
  const sample=readFileSync('models/tide-house/starter.blend')
  const raw=blendContents(sample)
  assert(raw.includes('CITYPATCH_PATH_00'))
  assert(raw.includes('CITYPATCH_LIGHT_reading'))
  checkBytes('sample.blend',sample)
  const prefix=Buffer.from('BLENDER-v420\0Save As Blender File\0/Us')
  const suffix=Buffer.from('ers/test-account\0\0')
  const data=Buffer.concat([prefix,suffix])
  const joined=Buffer.concat([zstdCompressSync(prefix),zstdCompressSync(suffix)])
  for(const testCase of [data,gzipSync(data),joined]){
    assert.deepEqual(blendContents(testCase),data)
    assert.throws(()=>checkBytes('home.blend',testCase),/Personal path/)
  }
  assert.throws(()=>checkBytes('asset.glb',Buffer.from('C:'+String.raw`\Users\Example\demo`)),/Personal path/)
  assert.throws(()=>blendContents(Buffer.from('empty')))
})

test('check local links against the clone, including links that happen to work in an old workspace',()=>{
  const seen=new Set(['AGENTS.md','docs','docs/cities.md'])
  checkLinks('docs/cities.md','[entry](../AGENTS.md) [chapter](#home) [ref](https://example.org)',seen)
  assert.throws(()=>checkLinks('AGENTS.md','[guide](docs/old.md)',seen),/Broken/)
  assert.throws(()=>checkLinks('AGENTS.md','![capture](test/output/shiny.png)',seen),/Broken/)
})

test('a lock file with a machine-only registry cannot be installed by other contributors',()=>{
  const body=JSON.parse(readFileSync('package-lock.json'))
  checkLock(body)
  body.packages['node_modules/three'].resolved='https://registry.example.invalid/three.tgz'
  assert.throws(()=>checkLock(body),/registry/)
})

test('removing an optional plugin cannot break unrelated Markdown navigation',()=>{
  const seen=new Set(['plugins/pilot/verification.md'])
  checkLinks('plugins/pilot/README.md','[Test](verification.md)',seen)
  assert.throws(()=>checkLinks('docs/index.md','[Pilot](../plugins/pilot/verification.md)',seen),/optional plugin/)
  assert.throws(()=>checkLinks('plugins/radio/index.md','[Pilot](../pilot/verification.md)',seen),/optional plugin/)
})

test('Media records are local, content-bound and removable with their package',()=>{
  const data=Buffer.from('scene study')
  const row={file:'image.png',source:'A render of our model',credit:'Example',
    rights:'Original contribution',changes:'Cropped',sha256:createHash('sha256').update(data).digest('hex')}
  function review(entry=row,content=data,where='plugins/portraits'){
    const records=mediaReview()
    if(content)records.observe('plugins/portraits/image.png',content)
    if(entry)records.observe(where+'/MEDIA.json',Buffer.from(JSON.stringify([entry])))
    return records.check()
  }
  assert.equal(review(),1)
  assert.equal(review(null,null),0)
  assert.throws(()=>review(null),/source record/)
  assert.throws(()=>review(row,null),/missing file/)
  assert.throws(()=>review(row,Buffer.from('changed')),/changed/)
  assert.throws(()=>review(row,data,'plugins/news'),/source record/)
  assert.throws(()=>review({...row,file:'../image.png'}),/sibling/)
  assert.throws(()=>review({...row,rights:''}),/rights/)
  assert.throws(()=>review({...row,source:'https:\/\/example.org/signed?expires=123'}),/stable public source/)
  assert.throws(()=>checkPath('art/private.dat',20),/Private/)
})

test('editor validation covers all map shapes without city-specific rules',()=>{
  const read=path=>JSON.parse(readFileSync(path,'utf8'))
  const maps=read('.vscode/settings.json')['json.schemas'].filter(entry=>entry.fileMatch.some(f=>f.endsWith('/map.json')))
  assert.deepEqual(maps.map(entry=>entry.fileMatch),[['/cities/*/map.json']])
  const ajv=new Ajv({strict:true})
  for(const file of ['map.schema.json','survey-map.schema.json'])ajv.addSchema(read('schema/'+file),file)
  const validate=ajv.compile(read(maps[0].url))
  for(const {id} of installations('cities',null)){
    assert(validate(read('cities/'+id+'/map.json')),id+' — '+ajv.errorsText(validate.errors))
  }
  assert(!validate({spawn:{x:0,z:0},unexpected:true}))
})

test('a regional survey can list more stops without relaxing individual entries or district limits',()=>{
  const schema=file=>JSON.parse(readFileSync('schema/'+file,'utf8'))
  const ajv=new Ajv({strict:true})
  ajv.addSchema(schema('map.schema.json'),'map.schema.json')
  const survey=ajv.compile(schema('survey-map.schema.json'))
  const local=ajv.getSchema('map.schema.json#/properties/stops')
  const spawn={x:0,z:0,yaw:0,pitch:0,name:'Central'}
  const stops=Array.from({length:128},(_,i)=>({...spawn,x:i*200,id:'site-'+i,description:'Entrance'}))
  assert.ok(local(stops.slice(0,36)))
  assert.ok(!local(stops.slice(0,37)))
  assert.ok(survey({spawn,stops}),ajv.errorsText(survey.errors))
  assert.ok(!survey({spawn,stops:[...stops,stops[0]]}))
  assert.ok(!survey({spawn,stops:[{...stops[0],name:'<b>gate</b>'}]}))
})
