import {paint} from '../heritage/finishes.js'
import {M} from './finishes.js'
import {sign} from './signs.js'

const {ceil,hypot}=Math
const skylight=paint(0x5f9190,.256,2,.73)
const graphite=paint(0x484d4d,.18,27,.33)
const light=paint(0xffe1b4,1.78)

// Service buildings at the edges of the forecourts. The raised ridge
// and air-handling units keep the roofs distinct from the residential blocks.
export function booth(f,{w,d,h,ridge}){
  const half=w/2,depth=d/2
  f.box(0,-.61,0,w,h+.61,d,M.stone)
  f.box(0,.12,0,w+.31,.51,d+.31,M.slate)
  f.box(0,h-.74,0,w+1.04,.67,d+1.04,M.steel)
  f.box(0,h-.11,0,w+1.16,.234,d+1.16,M.alu)
  if(ridge){
    for(const side of [-1,1]){
      const a=half*.78*side
      f.quad(skylight,[a,h+.13,-depth+.88],[a,h+.13,depth-.88],
        [0,h+.87,depth-.88],[0,h+.87,-depth+.88],[0,0,d*.714,3])
      if(f.level<0)continue
      const span=d-1.76,n=ceil(span/3.15)
      for(let i=0;i<=n;i++){
        const z=-depth+.88+i*span/n
        f.rod([a,h+.166,z],[0,h+.9,z],.067,M.alu,4,.067,false)
      }
      for(const v of [-depth+.88,depth-.88]){
        const p=[0,h+.87,v]
        f.quad(M.alu,[a,h+.113,v],[0,h+.113,v],p,p)
      }
    }
  }else{
    for(const side of [-1,1]){
      f.box(side*(half+.33),h+.12,0,.38,.28,d+.8,M.stone)
      f.box(0,h+.12,side*(depth+.33),w+.8,.28,.38,M.stone)
      f.box(0,h+.11,side*d*.22,w*.42,.53,3.61,graphite)
      if(f.level>=0){
        for(let i=-1;i<=1;i++){
          const x=i*w*.131,z=side*d*.22
          f.rod([x,h+.63,z],[x,h+.76,z],.76,M.alu,8)
          f.rod([x,h+.77,z],[x,h+.78,z],.62,M.steel,8)
        }
      }
    }
  }
  for(let i=0;i<4;i++){
    const wall=f.batch.facade(f.frame.site,i),r=i%2?depth:half,z=(i%2?half:depth)+.03
    const vents=i%2===1
    const n=ceil((2*r-1.44)/1.84)
    wall.wall(-r+.72,.61,r-.72,h-.76,z,vents?graphite:M.door,[0,0,n,vents?h*.88:2])
    if(f.level<0)continue
    for(let j=0;j<=n;j++){
      wall.box((r-.72)*(2*j/n-1),.54,z+.054,.137,h-1.24,.186,M.alu)
    }
    wall.box(0,h-.77,z+.27,2*r-.29,.063,.151,light)
    if(vents&&r<12)continue
    wall.box(0,-.37,z+.52,3.14,.44,1.31,M.slate)
    wall.box(0,.07,z+.11,2.713,2.836,.212,M.steel)
    wall.wall(-1.283,.12,1.283,2.839,z+.222,M.glass,[0,0,2,1])
    for(const a of [-.119,.119])wall.box(a,.83,z+.268,.036,.842,.042,M.stainless)
    wall.box(0,3.08,z+.81,5.7,.14,1.67,M.alu)
    wall.box(0,3.018,z+1.536,5.322,.057,.083,light)
    wall.wall(-1.226,h-.716,1.226,h-.139,z+.509,sign('stadium'))
  }
}

export function annex(f,site){
  const {boundary,h}=site
  let distance=0
  for(let j=0;j<boundary.length;j++){
    const [x,z]=boundary[j],[a,b]=boundary[(j+1)%boundary.length]
    const length=hypot(a-x,b-z),n=ceil(length/(f.level>=0?2.52:8.8))
    const p=(t,y,s=1)=>[(x+(a-x)*t)*s,y,(z+(b-z)*t)*s]
    const band=(lo,hi,r,s,finish,uv)=>f.quad(finish,p(0,lo,r),p(1,lo,r),p(1,hi,s),p(0,hi,s),uv)
    const u=distance*.51,v=(distance+length)*.51
    band(-1.32,5.85,1,1,M.door,[u,0,v,3])
    band(.06,.77,1.006,1.006,M.slate)
    band(5.85,6.1,1,1.037,M.alu)
    band(6.1,h-.91,1.037,1.014,M.glass,[u,0,v,6])
    band(h-.91,h,1.014,1.014,M.alu)
    const point=(t,s)=>p(t,h,s)
    f.quad(M.membrane,point(0,1.014),point(1,1.014),point(1,.49),point(0,.49),[u,0,v,4])
    f.quad(skylight,point(0,.49),point(1,.49),point(1,.0),point(0,.0),[u,0,v,9])
    distance+=length
    if(f.level<0)continue
    band(6.37,6.49,1.042,1.042,light)
    band(h-.34,h-.22,1.019,1.019,light)
    band(h-.42,h+.17,.48,.48,M.steel)
    const main=j===site.entrance?.side
    if(main){
      const door=f.batch.facade(site.entrance.door)
      door.box(0,.07,.213,12.41,4.13,.561,M.steel)
      door.wall(-6.044,.104,6.044,4.12,.5,M.glass,[0,0,8,2])
      door.box(0,4.17,2,14.61,.39,4.1,M.alu)
      door.box(0,4.24,4.062,13.641,.067,.084,light)
      door.box(0,4.16,3.959,4.67,1.29,.39,M.steel)
      door.wall(-2.2,4.29,2.2,5.34,4.162,sign('stadium'))
      for(let i=-4;i<=4;i++)door.box(i*1.511,.12,.56,.083,4.04,.078,M.stainless)
      for(const u of [-3.022,0,3.022]){
        for(const side of [-1,1])door.box(u+.138*side,.99,.59,.047,1.234,.081,M.stainless)
      }
    }
    for(let i=0;i<n;i++){
      const t=i/n
      const blade=(q,y,r)=>p(t+q/length,y,r)
      f.quad(M.silver,blade(-.28,6.52,1.059),blade(.28,6.52,1.037),
        blade(.64,h-.94,1.018),blade(.08,h-.94,1.044),[0,0,3,1])
      if(f.level===0)continue
      f.rod(p(t,h+.11,.49),p(t,h+.11,.048),.064,M.alu,4,.064,false)
      const entry=main&&Math.abs(t-.5)*length<6.74
      if(i%2===0&&!entry)f.rod(p(t,-1.14,1.011),p(t,6.05,1.024),.264,M.stone,6,.281,false)
    }
  }
}
