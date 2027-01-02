import {pluginCompiler} from '../plugins/compiler.mjs'
import {build} from 'esbuild'
import {textureImports} from './textures.mjs'
import {loadScenery} from '../installation.mjs'
import {checkDependencies,checkLayerInputs} from './dependencies.mjs'
import {resolve, relative, basename} from 'node:path'
import {writeFileSync} from 'node:fs'

const portable = path => path.replaceAll('\\','/')

function rubbleAssetImports(){
  return {name:'rubble-assets',setup(builder){
    builder.onLoad({filter:/src[\\/]models[\\/]destruction[\\/]rubble-urls\.js$/},()=>({
      loader:'js',
      contents:[
        "import pillar from '../../../art/destruction/rubble-pillar.glb'",
        "import slab from '../../../art/destruction/rubble-slab.glb'",
        "import window from '../../../art/destruction/rubble-window-frame.glb'",
        "import pole from '../../../art/destruction/rubble-pole.glb'",
        "import chunk from '../../../art/destruction/rubble-chunk.glb'",
        'export const rubbleAssetUrls=Object.freeze({pillar,slab,window,pole,chunk})'
      ].join('\n')
    }))
  }}
}

/**
 * Split designated data modules using the native ESM linker. Only emit files
 * reachable from the real client. The data entry facades are compiler inputs.
 */
export async function bundle({pack, output, id, owner, entry, data={}, define={}, plugins=[], test, profile}) {
  const scenery=owner&&pack?await loadScenery(pack.city.id):null
  const web = !!output
  const visual = web ? 'file' : 'dataurl'
  const corePlugins=[...(pack?[pluginCompiler(pack,owner,scenery),textureImports(output)]:[]),rubbleAssetImports(),...plugins]
  const result = await build({
    plugins:corePlugins, entryPoints: web ? {[id]:entry, ...data} : [entry],
    bundle:true, metafile:true, write:false,
    minifyWhitespace:true, minifySyntax:true, minifyIdentifiers:!test||!profile,
    format:web?'esm':'iife', splitting:web, outdir:output?.directory||'.',
    ...(web ? {publicPath:'/'} : {}),
    assetNames:'assets/[name]-[hash]', entryNames:'assets/[name]-[hash]',
    chunkNames:'assets/part-[hash]',
    loader:{'.gz':web?'file':'binary','.jpg':visual,'.glb':visual,'.webp':visual,'.png':visual},
    legalComments:'none', target:'es2022',
    define:Object.fromEntries(Object.entries({__QA__:test,...define}).map(([k,v])=>[k,JSON.stringify(v)]))
  })
  checkDependencies(result.metafile.inputs,owner,pack?.plugins.map(p=>p.id))
  if(scenery)checkLayerInputs(result.metafile.inputs,owner,scenery.layerAssets,pack.plugins)
  if (process.env.CITYPATCH_GRAPH_DIR) writeFileSync(resolve(process.env.CITYPATCH_GRAPH_DIR,id+'.json'),JSON.stringify(result.metafile))
  if (!web) return {script:'<script>'+result.outputFiles[0].text.replaceAll(/<\/script/ig,'<\\/script')+'</script>',links:''}

  const meta = result.metafile.outputs
  const entryPath = portable(relative(process.cwd(),entry))
  const start = Object.keys(meta).find(p=>meta[p].entryPoint===entryPath)
  if (!start) throw Error('Missing JavaScript for '+entry)
  const files = new Map(result.outputFiles.map(f=>[portable(relative(process.cwd(),f.path)),f]))
  const seen = new Set(), linked = new Set(), links = []
  function trace(path,eager=true) {
    if (linked.has(path)||(!eager&&seen.has(path))) return
    if (!meta[path] || !files.has(path)) throw Error('Unresolved web dependency: '+path)
    seen.add(path)
    const name = output.put('assets/'+basename(path),files.get(path).contents)
    if(eager)linked.add(path)
    // Coarse pointers may use a reduced dataset or load geometry on demand.
    if (eager && name.endsWith('.gz')) links.push('<link rel="preload" media="(pointer: fine)" href="/'+name+'" as="fetch" crossorigin>')
    if (eager && path!==start && name.endsWith('.js')) links.push('<link rel="modulepreload" href="/'+name+'">')
    for (const imp of meta[path].imports) trace(imp.path,eager&&imp.kind!=='dynamic-import')
  }
  trace(start)
  return {
    script:'<script type="module" src="/assets/'+basename(start)+'"></script>',
    links:links.sort().join('\n')
  }
}
