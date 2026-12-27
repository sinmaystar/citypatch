import {restore} from './draft.js'

// Runs synchronously after the JSON script and before the game's ESM entry.
// Only an explicit walk opens a draft. Bare / always uses the files on disk.
// A query keeps a language change on this page a full document navigation.
if(new URLSearchParams(location.search).get('walk')==='1'){
  const data=document.querySelector('#city-pack')
  const meta=JSON.parse(document.querySelector('#studio-meta').textContent)
  const pack=JSON.parse(data.textContent)
  try{
    const trial=restore(pack,meta,JSON.parse(sessionStorage.getItem(meta.key)))
    if(!trial)throw Error('Expired draft')
    pack.placements=trial.items
    pack.map.spawn=trial.spawn
    pack.labels.bindings=pack.labels.bindings.filter(([path])=>path.join('.')!=='map.spawn.name')
    const key='models.'+trial.site.id+'.name'
    if(pack.labels.bindings.some(([,label])=>label===key))pack.labels.bindings.push([['map','spawn','name'],key])
    data.textContent=JSON.stringify(pack)
    document.documentElement.dataset.draft=trial.site.id
  }catch{
    document.documentElement.dataset.draftExpired=''
  }
}
