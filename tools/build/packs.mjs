import {existsSync,readFileSync} from 'node:fs'
import {languages} from '../../src/engine/locale.js'
import {readCatalog} from '../locales.mjs'
import {inline} from './inline.mjs'
import {playableMap,pluginAssets,surfaceNames} from '../plugins/registry.mjs'
import {icon} from './brand.mjs'
import {cityPath} from '../installation.mjs'
import {notices} from './notices.mjs'
import {bundle} from './compiler.mjs'
import {texture} from './textures.mjs'

export function packPage(html,pack,{packs,models,surveys,privateMode},output){
  const library={}
  for(const {model} of pack.placements){
    if(Object.hasOwn(library,model))continue
    const {meta,data,geometry}=models.get(model)
    const url=output?'/'+output.asset(model+'.glb',data):'data:model/gltf-binary;base64,'+data.toString('base64')
    const {id,name,kind,rights,author,reference,changes,finishes}=meta
    const {solids,zones,lights,route,bounds}=geometry
    library[model]={url,id,name,kind,rights,author,reference,changes,finishes,solids,zones,lights,route,bounds}
  }
  const cities=(output?packs:[pack]).map(({city:{id,name,title,description,status='playable'},labels})=>{
    const names=Object.fromEntries(languages.map(code=>{
      const {title,description}=labels.tables[code]
      return [code,{title,description}]
    }))
    return {id,name,title,description,names,status,url:status==='coming-soon'?null:cityPath(id,packs[0].city.id)}
  })
  const {settings,...publicPack}=pack
  const map=playableMap(pack)
  const data={...publicPack,map,plugins:pluginAssets(pack,output,map),
    cities,library,notices,privateMode,offline:!output,navigation:readCatalog('src/client/locales')}
  if(pack.survey){
    // Works as a direct credit link while the main module is loading.
    // The ready player opens the local source panel at the database link.
    html=html.replaceAll('<!--map-byline-->',
      '<a class="survey-credit" data-survey-credit href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" data-i18n-label="sources.button"><b translate="no" lang="en">© OpenStreetMap contributors</b> <i data-i18n="sources.short"></i></a>')
    const href=output?'/'+pack.archive?.path:pack.archive?.name
    const link=pack.archive?
      '<a data-map-archive href="'+href+'"'+(output?'':' download')+' data-i18n="map.download"></a>':
      '<span data-i18n="map.production"></span>'
    html=html.replace('<!--map-data-->','<p id="map-data" hidden>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL 1.0</a> · Mapzen terrain · <!--map-download--></p>')
      .replace('<!--map-download-->',link)
    const bytes=surveys.get(pack.city.id)
    const url=output?'/'+output.asset('survey.gz',bytes):'data:application/gzip;base64,'+bytes.toString('base64')
    // The reviewed survey is a single gzip member. Size the destination
    // before streaming so the browser never concatenates a second map.
    data.survey={...pack.survey,url,decodedBytes:bytes.readUInt32LE(bytes.length-4)}
    if(output)html=html.replace('</head>','<link rel="preload" media="(pointer: fine)" href="'+url+'" as="fetch" crossorigin>\n</head>')
  }
  html=html.replaceAll('<!--map-byline-->','')
  const json=JSON.stringify(data).replaceAll('<','\\u003c').replaceAll('&','\\u0026')
  const styles=['chooser','player','plugin-menus'].map(name=>readFileSync('src/client/'+name+'.css','utf8'))
  for(const {id} of pack.plugins){
    const path='plugins/'+id+'/style.css'
    if(!existsSync(path))continue
    const css=readFileSync(path,'utf8')
    if(/<\/style\b|@import\b/i.test(css))throw Error(path+' must contain self-contained styles')
    styles.push(css)
  }
  const head=icon+'\n<meta name="citypatch-city" content="'+pack.city.id+'">\n'+
    '<script type="application/json" id="city-pack">'+json+'</script>\n'+
    '<style>'+styles.join('\n')+'</style>\n'
  return html.replace('</head>',()=>head+'</head>').replace('<!--navigation-->',()=>inline('src/client/early.js'))
}

export async function standardTemplate({pack,output,test,profile},{entry='src/client/main.js',owner}={}){
  const textures={}
  for(const name of surfaceNames(pack,['sky','asphalt','rock','wood'])){
    textures[name]=await texture('art/surfaces/'+name+'.jpg',output)
  }
  const js=await bundle({pack,output,id:pack.city.id,entry,owner,test,profile,define:{__SURFACES__:textures}})
  return readFileSync('src/client/page.html','utf8')
    .replace('/*CSS*/',()=>readFileSync('src/client/style.css','utf8'))
    .replace('</head>',()=>js.links+'\n</head>')

    .replace('<!--client-->',()=>js.script)
}
