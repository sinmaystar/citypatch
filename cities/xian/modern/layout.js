import {key} from '../../../src/engine/survey/data.js'
import {annex,cityGate,wing} from './gate.js'
import {greenland} from './greenland.js'
import {finance,railway,yongli,yongwei} from './jinye.js'
import {maike} from './maike.js'
import {ritz} from './ritz.js'
import {Site} from './plan.js'
import {television,museum,science} from './television.js'

const {floor,abs,max}=Math
// Survey vertices are quantized to an eighth metre.
const corner=(x,z)=>x+z*1048576
// Identify by first surveyed vertex. Several overlapping records are
// unlabelled, including both copies of the science hall's lower block.
const parcels=new Map([
  [-4657.375,3960.125,ritz],
  [-5595,6963.5,annex],[-5539.75,6977.75,annex],[-5451.875,7090.375,annex],[-5433.375,7101.75,annex],
  [-5601.5,6944.125,wing],[-5439.5,6952.125,wing],[-5497.75,7020.5,cityGate],
  [-5439.5,7083,wing],[-5603.375,7091.25,wing],
  [-5921.125,7480.75,yongli],[-6192.375,7635.125,yongwei],
  [-6032.625,7385.75,finance],[-5892.625,7377,railway],
  [-6196.625,7134.25,greenland],[-6182.625,7214],[-6353.25,7215.875,greenland],
  [-6161.5,7361.625,maike],[-6214.5,7308.375],[-6187.875,7458.75],
  [-133,7037.5,television],[-122.875,7036.875],
  [-119.125,6856.625,science],[-124.5,6831.25],
  [-151.375,7165.375,museum]
].map(([x,z,build])=>[corner(x,z),build]))

export function claimsModern(f){
  return parcels.has(corner(f.pts[0],f.pts[1]))
}

export function installModern(data){
  const tiles=new Map(),trees=[],squares=new Map(),mirrors=[]
  const nearby=(x,z)=>squares.get(key(floor(x/256),floor(z/256)))
  function reserve(x,z){
    const plots=nearby(x,z)
    if(!plots)return false
    for(const p of plots){
      const dx=x-p.x,dz=z-p.z
      if(abs(dx*p.c+dz*p.s)<p.w*.5&&abs(dz*p.c-dx*p.s)<p.d*.5)return true
    }
    return false
  }
  for(const f of data.buildings){
    const build=parcels.get(corner(f.pts[0],f.pts[1]))
    if(!build)continue
    const site=new Site(data,f.x,f.z)
    build(site,f)
    const {id}=data.tile(site.x,site.z)
    if(!tiles.has(id))tiles.set(id,[])
    tiles.get(id).push(site)
    trees.push(...site.trees)
    mirrors.push(...site.mirrors)
    for(const yard of site.yards){
      const {x,z,w,d,c,s}=yard
      const r=(abs(c*w)+abs(s*d))/2,t=(abs(s*w)+abs(c*d))/2
      for(let i=floor((x-r)/256);i<=floor((x+r)/256);i++)
      for(let j=floor((z-t)/256);j<=floor((z+t)/256);j++){
        const id=key(i,j)
        if(!squares.has(id))squares.set(id,[])
        squares.get(id).push(yard)
      }
    }
  }
  function surface(x,z,upTo,y){
    if(!reserve(x,z))return y
    const top=data.land(x,z)+.1
    return top<=upTo?max(top,y):y
  }
  return data.modern={tiles,trees,reserve,surface,mirrors}
}
