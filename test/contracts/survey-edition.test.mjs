import {replaceFootprints} from '../../src/engine/survey/surface.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {digest} from '../../tools/build/site.mjs'
import {editionArchive} from '../../tools/build/survey.mjs'

test('edition selection covers the actual bytes and generators shipped in a public survey',t=>{
  const folder=mkdtempSync(join(tmpdir(),'citypatch-survey-'))
  t.after(()=>rmSync(folder,{force:true,recursive:true}))
  const name='data.zip',path=join(folder,name)
  let retained=[]
  const scene={layers:new Set(['pier']),layerAssets:new Map([['art/dock.js','pier']]),archive:{
    name,sources:{pier:['art/bake.py']},
    write(target,excluded){
      execFileSync('python3',['-c',`
from zipfile import ZipFile
from hashlib import sha256
import json, sys
entries = ["README.md", "geo/SOURCES.md", "geo/features.py", "survey.bin.gz"]
entries.extend(f for f in ["art/dock.js", "art/bake.py"] if f not in json.loads(sys.argv[2]))
entries.extend(json.loads(sys.argv[3]))
checks = []
with ZipFile(sys.argv[1], "w") as z:
    for f in entries:
        name = f if f == "README.md" else "cities/sea/" + f
        z.writestr(name, f)
        checks.append(sha256(f.encode()).hexdigest() + "  " + name)
    z.writestr("SHA256SUMS", chr(10).join(checks))
`,target,JSON.stringify(excluded),JSON.stringify(retained)])
    }
  }}
  const run=(enabled=false,sha256=digest('survey.bin.gz'))=>editionArchive({city:{id:'sea'},
    survey:{sha256},plugins:enabled?[{layers:['pier']}]:[]},scene).write(path)
  assert.equal(run(true).files,7)
  assert.equal(run(false).files,5)
  assert.throws(()=>run(false,'edited'),/Wrong survey for sea/)
  for(const file of ['art/dock.js','art/bake.py','plugins/boat.json','map.json','../../foreign.js']){
    retained=[file]
    assert.throws(()=>run(),e=>e.message.includes('ValueError')&&e.message.includes(file))
  }
})

test('replace exactly one surveyed ring, retaining source rows and authored landmarks',()=>{
  const store=x=>({name:'Pavilion',left:x,right:x+3,top:0,bottom:3,pts:[x,0,x+3,0,x+3,3,x,3]})
  const a=store(0),b=store(4),buildings=[a,b],tile={buildings}
  const data={buildings,blocks:new Map([[1,tile]]),walls:new Map([[2,buildings],[3,[a]]])}
  const site={id:'lobby',x:2,z:1,replaces:'Pavilion'}
  assert.throws(()=>replaceFootprints(data,[site],f=>f===a),/custom model.*Pavilion.*lobby/)
  assert.throws(()=>replaceFootprints(data,[site,site]),/one original/)
  assert.throws(()=>replaceFootprints(data,[{...site,x:8}]),/one original/)
  assert.deepEqual(tile.buildings,[a,b])
  replaceFootprints(data,[site],f=>f===b)
  assert.deepEqual(data.buildings,[a,b])
  assert.deepEqual(tile.buildings,[b])
  assert.deepEqual(data.walls.get(2),[b])
  assert.deepEqual(data.walls.get(3),[])
})
