import {installJoy} from './joy/layout.js'
import {claimsJoy} from './joy/footprint.js'
import {claimsTrade} from './xiaozhai/trade-plan.js'
import {installXiaozhai} from './xiaozhai/layout.js'
import {claimsGuodu,installGuodu} from './guodu/layout.js'
import {claimsZhongnan,installZhongnan} from './zhongnan/layout.js'
import {claimsCuihua,installCuihua} from './cuihua/layout.js'
import {claimsDongdajie,installDongdajie} from './dongdajie/layout.js'
import {claimsVillage,installVillage} from './village/layout.js'
import {claimsNanshaomen,installNanshaomen} from './nanshaomen/layout.js'
import {claimsFangzhi,installFangzhi} from './fangzhi/layout.js'
import {claimsXingqing,installXingqing} from './xingqing/layout.js'
import {claimsStations,installStations} from './stations/layout.js'
import {key} from '../../src/engine/survey/data.js'
import {installQuarter,claimsQuarter} from './quarter/layout.js'
import {installAirport,claimsAirport} from './airport/terminals.js'
import {claimsTransfer} from './airport/transfer.js'
import {installTang,claimsTang} from './tang/layout.js'
import {installCultural,claimsCultural} from './cultural/layout.js'
import {installMuseums,claimsMuseums} from './museums/layout.js'
import {installDaming,claimsDaming} from './daming/layout.js'
import {installWei} from './wei/layout.js'
import {installChanba,claimsChanba} from './chanba/layout.js'
import {installLintong,claimsLintong} from './lintong/layout.js'

const {floor}=Math
export function claimsDistrict(f){
  return claimsQuarter(f)||claimsAirport(f)||claimsTransfer(f)||claimsTang(f)||
    claimsStations(f)||claimsCultural(f)||claimsMuseums(f)||claimsDaming(f)||
    claimsChanba(f)||claimsLintong(f)||claimsXingqing(f)||claimsFangzhi(f)||
    claimsNanshaomen(f)||claimsVillage(f)||claimsCuihua(f)||claimsZhongnan(f)||
    claimsDongdajie(f)||claimsGuodu(f)||claimsTrade(f)||claimsJoy(f)
}

// A district owns the physical site even when none of its meshes are
// loaded. Expand the tile index by one cell to include crossing paths,
// canopies and adjoining plots. Keep reservations on the full plan.
export function districts(data){
  const areas=[
    installQuarter(data),installAirport(data),installTang(data),installStations(data),
    installCultural(data),installMuseums(data),installDaming(data),installChanba(data),
    installLintong(data),installXingqing(data),installFangzhi(data),installNanshaomen(data),installVillage(data),
    installWei(data),installCuihua(data),installZhongnan(data),installDongdajie(data),installGuodu(data),
    installXiaozhai(data),installJoy(data)
  ]
  const neighbors=new Map()
  for(const area of areas){
    for(const id of area.tiles.keys())for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const cell=id+key(i,j)
      if(!neighbors.has(cell))neighbors.set(cell,[])
      const list=neighbors.get(cell)
      if(!list.includes(area))list.push(area)
    }
  }
  function surface(x,z,upTo,y){
    const list=neighbors.get(key(floor(x/256),floor(z/256)))
    if(list)for(const a of list)y=a.surface(x,z,upTo,y)
    return y
  }
  function reserve(x,z){
    for(const area of areas)if(area.reserve(x,z))return true
    return false
  }
  const staffed=[...areas,data.zhonglou?.retail,data.zhonglou?.foyer,data.zhonglou?.coach].filter(a=>a?.vendors)
  return {
    surface,reserve,
    trees:areas.flatMap(a=>a.trees??[]),
    paths:areas.flatMap(a=>a.paths??[]),
    indoors:p=>areas.some(a=>a.indoors?.(p)),
    stairs:p=>areas.some(a=>a.stairs?.(p)),
    vendorLimit:staffed.reduce((n,a)=>n+a.vendorLimit,0),
    vendors(visible,p,hour){
      for(const a of staffed)a.vendors(visible,p,hour)
    }
  }
}
