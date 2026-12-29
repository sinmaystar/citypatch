import assert from 'node:assert/strict'
import {existsSync,readdirSync,mkdirSync,writeFileSync,rmSync} from 'node:fs'
import {join,basename} from 'node:path'
import Ajv from 'ajv'
import {inspectGlb} from './models.mjs'
import {slug,localFile} from './content-file.mjs'
import {registry,capabilities,checkPluginLayout,layoutMap,resolvePlan,settings} from './plugins/registry.mjs'
import {fieldCatalog} from './locales.mjs'
import {languages} from '../src/engine/locale.js'
import {strictJSON} from './strict-json.mjs'
import {Survey} from '../src/engine/survey/data.js'
import {replaceFootprints} from '../src/engine/survey/surface.js'
import {readSurvey,checkImport} from './survey/inspect.mjs'
import {checkLayout} from './layout.mjs'
import {plantings} from '../src/engine/district.js'
import {installed,loadScenery,available} from './installation.mjs'

const ajv=new Ajv({strict:true,allErrors:true})
const schemas=new Map()
const reserved=new Set(['constructor','prototype','assets','gallery','survey','api','cdn-cgi','play','static'])
export function identifier(id){
  assert(typeof id==='string'&&slug.test(id)&&!reserved.has(id),'Invalid or reserved pack ID: '+id)
}
export function validate(type,input,path=type+'.json'){
  if(!schemas.has(type)){
    if(type==='survey-map'&&!ajv.getSchema('map.schema.json')){
      ajv.addSchema(JSON.parse(localFile('schema/map.schema.json')),'map.schema.json')
    }
    schemas.set(type,ajv.compile(JSON.parse(localFile('schema/'+type+'.schema.json'))))
  }
  const check=schemas.get(type)
  if(!check(input))throw Error(path+' — '+ajv.errorsText(check.errors.slice(0,8),{dataVar:type,separator:' · '}))
  return input
}
function read(path,type){
  let value
  try{value=strictJSON(localFile(path))}
  catch(error){throw Error('Cannot read '+path+': '+error.message)}
  return validate(type,value,path)
}
function unique(rows,label){
  const ids=new Set()
  for(const row of rows){
    assert(!ids.has(row.id),'Duplicate '+label+' ID: '+row.id)
    ids.add(row.id)
  }
}
function directories(root){
  return readdirSync(root,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)
    .filter(item=>{
      assert(!item.isSymbolicLink(),'Symlinks are not supported: '+join(root,item.name))
      return item.isDirectory()&&!item.name.startsWith('.')
    }).map(item=>item.name)
}

export async function readModel(root){
  const meta=read(join(root,'model.json'),'model')
  identifier(meta.id)
  assert.equal(meta.id,basename(root),'Model ID must match the directory')
  localFile(join(root,meta.source),32*1024*1024)
  if(meta.rights!=='original')assert(meta.reference,'Credit the original source of '+meta.id)
  const data=localFile(join(root,meta.asset),12*1024*1024)
  const geometry=await inspectModel(meta,data)
  return {meta,geometry,data}
}

export async function inspectModel(meta,data){
  if(meta.reference){
    const url=new URL(meta.reference)
    assert(url.protocol==='https:'&&url.hostname&&!url.username&&!url.password,'Expected a public HTTPS credit URL')
  }
  const geometry=await inspectGlb(data,meta.kind)
  if(meta.entryCheck){
    assert(meta.kind==='home','Only homes can declare a walk-in check')
    const key=meta.entryCheck.light
    if(key)assert(geometry.lights.some(lamp=>lamp.id===key),'Missing entry check light '+key)
  }
  for(const surface of Object.keys(meta.finishes??{})){
    assert(geometry.palette.includes(surface),'Unknown finish material '+surface+' in '+meta.id)
  }
  return geometry
}

export function checkPack(pack,models,scene,bytes){
  const {city,map,placements}=pack
  identifier(city.id)
  const district=city.preset==='district'
  unique(placements,'placement')
  const sites=placements.map(item=>{
    const asset=models.get(item.model)
    assert(asset,'Missing model '+item.model+' for '+item.id)
    for(const name of Object.keys(item.palette??{})){
      assert(asset.geometry.palette.includes(name),'Missing material '+name+' on '+item.model)
    }
    return {...item,geometry:asset.geometry,kind:asset.meta.kind}
  })
  const custom=scene&&bytes&&scene.layoutSurface(bytes,pack.survey)
  const terrain=custom?.data??(pack.survey&&bytes?new Survey(bytes,pack.survey):null)
  const layers=scene?.layers??new Set()
  const courtKinds=new Set([...(scene?.courtKinds??[]),...(map.courts??[]).map(c=>c.kind)])
  pack.plugins=resolvePlan(pack.settings,{
    city:city.id,available:capabilities(map,terrain,sites,courtKinds,scene),
    map,placements:sites,survey:terrain,bounds:terrain?.bounds??map.bounds,layers,courtKinds
  })
  const surface=layoutMap(pack)
  let survey
  if(terrain&&available(city)){
    survey=terrain
    if(!custom)survey.readVectors(bytes)
    replaceFootprints(survey,sites,custom?.reserved)
  }else if(!available(city)){
    assert(!pack.plugins.length&&!sites.length,'A coming-soon package contains map data only')
  }else{
    assert(!sites.some(site=>site.replaces),'Footprint replacements need a footprint-aware terrain surface')
  }
  if(district||survey){
    const {west,east,north,south}=survey?.bounds??map.bounds
    const {stops=[],courts=[],blocks=[],plants:rows=[]}=map
    if(district)assert(west+12<east&&north+12<south&&east-west<=4096&&south-north<=4096,'Invalid district bounds')
    unique(stops,'stop')
    unique(courts,'court')
    for(const b of [...blocks,...courts]){
      assert(b.width<=200&&b.depth<=200,'Break up large blocks into smaller colliders')
    }
    const plants=[...plantings(rows)]
    assert(plants.length<=768,'Use at most 768 plants in a district')
    for(const p of [map.spawn,...stops,...courts,...surface.vehicles,...surface.piers]){
      assert(p.x>west&&p.x<east&&p.z>north&&p.z<south,'Outside district bounds: '+(p.name||p.kind))
    }
  }
  const approaches=pack.plugins.flatMap(p=>p.sites??[])
  const space=checkLayout(surface,sites,district,survey,custom,approaches)
  checkPluginLayout(pack,space)
  return pack
}

function readCity(base,id,changes){
  identifier(id)
  const root=join(base,'cities',id)
  const city=read(join(root,'city.json'),'city')
  assert.equal(city.id,id,'City ID must match the directory')
  const map=read(join(root,'map.json'),city.preset==='district'?'map':'survey-map')
  let placements=read(join(root,'models.json'),'models')
  const labels=fieldCatalog(join(root,'locales'),{map,models:placements},['title','description'])
  for(const key of ['title','description']){
    assert(languages.some(code=>city[key]===labels.tables[code][key]),root+'/city.json — outdated locale source for '+key)
  }
  const selected=settings(root)
  for(const row of selected){
    if(!row.enabled||!registry.has(row.id))continue
    const {sites,config}=row
    row.labels=fieldCatalog(join(root,'locales','plugins',row.id),{sites,config},[],registry.get(row.id).textFields)
  }
  if(changes){
    const replaced=new Set(changes.map(p=>p.id))
    // Only bind labels to the public model they describe. Private replacements
    // keep their own names and may move to the end of the placement list.
    const original=placements
    placements=[...placements.filter(p=>!replaced.has(p.id)),...changes]
    labels.bindings=labels.bindings.filter(([path])=>{
      if(path[0]!=='models')return true
      path[1]=placements.indexOf(original[path[1]])
      return path[1]>=0
    })
    validate('models',placements)
  }
  const survey=city.preset==='survey'?read(join(root,'survey.json'),'survey'):undefined
  return {city,map,labels,settings:selected,placements,survey}
}

// Fast preview visits only the requested pack. Unfinished models elsewhere
// in the working tree must not block iteration on this block.
export async function districtContent(id,{base='.',privateMode=false}={}){
  identifier(id)
  const local=join(base,'.local')
  const overlay=privateMode?read(join(local,'cities',id,'models.json'),'models'):null
  const pack=readCity(base,id,overlay)
  assert(pack.city.preset==='district','Use npm run dev for a full survey city')
  const models=new Map()
  for(const {model} of pack.placements){
    if(models.has(model))continue
    identifier(model)
    const path=join(base,'models',model)
    const privatePath=join(local,'models',model)
    const personal=privateMode&&existsSync(privatePath)
    assert(!personal||!existsSync(path),'Give your private model a distinct ID')
    models.set(model,await readModel(personal?privatePath:path))
  }
  checkPack(pack,models)
  return {packs:[pack],models,privateMode,editable:(overlay??pack.placements).map(item=>item.id)}
}

// Pack files are data. Never import a contributor's build script, Blender
// source or arbitrary city module to enumerate, validate or serve it.
export async function discover({base='.',privateMode=false,choice=base==='.'?process.env.CITYPATCH_CITIES:null}={}){
  const packs=[],models=new Map(),scenes=new Map(),surveys=new Map()
  for(const id of existsSync(join(base,'models'))?directories(join(base,'models')):[]){
    identifier(id)
    models.set(id,await readModel(join(base,'models',id)))
  }
  const local=join(base,'.local')
  if(privateMode){
    if(existsSync(join(local,'models')))for(const id of directories(join(local,'models'))){
      identifier(id)
      assert(!models.has(id),'Give your private model a distinct ID')
      models.set(id,await readModel(join(local,'models',id)))
    }
    assert(existsSync(join(local,'cities')),'Put a private placement in .local/cities/<city>/models.json')
  }
  const overlays=new Set(privateMode?directories(join(local,'cities')):[])
  for(const id of installed(join(base,'cities'),choice)){
    identifier(id)
    const pack=readCity(base,id,overlays.delete(id)?read(join(local,'cities',id,'models.json'),'models'):null)
    const scene=await loadScenery(id,base)
    if(scene)scenes.set(id,scene)
    let bytes
    if(pack.survey){
      const file=join(base,'cities',id,'survey.bin.gz')
      const parsed=readSurvey(file,pack.survey)
      if(!scene?.archive)checkImport(join(base,'cities',id),pack.survey,parsed)
      bytes=parsed.bytes
      const {compressed,stats}=parsed
      pack.survey.stats=stats
      surveys.set(id,compressed)
    }
    try{packs.push(checkPack(pack,models,scene,bytes))}
    catch(error){throw Error(id+' — '+error.message,{cause:error})}
  }
  assert(!overlays.size,'Private placement refers to a missing city: '+[...overlays])
  // Keep work-in-progress maps in validation and the public catalogue.
  // They have no page, runtime or asset in an edition.
  const playable=packs.filter(pack=>available(pack.city))
  const upcoming=packs.filter(pack=>!available(pack.city))
  for(const {city,survey} of upcoming)assert(survey?.stats.ways&&survey.stats.buildings,
    'An upcoming city needs a real imported map: '+city.id)
  return {packs:[...playable,...upcoming],playable,models,scenes,surveys,privateMode}
}

const starterText={
  en:{description:'An original district ready for a new design.',arrival:'District entrance'},
  'zh-CN':{description:'一个可自由设计的原创街区。',arrival:'街区入口'},
  'zh-TW':{description:'一個可自由設計的原創街區。',arrival:'街區入口'}
}

export function newCity(id,title=id,base='.'){
  identifier(id)
  const city=validate('city',{schema:1,id,preset:'district',title,name:id,
    description:starterText.en.description,author:'Community contributors',source:'Original fictional district'})
  const map=validate('map',{
    spawn:{name:starterText.en.arrival,x:0,z:12,yaw:0,pitch:.07,casual:true},
    bounds:{west:-32,north:-32,east:32,south:32},
    lots:[{kind:'lawn',x:0,z:0,width:64,depth:64,yaw:0},{kind:'tiles',x:0,z:12,width:58,depth:8,yaw:0}],
    plants:[{kind:'evergreen',x:-17,z:4,scale:1},{kind:'evergreen',x:17,z:4,scale:1}],
    furnishings:[],blocks:[],courts:[],stops:[]
  })
  const parent=join(base,'cities')
  const root=join(parent,id)
  const write=(path,value)=>writeFileSync(join(root,path+'.json'),JSON.stringify(value,null,2)+'\n',{flag:'wx'})
  mkdirSync(parent,{recursive:true})
  mkdirSync(root)
  try{
    write('city',city)
    write('map',map)
    write('models',[])
    mkdirSync(join(root,'locales'))
    for(const [code,{description,arrival}] of Object.entries(starterText)){
      write('locales/'+code,{title,description,'map.spawn.name':arrival})
    }
  }catch(error){
    rmSync(root,{recursive:true,force:true})
    throw error
  }
  return root
}

if(import.meta.main){
  if(process.argv[2]==='new'){
    console.log('Created '+newCity(process.argv[3],process.argv[4])+' · npm run studio -- '+process.argv[3]+' · npm run verify -- run districts/'+process.argv[3])
  }else{
    const {packs,models}=await discover({privateMode:process.argv.includes('--private')})
    for(const {city,plugins,placements,survey} of packs){
      if(survey)console.log(city.id+' · '+(city.status??'playable')+' · '+survey.stats.buildings+' footprints, '+survey.stats.ways+' way segments')
      console.log(city.id+' · '+placements.length+' places · '+(plugins.map(p=>p.id).join(', ')||(available(city)?'exploration':'not open')))
    }
    for(const [id,{geometry:g}] of models){
      console.log(id+' · '+g.triangles+' triangles · '+g.route.length+' walk markers · '+g.warnings+' validator warnings')
    }
  }
}
