import {kilns} from './kilns.js'
import {M,label} from './finishes.js'
const sides=[-1,1]

const {ceil,min,max,sin,cos}=Math
export function earth(f,s){
  const {w,d,h}=s
  const n=f.level>0?min(41,ceil(w*1.34)):f.level===0?5:1
  const m=f.level>0?min(27,ceil(d*1.34)):f.level===0?4:1
  const inset=min(1.22,w*.23,d*.26)
  // The four banks share the same section at a corner. Each course
  // retreats a little further, leaving an uneven shoulder below the turf.
  const section=(u,v)=>{
    const phase=11*u-13*v+s.x
    const a=sin(phase)*.13,b=cos(phase*4.1)*.069,c=sin(6*u+5*v)*.137
    const at=(r,y)=>[u*(w-inset*r),y,v*(d-inset*r)]
    return [at(0,-1.14),at(.14,.48+b),at(.42+a,.49*h+b+c),
      at(.71+b,.83*h+a+c),at(1+a+b,h+b+c)]
  }
  for(const k of sides){
    for(const axis of [0,1]){
      const count=axis?m:n
      const edge=t=>axis?section(k,t):section(t,k)
      let a=edge(-1)
      for(let i=1;i<=count;i++){
        const b=edge(2*i/count-1)
        if(f.level>=0){
          f.quad(M.brickwork,a[0],b[0],b[1],a[1],undefined,[.54,.54,.82,.82])
          f.quad(M.clay,a[1],b[1],b[2],a[2])
          f.quad(M.soil,a[2],b[2],b[3],a[3])
          f.quad(M.loess,a[3],b[3],b[4],a[4])
        }else f.quad(M.clay,a[0],b[0],b[4],a[4])
        f.quad(M.grass,a[4],b[4],[0,h,0],[0,h,0])
        if(f.level>0&&i%3!==1){
          const [x,y,z]=a[4],r=.56+.34*cos(i)
          f.quad(M.reed,[x-r,y-.18,z-r*.46],[x+r,y-.18,z+r*.46],
            [x+r,y+r*.66,z+r*.46],[x-r,y+r*.66,z-r*.46])
        }
        a=b
      }
    }
  }
}

export function gallery(f,s){
  if(f.level>=0)kilns(f)
  const {w,d,skylight}=s
  function roof(x,z,width,depth){
    f.box(x,3.77,z,width,.47,depth,M.ash)
    f.box(x,4.24,z,width-.06,.17,depth-.06,M.grass)
  }
  if(f.level<1)roof(0,0,w*2+.97,d*2+.99)
  else{
    for(const k of sides){
      roof(0,k*(d+2.94)*.5,w*2+.94,d-1.96)
      roof(k*(w-.81),0,2.58,4.9)
      f.box(0,4.15,k*2.41,2*skylight+.21,.35,.13,M.steel)
      f.box(k*skylight,4.15,0,.131,.35,4.88,M.steel)
    }
    for(let i=-1;i<=1;i++)f.box(0,4.176,i*1.22,skylight*2,.271,.13,M.steel)
    const count=ceil(skylight*2/1.85)
    for(let i=0;i<count;i++)f.box(skylight*(2*i/count-1),4.15,0,.117,.292,4.91,M.iron)
  }
  for(const k of sides){
    f.box(k*(w-.18),-.73,0,.36,4.72,2*d,M.ochre)
    for(const j of sides){
      const x=k*(w*.5+1.2),z=j*(d-.21)
      f.box(x,-.72,z,w-2.4,1.59,.42,M.ochre)
      if(f.level<1)f.box(x,.87,z,w-2.4,2.2,.38,M.glass)
      else f.box(x,2.58,z,w-2.4,.093,.26,M.steel)
      f.box(x,3.07,z,w-2.4,.71,.42,M.ochre)
      if(f.level<0)continue
      const n=ceil((w-2.4)/1.85)
      for(let i=0;i<=n;i++)f.box(k*(2.4+i*(w-2.4)/n),.87,z,.12,2.2,.45,M.iron)
    }
    f.box(0,3.04,k*d,4.86,.738,.26,M.bronze)
    f.wall(-k*2.37,3.08,k*2.37,3.74,k*(d+.136),label('kilns'))
  }
}
