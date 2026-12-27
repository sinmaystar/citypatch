import {registry} from '../../tools/plugins/registry.mjs'

// Prefer a smaller survey installation so this exercise includes real map data.
export function mergePair(cities,installed,packages=registry){
  const choices=cities.map(({id:city,preset})=>{
    const enabled=[...installed.get(city)??[]]
    const required=new Set(enabled.flatMap(id=>Object.keys(packages.get(id).dependencies)))
    const ids=enabled.filter(id=>!required.has(id)).sort().slice(0,2)
    return {city,ids,survey:preset==='survey',size:enabled.length}
  }).filter(row=>row.ids.length===2)
  return choices.sort((a,b)=>b.survey-a.survey||a.size-b.size||a.city.localeCompare(b.city))[0]
}
