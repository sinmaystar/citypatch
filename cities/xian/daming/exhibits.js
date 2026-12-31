import {kilns} from './kilns.js'
import {M,label} from './finishes.js'
const sides=[-1,1]

const {ceil,min,max,sin,cos,abs}=Math
function ridgeEnd(f,x,y,sign,scale){
  const curve=[[0,0],[.18,.6],[.12,1.2],[-.31,1.57],[-.96,1.44]]
  for(let i=1;i<curve.length;i++){
    const point=([u,v])=>[x+sign*scale*u,y+scale*v,0]
    const r=scale*(.47-i*.085)
    f.rod(point(curve[i-1]),point(curve[i]),r,M.steel,6,r-.079*scale,false)
  }
}

export function outline(f,s){
  for(const {u,v,h} of s.posts){
    const central=abs(u)<10&&abs(v)>2
    f.rod([u,0,v],[u,h,v],central?.41:.36,central?M.rust:M.steel,f.level>0?10:5,.32,false)
    if(f.level>=0)f.box(u,0,v,1.06,.38,1.03,M.ash)
  }
  f.box(0,18,0,14.2,.89,.85,M.steel)
  for(const k of sides){
    ridgeEnd(f,6.7*k,18.36,k,1.24)
    f.box(0,5.99,k*11.3,45.71,.51,.53,M.steel)
    f.box(0,10.35,k*11.3,11.91,.55,.57,M.rust)
    f.box(k*22.56,5.99,0,.55,.55,23.12,M.steel)
    f.box(k*6.7,10.45,0,.65,.73,11.9,M.iron)
    f.beam(k*6.7,17.7,k*22.56,12.38,0,.67,.83,M.steel)
    f.rod([k*22.56,6.33,0],[k*22.56,6.33,11.3],.22,M.iron,5,.22,false)
    if(f.level<0)continue
    for(let i=0;i<5;i++)f.box(k*6.7,11.05+i*1.26,0,.77,.52,13-i*2.06,M.steel)
    for(const j of sides){
      for(const h of [6.93,12.98]){
        const a=[k*22.56,h,0],b=[k*29,h-.89,j*7.3],c=[k*32,h-.42,j*10.8]
        f.rod(a,b,.25,M.steel,5,.24,false)
        f.rod(b,c,.24,M.steel,5,.18,false)
        for(let q=0;q<4;q++){
          f.box(k*(22.31+.85*q),h-.4+.15*q,j*q*.85,.89+q*.56,.34,1+q*.92,M.iron)
        }
      }
      f.rod([k*6.7,17.86,0],[k*6.7,15.4,j*3.25],.13,M.steel,5)
      f.box(k*22.56,4.47,j*5.66,.39,.42,11.29,M.steel)
      f.box(k*5.64,10.12,j*9.1,.56,.69,5.83,M.rust)
      f.beam(k*5.64,10.38,k*6.7,10.48,j*6.17,.47,.91,M.rust)
      for(const u of [3.2,1.58]){
        f.box(k*6.7,11.1,j*u,.19,u>2?4.06:5.6,.21,M.steel)
      }
      if(f.level>0){
        for(let i=0;i<6;i++){
          const u=k*(22.97+i*.95),v=j*(.64+i*1.14)
          f.rod([u,12.79,v],[u+k*1.88,12.48,v-j*1.26],.105,M.iron,4,.111,false)
        }
      }
    }
  }
}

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

// The image in the viewing glass is a small, flat elevation. Open panes
// reveal the actual earthwork behind it from any point on the footpath.
function elevation(f,tower){
  const center=tower?2.069:1.551,scale=tower?.48:1
  const pane=(l,a,r,b,m,d=0)=>f.wall(l*scale,center+a*scale,r*scale,center+b*scale,d,m)
  const edge=(a,b,c,d,m)=>f.beam(a*scale,center+b*scale,c*scale,center+d*scale,.006,.012*scale,.005,m)
  if(tower)for(const k of sides){
    const rail=[[.63,-1.11],[.25,-.81],[.56,-.56],[.26,-.3],[.52,0]]
    for(let j=1;j<rail.length;j++){
      const [a,b]=rail[j-1],[c,d]=rail[j]
      for(const rise of [0,.046])edge(a*k,b+rise,c*k,d+rise,M.iron)
      for(const t of [.25,.5,.75])pane(k*(a+t*(c-a))-.006,b+t*(d-b),
        k*(a+t*(c-a))+.006,b+t*(d-b)+.043,M.iron)
      pane(k*c-.095,d-.012,k*c+.086,d+.012,M.iron)
    }
  }
  pane(-.76,0,.76,.049,tower?M.frame:M.cap)
  const bays=tower?4:10
  for(let i=0;i<=bays;i++){
    const x=1.31*(i/bays-.5)
    pane(x-.014,.04,x+.014,.292,M.rust,.009)
    if(i===bays)continue
    pane(x+.014,.049,x+1.31/bays-.014,.25,M.framing,-.003)
  }
  pane(-.55,.31,.55,.441,M.framing,-.003)
  for(const y of [.252,.441]){
    const a=y>.4?.56:.86
    pane(-a,y,a,y+.012,M.lacquer,.007)
    const roof=(x,h)=>[x*scale,center+h*scale,.005]
    f.quad(M.slate,roof(-a,y+.012),roof(a,y+.012),roof(a-.221,y+.092),roof(-a+.221,y+.092))
    for(const k of sides){
      edge(k*(a-.23),y+.093,k*(a-.2),y+.14,M.iron)
      edge(k*(a-.061),y+.022,k*a,y+.04,M.frame)
    }
  }
}

function plate(f,x,z){
  f.box(x,1.12,z,.501,.422,.019,M.paper)
  for(const k of sides){
    f.wall(x+.14*k-.047,1.18,x+.14*k+.047,1.26,z+.011,M.ash)
    f.wall(x+.159*k-.005,1.26,x+.159*k+.005,1.42,z+.011,M.frame)
  }
  f.wall(x-.131,1.31,x+.131,1.371,z+.011,M.corten)
  f.wall(x-.11,1.41,x+.11,1.448,z+.011,M.frame)
  f.wall(x-.021,1.148,x+.021,1.31,z+.011,M.sandstone)
}

export function viewer(f,s){
  const {w,d,opening,tower}=s
  const a=opening,b=a-.117
  const left=-w+.5,right=w-(w-a)*.5
  f.box(left,-.22,0,1,3.17,d*2,M.corten)
  f.box(right,-.22,0,w-a,3.17,d*2,M.ochre)
  f.box(0,-.22,0,2*a,.86,d*2,M.ochre)
  f.box(0,2.79,0,2*a,.16,d*2,M.ochre)
  for(const k of sides)f.quad(M.ochre,[a*k,.64,d],[b*k,.74,-d],[b*k,2.65,-d],[a*k,2.79,d])
  f.quad(M.sandstone,[a,.64,d],[-a,.64,d],[-b,.74,-d],[b,.74,-d])
  f.quad(M.ochre,[a,2.79,d],[-a,2.79,d],[-b,2.65,-d],[b,2.65,-d])
  if(f.level<1)return
  f.wall(left-.32,1.94,left+.32,2.19,d+.013,label(s.inscription))
  if(tower)plate(f,left,d+.022)
  else{
    plate(f,right,d+.022)
    f.wall(right-.341,1.794,right+.341,1.962,d+.015,label('park'))
    for(const k of sides)for(const j of sides){
      const x=left+.179*k,y=1.47+.147*j
      f.box(x,y-.136,d+.017,.331,.266,.018,M.bronze)
      f.wall(x-.145,y-.124,x+.145,y+.107,d+.031,M.paper)
      for(let i=0;i<4;i++){
        const z=d+.037
        f.wall(x-.128,y-.098+i*.047,x+.074+.051*sin(i+k*3+j),y-.089+i*.047,z,M.steel)
      }
      f.wall(x-.128,y+.079,x+.046,y+.097,d+.037,M.bronze)
    }
  }
  f.box(left,2.29,d+.002,.42,.018,.024,M.brass)
  for(const k of sides){
    const x=left+k*.111
    f.box(x,2.3,d+.008,.018,.123,.019,M.brass)
    f.beam(left,2.509,left+.236*k,2.403,d+.008,.028,.019,M.brass)
    f.box(left+.21*k,1.742,d+.01,.027,.028,.022,M.brass)
  }
  f.quad(label('park'),[-.307,.658,d-.039],[.307,.658,d-.039],
    [.307,.722,-d+.119],[-.307,.722,-d+.119])
  elevation(f,tower)
}

export function gallery(f,s){
  if(s.kilns&&f.level>=0)kilns(f)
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
    f.wall(-k*2.37,3.08,k*2.37,3.74,k*(d+.136),label(s.kilns?'kilns':'drain'))
    if(f.level<0||s.kilns)continue
    const x=k*(w*.5+.4),width=w-4.8
    f.box(x,-.42,0,width,.52,4,M.clay)
    for(const j of sides){
      f.box(x,.1,j*1.52,width,.81,.94,M.soil)
      f.box(x,.91,j*1.94,width,.052,.061,M.steel)
      f.box(x,1.14,j*1.94,width,.076,.061,M.iron)
      if(f.level===0)continue
      const n=ceil(width/.61)
      for(let i=0;i<n;i++){
        const u=x+width*((i+.5)/n-.5)
        f.box(u,.092,j*.54,width/n-.013,.16+.061*cos(i),.81,M.brick)
        f.box(u,.134,j*.91,width/n-.017,.26+.213*abs(sin(i)),.37,M.ash)
        if(i%3===0)f.box(u,.92,j*1.94,.041,.26,.044,M.iron)
      }
      f.wall(x-j*.76,.51,x+j*.76,.82,j*2.013,label('drain'))
    }
    f.box(x,3.65,k*2.57,width,.115,.18,M.warm)
    f.box(x,3.65,k*(d-.76),width,.115,.18,M.warm)
  }
}
