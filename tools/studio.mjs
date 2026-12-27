import assert from 'node:assert/strict'
import {statSync,readdirSync,existsSync,mkdtempSync,rmSync,mkdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {parseArgs} from 'node:util'
import {districtContent,checkPack} from './cities.mjs'
import {site,stage} from './build/site.mjs'
import {packPage,standardTemplate} from './build/packs.mjs'
import {entrance} from '../src/models/places.js'
import {serve} from '../serve.mjs'
import {layoutPages} from './studio/page.mjs'
import {installations,available} from './installation.mjs'

async function build(root,options,revision) {
  const content=await districtContent(options.city,options)
  const [pack]=content.packs
  if(options.place){
    const place=pack.placements.find(p=>p.id===options.place)
    assert(place,'No placement '+options.place+' in '+options.city)
    const {meta,geometry}=content.models.get(place.model)
    const {x,z,yaw,pitch,name}=entrance(place,{...meta,...geometry})
    pack.map.spawn={...pack.map.spawn,name,x,z,yaw,pitch}
    pack.labels.bindings=pack.labels.bindings.filter(([,key])=>key!=='map.spawn.name')
    const key='models.'+place.id+'.name'
    if(pack.labels.tables.en[key])pack.labels.bindings.push([['map','spawn','name'],key])
    checkPack(pack,content.models)
  }
  const tag='<meta id="studio-version" content="'+revision+'">'
  await stage(root,async directory=>{
    const out=site(directory,'studio','preview')
    const template=await standardTemplate({pack,output:out,test:false,profile:false})
    const game=packPage(template,pack,content,out)
    const page=await layoutPages(game,out,content,options.place,revision)
    out.page(pack.city.id,'index.html',page.replace('</head>',tag+'</head>'))
    out.finish()
  })
}

export async function studio({city,privateMode=false,place,base='.',port=0,watchFiles=true}={}){
  if(city===undefined){
    const candidates=installations(join(base,'cities'),base==='.'?process.env.CITYPATCH_CITIES:null)
    city=candidates.find(city=>available(city)&&city.preset==='district'&&
      (!privateMode||existsSync(join(base,'.local/cities',city.id,'models.json'))))?.id
    assert(city,privateMode?'No installed district has a private layout. Run npm run home:new or pass a city ID.':
      'No installed district. Create one with npm run city:new -- <id>, or use npm run dev for survey cities.')
  }
  const options={city,privateMode,place,base}
  const root=resolve('test/output')
  mkdirSync(root,{recursive:true})
  const work=mkdtempSync(join(root,'district-preview-')),directory=join(work,'site')
  const info={version:'1',error:null}
  const explain=error=>error.message.replaceAll(resolve(base)+'/','').replaceAll(process.cwd()+'/','').slice(0,340)
  let server,timer,running,pending=false,closing=false
  async function compile(){
    do{
      pending=false
      const start=performance.now()
      const version=String(+info.version+1)
      try{
        await build(directory,options,version)
        await server.refresh()
        info.version=version
        info.error=null
        console.log('UPDATED',city,'·',Math.round(performance.now()-start)+'ms')
      }catch(error){
        info.error=explain(error)
        console.error('UNCHANGED ·',info.error)
      }
    }while(pending&&!closing)
    running=null
  }
  function refresh(){
    if(closing)return
    if(running)pending=true
    else running=compile()
    return running
  }
  async function close(){
    closing=true
    clearInterval(timer)
    await running
    await server?.close()
    rmSync(work,{recursive:true,force:true})
  }
  try{
    await build(directory,options,info.version)
    server=await serve({port,directory,studioInfo:()=>info})
    const roots=[join(base,'cities',city),join(base,'models'),'src','plugins','art/surfaces','art/sg-flora','tools/studio']
    if(privateMode)roots.push(join(base,'.local'))
    if(watchFiles){
      // Poll only source metadata. Editors and Blender replace files by
      // renaming them. Recursive watchers miss these in some containers.
      const snapshot=()=>{
        const paths=[]
        for(const root of roots){
          if(!existsSync(root))continue
          for(const file of readdirSync(root,{recursive:true,withFileTypes:true})){
            if(!file.isFile()||!/[.](js|css|html|json|glb|jpg|webp)$/.test(file.name))continue
            const path=join(file.parentPath,file.name)
            if(/[.](starting|export)-/.test(path))continue
            const info=statSync(path,{throwIfNoEntry:false})
            if(info)paths.push([path,info.mtimeMs,info.size,info.ino].join('|'))
          }
        }
        return paths.sort().join('\n')
      }
      let prev=snapshot()
      timer=setInterval(()=>{
        try{
          const next=snapshot()
          if(next!==prev){prev=next;refresh()}
        }catch(error){
          info.error=explain(error)
          prev=null
        }
      },800)
    }
    return {url:server.url,close,refresh,info,directory}
  }catch(error){
    await close()
    throw error
  }
}

if(import.meta.main){
  const {values,positionals}=parseArgs({allowPositionals:true,
    options:{private:{type:'boolean'},place:{type:'string'}}})
  assert(positionals.length<=1,'npm run studio -- [city-id] [--private] [--place placement-id]')
  const app=await studio({city:positionals[0],privateMode:values.private,
    place:values.place,port:Number(process.env.PORT??4182)})
  console.log('STUDIO',app.url,'· save JSON, re-export GLB or edit src to refresh · Ctrl+C to stop')
  console.log('PLAN',app.url+'plan.html','· draft in this tab or download models.json')
  for(const sig of ['SIGINT','SIGTERM'])process.once(sig,()=>app.close())
}
