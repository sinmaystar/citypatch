import {key} from '../../../src/engine/survey/data.js'

const {min,max,floor}=Math

// Reuse the survey's normal wall, camera and roof queries. Reindex a
// carriage only when one of the four bounds crosses a movement cell.
export function movingBody(data,car,shape,h,bot=.244,base=-.23){
  const f={pts:new Float32Array(shape.length),h,bot}
  const occupied=[]
  let left,top,right,bottom
  function clear(){
    for(const cell of occupied){
      const entries=data.walls.get(cell)
      const i=entries.indexOf(f)
      if(i>=0)entries.splice(i,1)
      if(!entries.length)data.walls.delete(cell)
    }
    occupied.length=0
  }
  function update(){
    const {x,z,y,c,s}=car
    f.left=f.top=Infinity
    f.right=f.bottom=-Infinity
    f.baseY=y+base
    for(let j=0;j<shape.length;j+=2){
      const u=shape[j],v=shape[j+1]
      const a=f.pts[j]=x+u*c-v*s,b=f.pts[j+1]=z+u*s+v*c
      f.left=min(f.left,a)
      f.right=max(f.right,a)
      f.top=min(f.top,b)
      f.bottom=max(f.bottom,b)
    }
    const l=floor((f.left-2.65)/64),r=floor((f.right+2.65)/64)
    const t=floor((f.top-2.65)/64),b=floor((f.bottom+2.65)/64)
    if(occupied.length&&l===left&&t===top&&r===right&&b===bottom)return
    clear()
    left=l;top=t;right=r;bottom=b
    for(let i=l;i<=r;i++)for(let j=t;j<=b;j++){
      const cell=key(i,j)
      const entries=data.walls.get(cell)
      if(entries)entries.push(f)
      else data.walls.set(cell,[f])
      occupied.push(cell)
    }
  }
  return {update,clear}
}
