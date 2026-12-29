import {eave,profile} from './roof.js'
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
    // Close the underside and sloped cheeks where the lintel cuts the
    // batter. The inner wall sits behind that edge and cannot seal it.
    f.floor(l,19.08,r,z(10.36),10.36,M.ochre)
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
      const u=x+3.96*a,v=x+2.2*a
      f.beam(u,8.46,v,10,19.79,.41,1.18,M.pillar)
      const corner=[u,8.46,z(8.46)],head=z(10.36)
      f.quad(M.adobe,corner,[u,10.36,head],[v,10.36,head],corner,undefined,[.74,.69,.69,.74])
      if(level<1)continue
      f.box(x+3.74*a,.01,19.27,.28,8.29,.31,M.ochre)
      f.box(x+2*a,7.92,19.22,3.74,.21,.21,M.sandstone)
      const pin=x+.73*a
      f.rod([pin,3.87,19.13],[pin,3.87,19.36],.32,M.aged,10,.28)
      f.rod([pin,3.91,19.35],[pin,3.91,19.48],.083,M.bronze,6,.072)
      if(level===2)for(let k=0;k<10;k++){
        const pt=t=>[pin+.24*cos(t*PI/5),3.68+.24*sin(t*PI/5),19.43]
        f.rod(pt(k),pt(k+1),.044,M.gold,4,.044,false)
      }
    }
    f.box(x,10,19.77,4.55,.41,1.14,M.pillar)
    if(level<1)continue
    for(let j=0;j<7;j++)for(let k=0;k<10;k++){
      if(j===3&&(k===4||k===5))continue
      const u=x+(k-4.5)*.623+(k>=5?.31:-.31),v=.84+j*1.055
      if(level===2){
        f.rod([u,v,19.137],[u,v,19.264],.133,M.aged,6,.075,false)
        f.wall(u-.068,v-.068,u+.068,v+.068,19.264,M.nail)
      }else f.wall(u-.105,v-.105,u+.105,v+.105,19.221,M.aged)
    }
  }
  f.quad(M.iron,[37.35,low,18.44],[-37.35,low,18.44],[-34.4,10.86,18.44],[34.4,10.86,18.44])
  f.box(0,11.6,19.6,74.37,.32,.7,M.wood)
}

// Successive cantilevers meet the next purlin at its underside.
// Keep the feet deep in the wall and the exposed tips darker beneath the cap.
function bracket(f,x,base,top,foot,tip,width){
  const count=f.level===1?2:width>2?4:3
  const step=(top-base)/count
  for(let k=0;k<count;k++){
    const t=(k+1)/count,run=(tip-foot)*t,y=base+k*step
    const end=foot+run,arm=width*(.21+.79*t),h=step*.42
    f.box(x,y,foot+run*.5,.13*width,h,run+.73,M.dou)
    f.box(x,y+h,end,arm,.33*step,.52,M.wood)
    if(f.level===2){
      const v=end+.257
      f.wall(x-arm*.49,y+h,x+arm*.49,y+step*.75,v+.007,M.pillar,undefined,[.62,.62,.95,.95])
      f.box(x,y+.027,end+.376,.094*width,h*.71,.026,M.pillar)
    }
    f.box(x,y+step*.74,end,.151*width,.27*step,.56,M.dou)
    for(const a of [-1,1]){
      const v=x+a*.39*arm
      f.box(v,y+step*.74,end,.105*width,.27*step,.56,M.dou)
      if(k+1<count){
        const advance=(tip-foot)/count
        f.box(v,y+step,end+.5*advance,.082*width,h,advance+.31,M.wood)
      }
    }
  }
}

function shutterBay(f,x,span,z,closed){
  const half=span*.381
  const v=z+.071
  const fill=closed?M.screen:f.level===2?M.shadow:M.grille
  f.wall(x-half,15.51,x+half,19.24,v,fill,undefined,
    closed?[.98,.98,.81,.81]:[.69,.69,.47,.47])
  if(f.level<1)return
  for(const side of [-1,1]){
    f.box(x+side*(half+.057),15.29,v,.118,4.04,.213,M.pillar)
    if(closed){
      const a=x+side*half*.148
      f.rod([a,17.17,v],[a,17.17,v+.086],.142,M.bronze,6,.124)
    }
  }
  f.box(x,15.25,v,span-.58,.31,.31,M.pillar)
  f.box(x,19.21,v,span-.76,.16,.29,M.wood)
  if(closed){
    f.box(x,15.51,v+.026,.061,3.7,.095,M.dou)
  }else if(f.level===2)for(let i=0;i<24;i++){
    f.box(x+half*(2*(i+.5)/24-1),15.53,v+.059,.061,3.71,.112,M.pillar)
  }
}

function transom(f,x,span,z){
  // Three stacked panels and a shallow Y brace between the dougong.
  const w=span*.46
  for(let i=0;i<3;i++){
    const y=20.62+i*.617
    f.wall(x-w,y,x+w,y+.62,z+.033,M.ochre,undefined,[.79,.79,.43,.43])
    f.box(x,y,z+.105,w*2,.11,.22,M.wood)
  }
  f.box(x,20.64,z+.18,.139,1.79,.16,M.dou)
  for(const side of [-1,1]){
    f.beam(x,21.02,x+side*.66,20.73,z+.23,.12,.15,M.wood)
    f.box(x+side*.156,21.19,z+.2,.284,.094,.21,M.pillar)
  }
}

function upperHall(f,side){
  const front=!(side%2),z=front?15.32:33.26,x=front?33.26:15.32
  const n=front?11:5,span=2*x/n,ledge=z+3.52
  f.wall(-x,14.73,x,23.35,z,M.ochre,undefined,[.86,.86,.42,.42])
  f.box(0,14.26,z+.85,x*2+6.05,.74,5.74,M.pillar)
  if(f.level< -1)return
  for(const [h,tint] of [[14.7,M.dou],[15.04,M.gold],[20.38,M.pillar],[22.21,M.bronze]]){
    f.box(0,h,z+(h>18?.12:3.29),2*x+(h>18?.52:7.12),.22,.82,tint)
  }
  for(let i=0;i<=n;i++){
    const u=-x+i*span
    if(i<n){
      const mid=u+span*.5
      shutterBay(f,mid,span,z,i>1&&i<n-2)
      if(f.level>0)transom(f,mid,span,z)
    }
    if(f.level<0)continue
    if(f.level===0)f.box(u,14.85,z,.72,6,.59,M.pillar)
    else{
      f.rod([u,14.93,z],[u,20.77,z],.435,M.pillar,8,.384,false)
      f.box(u,20.22,z+.16,1.18,.34,1.12,M.dou)
      f.box(u,20.16,z+.16,.91,.12,.98,M.pillar)
      bracket(f,u,20.48,22.38,z+.2,z+3.43,3.67)
      if(f.level===2)for(const k of [-1,1]){
        f.rod([u+k*.186,20.24,z+.58],[u+k*.973,22.38,z+3.21],.146,M.wood,4,.212,false)
      }
      const reach=front?20.21:37.62
      bracket(f,u,11.96,13.97,reach-1.02,reach,1.84)
    }
  }
  if(f.level>0){
    const half=x+3.37,count=ceil(half*2/3.31)
    for(let i=0;i<=count;i++)f.box((i*2/count-1)*half,14.95,ledge,.14,.93,.14,M.bronze)
    if(f.level>1)for(let i=0;i<count*5;i++){
      f.box(((i+.5)*2/(count*5)-1)*half,14.97,ledge,.056,.74,.069,M.pillar)
    }
    for(const y of [15.36,15.74])f.box(0,y,ledge,half*2,.093,.11,M.bronze)
    f.box(0,20.29,z+.39,x*2+.86,.27,.59,M.dou)
    f.box(0,20.54,z+.38,x*2+1.08,.085,.68,M.pillar)
    f.box(0,22.38,z+3.57,x*2+5.49,.51,.66,M.wood)
    f.box(0,22.72,z+1.82,x*2+4.56,.23,4.21,M.dou)
    for(const side of [-1,1]){
      // At each hip, consoles turn the corner and carry the rising soffit.
      for(let j=0;j<3;j++){
        f.box((x+.38+j*.81)*side,21.88+j*.27,z+2.15+j*.59,
          1.45+j*.37,.34,2.9-j*.42,M.wood)
      }
    }
    f.box(0,22.46,z+3.93,x*2+5.5,.066,.11,M.gold)
  }
  if(front){
    f.box(0,18.74,z+3.92,3.27,4.09,.49,M.bronze)
    for(const k of [-1,1]){
      f.box(1.21*k,20.34,z+1.85,.17,.21,3.82,M.wood)
      f.beam(0,18.86,1.5*k,18.54,z+4.05,.19,.28,M.gold)
      f.beam(1.5*k,18.54,1.68*k,19.08,z+4.05,.38,.27,M.gold)
    }
    f.wall(-1.51,18.86,1.51,22.75,z+4.178,label('gate'))
    f.box(0,22.69,z+3.94,3.57,.26,.86,M.gold)
  }
}

function finial(f,x,y,z,side,r){
  const outline=[[0,0],[0,1.38],[-.2,1.72],[-.68,1.88],[-1.23,1.76],
    [-1.74,1.41],[-1.14,1.56],[-.98,1.27],[-1.13,.89],[-1.46,.53],[-1.9,.24],[-1.94,0]]
  const at=([u,v],d)=>[x+u*r*side,y+v*r,z+r*d]
  for(const t of [-.26,.26]){
    const a=at(outline[0],t),b=at([-.56,.49],t)
    f.quad(M.bronze,a,at([-.56,1.51],t),b,a)
    f.quad(M.bronze,a,b,at(outline.at(-1),t),a)
  }
  for(let i=1;i<outline.length;i++){
    const a=outline[i-1],b=outline[i]
    f.quad(M.dou,at(a,-.26),at(b,-.26),at(b,.26),at(a,.26))
    for(const t of [-.26,.26]){
      const c=at([-.56,i>6?.49:1.51],t)
      f.quad(M.bronze,c,at(a,t),at(b,t),c)
      if(i===7)f.quad(M.bronze,c,at([-.56,1.51],t),at(a,t),c)
    }
  }
}

// Cap tiles run straight down the slope, ending at the hip instead of
// fanning toward a single point. Each has a shallow ridge and two flanks.
function tileRuns(f,front,edge,ridge,span,base,n){
  const runs=front?216:112
  for(let i=0;i<runs;i++){
    const x=((i+.5)*2/runs-1)*edge
    const start=Math.max(.012,(abs(x)+.11-ridge)/(edge-ridge))
    const point=(t,dx)=>{
      const along=x/(ridge+t*(edge-ridge))
      return [x+dx,profile(front,along,t)+(dx?.013:.093),base+(span-base)*t]
    }
    for(let j=0;j<n;j++){
      const a=Math.max(start,j/n),b=(j+1)/n
      if(a>=b)continue
      const head=point(a,0),foot=point(b,0)
      for(const k of [-1,1]){
        f.quad(M.barrel,head,foot,point(b,k*.103),point(a,k*.103))
      }
    }
  }
}

function tiledRoof(f,side){
  const front=!(side%2),edge=front?eave.x:eave.z,ridge=front?eave.ridge:0
  const span=front?eave.z:eave.x,base=front?0:eave.ridge
  const level=f.level,count=level===2?20:level===1?12:level===0?8:4,n=level>=1?6:level===0?4:2
  const point=(u,t,drop=0)=>[
    u*(ridge+(edge-ridge)*t),profile(front,u,t)-drop,base+(span-base)*t
  ]
  if(level===2)tileRuns(f,front,edge,ridge,span,base,n)
  for(let i=0;i<count;i++){
    const u=2*i/count-1,v=2*(i+1)/count-1
    for(let j=0;j<n;j++){
      const a=j/n,b=(j+1)/n
      const p=point(u,b),q=point(v,b),r=point(v,a),s=point(u,a)
      f.quad(M.hip,p,q,r,s,[p[0]/2.64,b*7,q[0]/2.64,b*7,r[0]/2.64,a*7,s[0]/2.64,a*7])
      if(level>=0&&j>=n-2)f.quad(M.wood,point(u,a,.52),point(v,a,.52),point(v,b,.52),point(u,b,.52))
      if(!i&&level>=-1)f.rod(s,p,.29,M.dou,6,.29,false)
    }
    if(level>=1){
      const cornice=t=>point(t,.958,.516)
      const bearer=t=>[t*(edge-.61),22.79,span-.96]
      f.quad(M.dou,bearer(u),bearer(v),cornice(v),cornice(u),undefined,[.43,.43,.88,.88])
      f.quad(M.wood,point(u,1,.53),point(v,1,.53),point(v,1,.36),point(u,1,.36))
    }
    const fascia=level>=1?.36:.53
    f.quad(M.dou,point(u,1,fascia),point(v,1,fascia),point(v,1),point(u,1))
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
  for(const {span,end,side,landing,banners} of s.wings){
    const u=(end+39)*side/2
    const lintel=side*(landing+36.06)*.5
    f.box(u-1.47*side,6.25,-.8,span+2.94,2.85,13.61,M.adobe)
    f.box(u-1.47*side,8.85,-.8,span+2.94,.28,13.84,M.sandstone)
    f.box(lintel,6.25,-9.64,landing-36.06,2.85,4.08,M.adobe)
    f.box(lintel,8.85,-9.64,landing-36.06,.28,4.21,M.sandstone)
    if(level>=0)for(const x of banners)banner(f,x)
    const n=ceil(span/2.64)
    if(level>=-1)for(let i=0;i<n;i++){
      const x=side*(39+span*(i+.5)/n)
      f.box(x,9.13,5.53,1.63,.93,.84,M.ochre)
      if(level>0)f.box(x,10.06,5.53,1.75,.12,.98,M.sandstone)
    }
    if(level>=0){
      const a=side*53.75
      f.wall(a+4,6.58,a-4,8.23,-11.69,label('museum'))
      f.box(a,6.19,-10.75,10.8,.34,2.74,M.bronze)
      f.box(a,6.11,-11.74,9.8,.085,.17,M.warm)
      portal(f,a,side)
      f.box(u,-.53,-.8,span,.53,13.6,M.museum)
      f.box(side*(39+landing)*.5,-.53,-9.64,landing-39,.53,4.08,M.museum)
    }
  }
  f.box(0,10.85,0,71.47,1.15,39.1,M.ochre)
  f.box(0,12,0,73.8,1.54,38.9,M.darkClay)
  f.box(0,13.15,0,74.9,1.34,39.97,M.darkClay)
  if(level>=-1){
    f.box(0,13.97,0,75.27,.19,40.32,M.dou)
    f.box(0,14.16,0,75.58,.23,40.57,M.pillar)
    f.box(0,14.39,0,75.17,.087,40.11,M.bronze)
  }
  if(level>0)for(const side of [-1,1]){
    for(let i=-11;i<=11;i++)f.box(i*3.02,13.52,20.12*side,1.47,.24,.39,M.wood)
  }
  f.box(0,22.32,0,68.4,1.08,32.7,M.wood)
  f.box(0,eave.crest-.72,0,31.7,.72,.72,M.bronze)
  for(const k of [-1,1]){
    finial(f,15.85*k,eave.crest-.44,0,k,1.39)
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
    if(level>0)for(const {u,v,h,track} of s.fixtures){
      if(track)continue
      f.box(u,h-.034,v,.85,.047,.27,M.bronze)
      f.box(u,h+.012,v,.71,.011,.137,M.warm)
    }
  }
}

function banner(f,x){
  const z=-5.51
  f.rod([x,9.13,z],[x,16.28,z],.067,M.bronze,5,.048,false)
  if(f.level<1)return
  f.rod([x,16.28,z],[x,16.42,z],.093,M.gold,5,.014,false)
  const edge=(u,v)=>[x-u*1.38,15.99-v*(1.93-.69*u)-.21*u,z+.28*u*sin(x+5*u)]
  for(let j=0;j<4;j++){
    const a=j*.25,b=a+.25
    f.quad(M.rust,edge(a,1),edge(b,1),edge(b,0),edge(a,0),[a,0,b,1])
    f.quad(M.gilded,edge(a,0),edge(b,0),edge(b,-.08),edge(a,-.08))
    f.quad(M.gilded,edge(a,1.08),edge(b,1.08),edge(b,1),edge(a,1))
  }
}

function portal(f,x,side){
  if(f.level===0)f.box(x,3.98,-10,8.53,2.25,.31,M.glass)
  else for(let i=-3;i<=3;i++)f.box(x+1.055*i,3.98,-10,.08,2.25,.163,M.bronze)
  f.box(x,3.66,-10,8.53,.33,.59,M.bronze)
  f.box(x,3.53,-10.16,6.07,.12,.32,M.warm)
  for(const k of [-1,1]){
    if(f.level===0)f.box(x+3.39*k,0,-10,1.66,3.71,.32,M.glass)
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
    for(const a of [-1,1])f.wall(x+2*a,3.35,x-2*a,4.11,18.37*a,label(x?'cross':'passage'))
  }
  if(f.level<1)return
  for(const {u,v,h,track} of s.fixtures){
    if(!track)continue
    f.box(u,h+.08,v,8.3,.25,.42,M.iron)
    f.box(u,h,v,7.6,.11,.14,M.warm)
    f.box(u,h+.31,v,.071,10.54-h,.076,M.iron)
  }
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
