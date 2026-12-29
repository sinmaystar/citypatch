import {M,label} from './finishes.js'

const {abs,cos,sin,PI,ceil}=Math

function doors(f,s){
  const {level}=f
  const low=-.62,high=11.78,z=y=>21-y*.117
  const panel=(l,r,a=low,b=high,dl=0,dr=0)=>{
    f.quad(M.adobe,[l,a,z(a)],[r,a,z(a)],[r+dr,b,z(b)],[l+dl,b,z(b)],undefined,[.88,.88,.69,.69])
  }
  for(const [l,r] of s.bays)panel(l,r,low,high,l===-39?3.33:0,r===39?-3.33:0)
  for(const {x,l,r} of s.doors){
    panel(l,r,10.36)
    f.wall(l,low,r,10.38,19.14,M.door,undefined,[.91,.91,.66,.66])
    f.wall(l,8.42,r,10.36,19.17,M.grille)
    for(const a of [l,r]){
      f.quad(M.ochre,[a,low,z(low)],[a,low,19.1],[a,10.36,19.1],[a,10.36,z(10.36)],
        undefined,[.83,.36,.29,.72])
    }
    if(level< -1)continue
    f.box(x,8.26,19.44,7.93,.43,.83,M.dou)
    f.box(x,.01,19.23,.065,8.26,.15,M.bronze)
    for(const a of [-1,1]){
      const u=x+3.94*a,v=x+2.2*a
      f.beam(u,8.46,v,10,19.79,.41,1.18,M.sandstone)
      f.quad(M.ochre,[u,8.45,19.42],[u,10.39,19.42],[v,10.39,19.42],[u,8.45,19.42])
      if(level<1)continue
      f.box(x+3.74*a,.01,19.27,.28,8.29,.31,M.ochre)
      f.box(x+2*a,7.92,19.22,3.74,.21,.21,M.sandstone)
      const pin=x+.73*a
      f.rod([pin,3.87,19.17],[pin,3.87,19.36],.32,M.bronze,10,.28)
      if(level===2)for(let k=0;k<10;k++){
        const pt=t=>[pin+.24*cos(t*PI/5),3.68+.24*sin(t*PI/5),19.43]
        f.rod(pt(k),pt(k+1),.044,M.gold,4,.044,false)
      }
    }
    f.box(x,10,19.77,4.55,.41,1.14,M.sandstone)
    if(level<1)continue
    for(let j=0;j<7;j++)for(let k=0;k<10;k++){
      const u=x+(k-4.5)*.623+(k>=5?.31:-.31),v=.84+j*1.055
      if(level===2){
        f.rod([u,v,19.137],[u,v,19.264],.121,M.bronze,5,.045,false)
        f.wall(u-.047,v-.047,u+.047,v+.047,19.264,M.dou)
      }else f.wall(u-.1,v-.1,u+.1,v+.1,19.221,M.bronze)
    }
  }
  f.quad(M.iron,[37.35,low,18.44],[-37.35,low,18.44],[-34.4,10.86,18.44],[34.4,10.86,18.44])
  f.box(0,11.6,19.6,74.37,.32,.7,M.wood)
}

// Tongues of stacked timbers projecting under the eaves.
function bracket(f,x,y,z,scale){
  const n=f.level>1?4:2
  for(let k=0;k<n;k++){
    const r=k*4/n,h=y+r*.336*scale,v=z+scale*r*.65
    f.box(x,h,v,.63*scale,.32*scale,(1.2+r*.74)*scale,M.dou)
    f.box(x,h+.32*scale,v+(.44+r*.21)*scale,(1.26+r*.59)*scale,.28*scale,.47*scale,M.pillar)
    if(f.level>1&&k>0){
      for(const a of [-1,1]){
        f.box(x+a*(.51+r*.26)*scale,h+.56*scale,v+(.45+r*.21)*scale,
          .39*scale,.23*scale,.51*scale,M.dou)
      }
    }
  }
}

function upperHall(f,side){
  const front=!(side%2),z=front?15.32:33.26,x=front?33.26:15.32
  const n=front?11:5,span=2*x/n,ledge=z+3.52
  f.wall(-x,13.78,x,22.4,z,M.ochre,undefined,[.86,.86,.42,.42])
  f.box(0,13.31,z+.85,x*2+6.05,.74,5.74,M.pillar)
  if(f.level< -1)return
  for(const [h,tint] of [[13.75,M.dou],[14.09,M.gold],[19.43,M.pillar],[21.26,M.bronze]]){
    f.box(0,h,z+(h>18?.12:3.29),2*x+(h>18?.52:7.12),.22,.82,tint)
  }
  for(let i=0;i<=n;i++){
    const u=-x+i*span
    if(i<n){
      const shutter=i>1&&i<n-2
      f.wall(u+.46,14.63,u+span-.46,19.13,z+.036,shutter?M.screen:M.grille,undefined,[.88,.88,.48,.48])
      if(f.level>0){
        f.box(u+span/2,14.3,z+.04,span-.56,.35,.38,M.sandstone)
        f.box(u+span/2,18.99,z+.08,span-.56,.31,.45,M.dou)
        for(const a of [.25,.5,.75])f.box(u+span*a,14.5,z+.082,.16,4.6,.17,M.pillar)
        if(shutter)f.box(u+span/2,16.46,z+.06,span-.56,.14,.25,M.pillar)
      }
    }
    if(f.level<0)continue
    if(f.level===0)f.box(u,13.9,z,.72,6,.59,M.pillar)
    else{
      f.rod([u,13.98,z],[u,19.82,z],.435,M.pillar,8,.384,false)
      bracket(f,u,19.55,z+.26,1.02)
      bracket(f,u,11.58,ledge-.93,.56)
      if(i<n&&f.level===2)bracket(f,u+.5*span,20.43,z+.5,.68)
    }
  }
  if(f.level>0){
    const half=x+3.37,count=ceil(half*2/3.31)
    for(let i=0;i<=count;i++)f.box((i*2/count-1)*half,14,ledge,.14,.93,.14,M.bronze)
    for(const y of [14.41,14.79])f.box(0,y,ledge,half*2,.093,.11,M.bronze)
    f.box(0,19.55,z+.39,x*2+.86,.49,.59,M.dou)
    f.box(0,21.43,z+3.57,x*2+3.44,.51,.66,M.wood)
    f.box(0,21.51,z+3.93,x*2+3.46,.066,.11,M.gold)
  }
  if(front){
    f.box(0,18.28,z+2.45,3.27,4.09,.49,M.bronze)
    for(const k of [-1,1]){
      f.beam(0,18.4,1.5*k,18.08,z+2.58,.19,.28,M.gold)
      f.beam(1.5*k,18.08,1.68*k,18.62,z+2.58,.38,.27,M.gold)
    }
    f.wall(-1.51,18.4,1.51,22.29,z+2.708,label('gate'))
    f.box(0,22.25,z+2.47,3.57,.26,.86,M.gold)
  }
}

function finial(f,x,y,z,side,r){
  const outline=[[0,0],[0,1.38],[-.2,1.72],[-.68,1.88],[-1.23,1.76],
    [-1.74,1.41],[-1.14,1.56],[-.75,1.32],[-.78,.85],[-1.12,.55],[-1.9,.24],[-1.94,0]]
  const at=([u,v],d)=>[x+u*r*side,y+v*r,z+r*d]
  for(let i=1;i<outline.length;i++){
    const a=outline[i-1],b=outline[i]
    f.quad(M.dou,at(a,-.26),at(b,-.26),at(b,.26),at(a,.26))
    for(const t of [-.26,.26]){
      const c=at([-.38,i>6?.49:1.51],t)
      f.quad(M.bronze,c,at(a,t),at(b,t),c)
    }
  }
}

function tiledRoof(f,side){
  const front=!(side%2),edge=front?38.85:19.92,ridge=front?15.61:0
  const span=front?19.92:38.85,base=front?0:15.61
  const level=f.level,count=level===2?20:level===1?12:level===0?8:4,n=level>=1?6:level===0?4:2
  const point=(u,t,drop=0)=>{
    const camber=front?abs(u)**4:1-(1-abs(u)**4)*t
    return [u*(ridge+(edge-ridge)*t),22.49+7.27*Math.max(0,1-t)**1.54+camber*(.37+t*.77)-drop,
      base+(span-base)*t]
  }
  for(let i=0;i<count;i++){
    const u=2*i/count-1,v=2*(i+1)/count-1
    for(let j=0;j<n;j++){
      const a=j/n,b=(j+1)/n
      const p=point(u,b),q=point(v,b),r=point(v,a),s=point(u,a)
      f.quad(M.hip,p,q,r,s,[p[0]/2.64,b*7,q[0]/2.64,b*7,r[0]/2.64,a*7,s[0]/2.64,a*7])
      if(level>=0&&j>=n-2)f.quad(M.wood,point(u,a,.52),point(v,a,.52),point(v,b,.52),point(u,b,.52))
      if(!i&&level>=-1)f.rod(s,p,.29,M.dou,6,.29,false)
    }
    f.quad(M.dou,point(u,1,.53),point(v,1,.53),point(v,1),point(u,1))
    if(level>=0)f.rod(point(u,1,.31),point(v,1,.31),.064,M.rim,4,.064,false)
    if(level>=1){
      for(let k=0;k<6;k++){
        const t=u+(v-u)*k/6
        f.rod(point(t,1,.04),point(t,1.013,.04),.169,M.pillar,5,.149,false)
        if(level>=2){
          const x=point(t,1)[0],y=point(t,1)[1]
          f.box(x,y-.74,span-1.69,.17,.19,3.65,M.dou)
        }
      }
    }
  }
}

export function gate(batch,s){
  const f=batch.facade(s),level=batch.level
  for(const {u,v,w,d,h} of s.walls){
    if(abs(u)>=39){
      f.box(u,-.72,v,w,h+.72,d,M.adobe)
      continue
    }
    const k=u>0?1:-1,l=v-d*.5,r=v+d*.5
    for(const z of [l,r]){
      f.quad(M.ochre,[k*37.3,-.62,z],[k*39,-.62,z],[k*35.67,11.78,z],[k*34,11.78,z])
    }
    f.quad(M.darkClay,[k*37.3,-.62,l],[k*37.3,-.62,r],[k*37.3,2.5,r],[k*37.3,2.5,l])
    f.quad(M.darkClay,[k*37.3,2.5,l],[k*37.3,2.5,r],[k*34,11.78,r],[k*34,11.78,l])
  }
  for(const {span,end,side} of s.wings){
    const u=(end+39)*side/2
    f.box(u-1.47*side,6.25,-2.2,span+2.94,2.85,16.4,M.adobe)
    f.box(u-1.47*side,8.85,-2.2,span+2.94,.28,16.88,M.sandstone)
    const n=ceil(span/2.64)
    if(level>=-1)for(let i=0;i<n;i++){
      const x=side*(39+span*(i+.5)/n)
      f.box(x,9.13,5.53,1.63,.93,.84,M.ochre)
      if(level>0)f.box(x,10.06,5.53,1.75,.12,.98,M.sandstone)
    }
    if(level>=0){
      const a=side*53.75
      f.wall(a+4,6.58,a-4,8.23,-10.42,label('museum'))
      f.box(a,6.19,-10.75,10.8,.34,2.74,M.bronze)
      f.box(a,6.11,-11.74,9.8,.085,.17,M.warm)
      portal(f,a,side)
      f.box(u,-.53,-2.2,span,.53,16.4,M.museum)
    }
  }
  f.box(0,10.85,0,71.47,1.15,39.1,M.ochre)
  f.box(0,12,0,73.8,1.54,38.9,M.darkClay)
  f.box(0,13.15,0,74.9,.39,39.97,M.sandstone)
  f.box(0,21.37,0,68.4,1.08,32.7,M.wood)
  f.box(0,29.67,0,31.7,.72,.72,M.bronze)
  for(const k of [-1,1]){
    finial(f,15.85*k,29.95,0,k,1.39)
    for(const [lo,hi] of [[-21.08,-6.8],[2.4,21.08]]){
      f.quad(M.adobe,[k*39,-.62,hi],[k*39,-.62,lo],[k*35.67,11.78,lo*.93],[k*35.67,11.78,hi*.93])
    }
    f.box(k*35.35,6.25,-2.2,1.54,4.61,9.2,M.adobe)
    f.quad(M.adobe,[k*36.85,6.25,2.4],[k*36.85,6.25,-6.8],
      [k*35.67,11.78,-6.8*.93],[k*35.67,11.78,2.4*.93])
  }
  for(let i=0;i<4;i++){
    const side=batch.facade(s,i)
    if(!(i%2))doors(side,s)
    upperHall(side,i)
    tiledRoof(side,i)
  }
  if(level>=0){
    f.box(0,-.71,0,78,.71,42,M.museum)
    gateMuseum(f,s)
  }
}

function portal(f,x,side){
  f.box(x,3.98,-10,8.53,2.25,.31,M.glass)
  f.box(x,3.66,-10,8.53,.33,.59,M.bronze)
  f.box(x,3.53,-10.16,6.07,.12,.32,M.warm)
  for(const k of [-1,1]){
    f.box(x+3.39*k,0,-10,1.66,3.71,.32,M.glass)
    for(const u of [4.18,2.64])f.box(x+u*k,0,-10,.18,6.13,.39,M.bronze)
    f.box(x+3.39*k,.12,-10,1.66,.39,.39,M.bronze)
    f.box(x+3.39*k,1.22,-10,1.66,.14,.36,M.gold)
  }
  f.box(x,5.68,2.75,11.6,.23,.46,M.bronze)
  f.box(x,5.64,2.51,10.96,.064,.087,M.warm)
  f.box(x,2.34,2.81,9.77,2.08,.42,M.darkClay)
  f.wall(x+3.06,2.79,x-3.06,4.11,2.59,label('passage'))
  f.box(x-3.9*side,3.24,2.57,1.34,.14,.1,M.gold)
  for(const k of [-1,1]){
    f.beam(x-4.55*side,3.24,x-4.06*side,3.24+.53*k,2.57,.14,.11,M.gold)
  }
  if(f.level<1)return
  for(let i=0;i<6;i++){
    const z=-8.61+i*1.69
    f.box(x,5.91,z,8.5,.34,.17,M.wood)
  }
  for(const k of [-1,1]){
    f.box(x+k*3.8,5.79,-5,.19,.17,8.75,M.bronze)
    f.box(x+k*3.8,5.75,-5,.08,.05,8.24,M.warm)
  }
  for(const a of [44,64,72])f.box(a*side,6.12,0,7.21,.13,.21,M.warm)
}

function erodedPier(f,{u,v,w,d,h}){
  const rows=f.level>0?15:4
  function section(i){
    const t=2*i/rows-1,slump=1-.36*t**6
    const a=.15*sin(t*11+u),b=.14*cos(t*15-u)
    const z=v+t*d/2,x=u+a*.7,y=.98*h*slump+b,width=w*(1-.13*t**8)
    return [
      [x-width*.5,0,z],[x-width*.45,y*.61+a,z-.34*t],
      [x-width*.34,y+a,z-.77*t],[x,y+.15-b,z-.94*t],
      [x+width*.36,y-a,z-.77*t],[x+width*.43,y*.54+b,z-.34*t],[x+width*.5,0,z]
    ]
  }
  let a=section(0)
  for(let i=0;i<rows;i++){
    const b=section(i+1)
    for(let j=0;j<6;j++){
      const color=j<2||j>3?M.clay:M.soil
      f.quad(color,a[j],b[j],b[j+1],a[j+1])
      for(const edge of [a,b])if(i===(edge===a?0:rows-1)){
        const foot=[u,0,edge[0][2]]
        f.quad(M.clay,foot,edge[j],edge[j+1],foot)
      }
    }
    a=b
  }
  if(f.level<1)return
  for(let i=0;i<rows;i++){
    const t=2*i/rows-1,z=v+t*d*.47,a=.23+.17*cos(i*2+v)
    for(const k of [-1,1]){
      const x=u+k*(w*.47+.16*sin(z))
      f.box(x,.04,z,.54,.213+a,.77,M.brick)
      f.box(x-.06*k,.25+a,z,.52,a,.68,M.ash)
      if(i%3===0)f.box(x+.46*k,.04,z+.13,.41,.16,.52,M.brick)
    }
  }
}

function gateMuseum(f,s){
  f.floor(-34.7,18.5,34.7,-18.5,10.845,M.shadow)
  f.floor(-32.5,-13.25,32.5,13.25,.047,M.soil)
  for(const pier of s.piers)erodedPier(f,pier)
  for(const {x} of s.doors){
    f.floor(x-2.78,-11.25,x+2.78,11.25,.079,M.stone)
    if(f.level<1)continue
    for(const a of [-1,1]){
      f.box(x,7.25,11*a,8.3,.25,.42,M.iron)
      f.box(x,7.17,11*a,7.6,.11,.14,M.warm)
      f.box(x,7.6,11*a,.071,3.25,.076,M.iron)
      f.wall(x+2*a,3.35,x-2*a,4.11,18.37*a,label(x?'cross':'passage'))
    }
  }
  if(f.level<1)return
  for(let i=-5;i<=5;i++){
    const x=i*6.43
    f.box(x,9.38,0,.39,1.46,38,M.iron)
    f.box(x,9.26,0,.52,.14,37,M.bronze)
  }
  for(const [i,[x,z]] of s.cases.entries()){
    f.box(x,0,z,4.4,.88,1.2,M.wood)
    f.box(x,.88,z,4.46,.14,1.24,M.highlight)
    for(let j=-1;j<=1;j++){
      const u=x+j*1.18
      if(i%2)f.rod([u,1.29,z+.17],[u,1.29,z-.17],.267,M.tile,12)
      else{
        f.box(u,1.02,z,.81,.16,.55,M.sandstone)
        f.box(u,1.18,z,.51,.29,.32,M.clay)
      }
    }
    f.box(x,1.63,z,4.42,.08,1.2,M.bronze)
    f.box(x,1.59,z,4.2,.053,.17,M.warm)
    for(const a of [-1,1]){
      for(const b of [-1,1])f.box(x+a*2.14,1.02,z+b*.55,.048,.67,.048,M.bronze)
      f.wall(x-a*.79,.34,x+a*.79,.69,z+a*.61,label(i%2?'end':'exhibit'))
    }
  }
}
