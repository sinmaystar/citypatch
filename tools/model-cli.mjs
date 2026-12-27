import assert from 'node:assert/strict'
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,realpathSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {basename,dirname,join,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {parseArgs} from 'node:util'
import {installations,available} from './installation.mjs'
import {readModel,validate,identifier,inspectModel} from './cities.mjs'
import {localFile,slug} from './content-file.mjs'
import {languages} from '../src/engine/locale.js'
import {strictJSON} from './strict-json.mjs'
import {validateCatalog} from './locales.mjs'

const read=name=>JSON.parse(localFile(name))
function checkedId(id){
  assert(typeof id==='string'&&slug.test(id)&&!['prototype','constructor'].includes(id),'Use a short lowercase name with hyphens')
}

// The reviewed starter asset is supplied by the toolkit, independent of city packs.
const templatePath=base=>join(base,'models/tide-house')

function homePlacement(base,city,slot){
  assert(city!==undefined||slot===undefined,'Supply a city ID with a placement ID')
  if(city!==undefined)identifier(city)
  if(slot!==undefined)checkedId(slot)
  const roots=join(base,'cities')
  const candidates=city===undefined?installations(roots,base==='.'?process.env.CITYPATCH_CITIES:null):
    [validate('city',read(join(roots,city,'city.json')))]
  // Prefer a district for fast private previews, then follow edition order.
  const cities=candidates.filter(available).sort((a,b)=>Number(b.preset==='district')-Number(a.preset==='district'))
  for(const manifest of cities){
    const placements=validate('models',read(join(roots,manifest.id,'models.json')))
    const original=slot!==undefined?placements.find(p=>p.id===slot):placements.find(({model})=>{
      const path=join(base,'models',model,'model.json')
      return existsSync(path)&&validate('model',read(path)).kind==='home'
    })
    if(original)return {city:manifest.id,preset:manifest.preset,original}
  }
  throw Error(slot!==undefined?'Unknown placement '+slot+' in '+city:
    'No home placement found. Use model:new to add one, or supply an installed city ID and placement ID.')
}

export function starter(id,city,slot,base='.'){
  checkedId(id)
  const {city:target,preset,original}=homePlacement(base,city,slot)
  const template=templatePath(base)
  const destination=join(base,'.local/models',id)
  const directory=join(base,'.local/cities',target)
  const overlay=join(directory,'models.json')
  slot=original.id
  const entries=existsSync(overlay)?validate('models',read(overlay)):[]
  assert(!entries.some(p=>p.id===slot),'There is already a private home in '+slot)
  assert(!existsSync(join(base,'models',id))&&!existsSync(destination),'Choose an unused model name')
  const metadata=validate('model',{...read(join(template,'model.json')),id,name:id,
    source:'house.blend',description:'Private working copy of the Tide House example.'})
  const placements=validate('models',[...entries,{id:slot,model:id,name:metadata.name,
    x:original.x,y:original.y,z:original.z,yaw:original.yaw}])
  const parent=dirname(destination)
  for(const path of [parent,directory]){
    mkdirSync(path,{recursive:true})
    assert.equal(realpathSync(path),resolve(path),'Choose a real directory for local work')
  }
  const scratch=mkdtempSync(join(parent,'.starting-'))
  try{
    copyFileSync(join(template,'starter.blend'),join(scratch,'house.blend'))
    copyFileSync(join(template,'model.glb'),join(scratch,'model.glb'))
    writeFileSync(join(scratch,'model.json'),JSON.stringify(metadata,null,2)+'\n')
    writeFileSync(join(scratch,'overlay.json'),JSON.stringify(placements,null,2)+'\n')
    renameSync(scratch,destination)
    renameSync(join(destination,'overlay.json'),overlay)
  }finally{rmSync(scratch,{recursive:true,force:true})}
  return {destination,overlay,city:target,slot,preset}
}

// Public examples always start from the checked-in, fictional house. This
// command has no way to promote a personal floor plan into a city by accident.
export function createPublicModel(id,city,slot,base='.',at){
  identifier(id)
  const template=templatePath(base)
  const folder=join(base,'models',id)
  assert(!existsSync(folder)&&!existsSync(join(base,'.local/models',id)),'Choose an unused model name')
  assert((city===undefined)===(slot===undefined),'Supply both the district and the placement ID, or neither')
  assert(!at||city,'Supply a district and new placement ID with --at')
  const example=validate('model',read(join(template,'model.json')))
  const metadata=validate('model',{...example,id,name:id,source:'source.blend',
    description:'Fictional community studio adapted from Tide House.'})
  const source=localFile(join(template,'starter.blend'),32*1024*1024)
  const asset=localFile(join(template,example.asset),12*1024*1024)
  const encode=value=>JSON.stringify(value,null,2)+'\n'
  const updates=[]
  function draft(path,limit=256*1024){
    const before=localFile(path,limit)
    const data=strictJSON(before)
    updates.push({path,limit,before,data})
    return data
  }
  if(city){
    identifier(city)
    checkedId(slot)
    const root=join(base,'cities',city)
    const manifest=validate('city',read(join(root,'city.json')))
    assert(manifest.id===city&&manifest.preset==='district','Automatic placement is for districts only')
    const placements=validate('models',draft(join(root,'models.json')))
    const site=placements.find(p=>p.id===slot)
    if(at){
      assert(!site,'Choose an unused placement ID for --at')
      const [x,z]=at
      const {bounds:{west,east,north,south}}=validate('map',read(join(root,'map.json')))
      assert(x>west&&x<east&&z>north&&z<south,'Expected --at coordinates inside the district')
      // A new placement owns its name in all three district catalogs.
      // The model's chosen ID is the initial proper name, as in models.json.
      const locales=join(root,'locales')
      const tables={}
      for(const code of languages){
        const table=draft(join(locales,code+'.json'),512*1024)
        tables[code]=table
        const key='models.'+slot+'.name'
        assert(!Object.hasOwn(table,key),'Placement already has a label at '+locales+'/'+code+'.json — '+key)
        table[key]=id
      }
      validateCatalog(tables,locales,['title','description'])
      placements.push({id:slot,model:id,name:id,x,y:0,z,yaw:0})
    }else{
      assert(site?.model===example.id,'Choose a Tide House example placement to replace, or use --at x,z for a new placement')
      site.model=id
      delete site.palette
    }
    validate('models',placements)
  }
  // Exclusive creation prevents overwriting an existing model or a symlink.
  mkdirSync(folder)
  const applied=[]
  try{
    writeFileSync(join(folder,'source.blend'),source,{flag:'wx'})
    writeFileSync(join(folder,'model.glb'),asset,{flag:'wx'})
    writeFileSync(join(folder,'model.json'),encode(metadata),{flag:'wx'})
    // Prepare every file before publishing any of the changes. If a later
    // replacement fails, restore only files that still contain our own bytes.
    for(const [index,edit] of updates.entries()){
      edit.pending=join(folder,'.placement-'+index+'.tmp')
      edit.after=Buffer.from(encode(edit.data))
      assert(edit.after.length<=edit.limit,'Oversized output: '+edit.path)
      writeFileSync(edit.pending,edit.after,{flag:'wx'})
    }
    for(const edit of updates){
      assert(localFile(edit.path,edit.limit).equals(edit.before),edit.path+' changed. Rerun the command.')
      renameSync(edit.pending,edit.path)
      applied.push(edit)
    }
  }catch(error){
    for(const edit of applied.reverse()){
      if(!localFile(edit.path,edit.limit).equals(edit.after))continue
      writeFileSync(edit.pending,edit.before,{flag:'wx'})
      renameSync(edit.pending,edit.path)
    }
    rmSync(folder,{recursive:true,force:true})
    throw error
  }
  return folder
}

async function exportPlace(root,input){
  const spec=validate('model',read(join(root,'model.json')))
  assert.equal(spec.id,basename(root))
  const file=resolve(input||join(root,spec.source))
  assert(file.endsWith('.blend'),'Supply a local Blender file')
  localFile(file,256*1024*1024)
  const fallback='/Applications/Blender.app/Contents/MacOS/Blender'
  const blender=process.env.BLENDER||(existsSync(fallback)?fallback:'blender')
  const scratch=mkdtempSync(join(root,'.export-'))
  try{
    const temp=join(scratch,'model.glb')
    execFileSync(blender,['-b','--factory-startup','--disable-autoexec',file,'--python-exit-code','1',
      '-P',resolve('tools/blender/export.py'),'--',resolve(temp)],{stdio:'inherit'})
    const geometry=await inspectModel(spec,readFileSync(temp))
    renameSync(temp,join(root,'model.glb'))
    return geometry
  }finally{rmSync(scratch,{recursive:true,force:true})}
}

if(import.meta.main){
  const [action,...args]=process.argv.slice(2)
  const {values,positionals}=parseArgs({args,allowPositionals:true,
    options:action==='new'?{at:{type:'string'}}:{}})
  const [path,source,slot]=positionals
  assert(positionals.length<=3,'Too many arguments')
  if(action==='new'){
    let at
    if(values.at!==undefined){
      const fields=values.at.split(',')
      at=fields.map(Number)
      assert(fields.length===2&&fields.every(field=>field.trim())&&at.every(Number.isFinite),'Use --at x,z in metres')
    }
    const folder=createPublicModel(path,source,slot,'.',at)
    console.log('Public working files · '+folder+' · keep personal work in .local/')
    console.log('Edit '+join(folder,'source.blend')+' and model.json, then npm run model:export -- '+folder)
    if(at)console.log('Rename models.'+slot+'.name in cities/'+source+'/locales/*.json and keep models.json in sync with one language.')
    if(source)console.log('npm run studio -- '+source+' --place '+slot+' · npm run verify -- run districts/'+source)
  }else if(action==='home'){
    const {destination,overlay,city,slot:place,preset}=starter(path,source,slot)
    console.log('Private example · '+overlay+'\nOpen '+join(destination,'house.blend')+' in Blender. Save, then run')
    console.log('npm run model:export -- '+destination+'\n'+(preset==='district'?
      'npm run studio -- '+city+' --private --place '+place:'npm run dev:private'))
  }else{
    assert(['check','export'].includes(action)&&path&&!slot&&(action==='export'||!source),
      'Use npm run model:check -- <model-directory> or npm run model:export -- <model-directory> [source.blend]')
    const folder=resolve(path)
    const info=action==='export'?await exportPlace(folder,source):(await readModel(folder)).geometry
    console.log(basename(folder)+' · '+info.triangles+' triangles · '+info.solids.length+' solids · '+
      info.route.length+' path markers · '+info.bytes+' bytes · '+info.warnings+' warnings')
  }
}
