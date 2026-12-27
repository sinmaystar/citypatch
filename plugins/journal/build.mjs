import {readFileSync,realpathSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'

export function select({config,enabled,omit}){
  let available=0
  for(const [i,walk] of config.walks.entries()){
    if(walk.coverRequires?.some(id=>!enabled(id)))omit(walk,'cover')
    let kept=0
    for(const [j,stop] of walk.stops.entries()){
      if(!!stop.extendedCopy!==!!stop.copyRequires)throw Error('walks/'+i+'/stops/'+j+' — supply extendedCopy and copyRequires together')
      if(stop.copyRequires){
        if(!stop.copyRequires.every(enabled))omit(stop,'extendedCopy')
        omit(stop,'copyRequires')
      }
      if(stop.touch&&stop.touchRequires?.some(id=>!enabled(id)))omit(stop,'touch')
      if(stop.touchRequires)omit(stop,'touchRequires')
      const provider=stop.progress.topic.split('.')[0]
      if(enabled(provider)&&(!stop.photo||enabled('photography'))&&(stop.requires??[]).every(enabled))kept++
      else omit(walk.stops,j)
    }
    if(kept&&kept<walk.stops.length&&walk.travel)omit(walk,'travel')
    if(kept)available++
    else omit(config.walks,i)
  }
  if(!available)throw Error('No itinerary stops have an enabled record provider. Enable a named activity or disable the journal.')
}

export function check({map,survey,config}){
  const bounds=survey?.bounds??map.bounds
  const ids=new Set()
  for(const [i,walk] of config.walks.entries()){
    const location='/config/walks/'+i
    if(ids.has(walk.id))throw Error(location+'/id — duplicate itinerary '+walk.id)
    ids.add(walk.id)
    const keys=new Set()
    for(const [j,{key,point,progress}] of walk.stops.entries()){
      const where=location+'/stops/'+j
      if(keys.has(key))throw Error(where+'/key — duplicate itinerary stop '+key)
      keys.add(key)
      if(point&&bounds&&(point.x<bounds.west||point.x>bounds.east||point.z<bounds.north||point.z>bounds.south)){
        throw Error(where+'/point — '+key+' is outside the map')
      }
      if((progress.test==='includes')!==!!progress.value)throw Error(where+'/progress/value — provide a value exactly for includes')
    }
  }
}

export function assets({city,config,asset}){
  const root=fileURLToPath(new URL('../../cities/',import.meta.url))
  const covers={}
  for(const {id,cover} of config.walks){
    if(!cover||Object.hasOwn(covers,cover))continue
    if(!/^[a-z][a-z0-9-]{0,47}$/.test(cover)||!/^[a-z][a-z0-9-]{0,47}$/.test(city.id)){
      throw Error('Invalid journal cover '+cover+' in '+city.id)
    }
    const folder=join(root,city.id,'design','trips')
    const file=join(folder,cover+'.jpg')
    let bytes
    try{
      if(dirname(realpathSync(file))!==join(realpathSync(root),city.id,'design','trips')){
        throw Error('Cover resolves outside its city directory')
      }
      bytes=readFileSync(file)
    }catch(error){
      throw Error('cities/'+city.id+'/plugins/journal.json — cover for '+id+' must be readable at '+file,{cause:error})
    }
    covers[cover]=asset('journal-'+cover+'.jpg',bytes,'image/jpeg')
  }
  return {covers}
}
