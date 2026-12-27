import {structure,targetVolume,volume} from './volumes.js'
import assert from 'node:assert/strict'

export function check({config,sites}){
  if(!config.station)return
  const {targets,obstacles=[],stairs=[]}=config.station
  assert(sites.length,'/sites — add an arrival marker for the station')
  assert(new Set(targets.map(t=>t.id)).size===targets.length,'/config/station/targets — duplicate target ID')
  const relays=targets.filter(t=>t.relay).map(t=>t.relay)
  assert(relays.length&&new Set(relays).size===relays.length,'/config/station/targets — unique relay labels required')
  for(const [i,row] of obstacles.entries()){
    assert(row[5]>=row[4],'/config/station/obstacles/'+i+' — upper height is below the lower height')
  }
  for(const [i,stair] of stairs.entries()){
    assert(stair.steps*stair.run<stair.length,'/config/station/stairs/'+i+' — stairs exceed total run')
  }
}

export function layoutVolumes({config:{station}}){
  if(!station)return []
  const boxes=[]
  const add=(...row)=>boxes.push(volume(station.origin,...row))
  structure(station,add)
  for(const target of station.targets)add(...targetVolume(target))
  return boxes
}
