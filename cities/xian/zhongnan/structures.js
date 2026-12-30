import {index} from '../../../src/engine/survey/data.js'

const {PI,atan2,hypot}=Math

export function piece(area,site,kind,u,v,options={}){
  return area.add(kind,...area.point(site,u,v),{
    y:site.y,angle:site.angle,foundation:site.foundation,...options
  })
}

export function solid(area,site,u,v,w,d,top,bottom=0){
  const y=site.foundation??site.y
  const dy=site.y-y
  return area.block({...site,y},u,v,w,d,top+dy,bottom+dy)
}

export function rail(area,site,line,finish='marble'){
  for(let i=1;i<line.length;i++){
    const [u,v]=line[i-1],[a,b]=line[i]
    const w=hypot(a-u,b-v),angle=site.angle+atan2(b-v,a-u)
    const side=piece(area,site,'rail',(u+a)/2,(v+b)/2,{angle,w,finish})
    const bar=solid(area,side,0,0,w,.156,1.061)
    bar.noLens=true
  }
}

export function plinth(area,tier,x1,x2,z1,z2,depth){
  return area.terrace(tier,(x1+x2)*.5,(z1+z2)*.5,x2-x1,z2-z1,tier.y,depth)
}

export function bench(area,tier,x1,x2,z1,z2,depth){
  const slab=plinth(area,tier,x1,x2,z1,z2,depth)
  const {x,z,w,d,y,angle}=slab
  const c=Math.cos(angle),s=Math.sin(angle)
  const a=(Math.abs(c)*w+Math.abs(s)*d)*.5,b=(Math.abs(s)*w+Math.abs(c)*d)*.5
  index(area.cuts,{x,z,w,d,c,s,y:y-.45,rise:0,
    left:x-a,right:x+a,top:z-b,bottom:z+b},10)
  return slab
}

export function templeStairs(area,from,to,width,count){
  const [flight]=area.path([from,[...to,count]],width,'steps',2)
  flight.finish='marble'
}

export function hall(area,tier,u,v,w,d,h,rise,options={}){
  const chamber=piece(area,tier,'hall',u,v,{w,d,h,rise,angle:tier.angle+PI,
    bays:3,overhang:1.6,glaze:'gold',...options})
  const {door,overhang,angle}=chamber
  if(door){
    for(const k of [-1,1]){
      solid(area,chamber,k*(w+door)*.25,d*.5-.16,(w-door)*.5,.32,h)
      solid(area,chamber,k*(w*.5-.16),0,.32,d,h)
    }
    solid(area,chamber,0,-d*.5+.16,w,.32,h)
    area.roof(chamber,0,d*.5-.16,door,.32,h,h-.87)
  }else solid(area,chamber,0,0,w,d,h+rise)
  if(!chamber.skirt)area.roof(chamber,0,0,w+2*overhang,d+2*overhang,h+rise+.26,h-.24)
  area.plot({...chamber,angle},w+2*overhang+4,d+2*overhang+4)
  return chamber
}

export function shelter(area,tier,u,v,w,d,h,rise,options={}){
  const s=piece(area,tier,'shelter',u,v,{w,d,h,rise,...options})
  for(const k of [-1,1])for(const t of [-1,1])solid(area,s,w*k*.5,d*t*.5,.234,.234,h)
  area.roof(s,0,0,w+1.2,d+1.2,h+rise+.23,h-.18)
  return s
}

export function visitors(area,site,u,v,x,z){
  area.paths.push({from:area.point(site,u,v),to:area.point(site,x,z),
    kind:'park',y:site.y,spacing:6.3,open:8,close:18.5})
}
