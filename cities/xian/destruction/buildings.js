import {intactRoof} from '../../../src/engine/destruction/structure-slabs.js'
import {design} from '../blocks/layout.js'
import {blockFinish,storeys,styles} from '../blocks/styles.js'
import {roofFinish} from '../blocks/cladding.js'

function ridge(f,m){
  const p=f.pts
  if(!f.roofY||p.length!==8||!m.rise||m.plant||m.area<.93*m.width*m.length)return
  const a=Math.abs((p[2]-p[0])*m.c+(p[3]-p[1])*m.s)>m.length*.5?0:2
  const b=a+2,d=a+4,e=(a+6)%8
  const ax=(p[a]+p[e])*.5,az=(p[a+1]+p[e+1])*.5
  const bx=(p[b]+p[d])*.5,bz=(p[b+1]+p[d+1])*.5
  return {ax,az,bx,bz,ends:[a,d],run:m.width*.5,lift:0,rise:m.rise}
}

export function installBuildings(data){
  const profiles=new WeakMap()
  // The same Overture footprint can be decoded again after either cache evicts it.
  data.structureKey=f=>f?.infill||f
  data.roofProfile=(f,below=0,above=0)=>{
    if(!f.roofY||below>2.72||above>0||f.pts.length!==8||!f.type||f.platform)return
    if(profiles.has(f))return profiles.get(f)
    const pitch=ridge(f,design(data,f))
    const profile=pitch&&intactRoof(f,data.base(f)+f.h,pitch)
    profiles.set(f,profile)
    return profile
  }
  data.destructionBuildingStyle=f=>{
    if(f.innerRings?.length||f.arcade||f.type===5||f.rebuilt||f.h-f.bot<1)return
    const m=design(data,f)
    if(m.style==='ruin')return
    m.palette=data.neighbourhoods?.meta.palette
    const pitch=ridge(f,m)
    if(f.roofY&&!pitch)return
    const {count,firstHeight}=storeys(m,f.h-f.bot-(pitch?.rise??0))
    const curtain=m.style==='office',shed=m.style==='shed'
    const attachments=f.roofAttachments??(f.blockRoof?[f.blockRoof,...f.roofScreen??[]]:[])
    return {seed:m.r,curtain,shopLevel:0,color:blockFinish(f,m),roofColor:roofFinish(f,m),
      material:curtain?'glass':shed?'metal':'stone',bayWidth:styles[m.style].bay,
      floors:count,firstHeight,windows:shed?0:curtain?2:1,ridge:pitch,attachments}
  }
}
