import {paint} from '../heritage/finishes.js'
import {M} from './finishes.js'

const sides=[-1,1]
const steel=paint(0x48505c,.22,0,.57),oxide=paint(0x823437,.3,0,.42)
const edge=paint(0x293340,.19,0,.4)

// Rectangular steel sections, including the cut ends on the interrupted
// hip and rafter runs. Coordinates refer to each member's centreline.
function section(f,[x,y,z],[u,v,w],height,width,m){
  const r=width/(2*Math.hypot(w-z,u-x)),dx=(w-z)*r,dz=(x-u)*r,h=height/2
  const a=[x-dx,y-h,z-dz],b=[x+dx,y-h,z+dz],c=[u+dx,v-h,w+dz],d=[u-dx,v-h,w-dz]
  const e=[x-dx,y+h,z-dz],g=[x+dx,y+h,z+dz],i=[u+dx,v+h,w+dz],j=[u-dx,v+h,w-dz]
  f.quad(m,a,b,c,d)
  f.quad(m,j,i,g,e)
  f.quad(m,a,d,j,e)
  f.quad(m,b,g,i,c)
  f.quad(m,a,e,g,b)
  f.quad(m,d,c,i,j)
}

function hook(f,x,y,k){
  const curve=[[.0,0,.97],[.03,.88,.97],[-.06,1.41,.85],[-.23,1.67,.73],
    [-.63,1.89,.54],[-1.05,1.91,.26],[-1.47,1.77,.04]]
  for(let i=1;i<curve.length;i++){
    const point=([u,v,w],a,b)=>[x+k*(u+a*w/2),y+v,b*w*.51]
    for(const j of sides){
      const a=curve[i-1],b=curve[i]
      f.quad(steel,point(a,j,-1),point(a,j,1),point(b,j,1),point(b,j,-1))
      f.quad(edge,point(a,-1,j),point(a,1,j),point(b,1,j),point(b,-1,j))
    }
  }
}

function gable(f,x,y){
  // The open truss drops below each end of the ridge. Separate light
  // shows through between the four horizontal beams.
  for(const [h,d] of [[8.27,16.32],[6.86,16.12],[5.56,15.75],[4.34,7.95]]){
    f.box(x,y-h-.32,0,.55,.64,d,steel)
    if(f.level>0){
      f.box(x,y-h-.33,0,.58,.045,d+.02,edge)
      f.box(x,y-h+.27,0,.58,.061,d+.02,edge)
    }
  }
  f.box(x,y-3.39,0,.38,.43,5.77,edge)
  for(const k of sides){
    section(f,[x,y-1.39,0],[x,y-3.18,k*2.81],.29,.32,edge)
    f.box(x,y-4.39,k*2.54,.23,1.25,.21,steel)
    f.box(x,y-8.3,k*4.27,.27,3.05,.26,steel)
    f.box(x,y-6.84,k*6.44,.26,1.31,.23,steel)
    if(f.level>0)for(const v of [2.6,4.3,6.45])for(const h of [5.56,6.86]){
      f.rod([x-.296,y-h,k*v],[x+.296,y-h,k*v],.08,edge,6)
    }
  }
}

function corner(f,x,z,k,y,high){
  const a=high?4.37:6.3,b=high?5.61:2.96
  const point=(t,h,v=0)=>[x+k*(t-v*.47),y+h,z+k*(.47*t+v)]
  section(f,point(-b,1.53),point(0,0),.65,.48,steel)
  section(f,point(0,0),point(a*.53,-.24),.42,.5,edge)
  section(f,point(a*.53,-.24),point(a,-.12),.39,.51,edge)
  if(f.level<0)return
  // Short arms step up from the corner post to the raking beam.
  const reach=b*.37+1.34,rise=1.53*reach/b-.27
  section(f,point(0,-.78),point(-reach,rise),.38,.57,edge)
  for(const sign of sides){
    for(let i=0;i<4;i++){
      const t=-b*.37-.38*i,h=-.78-(rise+.78)*t/reach
      section(f,point(t,h,.18*sign),point(t,h,sign*(1.6+.44*i)),.22,.28,steel)
    }
    for(let i=0;i<9;i++){
      const t=a*(i+.1)/9
      section(f,point(t,-.24),point(t-.79,-.34,sign*(a-t)*.47),.132,.17,steel)
    }
  }
}

function planter(f,u,v){
  f.box(u,0,v,2.62,.43,2.62,M.brickwork)
  f.floor(u-1.2,v-1.2,u+1.2,v+1.2,.434,M.soil)
  if(f.level<1)return
  for(const k of sides){
    f.box(u+k*1.23,.43,v,.17,.073,2.65,M.cap)
    f.box(u,.43,v+k*1.23,2.29,.073,.17,M.cap)
  }
}

export function outline(f,s){
  const {posts,beds,w,d,peak,upper,lower,ridge,core,tie,bay}=s
  for(const {u,v,h,red} of posts){
    f.rod([u,0,v],[u,h,v],red?.366:.311,red?oxide:steel,f.level>0?12:6,.283,false)
    if(f.level<0)continue
    f.box(u,0,v,1.02,.13,1.02,M.ash)
    f.rod([u,.13,v],[u,.25,v],.485,M.cap,8,.42,false)
    if(f.level>0){
      f.rod([u,.245,v],[u,.315,v],.413,edge,12)
      f.rod([u,h-.44,v],[u,h-.31,v],.355,edge,12)
      if(f.level===2)for(const k of sides)for(const j of sides){
        const x=u+k*.272,z=v+j*.272
        f.rod([x,.31,z],[x,.36,z],.041,M.truss,6)
      }
    }
  }
  for(const [u,v] of beds)planter(f,u,v)
  f.box(0,peak-.61,0,ridge*2+.87,1.22,.98,edge)
  for(const k of sides){
    hook(f,k*ridge,peak+.48,k)
    gable(f,k*ridge,peak)
    corner(f,k*w,k*d,k,upper,true)
    corner(f,k*w,k*d,k,lower+.66,false)
    f.box(k*w,lower-.18,k*d,.5,.87,.52,edge)
    for(const h of [lower-1.57,lower-.61,lower]){
      f.box(k*w,h-.16,0,.41,.32,d*2,steel)
      f.box(k*w*.56,h-1.04,k*d,w*.89,.34,.36,steel)
    }
    f.box(k*core,tie-.26,0,.51,.52,2*bay+.77,oxide)
    f.box(0,tie-.23,k*bay,2*core+.76,.43,.44,oxide)
    for(const h of [4.64,5.39]){
      f.box(k*core,h,0,.41,.33,2*bay+.56,oxide)
      f.box(0,h,k*bay,2*core+.46,.31,.34,oxide)
    }
    if(f.level>=0)for(const j of sides){
      f.box(k*(core+ridge)/2,tie-.45,j*4.28,ridge-core+.28,.62,.4,steel)
      f.box(k*core,tie-.85,j*bay,1.32,.28,1.31,oxide)
      f.box(k*core,tie-.57,j*bay,2.14,.24,1.85,oxide)
    }
  }
  section(f,[ridge,peak-1.05,0],[w,upper,d],.61,.49,steel)
  const x=-.75*w
  for(const h of [upper+1.12,lower+1.6]){
    section(f,[x,h,d],[x-3.96,h-.38,d],.41,.46,steel)
    if(h<upper)section(f,[x,h,d],[x+8.1,h-.97,d],.39,.38,steel)
  }
}

export function boardwalk(f,{w,d,rise}){
  f.quad(M.plank,[-w,0,d],[w,0,d],[w,rise,-d],[-w,rise,-d])
  for(const k of sides){
    const x=k*w
    f.quad(M.wood,[x,-.29,d],[x,rise-.29,-d],[x,rise,-d],[x,0,d])
    if(f.level<0)continue
    const n=Math.ceil(2*d/2.49)
    for(let i=1;i<=n;i++)f.box(k*(w-.2),-.57,d*(1-2*i/n),.22,.43+rise*i/n,.22,M.wood)
  }
  if(f.level<1)return
  const n=Math.ceil(2*d/.23)
  for(let i=1;i<n;i++){
    const z=d*(1-2*i/n),y=rise*i/n+.004
    f.floor(-w,z,w,z+.012,y,M.mahogany)
  }
}
