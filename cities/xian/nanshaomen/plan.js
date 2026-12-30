export function fixture(area,kind,x,z,w,d,h,angle=0,options={}){
  const site=area.add(kind,x,z,{w,d,h,angle,...options})
  area.block(site,0,0,w,d,h)
  return site
}

export const ground=area=>(x,z)=>area.data.grade(x,z)+.135

export function pavement(area,x1,z1,x2,z2,finish='paving'){
  const w=x2-x1,d=z2-z1,height=ground(area)
  const p=area.add('pavement',(x1+x2)/2,(z1+z2)/2,{w,d,height,finish})
  area.plot(p,w,d,height)
}

export function block(area,kind,x1,z1,x2,z2,h,options={}){
  const w=x2-x1,d=z2-z1,site=area.add(kind,(x1+x2)/2,(z1+z2)/2,{w,d,h,base:0,...options})
  const wall=area.block(site,0,0,w,d,site.h,site.base)
  if(site.base)area.shelter(wall)
  if(site.rise)wall.roofY=x=>site.y+site.rise(x-site.x)
  return site
}

export function building(area,f,finish,options={}){
  const h=f.h,ring=f.pts,w=f.right-f.left,d=f.bottom-f.top
  const s=area.add('building',f.left+w/2,f.top+d/2,{h,w,d,ring,finish,base:0,...options})
  const wall=area.data.obstacle(ring,s.y,s.h,s.base)
  if(s.base)area.shelter(wall)
  return s
}

export function shops(area,x1,z1,x2,z2,names){
  const w=Math.hypot(x2-x1,z2-z1)/names.length,angle=Math.atan2(z2-z1,x2-x1)
  for(const [i,name] of names.entries()){
    const t=(i+.5)/names.length
    const x=x1+t*(x2-x1),z=z1+t*(z2-z1)
    const s=area.add('shop',x,z,{w,d:1,name,angle})
    area.block(s,0,.06,w,.14,4.6)
    for(const sign of [-1,1])area.block(s,sign*(w/4+.52),.54,w/2-1.04,.84,3.15)
    area.roof(s,0,.6,w,1.2,4.6,3.15)
  }
}

export function plant(area,roof,x,z,w,d){
  const site=area.add('plant',x,z,{w,d,y:roof.y,base:roof.h,h:roof.h+3.16})
  area.block(site,0,0,w,d,site.h,site.base)
  for(const side of [-1,1]){
    area.block(site,side*(w/2+1.24),0,1.65,d*.78,site.base+1.32,site.base)
    for(const v of [-d*.34,d*.34])area.block(site,side*w*.353,v,.26,.26,site.h+1.19,site.h)
  }
}

export function placard(area,name,x,z,angle,y,w,h,colour='slate',ink){
  area.add('placard',x,z,{name,angle,y:ground(area)(x,z)+y,w,h,colour,ink})
}
