// Compile only after the registered infill, bridges, designed districts and
// street approaches are up to date. No parking plans are used as inputs.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../layout.js'
import {entrances} from '../streets/verge.js'
import {parkingAreas} from '../parking/layout.js'
import {fit} from '../parking/fit.js'
import map from '../map.json' with {type:'json'}
import survey from '../survey.json' with {type:'json'}

const {argv}=process
const candidates=JSON.parse(readFileSync(join(argv[2],'parking-candidates.json')))
const bytes=file=>gunzipSync(readFileSync(new URL(file,import.meta.url)))
const layout=layoutSurface(bytes('../survey.bin.gz'),survey,bytes('region.gz'),bytes('infill.gz'))
const {data}=layout
const sites=[...data.metro.gates,...map.courts]
const assigned=[]
const plans=new URL('../plugins/',import.meta.url)
for(const name of readdirSync(plans).sort()){
  if(!name.endsWith('.json'))continue
  const plan=JSON.parse(readFileSync(new URL(name,plans)))
  sites.push(...plan.sites??[])
  for(const vehicle of plan.vehicles??[]){
    // The two pickup cars occupy painted bays. Reserving six metres
    // around either car would displace the bay that defines its pose.
    if(name==='driving.json'&&(vehicle.id===2||vehicle.id===6))assigned.push(vehicle)
    else sites.push(vehicle)
  }
}
const {lots,summary}=fit(data,candidates,entrances(data,map,sites))
const areas=parkingAreas(data,lots)
for(const car of assigned){
  const slots=areas.slots(car.x,car.z,.001)
  if(slots.length!==1||!slots[0].fixed||Math.abs(slots[0].yaw-car.yaw)>.001){
    throw Error('No matching home bay for vehicle '+car.id)
  }
}
const borders=new Map(candidates.map(([id,,,,border])=>[id,border]))
const courts=lots.filter(([id])=>borders.get(id)).map(([id])=>[id,...borders.get(id)])
function store(name,plans){
  const file=new URL('../parking/'+name+'.json',import.meta.url)
  const encoded='[\n'+plans.map(v=>JSON.stringify(v)).join(',\n')+'\n]\n'
  if(argv.includes('--check')){
    if(readFileSync(file,'utf8')!==encoded)throw Error('Parking '+name+' have changed')
  }else writeFileSync(file,encoded)
  return encoded.length
}
const bytesUsed=store('rows',lots)+store('courts',courts)
console.log({lots:lots.length,courts:courts.length,bytes:bytesUsed,...summary})
