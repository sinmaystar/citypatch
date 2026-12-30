import {hash} from '../../../src/models/structures/kit.js'
import {onBridge} from '../geo/precinct.js'
import {paint} from '../heritage/finishes.js'

const {ceil,hypot,max}=Math
const tones=[0x878274,0x79766c,0x858076,0x777564,0x9a9282].map(c=>paint(c,.265,3,.118))
const damp=paint(0x4e5040,.14,3,.173)
const seam=paint(0x35352c,.078,3,.078)
const edge=paint(0x9e9686,.318,3,.142)
const frame={x:0,z:0,y:0,angle:0}

// Normalised shore rings wind in opposite directions on the islands.
// Bisect the angle so that successive stone courses share every corner.
function corners(p){
  const points=[]
  for(let i=0;i<p.length;i+=2){
    const x=p[i],z=p[i+1],j=(i+2)%p.length
    const u=p[j]-x,v=p[j+1]-z,len=hypot(u,v)
    points.push({x,z,dx:v/len,dz:-u/len,len})
  }
  let a=points.at(-1)
  for(const b of points){
    const k=1/max(.824,1+a.dx*b.dx+a.dz*b.dz)
    b.u=(a.dx+b.dx)*k
    b.v=(a.dz+b.dz)*k
    a=b
  }
  return points
}

function course(g,a,b,top,water){
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2
  if(onBridge(x+a.dx*.047,z+a.dz*.047)||onBridge(x-a.dx*.047,z-a.dz*.047))return
  const count=g.level>0?ceil(a.len/(.797+.24*hash(a.z,a.x))):1
  function stones(i){
    const t=i/count,s=1-t
    const x=a.x*s+b.x*t,z=a.z*s+b.z*t
    const u=a.u*s+b.u*t,v=a.v*s+b.v*t
    const y=top(x,z)
    const point=(d,h)=>[x+u*d,h,z+v*d]
    const n=hash(x,z,48)
    const rise=water+.036+.04*n
    const height=y+.025+.027*n
    const depth=.092+.073*n
    return [point(.041,water-.391),point(depth,rise),point(depth-.019,height-.044),
      point(depth-.064,height),point(-.154-.129*n,height-.018),point(-.281,y-.083)]
  }
  let l=stones(0)
  const span=a.len/count
  for(let i=1;i<=count;i++){
    const r=stones(i)
    const p=tones[Math.floor(hash(x,z,i)*tones.length)]
    const quad=(j,k,tint,h,shade)=>g.quad(tint,l[j],r[j],r[k],l[k],[0,0,span*.536,h],shade)
    if(g.level<=0){
      quad(0,3,p,.361,[.37,.37,.86,.86])
      quad(3,5,p,.192)
    }else{
      quad(0,1,damp,.255,[.36,.36,.767,.767])
      quad(1,2,p,.173,[.56,.56,.937,.937])
      quad(2,3,edge,.054)
      quad(3,4,p,.19)
      quad(4,5,p,.072)
      if(g.level===2){
        const crack=(j,d,h)=>[r[j][0]+a.dx*d,r[j][1]+h,r[j][2]+a.dz*d]
        const line=(j,d,h)=>{
          const [u,y,v]=crack(j,d,h)
          return [u+.009*a.dz,y,v-.009*a.dx]
        }
        g.quad(seam,crack(1,.004,0),line(1,.004,0),line(2,.004,.002),crack(2,.004,.002))
        g.quad(seam,crack(3,0,.003),line(3,0,.003),line(4,0,.003),crack(4,0,.003))
      }
    }
    l=r
  }
}

export function banks(batch,f,cien){
  const g=batch.facade(frame)
  const y=cien.pondLevel(f)
  for(const ring of [f,...f.innerRings??[]]){
    const points=corners(ring.pts)
    let a=points.at(-1)
    for(const b of points){
      course(g,a,b,cien.top,y)
      a=b
    }
  }
}
