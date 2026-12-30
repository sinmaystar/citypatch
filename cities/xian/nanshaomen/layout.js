import {District} from '../tang/layout.js'
import {zhongmao} from './zhongmao.js'

const originals=[
  [-146.875,1863.375,'middle'],[-137.625,1898,'hotel'],[-146.125,1901.25,'east'],
  [-177.25,1899.875,'market'],[-146.875,1825.125,'north'],[-137.625,1828.25,'entry'],
  [-178.625,1915,'south'],[-262,1852.75,'cinema'],[-213.25,1928.125,'west']
]
const key=f=>f.pts[0]+f.pts[1]*1048576
const corners=new Map(originals.map(([x,z,id])=>[x+z*1048576,id]))

export function claimsNanshaomen(f){
  return f.right>=-265&&f.left<=100&&f.bottom>=1600&&f.top<=2201&&corners.has(key(f))
}

export function installNanshaomen(data){
  if(data.nanshaomen)return data.nanshaomen
  const area=new District(data)
  const parcels={}
  for(const f of data.buildings)if(claimsNanshaomen(f))parcels[corners.get(key(f))]=f
  zhongmao(area,parcels)
  return data.nanshaomen=area
}
