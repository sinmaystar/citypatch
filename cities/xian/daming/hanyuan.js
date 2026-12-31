import {conservation} from './conservation-plan.js'

const sides=[-1,1]
const {sin,cos}=Math

function imperialWay(p){
  // The Imperial Way reaches the north ticket line before the service
  // road. The three bridge approaches beyond it remain on the road layer.
  // The north view shows a broad ochre strip between two fields of
  // exposed aggregate. Its distance is estimated from the paving seams.
  for(const [near,far,finish] of [[2454.5,2559,'sand'],[2559,2578,'band'],
    [2578,2680.5,'weathered'],[2680.5,2793.5,'sand'],[2793.5,2906.5,'sand']]){
    p.pave(1517,-(near+far)/2,274,far-near,finish)
  }
  for(const side of sides){
    // Approach the east bridge from outside the kite flyer's stance.
    const bridge=1517+side*19,outer=1517+side*83
    p.visitors([bridge+(side>0?5:0),-2491],[bridge,-2885],15,7,22)
    p.visitors([outer,-2491],[outer,-2885],15,7,22)
    for(let i=0;i<15;i++){
      const a=1517+136*side,b=-2470-i*30
      p.object('lamp',a,b,.32,.32,5.5)
      for(let j=0;j<4;j++){
        const v=b-7*j
        for(const u of [145,156])p.tree(1517+u*side+sin(j),v,9+2*cos(v),'ginkgo')
      }
      if(i%2===0)p.object('bench',a-5*side,b-5,3.12,.74,.94,{angle:side*Math.PI/2})
    }
    p.object('sign',1517.36+side*17.4,-2899,.61,.31,1.88,{inscription:'entry'})
  }
  p.object('register',1517.13,-2875,6.18,1.66,.733)
  p.plot({x:1517,z:-2932,angle:0},164,81)
  const z=-2900.7
  for(const [a,b] of [[1495,1497.5],[1500.5,1516.32],[1519.68,1534.5],[1537.5,1539]]){
    const y=p.data.land(a,z)+.12
    p.rail(a,z,b,z,y,'folding',p.data.land(b,z)+.12-y)
  }
  for(const side of sides){
    for(const u of [4.83,8.47,14.04]){
      p.object('stanchion',1517.36+u*side,z+.4,.54,.45,1.8)
    }
    for(let i=0;i<87;i++){
      const u=1517+side*(20.77+i*1.18)
      p.tree(u,z+.31*sin(i),1.19+.13*sin(i*1.4),'shrub',p.data.land(u,z)+.11)
    }
    for(const d of [4.88,8.34,9.42,12.38,13.64,14.96,20.03]){
      const u=1517+side*d
      p.tree(u,z+1.07,1.09+.18*cos(d*3),'shrub',p.data.land(u,z)+.11)
    }
  }
  p.pave(1517,-2896.75,274,19.5,'sand')
  p.pave(1517,-2921.4,65,16,'sand')
  p.pave(1517,-2963.5,65,20,'stone')
  p.object('camera',1536.3,-2993,.19,.19,6.35,{angle:Math.PI})
  p.object('marker',1523.94,-3021,3.02,.88,1.07,{inscription:'hanyuan'})
}

// Pillar positions on the modern platform. The square stone pads are
// slightly raised and sit close enough to the paving to step across.
function terrace(p,x,z,w,d,y,h,bays,rows){
  const pads=[]
  const top=p.slab(x,z,w,d,y,h,'brick',{pads})
  for(let i=0;i<=bays;i++)for(let j=0;j<=rows;j++){
    const u=(top.w-5)*(2*i/bays-1),v=(top.d-4.7)*(2*j/rows-1)
    pads.push([u,v])
    const pad=p.block(top,u,v,1.53,1.53,.126)
    pad.platform=true
    p.plot({x:x+u,z:z+v,angle:0},1.53,1.53,()=>y+.126)
  }
}

// The survey distinguishes the two stone ramps from the last six to
// seven metres of steps. Each handrail breaks at the same change of grade.
function dragonTail(p,x,side,middle,lower){
  const bend=side<0?-3088.125:-3087.25,foot=-3054.5,end=-3094.7
  const y=p.data.land(x,foot)+.13
  const ramp=p.flight(x,foot,bend,7.9,y,middle,'incline')
  ramp.masonry=true
  p.flight(x,bend,end,7.9,middle,lower)
  for(const k of sides){
    const u=x+k*3.91
    p.rail(u,foot,u,bend,y,'stone',middle-y)
    p.rail(u,bend,u,end,middle,'stone',lower-middle)
  }
}

// At the side of the forecourt the grass rises to cover the lowest
// courses of the wall. Leave the stone ramp free on the inner edge.
function bank(p,x,side){
  const height=(u,v)=>{
    const a=Math.abs(u-x)
    const rise=(left,right)=>Math.max(0,Math.min(1,left,right))
    const width=rise((a-61)/15,(118.5-a)/17.5)
    const depth=rise((-v-3025)/40,(3110+v)/25)
    return p.data.land(u,v)+.14+3.5*width*depth
  }
  p.bank(x+side*89.75,-3067.5,57.5,85,height,2.5)
  if(side<0)return
  // Ground positions projected back from the oblique view. The hedge
  // runs beside the near path and breaks at the turn by the east wing.
  p.pave(1637.06,-3023.5,3.52,49,'stone',.14,.116)
  for(let i=0;i<26;i++){
    const v=-3002.4-i*1.22,u=1634.85-.117*(v+3023.5)
    p.tree(u,v,1.11+.071*sin(i),'shrub',height(u,v))
  }
  for(const [u,v] of [[1618.12,-3029.01],[1625.05,-3029.36],[1619.77,-3037.89]]){
    p.object('bollard',u,v,.18,.18,.64,{y:height(u,v)})
  }
  p.object('camera',1620.63,-3084.1,.19,.19,6.35,{y:height(1620.63,-3084.1)})
}

function wing(p,x,side,lower){
  const u=x+side*77.3,y=lower+3.77
  // Three abutting footprints connect the forward bastion to the
  // turning platform and the narrower bridge back to the third terrace.
  p.slab(x+side*81.25,-3078.925,36.9,26.85,lower,11.8)
  p.slab(x+side*75,-3098.675,24.4,12.65,lower,11.8)
  p.slab(x+side*74.1,-3109,26.2,8,lower,11.8)
  terrace(p,u,-3076.24,20.6,16,y,3.77,4,3)
  p.flight(u,-3091.25,-3084.24,5.7,lower,y)
  for(const k of sides){
    p.rail(u+k*10.18,-3068.36,u+k*10.18,-3084.13,y)
    p.rail(u+k*10.18,-3084.13,u+k*2.94,-3084.13,y)
    p.rail(u+k*2.86,-3091.25,u+k*2.86,-3084.24,lower,'stone',y-lower)
  }
  p.rail(u-10.18,-3068.36,u+10.18,-3068.36,y)
  const edge=(a,z,b,v)=>p.rail(x+a*side,z,x+b*side,v,lower)
  edge(63,-3065.7,99.5,-3065.7)
  edge(99.5,-3065.7,99.5,-3092.19)
  edge(99.5,-3092.19,87,-3092.19)
  edge(87,-3092.19,87,-3112.8)
  edge(87,-3112.8,60.8,-3112.8)
  edge(63,-3065.7,63,-3105.1)
  edge(63,-3105.1,60.8,-3105.1)
}

function rear(p,x,y,base){
  const foot=-3159.41,top=-3144.75
  p.flight(x,foot,top,6.6,base,y)
  for(const k of sides)p.rail(x+k*3.2,foot,x+k*3.2,top,base,'stone',y-base)
}

export function hanyuan(p){
  imperialWay(p)
  const landing=conservation(p)
  // Local level datum at the surveyed main podium. The three retaining
  // faces and the raised upper pad follow the two views in the photo diary.
  const x=1516.25,zero=p.data.land(x,-3123),low=zero+2.52,middle=zero+5.85
  const lower=zero+9.25,y=zero+11.58
  p.plot({x,z:-3031,angle:0},213,198)
  p.pave(x,-3022.25,140,97.5,'stone')
  p.pave(x,-3083,128,24,'stone')
  p.slab(x,-3082.85,104,23.7,low,4.8)
  p.slab(x,-3088.8,104,11.8,middle,middle-low)
  p.slab(x,-3119.78,122,50.16,lower,11.8)
  terrace(p,x,-3122.75,80,44,y,y-lower,11,4)
  p.flight(x,-3096.5,-3100.75,12,lower,y)
  p.visitors([x-34,-3095.57],[x-8,-3095.57])
  p.visitors([x-36,-3104],[x+36,-3104])
  p.visitors([x-36,-3141],[x+36,-3141])
  for(const side of sides){
    const u=x+side*56.5,v=side<0?1498.875:1531.75
    dragonTail(p,u,side,middle,lower)
    rear(p,v,y,landing+.021)
    wing(p,x,side,lower)
    bank(p,x,side)
    const a=x+side*46
    for(const [start,end,from,to] of [[-3063,-3071,p.data.land(a,-3063)+.12,low],
      [-3076.3,-3082.9,low,middle],[-3089.5,-3094.7,middle,lower]]){
      p.flight(a,start,end,7.8,from,to)
      for(const k of sides)p.rail(a+k*3.9,start,a+k*3.9,end,from,'stone',to-from)
    }
    p.rail(x+side*39.82,-3101,x+side*39.82,-3144.6,y)
    p.rail(x+side*39.82,-3101,x+side*6.25,-3101,y)
    p.rail(x+side*39.82,-3144.6,v+side*3.3,-3144.6,y)
    p.rail(u+side*4,-3094.83,x+side*60.8,-3105.1,lower)
    p.rail(x+side*60.8,-3112.9,x+side*60.8,-3144.6,lower)
    p.rail(x+side*39.94,-3144.6,x+side*60.8,-3144.6,lower)
    p.rail(x+side*51.91,-3094.8,x+side*50,-3094.8,lower)
    p.rail(x+side*42,-3094.8,x+side*6.2,-3094.8,lower)
    p.object('sign',u+side*6,-3048,2.65,.28,2.36,{inscription:'hanyuan'})
    p.visitors([u,-2980],[u,-3051],11)
    for(let i=0;i<21;i++){
      const v=-2979-i*8,a=x+side*(105+sin(i)*6)
      if(i<5||i>14)p.tree(a,v,9+cos(i)*1.66,i%3?'plane':'pine',p.surface(a,v,Infinity,p.data.land(a,v)))
      if(i<6)p.tree(x+side*76,v,1.1,'shrub')
      if(i>11&&i<20){
        const t=x+side*(93+4*cos(i))
        p.tree(t,v-41,11.1+3.52*sin(i),'scholar',p.surface(t,v-41,Infinity,p.data.land(t,v-41)))
      }
      if(i<10)p.tree(x+side*(24+4*i),-3157.44+sin(i)*.73,11.8+2.78*cos(i),'pine',landing)
    }
  }
  p.rail(1502.175,-3144.6,1528.45,-3144.6,y)
}
