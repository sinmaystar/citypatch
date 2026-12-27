import {readFileSync} from 'node:fs'

export const {config:{walks}}=JSON.parse(readFileSync(new URL('../../cities/singapore/plugins/journal.json',import.meta.url)))

const tests={
 positive:value=>Number.isFinite(value)&&value>0,
 'positive-item':value=>Array.isArray(value)&&value.some(tests.positive),
 nonempty:value=>value!=null&&typeof value==='object'&&Object.keys(value).length>0,
 includes:(value,entry)=>Array.isArray(value)&&value.includes(entry)
}

// Verify each configured goal independently of the journal UI and its postmarks.
export function earned({progress},records){
 const {type,topic,mode,metres,paths,test,value}=progress
 if(type==='distance')return (records.journal.distances?.[mode]??0)>=metres
 if(type==='height')return (records.journal.heights?.[mode]??0)>=metres
 return paths.some(path=>tests[test](path.reduce((row,key)=>row?.[key],records[topic.slice(0,-7)]),value))
}

export const count=(walk,records)=>walk.stops.filter(stop=>earned(stop,records)).length
export const complete=(walk,records)=>count(walk,records)===walk.stops.length
