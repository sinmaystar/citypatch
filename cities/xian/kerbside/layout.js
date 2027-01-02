import {index} from '../../../src/engine/survey/data.js'

export function platforms(data){
  const raw=data.region.blocks.platforms
  return raw?JSON.parse(new TextDecoder().decode(raw)):[]
}

// Local u follows the kerb. The street is in front (negative v).
export function location({x,z,c,s},u,v){
  return [x+c*u+s*v,z+s*u-c*v]
}

export function landing(data,source,[index,qx,qz,a,kind]){
  const [mx,mz,name,shelter,lines]=source[index]
  const x=qx/16,z=qz/16,yaw=a/4096
  return {index,kind,name,lines,shelter,x,z,yaw,mx:mx/8,mz:mz/8,
    c:Math.cos(yaw),s:Math.sin(yaw),y:data.land(x,z)}
}

// The upright survey walls and the moving street fixture use the same boxes.
export function signBoxes(p,box){
  if(!p.kind)return [box(0,0,.111,.111,2.563),box(0,0,.555,.122,2.58,1.835)]
  return [box(0,0,1.222,.208,2.427,1.07),
    ...[-1,1].map(side=>box(side*.518,0,.095,.113,1.078))]
}

export function removeSign(data,p){
  const bins=new Map()
  for(const wall of p.walls)index(bins,wall,2.65)
  for(const [id,walls] of bins){
    const entries=data.walls.get(id)
    for(const wall of walls){
      const i=entries.indexOf(wall)
      if(i>=0)entries.splice(i,1)
    }
    if(!entries.length)data.walls.delete(id)
  }
}

export function installLanding(data,p){
  function solid(u,v,w,d,top,bottom=-.22){
    const a=u-w/2,b=u+w/2,h=v-d/2,k=v+d/2
    return data.obstacle([...location(p,a,h),...location(p,b,h),
      ...location(p,b,k),...location(p,a,k)],p.y,top,bottom)
  }
  if(p.kind===2){
    solid(0,.52,5.38,.19,2.47)
    solid(.23,.183,2.98,.51,.56)
    solid(0,-.32,5.92,2.11,2.793,2.54)
    for(const sign of [-1,1])solid(sign*2.62,-.88,.121,.14,2.56)
  }else p.walls=signBoxes(p,solid)
}

export function installKerbside(data,placements){
  const source=platforms(data)
  const tiles=new Map()
  for(const item of placements){
    const stop=landing(data,source,item)
    installLanding(data,stop)
    const id=data.tile(stop.x,stop.z).id
    if(!tiles.has(id))tiles.set(id,[])
    tiles.get(id).push(stop)
  }
  return {tiles}
}
