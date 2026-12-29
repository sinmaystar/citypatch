import {M} from './finishes.js'
import {overhang} from './illumination.js'
import {tau} from './parks.js'
import {sign} from './signs.js'

const {sin,cos,ceil}=Math

export function trail(f,s){
  const {width,edge,points,finish,height}=s
  const pos=(p,a)=>{
    const x=p.x+p.dx*a,z=p.z+p.dz*a
    return [x-s.x,height(x,z)-s.y,z-s.z]
  }
  const r=width*.5,w=f.level<0?r:r-edge
  const greenway=finish==='greenway'
  const surface={...M[greenway?'stone':finish],lamp:finish==='lawn'?0:finish==='procession'?2:1}
  const n=ceil(width/(f.level<0?17:6))
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    const strip=(x,z,p)=>f.quad(p,pos(a,x),pos(b,x),pos(b,z),pos(a,z),[a.l,x,b.l,z])
    if(greenway){
      strip(-w,-4.37,M.edge)
      f.quad(M.cycle,pos(a,-4.37),pos(b,-4.37),pos(b,.05),pos(a,.05),[a.l,-2.21,b.l,2.21])
      strip(.05,w,surface)
    }else for(let j=0;j<n;j++)strip((2*j/n-1)*w,(2*(j+1)/n-1)*w,surface)
    if(f.level>=0&&edge>0){
      strip(-r,-w,M.edge);strip(w,r,M.edge)
    }
  }
}

export function disc(f,s){
  const n=f.level<0?28:64,rings=ceil((s.r-s.inner)/(f.level<0?13:5))
  const point=(i,r)=>{
    const a=i*tau/n,u=r*cos(a),v=r*sin(a)
    return [u,s.height(s.x+u,s.z+v)-s.y,v]
  }
  for(let i=0;i<n;i++){
    let a=point(i,s.inner),b=point(i+1,s.inner)
    for(let j=1;j<=rings;j++){
      const r=s.inner+j*(s.r-s.inner)/rings,c=point(i+1,r),d=point(i,r)
      f.quad(M[s.finish],a,b,c,d,[a[0],a[2],b[0],b[2],c[0],c[2],d[0],d[2]])
      a=d;b=c
    }
  }
}

export function seat(f,{len}){
  if(f.level<0)return
  for(const side of [-1,1]){
    f.box(side*(len*.5-.29),-.34,0,.27,.74,.61,M.edge)
  }
  if(f.level===0){
    f.box(0,.38,0,len,.084,.66,M.wood)
    return
  }
  for(let i=0;i<6;i++)f.box(0,.38,(i-2.5)*.112,len,.081,.097,M.wood)
  for(const side of [-1,1]){
    const u=side*(len*.5-.29)
    f.box(u,.44,-.289,.071,.36,.082,M.steel)
    f.box(u,.71,0,.077,.054,.62,M.steel)
    f.box(u,.44,.26,.071,.29,.067,M.steel)
  }
  f.box(0,.57,-.244,len,.084,.062,M.wood)
  f.box(0,.69,-.254,len,.084,.062,M.wood)
}

export function lamp(f,{h}){
  if(f.level<0)return
  if(h<2){
    f.rod([0,-.28,0],[0,.68,0],.123,M.steel,6,.099,false)
    f.rod([0,.68,0],[0,.89,0],.104,M.stainless,6,.111,false)
    f.rod([0,.89,0],[0,h-.047,0],.097,M.light,6,.099,false)
    f.rod([0,h-.06,0],[0,h,0],.136,M.steel,6,.124)
    return
  }
  const reach=overhang(h)
  const c=h>7.1?M.steel:M.alu
  if(f.level===0){
    f.rod([0,-.32,0],[0,h,0],.121,c,6,.062,false)
    f.rod([0,h-.64,0],[0,h,reach],.081,c,5,.065,false)
  }else{
    f.rod([0,-.32,0],[0,h-.62,0],.11,c,6,.067,false)
    for(let j=0;j<4;j++){
      const q=t=>[0,h-.62+.62*sin(t*tau/16),reach*(1-cos(t*tau/16))]
      f.rod(q(j),q(j+1),.077,c,6,.077,false)
    }
  }
  f.box(0,h-.13,reach,.41,.17,.88,M.alu)
  f.floor(-.182,reach-.39,.182,reach+.39,h-.138,M.light)
  if(f.level===0)return
  f.rod([0,-.24,0],[0,.26,0],.195,M.stainless,8,.16,false)
  f.rod([0,.26,0],[0,.35,0],.161,M.white,8,.11,false)
  f.rod([0,h-.78,0],[0,h-.72,0],.084,M.light,8,.081,false)
}

export function practice(f,s,data){
  const c=cos(s.angle),r=sin(s.angle)
  const ground=(x,z)=>[x,data.land(s.x+x*c-z*r,s.z+x*r+z*c)+.129-s.y,z]
  const n=f.level<0?3:8
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const x=56*(i/n-.5),a=x+56/n,z=39*(j/n-.5),b=z+39/n
    f.quad(M.practice,ground(x,z),ground(a,z),ground(a,b),ground(x,b),[x,z,a,b])
  }
  if(f.level<0)return
  function fence(x,z,u,v,pieces){
    let last
    for(let i=0;i<=pieces;i++){
      const a=i/pieces,q=ground(x+a*(u-x),z+a*(v-z)),b=[q[0],q[1]+5.9,q[2]]
      f.rod(q,b,.061,M.steel,5,.051,false)
      if(last){
        f.rod(last.b,b,.036,M.alu,4,.036,false)
        if(f.level>=1)f.quad(M.nets,last.q,q,b,last.b,[0,0,37,38])
      }
      last={q,b}
    }
  }
  for(const side of [-1,1]){
    const x=side*25,top=ground(x,0)[1]+2.3
    fence(side*28,-19.5,side*28,19.5,8)
    for(const sign of [-1,1]){
      fence(side*1.5,sign*19.5,side*28,sign*19.5,6)
      const z=sign*2.5,post=[x,top,z]
      f.rod(ground(x,z),post,.066,M.white,6,.066,false)
      f.rod(post,ground(x+side*1.8,z),.039,M.white,5,.039,false)
    }
    f.rod([x,top,-2.5],[x,top,2.5],.066,M.white,6,.066,false)
    f.quad(M.nets,[x,top,-2.5],[x,top,2.5],ground(x+side*1.8,2.5),ground(x+side*1.8,-2.5),[0,0,37,25])
  }
}

export function waypost(f,site){
  f.box(0,-.32,0,1.94,.66,.72,M.steel)
  f.box(0,.34,0,1.78,3.86,.41,M.stone)
  f.box(0,4.2,0,1.86,.098,.47,M.champagne)
  if(f.level<0)return
  f.wall(-.79,3.61,.79,4.01,.216,sign('stadium'))
  f.wall(-.79,2.26,.79,2.66,.216,sign('field'))
  f.wall(-.79,1.81,.79,2.21,.216,sign(site.label))
  f.box(0,3.472,.21,1.58,.042,.03,M.champagne)
  f.box(0,4.16,.226,1.66,.036,.074,M.light)
  for(const t of [-1,1]){
    f.beam(0,3.28,.193*t,3.082,.227,.075,.051,M.charcoal)
  }
  f.box(0,2.81,.227,.076,.52,.051,M.charcoal)
  f.wall(.79,2.26,-.79,2.66,-.216,sign('stadium'))
  f.box(0,.59,0,1.88,.59,.51,M.slate)
  f.box(0,.94,0,1.89,.061,.52,M.light)
}
