import {contains,key} from '../../../src/engine/survey/data.js'
import {annex,cityGate,wing} from './gate.js'
import {daduParcels} from './dadu.js'
import {ginwa} from './ginwa.js'
import {forum} from './forum.js'
import {greenland} from './greenland.js'
import {finance,railway,yongli,yongwei} from './jinye.js'
import {maike} from './maike.js'
import {petroleum} from './petroleum.js'
import {ritz} from './ritz.js'
import {silk} from './silk.js'
import {office,service} from './software.js'
import {shidai} from './shidai.js'
import {qiye} from './qiye.js'
import {shidaiPlot} from './changan.js'
import {apartment} from './apartment.js'
import {chongli} from './chongli.js'
import {Site} from './plan.js'
import {t11Parcels} from './t11.js'
import {theatre} from './theatre.js'
import {television,museum,science} from './television.js'

const {floor,abs,max}=Math
// Survey vertices are quantized to an eighth metre.
const corner=(x,z)=>x+z*1048576
// Identify by first surveyed vertex. Several overlapping records are
// unlabelled, including both copies of the science hall's lower block.
const parcels=new Map([
  ...daduParcels,...t11Parcels,
  [-425.125,1066.25,ginwa],
  [-7224.5,10236.625,shidai],[-6809.125,10219.5,chongli],
  [-11165.375,13473.5,theatre],
  [-16207.125,145.5,silk],
  [-10501,4798.25,forum],
  [-10317.25,5838.875,office('C1',12)],
  [-10467.25,5809.875,office('C3',12)],
  [-10388.625,5810.625,office('C2',21)],
  [-10538.25,5851.75,office('C4',11)],
  [-10299.625,5898.75,office('A11',6)],
  [-10357.75,5881.375,office('A12',7)],
  [-10483.5,5946.625,office('D',4)],
  [-10591.625,5942.125,office('B3',11)],
  [-10300.5,5964.25,office('A9',6,true)],
  [-10359,5945.25,office('A10',6)],
  [-10277.25,5968.875],
  [-10592.25,5979.5,office('B2',11)],
  [-10506.875,5983.25,service],
  [-10354.25,5988.75,office('A6',5)],
  [-10281.75,5988.5,office('A5',5)],
  [-10490.125,6024.375,office('A8',5)],
  [-10423.375,6023.625,office('A7',5)],
  [-10509.75,6051,service],
  [-10493.5,6051.875,service],
  [-10591.5,6048,office('samsung',11)],
  [-10354.625,6046,office('A3',5,true)],
  [-10489.375,6046.5,office('A1',5,true)],
  [-10423.5,6046.875,office('A2',5,true)],
  [-10507.125,6071.25,service],
  [-5268,5964.375,petroleum],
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
  return parcels.has(corner(f.pts[0],f.pts[1]))||!!shidaiPlot(f)
}

export function installModern(data){
  const tiles=new Map(),trees=[],squares=new Map(),mirrors=[],paths=[]
  let lake
  const nearby=(x,z)=>squares.get(key(floor(x/256),floor(z/256)))
  function parcel(x,z){
    const plots=nearby(x,z)
    if(!plots)return
    for(const p of plots){
      if(p.deck){
        if(contains(p.deck,x,z))return p
        continue
      }
      const dx=x-p.x,dz=z-p.z
      if(abs(dx*p.c+dz*p.s)<p.w*.5&&abs(dz*p.c-dx*p.s)<p.d*.5)return p
    }
  }
  const reserve=(x,z)=>!!parcel(x,z)
  for(const f of data.buildings){
    const build=parcels.get(corner(f.pts[0],f.pts[1]))
    const plot=shidaiPlot(f)
    if(!build&&!plot)continue
    const site=new Site(data,f.x,f.z)
    if(plot){
      f.h=plot.h
      site.y=data.base(f)
      if(plot.office)qiye(site,f,plot)
      else apartment(site,f,plot)
    }else build(site,f)
    if(site.lake)lake=site.lake
    const {id}=data.tile(site.x,site.z)
    if(!tiles.has(id))tiles.set(id,[])
    tiles.get(id).push(site)
    trees.push(...site.trees)
    mirrors.push(...site.mirrors)
    for(const [x,z,u,v,spacing] of site.paths??[]){
      paths.push({from:[x,z],to:[u,v],spacing,open:8,close:23,kind:'market',social:true,pavement:true})
    }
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
    const plot=parcel(x,z)
    if(!plot)return y
    const top=plot.deck?plot.deck.roofY(x,z):data.land(x,z)+.1
    return top<=upTo?max(top,y):y
  }
  return data.modern={tiles,trees,reserve,surface,mirrors,lake,paths}
}
