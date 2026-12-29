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
  const n=f.level>0?min(37,ceil(w)):f.level===0?5:1
  const m=f.level>0?min(19,ceil(d)):f.level===0?4:1
  const inset=min(1.22,w*.23,d*.26)
  const top=(u,v)=>[u*(w-inset),h+.094*sin(6.17*u+5.6*v)+.087*cos(11*u-13*v),v*(d-inset)]
  for(const k of sides){
    for(const axis of [0,1]){
      const count=axis?m:n
      const base=t=>axis?[w*k,-1.14,t*d]:[w*t,-1.14,d*k]
      const cut=t=>axis?top(k,t):top(t,k)
      const mid=t=>{
        const a=base(t)
        a[axis?0:2]-=k*inset*.54
        a[1]=.43*h+.097*sin(t*31)+sin(t*11)*.27
        a[axis?0:2]+=k*(.052*sin(t*35)+.163*cos(t*7))
        return a
      }
      for(let i=0;i<count;i++){
        const u=2*i/count-1,v=(i+1)*2/count-1,a=cut(u),b=cut(v)
        f.quad(M.clay,base(u),base(v),mid(v),mid(u),undefined,[.51,.51,.91,.95])
        f.quad(M.soil,mid(u),mid(v),b,a)
        if(f.level>0){
          const band=(t,dy)=>{
            const q=base(t)
            q[1]=.17+dy+.12*sin(t*7)
            q[axis?0:2]-=k*inset*.14
            return q
          }
          f.quad(M.brickwork,base(u),base(v),band(v,.39),band(u,.39))
        }
        f.quad(M.grass,a,b,[0,h,0],[0,h,0])
        if(f.level<1||i%3===1)continue
        const x=a[0],z=a[2],y=a[1],r=.51+.41*cos(i)
        f.quad(M.reed,[x-r,y-.22,z-r*.46],[x+r,y-.22,z+r*.46],
          [x+r,y+r*.72,z+r*.46],[x-r,y+r*.72,z-r*.46])
        if(i%3===0)f.box(x*.99,y-.27,z*.99,.64,.35,.6,M.clay)
      }
    }
  }
}

// The viewing window has a thin etched elevation within a real open frame.
// Its opening still shows the earthwork and distant apartment blocks.
export function viewer(f,s){
  const {w,d}=s
  f.box(-1.91,-.22,0,1,3.17,d*2,M.corten)
  for(const k of sides){
    const a=k*1.41,b=k*1.26
    f.quad(M.ochre,[a,.64,d],[b,.74,-d],[b,2.65,-d],[a,2.79,d])
    if(k<0)continue
    f.quad(M.sandstone,[a,.64,d],[-a,.64,d],[-b,.74,-d],[b,.74,-d])
    f.quad(M.ochre,[a,2.79,d],[-a,2.79,d],[-b,2.65,-d],[b,2.65,-d])
  }
  f.box(1.91,-.22,0,1,3.17,d*2,M.ochre)
  f.box(0,-.22,0,2.84,.86,d*2,M.ochre)
  f.box(0,2.79,0,2.84,.16,d*2,M.ochre)
  f.wall(-w+.14,2.07,-1.54,2.43,d+.013,label(s.inscription))
  for(const k of sides){
    const x=k*1.94
    f.box(x,1.28,d+.014,.7,.56,.026,M.chalk)
    for(let i=0;i<6;i++)f.box(x+.04*sin(i),1.36-i*.047,d+.032,.56-.097*cos(i),.01,.014,M.bronze)
    for(let i=0;i<3;i++)f.box(x-.18+.18*i,1.4,d+.03,.066,.09+.049*cos(i),.016,M.iron)
  }
  if(f.level<1)return
  f.wall(-.76,1.55,.76,1.61,0,M.cap)
  f.wall(-.73,1.61,.73,1.81,-.008,M.screen)
  f.wall(-.59,1.81,.59,1.97,-.006,M.screen)
  for(let i=-5;i<=5;i++)f.wall(.13*i-.014,1.61,.13*i+.014,1.97,.002,M.rust)
  for(const y of [1.81,1.96]){
    const a=y>1.9?.67:.81
    f.wall(-a,y,a,y+.019,0,M.lacquer)
    f.quad(M.slate,[-a,y+.019,0],[a,y+.019,0],[a-.22,y+.089,0],[-a+.22,y+.089,0])
    f.wall(-a+.21,y+.089,a-.21,y+.096,0,M.iron)
    for(const k of sides)f.beam(k*(a-.22),y+.086,k*(a-.21),y+.134,0,.012,.009,M.iron)
  }
}

function smallHall(f,x,z,w,d,h,y){
  f.box(x,y,z,2*w,.65*h,2*d,M.plaster)
  const u=w+.35,v=d+.36,a=h*.62+y,b=y+h,r=max(.22,w-d*.72)
  for(const k of sides){
    f.quad(M.slate,[x-u,a,z+k*v],[x+u,a,z+k*v],[x+r,b,z],[x-r,b,z])
    f.quad(M.slate,[x+k*u,a,z-v],[x+k*u,a,z+v],[x+k*r,b,z],[x+k*r,b,z])
    f.wall(x-k*w,y,x+k*w,a,z+k*(d+.004),M.screen)
    if(f.level<1)continue
    f.box(x,a-.081,z+k*d,2*w,.089,.12,M.lacquer)
    for(let j=-2;j<=2;j++)f.box(x+j*w/2,y,z+k*d,.065,h*.65,.086,M.lacquer)
  }
  if(f.level>0)f.box(x,b,z,r*2+.1,.084,.11,M.wood)
}

export function model(f,s){
  const {w,d,h}=s
  f.box(0,-.47,0,2*w,.47,2*d,M.grass)
  smallHall(f,0,-1.8,2.94,1.14,h,0)
  if(f.level<1)return
  for(const k of sides){
    f.box(k*(w-.11),0,0,.22,.41,d*2,M.plaster)
    f.box(0,0,k*(d-.12),2*w,.41,.24,M.plaster)
    f.box(k*(w-.11),.41,0,.32,.066,d*2,M.slate)
    f.box(0,.41,k*(d-.12),2*w,.066,.33,M.slate)
  }
  if(f.level===2)smallHall(f,0,2.23,1.66,.71,.75,0)
}

export function gallery(f,s){
  const {w,d}=s
  f.box(0,3.77,0,w*2+.97,.47,d*2+.99,M.ash)
  f.box(0,4.24,0,w*2+.67,.17,d*2+.7,M.grass)
  for(const k of sides){
    f.box(k*(w-.18),-.73,0,.36,4.72,2*d,M.ochre)
    for(const j of sides){
      const x=k*(w*.5+1.2),z=j*(d-.21)
      f.box(x,-.72,z,w-2.4,1.59,.42,M.ochre)
      f.box(x,.87,z,w-2.4,2.2,.38,M.glass)
      f.box(x,3.07,z,w-2.4,.71,.42,M.ochre)
      if(f.level<0)continue
      const n=ceil((w-2.4)/1.85)
      for(let i=0;i<=n;i++)f.box(k*(2.4+i*(w-2.4)/n),.87,z,.12,2.2,.45,M.iron)
    }
    f.wall(-k*2.37,3.08,k*2.37,3.74,k*(d+.13),label('exhibit'))
    if(f.level<0)continue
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
    f.box(x,3.65,0,width,.115,.18,M.warm)
    f.box(x,3.65,k*(d-.76),width,.115,.18,M.warm)
  }
}
