import {District} from '../tang/layout.js'
import {crossroads} from './crossroads.js'
import {station} from './station.js'
import {avenue} from './avenue.js'
import {zhongmao} from './zhongmao.js'

const originals=[
  [-161.125,1632.25,'flats'],[-156.875,1655.375,'banks'],[-155.375,1670.875,'offices'],
  [-155.375,1748.5,'branch'],[-36.125,1664.125,'ibis'],[-42.125,1753.5,'porter'],
  [-27.125,1677.875,'schoolNorth'],[-37,1750.875,'schoolSouth'],[-39.625,1706,'schoolWest'],
  [-39.5,1693.125,'annex'],[-42.375,1723.75,'schoolMain'],[30.375,1841.25,'hospital'],
  [-146.875,1863.375,'middle'],[-137.625,1898,'hotel'],[-146.125,1901.25,'east'],
  [-177.25,1899.875,'market'],[-146.875,1825.125,'north'],[-137.625,1828.25,'entry'],
  [-178.625,1915,'south'],[-262,1852.75,'cinema'],[-213.25,1928.125,'west'],
  [-42,1918.875,'inn'],[-41.75,1911.125,'pharmacy'],[-40.375,1918.625,'corner'],
  [-31.125,1976.125,'fanmei'],[-37.75,1980.875,'mobile'],
  [-43.5,2062.25,'geology'],[-42.125,2066,'geologySouth'],[50.875,2067.375,'geologyEast'],
  [-41.125,2048.375,'geologyPart'],[-38,2194.5,'dahua'],[-38.5,2126.375,'dahuaInner'],
  [-35.25,2200.375,'dahuaEast'],
  [-111.75,1952.125,'roomG'],[-122.375,2075.625,'roomA'],[-114.125,2088.125,'stationWing'],
  [-130.5,2045.875,'roadside'],[-47.625,2180.25,'eastStrip'],[-85,2198,'westStrip']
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
  avenue(area,parcels)
  station(area,parcels)
  crossroads(area)
  return data.nanshaomen=area
}
