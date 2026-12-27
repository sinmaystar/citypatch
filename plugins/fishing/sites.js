import {t as msg} from './messages.js'
import {Vector3} from 'three'
import {dir} from '../../src/engine/math.js'
import {contains} from '../../src/engine/survey/data.js'

const {hypot}=Math
export const habitatNames={shore:msg('shore'),reef:msg('reef'),estuary:msg('estuary'),pelagic:msg('pelagic'),fresh:msg('fresh')}
const population={
  shore:[0,52,0,18,24,6],
  reef:[0,11,0,59,9,21],
  estuary:[0,26,0,31,41,2],
  pelagic:[0,48,0,8,20,24],
  fresh:[78,0,22,0,0,0]
}

function outlineContains(pts,x,z){
  const xs=pts.filter((_,index)=>index%2===0)
  const zs=pts.filter((_,index)=>index%2===1)
  return contains({pts,left:Math.min(...xs),right:Math.max(...xs),
    top:Math.min(...zs),bottom:Math.max(...zs)},x,z)
}

function areaAt(ctx,x,z,habitat){
  for(const [zone,area] of Object.entries(ctx.config.areas??{})){
    if(area.habitat!==habitat)continue
    const {circle,outline}=area
    if(circle&&hypot(x-circle.x,z-circle.z)<circle.radius||
       outline&&outlineContains(outline,x,z))return {...area,zone}
  }
}

export function fishingGround(ctx,p,site){
  const depth=site?.depth??Math.max(.61,ctx.water.depth(p.x,p.z))
  const local=ctx.layers?.['water-regions']?.at(p.x,p.z,depth)
  const kind=Object.hasOwn(population,local?.habitat)?local.habitat:null
  const habitat=site?.habitat??kind??(depth>12.5?'pelagic':'shore')
  const shoal=areaAt(ctx,p.x,p.z,habitat)??(kind===habitat?local:null)
  const weights=shoal?.zone&&Object.hasOwn(ctx.config.populations??{},shoal.zone)
    ?ctx.config.populations[shoal.zone]:population[habitat]
  const location={x:p.x,z:p.z,depth,habitat,...site&&{site:site.id}}
  return {depth,habitat,weights,location,area:shoal?.name??site?.name??habitatNames[habitat],pilings:!!shoal?.pilings}
}

export function areaName(ctx,{x,z,depth,habitat,site}){
  const area=areaAt(ctx,x,z,habitat)
  const shoal=ctx.layers?.['water-regions']?.at(x,z,depth)
  return area?.name??(shoal?.habitat===habitat?shoal.name:undefined)
    ??ctx.sites.find(q=>q.id===site)?.name??habitatNames[habitat]
}

export function deck(ctx){
  const platform=ctx.focus.platform
  return platform?.role==='deck'?platform:null
}

export function nearby(sites,player){
  let nearest,distance=Infinity
  for(const site of sites){
    const d=hypot(site.x-player.x,site.z-player.z)
    if(d<distance&&d<=(site.radius??2)){nearest=site;distance=d}
  }
  return nearest
}

export function castPoint({water,terrain},player,onDeck){
  const origin=new Vector3(player.x,player.y,player.z),start=origin.clone()
  start.y+=1.7
  for(const offset of [onDeck?.45:.22,0,-.22,.55,-.55,.93,-.93,1.29,-1.29]){
    const v=dir(player.yaw+offset)
    for(const distance of [7.6,9.3,11,5.3,13.5,16.2]){
      const p=origin.clone().addScaledVector(v,distance)
      const level=water.level(p.x,p.z)
      if(!Number.isFinite(level)||terrain.land(p.x,p.z)>level-.61||terrain.ground(p.x,p.z)>level)continue
      if(water.vessels(p.x,p.z,2.9).some(b=>!onDeck||hypot(b.x-player.x,b.z-player.z)>2.9))continue
      p.y=level+.075
      const end=p.clone().lerp(start,.16/start.distanceTo(p))
      if(!terrain.blocked(start,end))return p
    }
  }
  return null
}
