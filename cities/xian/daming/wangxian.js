import {M} from './finishes.js'
import {paint} from '../heritage/finishes.js'

const {ceil,cos,sin,PI}=Math
const sides=[-1,1]
const joint=paint(0x65594e,.12),facing=paint(0xb6ab99,.24,0,.073)
const moss=paint(0x757148,.18,12),stain=paint(0x785336,.16,3)

// Pale, long blocks at the foot of the bank. Five visible courses and
// staggered heads are legible even in the observation-window photographs.
function facingStones(f,point,width){
  const count=ceil(width/1.39)
  const at=(t,h)=>point(t,.169*h-.016,h)
  for(let j=-1;j<5;j++){
    const lo=j*.256+.009,hi=lo+.239
    const offset=j%2===0?0:.5
    for(let i=0;i<=count;i++){
      const a=Math.max(-1,2*(i-offset)/count-1+.0009)
      const b=Math.min(1,2*(i-offset+1)/count-1-.001)
      if(b<=a)continue
      const k=.894+.067*sin(j*1.93+i*.66)
      f.quad(facing,at(a,lo),at(b,lo),at(b,hi),at(a,hi),undefined,[k-.075,k-.06,k,k])
    }
  }
}

function shoulder(f,s){
  const {w,d,h}=s,n=f.level===2?51:f.level===1?31:f.level===0?11:3
  for(const side of sides)for(const axis of [0,1]){
    const point=(t,retreat,y)=>{
      const x=axis?side:t,z=axis?t:side
      return [x*(w-retreat),y,z*(d-retreat)]
    }
    function section(t){
      const [x,,z]=point(t,0,0)
      const a=sin(x*2.17+z*1.86),b=cos(x*7.36-z*7.69),c=sin(x*.751-z*.58)
      return [
        point(t,-.14,-1.1),point(t,.217,1.28),
        point(t,.491+.032*a,2.543+.044*b),
        point(t,.64+.056*b,3.171+.172*a+.057*b),
        point(t,.705+.091*b,3.561+.058*a+.081*c),
        point(t,.833+.079*a,4.018+.053*c+.074*b),
        point(t,.82+.061*b,4.48+.057*a+.034*c),
        point(t,.98+.078*a,h+.053*b+.059*c)
      ]
    }
    let a=section(-1)
    const layers=[joint,stain,M.clay,M.soil,M.loess,M.soil,M.loess]
    for(let i=1;i<=n;i++){
      const b=section(2*i/n-1)
      if(f.level<0)f.quad(M.soil,a[0],b[0],b[7],a[7])
      else for(let j=0;j<7;j++){
        const k=.87+.127*cos(i*2.31-j*.739)
        f.quad(layers[j],a[j],b[j],b[j+1],a[j+1],undefined,[k,.89,.97,k])
      }
      f.quad(moss,a[7],b[7],[0,h,0],[0,h,0])
      a=b
    }
    if(f.level>0)facingStones(f,point,axis?2*d:2*w)
  }
}

// Irregular central remnant with a dry turf cap above a broader shoulder.
export function wangxian(f,s){
  shoulder(f,s)
  const n=f.level>0?47:13
  function profile(i){
    const a=i*2*PI/n,r=.949+.062*sin(a*4)+.052*cos(a*9)
    const rise=.21*cos(a*4)+.084*sin(a*15)
    const point=(u,v,h)=>[-.98+r*u*cos(a),s.h+h,.46+r*v*sin(a)]
    return [point(7.66,6.91,-.4),point(5.57,4.88,1.18+rise),
      point(4.48,3.81,2.18+rise),point(3.62,3.15,2.46+rise)]
  }
  let a=profile(0)
  for(let i=1;i<=n;i++){
    const b=profile(i)
    for(let j=0;j<3;j++)f.quad([M.loess,M.clay,moss][j],a[j],b[j],b[j+1],a[j+1])
    f.quad(moss,b[3],a[3],[-.98,s.h+2.64,.46],[-.98,s.h+2.64,.46])
    if(f.level>0){
      for(const j of [1,3]){
        const [x,y,z]=a[j]
        const k=.393+.206*cos(i+j*4)
        f.quad(M.reed,[x-.61,y-.13,z-.23],[x+.61,y-.13,z+.23],
          [x+.59,y+k,z+.21],[x-.63,y+k,z-.21])
      }
    }
    a=b
  }
}

export function ropeRail(f,s){
  const n=ceil(s.w*2/2.27)
  for(let i=0;i<=n;i++){
    const x=s.w*(2*i/n-1)
    f.box(x,-.103,0,.173,1.187,.169,M.mahogany)
    f.box(x,1.084,0,.186,.047,.186,M.steel)
    if(i===n)continue
    const u=x+2*s.w/n
    f.beam(x,.942,u,.942,0,.096,.13,M.wood)
    for(const h of [.444,.732]){
      const parts=f.level>0?6:1
      const point=t=>[x+t*(u-x),h-.477*t*(1-t),.09]
      for(let j=0;j<parts;j++)f.rod(point(j/parts),point((j+1)/parts),.027,M.ash,4,.027,false)
    }
  }
}
