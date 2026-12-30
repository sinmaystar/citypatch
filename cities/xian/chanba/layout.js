import {PathLights} from './illumination.js'
import {District} from '../tang/layout.js'
import {pagoda} from './tower.js'
import {waterfront} from './shore.js'
import {baliu} from './baliu.js'
import {guangyun,guangyunSpan} from './guangyun.js'
import {bridge,suspended} from './yuanshuo.js'
import {culture} from './culture.js'
import {expo} from './expo.js'
import {garden} from './garden.js'
import {stadium} from './stadium.js'
import {sports} from './sports.js'
import {groves} from './groves.js'
import {campus} from './campus.js'
import {pool} from './grade.js'
import {aquatics,depth,water} from './pool.js'

class Riverside extends District{
  suspended(f,x,z){
    return suspended(f,x,z)||guangyunSpan(f,x,z)
  }
  lighting=new PathLights()
  water(x,z){
    if(depth(x,z))return pool.y+water
  }
  surface(x,z,upTo,y){
    const bed=depth(x,z)
    return super.surface(x,z,upTo,bed?pool.y+water-bed:y)
  }
  indoors(p){
    // A roof can shelter people on the perimeter. The on-foot controller
    // treats enclosed floors as dry, so leave the basins swimmable.
    return !depth(p.x,p.z)&&super.indoors(p)
  }
}

const survey=new Map([
  [6752.5,-12991.375],[7194.5,-12725],[7311.875,-13045.5],
  [6760.75,-13173.125],[7160.625,-12656.125],
  [7259.625,-13078.25],[7358.375,-12897.25],[7358.625,-12651],
  [6355.25,-13861.5],[6314.875,-12491.25],[5303.875,-12956.25],
  [10483,-7161.125],[10478.375,-6787.125],
  [10141,-6751],[10259.5,-6718.875],[10449.25,-6935],[10384.375,-7020.5],
  [10284.25,-6914.625],[10354.625,-6932.125],[10305.625,-6893.75]
])

export function claimsChanba(f){
  return survey.get(f.pts[0])===f.pts[1]
}

export function installChanba(data){
  if(data.chanba)return data.chanba
  const park=new Riverside(data)
  stadium(park)
  sports(park)
  aquatics(park)
  campus(park)
  pagoda(park)
  garden(park)
  expo(park)
  culture(park)
  bridge(park)
  guangyun(park)
  baliu(park)
  waterfront(park)
  groves(park)
  return data.chanba=park
}
