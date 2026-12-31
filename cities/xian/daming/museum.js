import {M,label} from './finishes.js'

const {ceil,sin,cos}=Math
const sides=[-1,1]

function banner(f,x){
  const z=-5.51
  f.rod([x,8.55,z],[x,16.07,z],f.level===2?.063:.092,M.iron,6,f.level===2?.052:.086,false)
  if(f.level<1)return
  f.rod([x,16.07,z],[x,16.21,z],.093,M.gold,5,.014,false)
  const edge=(u,v)=>[x-u*1.42,15.8-v*(1.81-1.29*u)-.32*u,z+.29*u*sin(x+5*u)]
  for(let j=0;j<5;j++){
    const a=j*.2,b=a+.2
    for(const [l,r,m] of [[0,.14,M.stripe],[.14,.85,M.flag],[.85,1,M.stripe]]){
      f.quad(m,edge(a,r),edge(b,r),edge(b,l),edge(a,l),[a,0,b,1])
    }
  }
}

function portal(f,{side,end,elbow}){
  // The service doors are flush with the short return at the head
  // of the wall ramp. Visitors enter through the far end of the wing.
  const x=13.06*side
  f.wall(x-1.17,0,x+1.17,2.58,elbow+.02,M.dou)
  f.wall(x-1.09,0,x+1.09,2.41,elbow+.032,M.door)
  f.box(x,0,elbow+.06,.038,2.41,.071,M.bronze)
  for(const k of sides)f.rod([x+.16*k,1.22,elbow+.03],[x+.16*k,1.22,elbow+.15],.107,M.patina,6)
  f.box(0,5.14,end-.32,8.75,.28,1.59,M.iron)
  f.box(0,5.11,end+.27,7.59,.07,.18,M.warm)
  f.wall(-3.46,5.57,3.46,7.11,end+.035,label('museum'))
  f.box(0,3.48,end-.81,7.98,.24,.34,M.steel)
  for(const k of sides){
    for(const u of [2.43,3.89])f.box(k*u,0,end-.77,.15,5.19,.23,M.bronze)
    f.box(k*3.21,0,end-.77,1.59,.24,.23,M.iron)
    f.box(k*3.21,1.18,end-.77,1.59,.085,.23,M.gold)
    if(f.level===0)f.box(k*3.21,.24,end-.78,1.47,3.24,.08,M.glass)
  }
  if(f.level===0)f.box(0,3.68,end-.78,7.95,1.46,.08,M.glass)
  else for(let i=-1;i<=1;i++)f.box(1.21*i,3.69,end-.77,.075,1.46,.15,M.bronze)
}

function walls(batch,s,f){
  for(const {u,v,w,d,base,high,finish} of s.parts){
    const bottom=base===0?-.71:base
    f.box(u,bottom,v,w,high-bottom,d,M[finish])
    if(f.level>=1&&finish==='museum'){
      for(const k of sides)f.box(u,base+.217,v+k*d*.5,w,.067,.062,M.steel)
    }
  }
  for(const wing of s.wings){
    const {side,end,banners}=wing
    const u=side*(end+40)*.5,n=ceil((end-39)/2.56)
    f.box(u,-.71,-.46,end-40,.71,13.01,M.museum)
    if(f.level< -1)continue
    f.box(u,8.55,5.53,end-40,.34,.87,M.ochre)
    for(let i=0;i<n;i++){
      const x=side*(39+(end-39)*(i+.5)/n)
      f.box(x,8.89,5.53,1.67,.56,.87,M.ochre)
      f.box(x,9.45,5.53,1.06,.21,.87,M.ochre)
      if(f.level>0)f.box(x,9.66,5.53,1.13,.066,.93,M.sandstone)
    }
    if(f.level<0)continue
    for(const x of banners)banner(f,x)
    portal(batch.facade(s,side<0?1:3),wing)
    if(f.level<1)continue
    for(let x=44;x<end-2;x+=6.67){
      f.box(side*x,.21,4.76,.14,7.58,.27,M.steel)
      f.box(side*x,.21,-5.31,.14,7.58,.27,M.steel)
    }
  }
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

// Narrow foundation pits follow the post lines. Most plinths are lost.
// The remaining collars, charcoal and sockets sit on the old threshold,
// about two metres south of the east-west centre line.
function passage(f,x){
  const partial=x>0
  const edge=partial?x:x+4.66
  f.floor(x-4.66,-11.7,edge,11.84,.057,M.loess)
  for(const sign of sides){
    const z=2+6*sign
    f.quad(M.soil,[x-4.51,.066,z],[edge,.066,z],[edge,.51,2],[x-4.51,.51,2])
  }
  f.box((x-4.51+edge)/2,.438,2,edge-x+4.51,.091,.33,M.clay)
  if(f.level<1)return
  if(!partial){
    f.box(x,.521,2,2.8,.018,.245,x< -20?M.soil:M.shadow)
    if(x!==-12.3)for(const k of sides){
      f.box(x+k*1.94,.47,2,1.08,.56,.39,M.ash)
      f.box(x+k*1.53,1.011,2,.15,.034,.15,M.shadow)
    }
  }
  for(const k of sides){
    if(partial&&k>0)continue
    for(let j=0;j<18;j++){
      const u=x+4.21*k,z=-10.86+1.27*j+.06*sin(x+j)
      const y=.082+.44*Math.max(0,1-Math.abs(z-2)/6)
      const stone=!partial&&(j===6&&k<0||j===13&&k>0&&x===0)
      if(stone){
        f.box(u,y,z,.76,.22,.86,M.ash)
        f.box(u,y+.22,z,.21,.012,.21,M.shadow)
      }else{
        f.floor(u-.36,z-.44,u+.36,z+.44,y,M.clay)
        f.floor(u-.27,z-.31,u+.27,z+.31,y+.012,M.patina)
      }
    }
  }
}

function site(f,s){
  f.floor(-34.7,16.72,34.7,-16.72,10.845,M.shadow)
  f.floor(-36.5,-13.21,35.77,13.21,.044,M.soil)
  for(const pier of s.piers)erodedPier(f,pier)
  for(const u of [-24.6,-12.3,0,12.3])passage(f,u)
  f.box(-61,.042,-2.38,40,.36,5.65,M.soil)
  if(f.level<1)return
  // Remnant facing at the south-west junction of the wall and pier.
  for(let i=0;i<11;i++)for(let j=0;j<(i<7?3:1);j++){
    f.box(-36.44+i*.43,.055+j*.104,11.92-.083*j,.424,.101,.79,j===2?M.brick:M.ash)
  }
  for(let i=0;i<48;i++){
    const u=-78+i*.75
    f.box(u,.054,.63+.14*cos(i),.62,.17+.13*sin(i*.42),.81,M.brick)
    f.box(u,.32,-2.97+sin(i*.37),.68,.16+.08*cos(i*.84),.54,M.loess)
  }
  f.box(8.07,.21,5.68,.44,.34,6.39,M.plaster)
  f.box(8.29,.16,5.68,.038,.091,6.39,M.rust)
  for(const {x} of s.doors){
    for(const side of sides){
      const y=side>0?5.25:6.42
      f.wall(x+2*side,y,x-2*side,y+.82,16.65*side,label(x?'cross':'passage'))
    }
  }
  for(const {u,v,h,track} of s.fixtures){
    if(!track)continue
    if(track==='wing'){
      f.box(u,h+.04,v,.23,.3,10.33,M.iron)
      f.box(u,h,v,.11,.041,9.47,M.warm)
      continue
    }
    f.box(u,h+.08,v,8.3,.25,.42,M.iron)
    f.box(u,h,v,7.6,.11,.14,M.warm)
    f.box(u,h+.31,v,.071,10.54-h,.076,M.iron)
  }
  for(let i=-5;i<=5;i++){
    const x=i*6.43
    f.box(x,10.52,0,.39,.31,33.36,M.iron)
    f.box(x,9.26,0,.36,.14,33.36,M.steel)
    for(let j=-8;j<8;j++){
      f.rod([x,j%2?10.54:9.36,j*2.08],[x,j%2?9.36:10.54,(j+1)*2.08],.081,M.steel,4,.081,false)
    }
  }
}

function cases(f,s){
  for(const [i,[x,z,h]] of s.cases.entries()){
    f.box(x,h,z,4.4,.88,1.2,M.wood)
    f.box(x,h+.88,z,4.46,.14,1.24,M.highlight)
    for(let j=-1;j<=1;j++){
      const u=x+j*1.18
      if(i%2)f.rod([u,h+1.29,z+.17],[u,h+1.29,z-.17],.267,M.tile,12)
      else{
        f.box(u,h+1.02,z,.81,.16,.55,M.sandstone)
        f.box(u,h+1.18,z,.51,.29,.32,M.clay)
      }
    }
    f.box(x,h+1.63,z,4.42,.08,1.2,M.bronze)
    f.box(x,h+1.59,z,4.2,.053,.17,M.warm)
    for(const a of sides){
      for(const b of sides)f.box(x+a*2.14,h+1.02,z+b*.55,.048,.67,.048,M.bronze)
      f.wall(x-a*.79,h+.34,x+a*.79,h+.69,z+a*.61,label(i%2?'end':'exhibit'))
    }
  }
}

export function museum(batch,s,f){
  walls(batch,s,f)
  if(f.level>=0)site(f,s)
  if(f.level>0)cases(f,s)
}
