import {random,spotSeed} from '../../../src/engine/sampling.js'
import {paint} from '../heritage/finishes.js'
import {station} from '../cuihua/trails.js'
import {P} from './finishes.js'

const {ceil,min}=Math
const silk=[0xe72623,0xae0e15,0xec412a,0xd32318,0xb6171c,0xe1292f,0xfaf7de]
  .map(color=>paint(color,.15,1,.24,12))

function knot(f,x,r){
  const shade=silk[Math.floor(r()*silk.length)]
  const lean=r()*.24-.12,y=.952+r()*.216
  const v=r()*.041-.02
  const width=.046+r()*.061
  for(const k of [-1,1]){
    const fall=.214+.383*r(),z=v+.121*k
    const a=x+lean+.107*(r()-.5)
    f.quad(shade,[x-width,y,v],[x+width,y,v],[a+width*.41,y-fall,z],[a-width*.53,y-fall,z])
    if(f.level===2){
      const s=x+.207*k
      f.quad(shade,[x,y+.046,v],[x,y-.051,v],[s,y-.049,v+.094],[s+.03*k,y+.057,v+.142])
    }
  }
  if(f.level===2)f.box(x,y-.069,v,width*1.71,.113,.192,P.scarlet)
}

function cap(f,u,h,v,width,base=0){
  f.box(u,base,v,width,h-base,width,P.cream)
  if(f.level<1)return
  const ring=(y,d,a,b,p)=>f.rod([u,h+y,v],[u,h+y+d,v],a*width,p,7,b*width,false)
  f.box(u,base,v,width*1.43,.138,width*1.43,P.stone)
  f.box(u,h-.099,v,width*1.2,.089,width*1.2,P.stone)
  ring(-.013,.094,.471,.536,P.cream)
  if(f.level===2){
    ring(.081,.049,.536,.403,P.cream)
    ring(.13,.061,.403,.024,P.cream)
  }else ring(.081,.11,.536,.024,P.cream)
}

export function rail(f,site){
  const n=ceil(site.w/1.857),span=site.w/n
  const start=-site.w*.5,end=-start
  f.box(0,0,0,site.w,.117,.25,P.stone)
  f.box(0,.111,0,site.w,.541,.092,P.cream)
  f.box(0,.825,0,site.w,.149,.137,P.cream)
  if(f.level<0)return
  for(let i=0;i<=n;i++){
    const x=start+i*span
    cap(f,x,1.031,0,.17)
    if(i===n||f.level<1)continue
    const u=x+.139,a=x+span-.139
    for(const side of [-1,1])f.wall(u,.147,a,.612,.048*side,P.carving)
    f.beam(u-.071,.59,u+.11,.815,0,.065,.098,P.cream)
    f.beam(a+.071,.59,a-.11,.815,0,.065,.098,P.cream)
  }
  if(site.finish==='marble'||f.level<1)return
  const r=random(spotSeed(site.x,site.z))
  const count=ceil(site.w*(site.finish==='votive'?1.52:4.61))
  for(let i=0;i<count;i++)knot(f,start+(end-start)*(i+r())/count,r)
}

// Mitered treads use the same end cuts as the footprint, including the
// inside curve of the spiral. A step up occurs at the end of each tread.
export function stair(f,run){
  const {rise,n,d,w}=run
  const spiral=run.finish==='spiral'
  const edge=d*.5
  const point=(t,v,y)=>{
    const [u]=station(run,t,v)
    return [u,y,v]
  }
  const body=.217
  for(let j=0;j<n;j++){
    const t=j/n,q=(j+1)/n,y=t*rise,h=q*rise
    const a=point(t,-edge,y),b=point(t,edge,y),c=point(q,edge,y),e=point(q,-edge,y)
    f.quad(P.stone,a,b,c,e,[0,0,d,w/n],[.98,.98,.81,.81])
    f.quad(P.sill,e,c,point(q,edge,h),point(q,-edge,h))
    for(const k of [-1,1]){
      const v=k*edge
      f.quad(P.stone,point(t,v,y),point(q,v,y),point(q,v,spiral?y-body:-.045),point(t,v,spiral?y-body:-.045))
    }
    if(spiral)f.quad(P.sill,point(t,-edge,y-body),point(t,edge,y-body),point(q,edge,y-body),point(q,-edge,y-body))
    if(f.level===2)f.rod(a,b,.022,P.cream,4)
  }
  for(const k of [-1,1]){
    const v=k*(edge-.125)
    if(spiral){
      f.rod(point(0,v,0),point(0,v,1.012),.035,P.oxblood)
      f.rod(point(0,v,.972),point(1,v,rise+.972),.052,P.rust)
      f.rod(point(0,v,.381),point(1,v,rise+.381),.026,P.gilt)
      continue
    }
    const [a]=station(run,0,v),[b]=station(run,1,v)
    f.beam(a,-.07,b,rise-.07,v,.691,.133,P.stone)
    f.beam(a,.895,b,rise+.895,v,.121,.147,P.cream)
    const bays=ceil(w/1.755)
    for(let i=0;i<=bays;i++){
      const u=a+(b-a)*i/bays,y=rise*i/bays
      cap(f,u,y+1.053,v,min(.221,d*.082),y-.157)
    }
  }
}
