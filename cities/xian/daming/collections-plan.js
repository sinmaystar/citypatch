import {entrance} from './openings.js'

const {PI,abs,max}=Math
const sides=[-1,1]
const {x,z,half,front,back}=entrance
const rise=4.8,ceiling=3.88

// OSM museum node 4128226895 (34.29037 N, 108.95973 E) projects to
// 1540.67, −3258.01, northeast of Hanyuan. The lighting supplier reports
// 400 m² of exhibits. The rectangular rooms, stair and landing are inferred.
// https://mapcarta.com/N4128226895
// https://you.m.autohome.com.cn/details/72095
// https://obblighting.com/newsinfo/6470433.html
// https://blog.sina.com.cn/s/blog_5fb2470b0102edpi.html
// https://blog.sina.com.cn/s/blog_4cbd72290102wufa.html
export function collections(p){
  const street=p.data.land(x,z+front)+.176,y=street-rise
  const s=p.site('collections',x,z,13.6,33.5,{y,street,rise,ceiling,walls:[],lights:[]})
  const {d,w}=s
  p.plot(s,2*w,2*d)
  p.plot({...s,x:x+3.2,z:z-26.75},20,20)
  p.pave(1529,z+20,27.5,5.19,'stone')
  p.object('sign',x+4.84,z+13.27,3.78,.31,2.47,{inscription:'collection'})
  p.visitors([1516,z+20],[x,z+20],7.8)
  p.run([x,z+17.43],[x,z+14.4],half*2,p.data.land(x,z+17.43)+.12,street,'incline')
  p.slab(x,z+12.7,half*2,3.4,street,.55,'stone')

  // A sunken entrance with a guard at grade and a second pair of rails
  // following the steps. There is no projection above the lawn here.
  for(const k of sides){
    p.block(s,k*(half+.15),(front+back)/2,.3,front-back,rise+.23)
    p.rail(x+k*half,z+back,x+k*half,z+front,street+.22,'display',0,rise)
  }
  p.block(s,0,back-.11,2*half+.62,.22,rise+.23,ceiling)
  p.rail(x-half,z+back,x+half,z+back,street+.22,'display',0,rise)
  p.roof(s,0,(back-d)/2,2*w,d+back,ceiling+.21,ceiling)
  p.roof(s,3.2,-26.75,20,20,ceiling+.21,ceiling)
  const landing=y+rise/2
  const lower=p.flight(x,z+back,z+1.6,half*2,y,landing,'gallery')
  const upper=p.flight(x,z+4.4,z+front,half*2,landing,street,'gallery')
  p.slab(x,z+3,half*2,2.8,landing,.3,'museum')
  for(const k of sides){
    const u=x+k*(half-.17)
    p.rail(u,z+back,u,z+1.6,y,'iron',rise/2)
    p.rail(u,z+1.6,u,z+4.4,landing,'iron')
    p.rail(u,z+4.4,u,z+front,landing,'iron',rise/2)
  }
  function wall(u,v,width,depth){
    s.walls.push([u,v,width,depth])
    p.block(s,u,v,width,depth,ceiling)
  }
  wall(3.2,-36.61,20,.28)
  wall(-6.66,-20.875,.28,31.75)
  wall(13.06,-26.75,.28,20)
  wall(6.66,-10.875,.28,11.75)
  for(const k of sides){
    wall(k*(w+half)/2,back-.11,w-half,.22)
    wall(k*5.8,-16.75,2.03,.32)
    wall(3.2+8.85*k,-26.75,2.28,.35)
  }
  p.block(s,0,-16.75,13.43,.32,ceiling,2.98)
  wall(0,-16.75,4.04,.32)
  wall(10,-16.75,6.4,.32)
  wall(3.2,-24.72,.33,8.04)

  const light=(u,v,a=u,b=v,h=0)=>s.lights.push({u,v,a,b,h})
  // Small profile spots aimed at each work. Ceiling fixtures and the
  // photometric field use the same target positions.
  function exhibit(work,u,v,width,depth,height,angle=0){
    const e=p.site('cabinet',x+u,z+v,width,depth,{y,work,angle,height})
    if(work==='street'){
      // The projecting returns leave the route to the sign and door clear.
      e.houses=[
        [0,-1.435,width,.37,height,'old'],[-1.083,.403,1.947,3.306,2.056,'bleached'],
        [1.537,.32,1.62,3.14,2.147,'bleached'],[.309,.289,.836,3.078,1.701,'old']
      ]
      for(const [u,v,w,d,h] of e.houses)p.block(e,u,v,w,d,h)
      p.block(e,-.98,2.031,1.842,.419,2.68,1.988)
      p.block(e,-1.208,.195,1.912,2.887,3.354,2.056)
      p.block(e,1.119,-.718,4.088,1.147,3.652,2.346)
      p.block(e,1.498,2.189,.707,.329,.779)
      p.block(e,.648,1.879,.284,.184,3.46)
      // Spots ahead of the canopy and around the return reach the
      // barred doorway, old notice and upper windows.
      light(7.98,-23.23,9.11,-22.7,1.21)
      light(8.17,-20.1,9.36,-20.46,1.47)
      light(10.8,-18.22,10.52,-19.51,1.3)
      light(10.37,-20.18,11.41,-20.21,2.94)
      return
    }else p.block(e,0,0,width,depth,height)
    const n=Math.ceil(width/2.2)
    for(let i=0;i<n;i++){
      const t=width*((i+.5)/n-.5)
      const [a,b]=p.point(e,t,0)
      const [c,d]=p.point(e,t,work==='plans'?1.16:depth*.66)
      light(c-x,d-z,a-x,b-z,work==='plans'?1.61:1.22)
    }
  }
  for(const k of sides)exhibit(k>0?'park':'settlement',k*3.41,-10.76,3.6,4.25,1.52)
  exhibit('plans',-6.39,-21.74,6.71,.23,2.9,-PI/2)
  exhibit('ridge',2.3,-24.73,5.95,1.42,2.78,PI/2)
  exhibit('tiles',-5.97,-30.96,5.75,1.04,2.57,-PI/2)
  exhibit('envoys',-3.29,-35.88,4.64,1.13,2.57)
  exhibit('court',3.2,-34.14,5.37,4.21,2.04)
  light(3.2,-34.4,3.2,-35.54,1.62)
  exhibit('horse',9.89,-35.73,4.73,1.4,2.77)
  exhibit('stone',12.19,-30.97,5.49,1.41,2.67,PI/2)
  exhibit('street',11.25,-21.87,6.72,3.24,3.52,PI/2)
  exhibit('bricks',3.96,-24.72,5.78,1.1,2.53,-PI/2)
  for(const [u,v] of [[0,-7],[0,-14],[0,-17.8],[-2.66,-26.71],[3.2,-30.44],[8.4,-25.48],[8.8,-19.5]])light(u,v)
  for(const [a,b,c,d] of [[-4.04,-20,-4.04,-31],[.87,-30.67,10.76,-30.67],
    [8.33,-31.27,8.33,-20]]){
    p.paths.push({from:[x+a,z+b],to:[x+c,z+d],y,kind:'temple',spacing:7.9,open:9,close:17,indoor:true})
  }

  // At the bottom step the same point in plan has two legal surfaces.
  // Only the stair itself cuts through the terrain. Keep grade above
  // the exhibition wing for everyone walking outside on the lawn.
  const hall=(u,v)=>v>=-36.75&&v<=back&&u>=-w&&u<=(v<=-d?13.2:w)
  const stair=(u,v)=>abs(u)<=half&&v>=back&&v<=front
  function step(a,b){
    const v=b-z
    return v<1.6?lower.height(a,b):v>4.4?upper.height(a,b):landing
  }
  s.floor=(a,b,upTo)=>{
    if(b<z-36.75||b>z+front||a<x-w||a>x+13.2)return
    const u=a-x,v=b-z
    if(stair(u,v))return step(a,b)
    if(upTo<y+ceiling&&hall(u,v))return y
  }
  // A north-south terrain seam crosses the rooms. Include both
  // endpoints of any edge that extends over a corner of the roof.
  s.skirtRoof=(a,b,step)=>{
    if(a>=x-w&&a<=x+13.2&&b>=z-36.75-step&&b<=z+back+step)return y+ceiling
  }
  s.occluded=(a,h,b)=>{
    // The survey calls this hook for both the sunken rooms and the
    // raised banks around the conservation terrace and Hanyuan.
    if(b>z+front){
      if(b>p.bankLimit)return
      for(const f of p.banks){
        if(a>=f.left&&a<=f.right&&b>=f.top&&b<=f.bottom)return h<f.roofY(a,b)
      }
      return
    }
    if(b<z-36.75||a<x-w||a>x+13.2)return
    if(stair(a-x,b-z))return h<step(a,b)
    if(h<y+ceiling&&hall(a-x,b-z))return h<y
  }
  p.museum=s
}
