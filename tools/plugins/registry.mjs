import {standingHeight,waterArrival} from '../../src/engine/arrivals.js'
import {compose} from './composition.mjs'
// Only this repository's reviewed plugins directory is executable. In
// particular a studio --base and a city manifest can never redirect imports.
import assert from 'node:assert/strict'
import {existsSync,lstatSync,readdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import Ajv from 'ajv'
import semver from 'semver'
import {localFile,slug} from '../content-file.mjs'
import {readCatalog} from '../locales.mjs'
import {strictJSON} from '../strict-json.mjs'

const root=fileURLToPath(new URL('../../',import.meta.url))
const idOK=id=>typeof id==='string'&&slug.test(id)&&id!=='constructor'&&id!=='prototype'
const json=path=>{
  try{return strictJSON(localFile(path))}
  catch(error){throw Error(path+' — '+error.message,{cause:error})}
}
function validator(schema,file){
  const ajv=new Ajv({strict:true,allErrors:true,ownProperties:true})
  let check
  try{check=ajv.compile(schema)}
  catch(error){throw Error(file+' — '+error.message,{cause:error})}
  return (data,where)=>{
    if(!check(data)){
      const why=check.errors.slice(0,5).map(e=>{
        const field=e.params.additionalProperty??e.params.missingProperty
        return (e.instancePath||'')+(field?'/'+field:'')+' '+e.message
      })
      throw Error(where+' — '+why.join(' · ')+' (see '+file+')')
    }
  }
}
const schema=name=>validator(json(join(root,'schema',name)),'schema/'+name)
const checkManifest=schema('plugin.schema.json')
const settingsSchema=json(join(root,'schema/plugin-settings.schema.json'))
const checkSettings=validator(settingsSchema,'schema/plugin-settings.schema.json')
function siteValidator(path){
  const base=settingsSchema.properties.sites.items
  const extra=existsSync(path)?json(path):{}
  for(const key of Object.keys(extra.properties??{})){
    assert(!Object.hasOwn(base.properties,key),path+' — cannot override site field '+key)
    assert(!['constructor','prototype','__proto__'].includes(key),path+' — unsafe site field '+key)
  }
  return validator({...extra,type:'object',properties:{...base.properties,...extra.properties},
    required:[...new Set([...base.required,...extra.required??[]])],additionalProperties:false},path)
}

export function validateManifest(data,id,where='plugins/'+id+'/plugin.json'){
  checkManifest(data,where)
  assert(data.id===id,where+' — id must match directory '+id)
  assert(semver.valid(data.version)===data.version,where+' — invalid version '+data.version)
  for(const [dependency,range] of Object.entries(data.dependencies)){
    assert(range.trim()&&semver.validRange(range),where+' — invalid range '+range+' for '+dependency)
    assert(dependency!==id&&!data.conflicts.includes(dependency),where+' — conflicting dependency '+dependency)
  }
  assert(!data.conflicts.includes(id),where+' — conflicts with itself')
  for(const [grant,base] of [
    ['world-composite','composite'],['world-viewport','render'],['world-depth','media']
  ]){
    assert(!data.requires.includes(grant)||data.requires.includes(base),where+' — '+grant+' requires '+base)
  }
  return data
}

function directory(path){
  const info=lstatSync(path,{throwIfNoEntry:false})
  if(!info)return []
  assert(info.isDirectory()&&!info.isSymbolicLink(),path+' — expected an unlinked directory')
  const entries=readdirSync(path,{withFileTypes:true})
  for(const entry of entries)assert(!entry.isSymbolicLink(),'No symlinks in '+join(path,entry.name))
  return entries.filter(f=>!f.name.startsWith('.')).sort((a,b)=>a.name<b.name?-1:1)
}

// Inventory is declarative. Selecting an edition never evaluates an
// unrelated build module or walks its transitive asset dependencies.
const loadHook=createRequire(import.meta.url)
function definition(id){
  const prefix='plugins/'+id+'/'
  const path=name=>resolve(root,prefix+name)
  const data=validateManifest(json(path('plugin.json')),id)
  let validators,hooks
  function compile(){
    if(!validators){
      readCatalog(path('locales'),['title'])
      localFile(path('index.js'),1024*1024)
      validators={
        validate:validator(json(path('schema.json')),prefix+'schema.json'),
        validateSite:siteValidator(path('site.schema.json'))
      }
    }
    return validators
  }
  return {...data,
    get validate(){return compile().validate},
    get validateSite(){return compile().validateSite},
    get hooks(){
      if(hooks)return hooks
      const file=path('build.mjs')
      if(!existsSync(file))return hooks={}
      localFile(file)
      try{return hooks=loadHook(file)}
      catch(error){throw Error(prefix+'build.mjs — '+error.message,{cause:error})}
    }
  }
}

export function readRegistry(){
  const plugins=new Map()
  for(const entry of directory(join(root,'plugins'))){
    if(!entry.isDirectory())continue
    const id=entry.name
    assert(idOK(id),'Invalid plugin directory '+id)
    plugins.set(id,definition(id))
  }
  return plugins
}
export const registry=readRegistry()

export function settings(folder){
  const selection=[]
  const dir=join(folder,'plugins')
  for(const file of directory(dir)){
    const id=file.name.slice(0,-5),path=join(dir,file.name)
    assert(file.isFile()&&file.name.endsWith('.json')&&idOK(id),path+' — expected <plugin-id>.json')
    const data=json(path)
    checkSettings(data,path)
    selection.push({id,...data})
  }
  return selection
}

// Test editions can remove a service together with all of its consumers.
// Regular city builds must still reject a dangling dependency.
export function removalSet(active,targets,packages=registry){
  const removed=new Set(targets)
  for(const id of removed){
    for(const row of active){
      if(row.enabled&&Object.hasOwn(packages.get(row.id).dependencies,id))removed.add(row.id)
    }
  }
  return [...removed]
}

// The same declaration owns a venue and its parked vehicles. Removing
// that venue leaves no map references. Neighbouring plugins can provide
// the matching driving physics independently, in any installation order.
export function vehiclePlan(selection,city){
  const supports=new Map(),vehicles=[],claimed=new Map()
  for(const owner of selection){
    if(owner.enabled===false)continue
    for(const [i,placement] of (owner.vehicles??[]).entries()){
      const {id=owner.id+'-'+i,site,...row}=placement
      const path='cities/'+city+'/plugins/'+owner.id+'.json /vehicles/'+i
      assert(!claimed.has(id),path+'/id — '+id+' already used in '+claimed.get(id))
      claimed.set(id,path)
      if(site){
        const stand=owner.sites?.find(p=>p.id===site)
        assert(stand,path+'/site — unknown '+owner.id+' site '+site)
        const needs=supports.get(row.kind)??new Set()
        needs.add(owner.id)
        supports.set(row.kind,needs)
        if(stand.y!=null)row.y=stand.y
      }
      vehicles.push({...row,id})
    }
  }
  assert(vehicles.length<=96,'cities/'+city+' — use at most 96 vehicle placements')
  const rank=id=>typeof id==='number'?id:Infinity
  vehicles.sort((a,b)=>rank(a.id)-rank(b.id)||(a.id<b.id?-1:a.id>b.id?1:0))
  return {vehicles,supports,paths:claimed}
}

export function resolvePlan(selection,{city,available,plugins=registry,map,placements,survey,bounds,layers=new Set(),courtKinds=new Set()}){
  const enabled=new Map(),all=new Set(),ordered=[],visiting=[],done=new Set()
  const file=row=>'cities/'+city+'/'+'plugins/'+row.id+'.json'
  for(const row of selection){
    const {id}=row,where=file(row)
    assert(!all.has(id),where+' — duplicate plugin '+id)
    all.add(id)
    assert(plugins.has(id),where+' — Unknown plugin '+id+'. Install it under plugins/ or remove the reference.')
    if(row.enabled)enabled.set(id,row)
  }
  const {vehicles,supports,paths}=vehiclePlan(selection,city)
  const activeMap=map&&{...map,vehicles}
  function visit(row){
    const {id,sites=[]}=row
    if(done.has(id))return
    const where=file(row)
    assert(!visiting.includes(id),where+' — dependency cycle '+[...visiting,id].join(' → '))
    visiting.push(id)
    const manifest=plugins.get(id)
    for(const dep of manifest.conflicts){
      assert(!enabled.has(dep),where+' — '+id+' conflicts with '+dep+' in '+file(enabled.get(dep)??{id:dep}))
    }
    for(const [dep,range] of Object.entries(manifest.dependencies)){
      assert(enabled.has(dep),where+' — '+id+' requires '+dep+'@'+range+'. Enable it in this city.')
      const {version}=plugins.get(dep)
      assert(semver.satisfies(version,range),where+' — '+id+' requires '+dep+'@'+range+' but found '+version)
      visit(enabled.get(dep))
    }
    for(const kind of manifest.hooks?.vehicleKinds??[]){
      for(const provider of supports.get(kind)??[]){
        if(provider!==id)visit(enabled.get(provider))
      }
    }
    for(const need of manifest.requires){
      assert(available.has(need),where+' — missing capability "'+need+'" for '+id+' in '+city)
    }
    const requested=new Set(manifest.layers??[])
    for(const name of requested)assert(layers.has(name),where+' — missing scenery layer '+name+' in '+city)
    for(const name of manifest.optionalLayers??[])if(layers.has(name))requested.add(name)
    const source=row.config??{}
    manifest.validate(source,where+' /config')
    let selection
    try{selection=compose({config:source,labels:row.labels},manifest.hooks?.select,key=>enabled.has(key))}
    catch(error){throw Error(where+' /config — '+error.message,{cause:error})}
    const {config,labels}=selection
    if(config!==source)manifest.validate(config,where+' /config after plugin selection')
    for(const [i,ride] of (row.vehicles??[]).entries()){
      if(bounds)assert(ride.x>bounds.west&&ride.x<bounds.east&&ride.z>bounds.north&&ride.z<bounds.south,
        where+' /vehicles/'+i+' — '+ride.kind+' is outside the map')
    }
    const names=new Set()
    for(const [i,site] of sites.entries()){
      manifest.validateSite?.(site,where+' /sites/'+i)
      assert(!names.has(site.id),where+' — repeated site ID '+site.id)
      names.add(site.id)
      if(bounds)assert(site.x>bounds.west&&site.x<bounds.east&&site.z>bounds.north&&site.z<bounds.south,
        where+' /sites/'+i+' — '+site.name+' is outside the map')
    }
    const entry={id,version:manifest.version,title:manifest.title,priority:row.priority??0,
      requires:manifest.requires,layers:[...requested],overlays:manifest.overlays??[],sites,config}
    if(labels)entry.labels=labels
    try{manifest.hooks?.check?.({map:activeMap,vehiclePath:id=>paths.get(id),placements,survey,config,sites,layers:requested,courtKinds})}
    catch(error){throw Error(where+' — '+error.message,{cause:error})}
    ordered.push(entry)
    visiting.pop()
    done.add(id)
  }
  for(const row of [...enabled.values()].sort((a,b)=>(b.priority??0)-(a.priority??0)))visit(row)
  return ordered
}

export function capabilities(map,survey,placements,courtKinds=new Set(),scene){
  const result=new Set(['terrain','avatar','weather','camera','stage','save','sound','assets',
    'media','composite','events','navigation','physics','render','world-composite','world-viewport','world-depth'])
  if(scene?.clock)result.add('clock')
  if(survey)result.add('survey')
  if(survey?.classes.includes(0)||survey?.inlandWater||!survey&&map.water)result.add('water')
  if(result.has('water'))result.add('piers')
  if(survey||map.lots?.some(v=>['asphalt','street','cycleway'].includes(v.kind)))result.add('roads')
  if(placements.length)result.add('places')
  if(courtKinds.size)result.add('courts')
  result.add('vehicles')
  return result
}

export function checkPluginLayout(pack,space){
  if(!space)return
  for(const {id,config,sites} of pack.plugins){
    const {map,placements,survey}=pack
    const {hooks,requires}=registry.get(id)
    try{
      hooks.checkLayout?.({space,map,placements,survey,config,sites})
      const {west,east,north,south}=space.map.bounds??map.bounds
      for(const site of sites){
        const arrival=hooks.arrival?hooks.arrival({space,site,config}):site
        const {x,z,medium='land'}=arrival
        const error='invalid arrival for '+site.name+' ('+site.id+')'
        assert(x>west&&x<east&&z>north&&z<south,error+' outside bounds')
        if(medium==='water'){
          assert(requires.includes('water'),error+' — declare water capability')
          assert(waterArrival(space,arrival),error+' — expected clear open water')
          continue
        }
        assert(medium==='land',error+' — unknown medium')
        const ground=standingHeight(space,arrival)
        const y=arrival.y??ground
        assert(Number.isFinite(y)&&Math.abs(ground-y)<=.28,error+' — unsupported elevation '+y+' above floor '+ground)
        assert(y>space.map.water(x,z)+.08||space.map.enclosed?.({x,y,z}),error+' — below water')
        assert(!space.move({x,y,z},0,0,.36,1.79,.18),error+' — obstructed')
      }
    }
    catch(error){throw Error('cities/'+pack.city.id+'/plugins/'+id+'.json — '+error.message,{cause:error})}
  }
}

export function playableMap(pack){
  const enabled=pack.plugins.map(p=>registry.get(p.id).hooks)
  const kinds=new Set(enabled.flatMap(h=>h.vehicleKinds??[]))
  const map={...pack.map}
  const plan=vehiclePlan(pack.settings??pack.plugins,pack.city.id)
  map.vehicles=plan.vehicles.filter(v=>kinds.has(v.kind))
  map.piers=pack.plugins.flatMap(({id,config,requires})=>{
    const {piers}=registry.get(id).hooks
    if(!piers)return []
    assert((requires??registry.get(id).requires).includes('piers'),'plugins/'+id+'/build.mjs — declare piers')
    return piers({config})
  })
  return map
}

export function layoutMap(pack){
  const map=playableMap(pack)
  const owners=new Map()
  for(const {id} of pack.plugins){
    const {vehicleKinds=[],collider}=registry.get(id).hooks
    for(const kind of vehicleKinds){
      assert(!owners.has(kind),'Multiple collision models for '+kind+' in '+pack.city.id)
      assert(typeof collider==='function','plugins/'+id+'/build.mjs — missing collider(row)')
      owners.set(kind,collider)
    }
  }
  map.vehicles=map.vehicles.map(row=>{
    const {width,length,height,sections,waterborne}=owners.get(row.kind)(row)
    assert([width,length,height].every(v=>Number.isFinite(v)&&v>0),'Invalid collider for '+row.kind)
    return {...row,spec:{width,length,height,sections,waterborne}}
  })
  map.volumes=pack.plugins.flatMap(({id,config,sites})=>{
    const {requires,hooks}=registry.get(id)
    if(!hooks.layoutVolumes)return []
    assert(requires.includes('physics'),'plugins/'+id+'/build.mjs — declare physics for layoutVolumes')
    return hooks.layoutVolumes({config,sites})
  })
  return map
}

export function pluginAssets(pack,output,map=playableMap(pack)){
  function asset(file,bytes,type){
    return output?'/'+output.asset(file,bytes):'data:'+type+';base64,'+bytes.toString('base64')
  }
  return pack.plugins.map(plugin=>{
    const hooks=registry.get(plugin.id).hooks
    const assets=hooks.assets?.({city:pack.city,map,config:plugin.config,asset})
    return assets?{...plugin,assets}:plugin
  })
}

export function surfaceNames(pack,scenery,plugins=registry){
  const required=new Set(scenery)
  for(const {id} of pack.plugins){
    for(const name of plugins.get(id)?.surfaces??[]){
      assert(existsSync(join(root,'art/surfaces',name+'.jpg')),'plugins/'+id+'/plugin.json — missing surface '+name)
      required.add(name)
    }
  }
  return [...required]
}
