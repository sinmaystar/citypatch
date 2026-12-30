import {random,spotSeed} from '../../../src/engine/sampling.js'
import {paint} from '../heritage/finishes.js'
import {station} from '../cuihua/trails.js'
import {guardian} from './portals.js'
import {P} from './finishes.js'

const {ceil,min}=Math
const silk=[0xeb2724,0xae0e15,0xec412a,0xd32318,0xb6171c,0xcf504b,0xed7467]
  .map((color,i)=>paint(color,.15,i===1||i===5?8:9,.24,12))
const wrap=paint(0xec412a,.15,9,.24)

// Wrap each band over the rail. Only the free ends take the wind.
// Separate UV lengths let the two tails move with different amplitudes.
function knot(f,x,r,round=false){
  const shade=silk[Math.floor(r()*silk.length)]
  // The hexagonal rail presents a flat at cos(30°) of its radius.
  const h=round?.946+.053*Math.cos(Math.PI/6):.974
  const y=h+.003*r(),v=.014*(r()-.5)
  const width=.023+r()*.028
  const lean=r()*.17-.085
  const spread=round?.059:.08
  const light=[.91,.96,.68,.73]
  const roll=(k,a=0)=>[x+width*k,y,v+a*spread]
  const edge=(k,a)=>[x+width*k,y-.057,v+a*(spread+.014)]
  if(f.level>1&&!round)f.quad(shade,roll(-1,-1),roll(1,-1),roll(1,1),roll(-1,1),[0,0,1,0])
  for(const k of [-1,1]){
    const fall=.234+.323*r(),z=v+(.163+r()*.111)*k
    const a=x+lean+.114*(r()-.5)
    const bottom=[a+width*.93,y-fall,z],side=[a-width,y-fall+.016,z-.016*k]
    if(f.level<2){
      f.quad(shade,roll(-1),roll(1),bottom,side)
      continue
    }
    if(round){
      const arc=(u,i)=>[x+width*u,y-.057*(1-Math.cos(i*Math.PI/6)),
        v+k*(spread+.014)*Math.sin(i*Math.PI/6)]
      for(let i=0;i<3;i++){
        f.quad(shade,arc(-1,i),arc(1,i),arc(1,i+1),arc(-1,i+1),[0,i*.039,1,(i+1)*.039])
      }
    }else f.quad(shade,roll(-1,k),roll(1,k),edge(1,k),edge(-1,k),[0,0,1,.117],light)
    const fold=(u,t)=>{
      const hem=t*t,pleat=Math.sin(t*Math.PI)
      const depth=(z-v)*t+(1-t)*k*(spread+.014)
      return [x+(a-x)*(.63*t+.37*hem)+width*u*(1-.27*pleat),
        y-.057-(fall-.057)*t-.011*u*hem,v+depth+k*(.019*pleat+.021*u*(hem-pleat))]
    }
    for(let i=0;i<4;i++){
      const t=i*.25,w=t+.25
      f.quad(shade,fold(-1,t),fold(1,t),fold(1,w),fold(-1,w),[0,.117+t*.77,1,.117+w*.77],light)
    }
  }
}

// Neighbouring links turn through 90 degrees about the falling chord.
// The two eyes overlap along the sag and alternate in depth.
function links(f,x,span){
  const n=ceil(span/.096),step=span/n
  const loop=t=>[x+span*t,.65-.182*(1-(t*2-1)**2),0]
  if(f.level<2){
    for(let j=0;j<6;j++)f.rod(loop(j/6),loop((j+1)/6),.018,P.bronze,4,.018,false)
    return
  }
  for(let i=0;i<n;i++){
    const k=i%2?-1:1
    const ring=(j,edge)=>{
      const a=Math.PI*j/4
      const t=(i+.5+Math.cos(a)*(.62+edge*.062))/n
      const [u,h]=loop(t),v=Math.sin(a)*(.238+.046*edge)*step
      return [u,h+v,v*k]
    }
    for(let j=0;j<8;j++)f.quad(j<4?P.bronze:P.dark,
      ring(j,-1),ring(j,1),ring(j+1,1),ring(j+1,-1))
  }
}

function chain(f,site){
  const n=ceil(site.w/2.34),span=site.w/n
  const first=-site.w*.5,facets=f.level===2?16:f.level>0?9:5
  const r=random(spotSeed(site.x,site.z))
  for(let i=0;i<=n;i++){
    const x=first+i*span
    f.rod([x,0,0],[x,1.096,0],.131,P.cream,facets,.122)
    if(f.level>0){
      const y=.954+r()*.03
      f.rod([x,y,0],[x,y+.044,0],.126,wrap,facets,.125,false)
    }
    if(i===n)break
    f.rod([x,.946,0],[x+span,.946,0],.053,P.stone,6,.053,false)
    if(f.level<0)continue
    links(f,x,span)
    if(f.level===0)continue
    const count=ceil(span*(11.2+4.7*r()))
    for(let j=0;j<count;j++)knot(f,x+.171+(span-.342)*(j+r())/count,r,true)
  }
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
  if(site.finish==='chain')return chain(f,site)
  const n=ceil(site.w/1.857),span=site.w/n
  const start=-site.w*.5,end=-start
  f.box(0,0,0,site.w,.117,.25,P.stone)
  f.box(0,.111,0,site.w,.541,.092,P.cream)
  f.box(0,.825,0,site.w,.149,.137,P.cream)
  if(f.level<0)return
  for(let i=0;i<=n;i++){
    const x=start+i*span
    if(site.finish==='lions'&&f.level>0){
      f.box(x,0,0,.191,1,.191,P.cream)
      f.box(x,.956,0,.237,.091,.237,P.stone)
      guardian(f,i%2?-1:1,x,.867,.314,-1)
    }else cap(f,x,1.031,0,.17)
    if(i===n||f.level<1)continue
    const u=x+.139,a=x+span-.139
    for(const side of [-1,1])f.wall(u,.147,a,.612,.048*side,P.carving)
    f.beam(u-.071,.59,u+.11,.815,0,.065,.098,P.cream)
    f.beam(a+.071,.59,a-.11,.815,0,.065,.098,P.cream)
  }
  if(site.finish==='marble'||site.finish==='lions'||f.level<1)return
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
  if(!run.guard)return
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
