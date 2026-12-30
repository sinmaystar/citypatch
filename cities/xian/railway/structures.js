import {closest,key} from '../../../src/engine/survey/data.js'
import {blend} from '../geo/grade.js'
import {local,position} from '../overhead/survey.js'
import {slab} from '../overhead/foundations.js'

const {abs,ceil,hypot,min,max,floor}=Math

export function tunnelGrade(x,z,y){
  // The raster captures the crown of the embankment on the mountain
  // bend at way 1470106715. Join the two approaches beneath it.
  if(x< -2044||x> -1832||z<33044||z>33254)return y
  const u=.813*(x+1938)-.582*(z-33149)
  const v=.582*(x+1938)+.813*(z-33149)
  return blend(870.42-.043*v,y,max(abs(u)-14,abs(v)-46)/41)
}

function returns(data,f,s,v){
  // A pair of divided carriageways may have room for one combined box.
  for(const t of [.03,.5,.97]){
    const [x,z]=position(s,s.w*t,v)
    const list=data.lines.get(key(floor(x/64),floor(z/64)))??[]
    for(const g of list){
      if(g===f||g.type>20||g.flags&3)continue
      if(closest(g,x,z,(g.h/2+.28)**2))return false
    }
  }
  return true
}

function panel(data,f,x,z,a,b,offset){
  const w=hypot(a-x,b-z),c=(a-x)/w,s=(b-z)/w
  const y=data.roadY(f,x,z),rise=data.roadY(f,a,b)-y
  const r=f.h/2+.641
  const bottom=min(-.46,rise-.46,data.land(x,z)-y-.23,data.land(a,b)-y-.23)
  const q={x,z,c,s,w,r,y,rise,offset,bottom,underside:5.42,sides:[]}
  for(const sign of [-1,1]){
    const wall=(r+.196)*sign
    if(!returns(data,f,q,wall))continue
    q.sides.push(sign)
    slab(data,q,w/2,wall,w,.392,bottom,5.62+max(0,rise))
  }
  const deck=slab(data,q,w/2,0,w,2*r+.79,5.42+min(0,rise),6.573+max(0,rise))
  deck.roofY=(x,z)=>y+6.573+rise*local(q,x,z)[0]/w
  return q
}

export function boxes(data){
  for(const section of data.passages){
    const {f}=section,p=f.pts
    const panels=section.panels=[]
    let length=0
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z
      const d=hypot(dx,dz),n=ceil(d/7.42)
      if(d<.03)continue
      for(let k=0;k<n;k++){
        const a=x+dx*k/n,b=z+dz*k/n
        const q=panel(data,f,a,b,x+dx*(k+1)/n,z+dz*(k+1)/n,length)
        length+=q.w
        panels.push(q)
      }
    }
    section.length=length
    f.boxLength=length
    const {tiles}=data.overhead,id=data.tile(f.x,f.z).id
    if(!tiles.has(id))tiles.set(id,[])
    tiles.get(id).push(section)
  }
}
