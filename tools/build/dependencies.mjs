// Enforce boundaries on the resolved production graph. Relative, dynamic,
// re-exported and aliased imports all reach this check after esbuild resolves them.
const allowed={
  engine:['engine','three'],
  submission:['three'],
  models:['submission','models','engine','three','shared-art'],
  gameplay:['gameplay','models','engine','three'],
  registry:['regional','plugin'],
  plugin:['plugin','engine','models','gameplay','three'],
  progress:[],
  client:['submission','progress','registry','client','gameplay','models','engine','three'],
  'shared-art':['shared-art','three'],
  regional:['submission','regional','survey','client','gameplay','models','engine','three','shared-art'],
  survey:['survey','regional','shared-art','three','engine','models'],
  three:['three']
}
export function layer(path){
  if(path.endsWith('?texture'))path=path.slice(0,-8)
  if(path==='<runtime>'||/^<define:__\w+__>$/.test(path))return 'define'
  if(path.startsWith('node_modules/three/'))return 'three'
  if(path==='src/client/plugin-list.js')return 'registry'
  if(path.startsWith('plugins/'))return 'plugin'
  if(path==='src/models/stage-material.js')return 'submission'
  if(path==='src/engine/progress.js')return 'progress'
  if(path.startsWith('src/'))return path.split('/')[1]
  if(path.startsWith('cities/'))return 'regional'
  if(/^art\/(?:destruction\/rubble-[\w-]+\.glb|sg-cars\/traffic\.gz|sg-fish\/specimens\.js|sg-people-[\w-]+\.js|sg-flora\/(?:leaves\.webp|palm\.webp|bark\.jpg|sculpt\.js)|surfaces\/[\w-]+\.jpg)$/.test(path))return 'shared-art'
  if(/^(?:art\/|design\/|sg-sites:)/.test(path))return 'survey'
  return 'unowned'
}

export function checkDependencies(inputs,owner,selected){
  for(const [path,data] of Object.entries(inputs)){
    const from=layer(path)
    if(from==='define')continue
    if(!Object.hasOwn(allowed,from))throw Error('Unowned browser dependency: '+path)
    if(!owner?.startsWith('cities/')&&(from==='survey'||from==='regional')){
      throw Error('District loads survey assets: '+path)
    }
    if(from==='plugin'&&selected&&!selected.includes(path.split('/')[1])){
      throw Error('Disabled plugin in the browser graph: '+path)
    }
    if(from==='regional'&&!path.startsWith(owner+'/'))throw Error('Foreign city source: '+path)
    for(const item of data.imports){
      const to=layer(item.path)
      if(to==='define')continue
      const own=from==='plugin'&&to==='plugin'&&path.split('/')[1]===item.path.split('/')[1]
      if(item.external||from==='plugin'&&to==='plugin'&&!own||!allowed[from].includes(to)||(to==='regional'&&!item.path.startsWith(owner+'/'))){
        throw Error('Forbidden dependency '+from+' → '+to+': '+path+' imports '+item.path)
      }
    }
  }
}

export function checkLayerInputs(inputs,owner,assets,plugins){
  const selected=new Set(plugins.flatMap(p=>p.layers??[]))
  for(const [file,layer] of assets){
    const path=owner+'/'+file
    if(Object.hasOwn(inputs,path)===selected.has(layer))continue
    const issue=selected.has(layer)?'Missing input for':'Unexpected input for disabled'
    throw Error(issue+' layer '+layer+': '+path)
  }
}
