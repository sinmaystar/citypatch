import {spotSeed} from '../../../src/engine/sampling.js'
import {contains,closest} from '../../../src/engine/survey/data.js'
import {turn} from './plan.js'

const {cos,sin,hypot,atan2,round,min,max}=Math

function fit(area,s,type,x,z,angle,w,d,h,seed){
  const fixture={type,x,z,w,d,h,angle,seed}
  const base=s.h+(s.kind==='block'?.34:.36)
  area.block({...fixture,y:s.y},0,0,w,d,base+h,base)
  fixture.y=s.y+base
  s.loads.push(fixture)
}

// Most mapped footprints contain whole rows. Fit a local grid to the
// longest exterior wall without moving the exterior or inferring new floors.
function grid(s){
  const {pts,starts}=s,count=starts[1]
  let longest=0,angle=0
  for(let i=0,j=count-1;i<count;j=i++){
    const x=pts[i*2]-pts[j*2],z=pts[i*2+1]-pts[j*2+1]
    const length=hypot(x,z)
    if(length>longest){
      angle=atan2(z,x)
      longest=length
    }
  }
  const c=cos(angle),b=sin(angle)
  let l=Infinity,r=-Infinity,t=Infinity,f=-Infinity
  for(let i=0;i<count;i++){
    const dx=pts[i*2]-s.x,dz=pts[i*2+1]-s.z
    const u=c*dx+b*dz,v=c*dz-b*dx
    l=min(l,u)
    r=max(r,u)
    t=min(t,v)
    f=max(f,v)
  }
  const n=max(1,round((r-l)/(7.91+s.id%7*.334)))
  const m=max(1,round((f-t)/(13.17+s.id%11*.526)))
  return {c,b,l,t,angle,n,m,w:(r-l)/n,d:(f-t)/m}
}

export function blockRoofs(area,s){
  const {pts,starts}=s
  const rings=[]
  for(let i=1;i<starts.length;i++){
    const ring=pts.slice(starts[i-1]*2,starts[i]*2)
    const x=ring.filter((_,j)=>!(j%2)),z=ring.filter((_,j)=>j%2)
    rings.push({pts:ring,left:min(...x),right:max(...x),top:min(...z),bottom:max(...z)})
  }
  const plan=s.grid=grid(s)
  const {c,b,w,d}=plan
  s.loads=[]
  if(w<5.31||d<6.83)return
  for(let i=0;i<plan.n;i++)for(let j=0;j<plan.m;j++){
    const seed=spotSeed(pts[0]+i*7.3,pts[1]+j*8.6)
    if(seed%10>4)continue
    const small=seed%10===4
    const width=small?2.194:2.267+(seed%11)*.185
    const depth=small?1.681:2.38+(seed%13)*.218
    // Keep a clear margin in every bay. Collectors can turn south even
    // when the remaining fixtures follow the bearing of the row.
    const radius=hypot(width,depth)*.5
    const inset=w*.5-.51-(small?radius:width*.5)
    const u=plan.l+w*(i+.5)+inset*((seed>>9&15)/7.5-1)
    const shift=d*.5-.51-(small?radius:depth*.5)
    const v=plan.t+d*(j+.5)+shift*((seed>>15&15)/7.5-1)
    const x=s.x+c*u-b*v,z=s.z+b*u+c*v
    if(!contains(rings[0],x,z))continue
    if(rings.some((r,k)=>k&&contains(r,x,z)||closest(r,x,z,(radius+.64)**2,true)))continue
    const angle=small?turn:plan.angle+(seed%7===3?Math.PI:0)
    const height=small?1.616:2.264+.121*(seed%5)
    fit(area,s,small?'collector':'stairs',x,z,angle,width,depth,height,seed)
  }
}

export function houseRoof(area,s){
  const {w,d,seed}=s
  const a=w*.5,b=d*.5,h=s.h+.36
  const rail=.416+.083*(seed%5)
  for(const side of [-1,1]){
    area.block(s,0,side*(b-.073),w,.146,h+rail,h)
    area.block(s,side*(a-.073),0,.146,d-.292,h+rail,h)
  }
  s.rail=rail
  s.loads=[]
  if(w<4.49||d<6.31)return
  const side=seed%2?1:-1
  if(seed%5!==1){
    const width=2.419+.091*(seed%7)
    const depth=2.813+.25*(seed%4)
    const u=side*(a-width*.5-.436)
    const [x,z]=area.point(s,u,-b+depth*.5+.426)
    fit(area,s,'stairs',x,z,s.angle,width,depth,2.436+.066*(seed%4),seed)
  }
  if(seed%7===2||seed%7===4){
    const [x,z]=area.point(s,-side*(a-1.981),b-2.132)
    fit(area,s,'collector',x,z,turn,2.214,1.684,1.616,seed)
  }else if(seed%6===1){
    const [x,z]=area.point(s,-side*(a-2.213),b-1.637)
    fit(area,s,'rack',x,z,s.angle,2.978,1.09,1.652,seed)
  }
}
