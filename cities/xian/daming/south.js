import {museum} from './museum-plan.js'
import {eave,hall,podium,profile,roofHeight,tail} from './roof.js'

const sides=[-1,1]

const {sin,cos}=Math

// The protected cycleway crosses the station plaza. The path closer to
// the podium has no cycle fencing. Keep the two surveyed foot junctions,
// both station promenades and the axial walk open across the track.
function cycleway(p){
  const west=1397,east=1665,center=(west+east)/2
  const slope=-3.25/(1679.375-1392.5),bearing=Math.atan(slope)
  const line=x=>-2360.5+slope*(x-1392.5)
  const y=(x,z)=>p.data.land(x,z)+.205
  const length=Math.hypot(east-west,line(east)-line(west))
  p.pave(center,line(center)-16.22,length,24,'sand',.164,bearing)
  p.pave(center,line(center),length,8.58,'asphalt',.205,bearing)
  for(const side of sides){
    for(const [a,b] of [[west,1491.5],[1494.7,1515.46],[1518,1521.12],
      [1523.83,1533.5],[1536,1545],[1548,east]]){
      for(let u=a;u<b;u+=26){
        const v=Math.min(u+26,b),l=line(u)+4.18*side,r=line(v)+4.18*side
        p.rail(u,l,v,r,y(u,l),'gilded',y(v,r)-y(u,l))
      }
    }
    const at=x=>[x,line(x)+1.73*side]
    p.paths.push({from:at(west),to:at(east),spacing:26,kind:'delivery',open:5,close:24,height:y})
  }
}

export function forecourt(p){
  const x=1522.375,z=-2421.5,y=p.data.land(x,z)+.37
  const {w,d,h,leaf}=podium,bay=12.2
  const s=p.site('gate',x,z,2*w,2*d,{angle:.00415,y,piers:[],cases:[],wings:[],doors:[],bays:[]})
  p.gate=s
  s.fixtures=[]
  function uplight(u,v){
    const [a,b]=p.point(s,u,v)
    s.fixtures.push({u,v,h:p.surface(a,b,Infinity,p.data.land(a,b)+.124)+.012-y})
  }
  p.plot(s,217,43)
  p.plot(s,2*w,2*d,()=>y)
  p.roof(s,0,0,72.9,2*(leaf-.55),14.07,10.85)
  p.block(s,0,0,hall.deckX*2,hall.deckZ*2,14.81,14.07)
  p.block(s,0,0,hall.w*2+.74,hall.d*2+.74,23.27,14.81)
  // Heights follow the smooth roof. Ray tests use concentric prisms
  // to keep the sky open above the eaves on an oblique approach.
  const surface=roofHeight(s)
  for(let i=0;i<7;i++){
    const t=1-i/7,u=eave.ridge+(eave.x-eave.ridge)*t
    const shell=p.block(s,0,0,2*u,2*eave.z*t,profile(true,0,t-1/14)+.32,22.89)
    shell.roofY=surface
  }
  p.block(s,0,0,eave.ridge*2,.92,eave.crest,22.89).roofY=surface
  for(let i=-2;i<=2;i++){
    const u=i*bay,l=u-4.15,r=u+4.15
    s.bays.push([i===-2?-w:s.doors.at(-1).r,l])
    s.doors.push({x:u,l,r})
    if(i===2)s.bays.push([r,w])
    for(const k of sides){
      p.block(s,u,k*(leaf-.275),r-l,.55,10.85)
      p.block(s,u,k*(leaf+.76),r-l,1.52,10.85,8.18)
    }
  }
  for(const k of sides){
    const width=-tail.at(-1)[0]
    p.block(s,k*(eave.ridge-width*.5),0,width,.78,38.45,35.6).roofY=surface
    // Smooth the change from the plaza grade to the level thresholds.
    const height=(u,v)=>{
      const distance=k*((v-z)*cos(s.angle)-(u-x)*sin(s.angle))
      return y+(p.data.land(u,v)+.163-y)*(distance-d)/(30-d)
    }
    const strip=(l,r,finish)=>{
      const [a,b]=p.point(s,(l+r)*.5,(d+30)*.5*k)
      const apron=p.site('paving',a,b,r-l,30-d,{angle:s.angle,finish,height})
      p.plot(apron,r-l,30-d,height)
    }
    if(k>0){
      for(const {l,r} of s.doors)strip(l,r,'cap')
      for(const [l,r] of s.bays)strip(l,r,'sand')
    }else strip(-w,w,'sand')
  }
  for(const [l,r] of s.bays){
    for(const k of sides){
      p.block(s,(l+r)/2,k*(d+leaf-.55)/2,r-l,d-leaf+.55,h)
      uplight((l+r)/2,k*23.08)
    }
  }
  museum(p,s,uplight)
  for(const [x0,x1,z,h] of [[977,1066,-2420,6.3],[1093,1368,-2419.2,6.8],
    [1669,1938,-2420.3,6.76],[1962,2135,-2422,6.5]]){
    for(let a=x0;a<x1;a+=80){
      const b=Math.min(x1,a+80)
      p.object('rampart',(a+b)/2,z,b-a,11,h,{h})
    }
  }
  p.pave(1517,-2398,293,25,'sand')
  cycleway(p)
  p.pave(1517,-2432.5,293,44,'sand')
  for(const side of sides){
    const a=1520+side*129
    p.pave(a,-2413,35,16,'sand',.137)
    p.visitors([1522+side*13,-2396],[a,-2396],6.4,7,22)
    p.visitors([a,-2397],[a,-2468],6.8)
    p.visitors([a,-2450],[1522+side*22,-2450],7.7)
    p.object('sign',a+side*4,-2417,3.6,.38,2.7,{inscription:'park'})
    p.object('sign',1522+side*110,-2437,4.25,.3,2.4,{inscription:'museum',angle:Math.PI})
  }
  for(const [offset,b,h] of [[81,-2481,15.18],[63,-2467,8.94],[58,-2466,7.18],
    [-11,-2459,8.37],[-16,-2460,9.11],[-20,-2461,8.35],[-43,-2462,6.53],[-52,-2467,6.42]]){
    const a=x+offset
    p.tree(a,b,h,'scholar',p.data.land(a,b)+.12)
    p.site('grate',a,b,2.8,2.8)
  }

  // The Imperial Way reaches the north ticket line before the service
  // road. The three bridge approaches beyond it remain on the road layer.
  for(let i=0;i<4;i++)p.pave(1517,-2511-113*i,274,113,'sand')
  for(const side of sides){
    for(const x of [1517+side*19,1517+side*83])p.visitors([x,-2491],[x,-2885],15,7,22)
    for(let i=0;i<15;i++){
      const a=1517+136*side,b=-2470-i*30
      p.object('lamp',a,b,.32,.32,5.5)
      for(let j=0;j<4;j++){
        const v=b-7*j
        for(const u of [145,156])p.tree(1517+u*side+sin(j),v,9+2*cos(v),'ginkgo')
      }
      if(i%2===0)p.object('bench',a-5*side,b-5,3.12,.74,.94,{angle:side*Math.PI/2})
    }
    p.object('sign',1517+side*35,-2899,3.1,.31,2.45,{inscription:'entry'})
  }
  p.object('marker',1517.5,-2875,10,1.66,1.07,{inscription:'hanyuan'})
  p.plot({x:1517,z:-2932,angle:0},164,81)
  for(const [a,b] of [[1485,1496.5],[1501.5,1515.5],[1520.5,1533.5],[1538.5,1549]]){
    const z=-2900.7,y=p.data.land(a,z)+.12
    p.rail(a,z,b,z,y,'folding',p.data.land(b,z)+.12-y)
  }
  for(const side of sides){
    const z=-2900.84
    for(let i=0;i<75;i++){
      const u=1517+side*(36.91+i*1.18)
      p.tree(u,z+.31*sin(i),1.36+.17*sin(i*1.4),'shrub',p.data.land(u,z)+.11)
    }
    for(const d of [7,10,24,26,28,31]){
      const u=1517+side*d
      p.tree(u,z+1.07,1.31+.22*cos(d*3),'shrub',p.data.land(u,z)+.11)
    }
  }
  p.pave(1517,-2896.75,274,19.5,'sand')
  p.pave(1517,-2921.4,65,16,'sand')
  p.pave(1517,-2963.5,65,20,'stone')
}

export function hanyuan(p){
  const x=1516.25,y=p.data.land(x,-3123)+9.06,lower=y-2.28
  p.plot({x,z:-3031,angle:0},213,198)
  p.pave(x,-3022.25,140,97.5,'stone')
  p.pave(x,-3083,128,24,'stone')
  p.slab(x,-3082.85,104,23.7,y-7.4,3.8)
  p.slab(x,-3088.8,104,11.8,y-4.89,2.51)
  p.slab(x,-3119.78,122,50.16,lower,8.8)
  p.slab(x,-3122.75,80,44,y,2.28,'brick',{bases:[11,4]})
  p.flight(x,-3096.5,-3100.75,12,lower,y)
  p.visitors([x-34,-3095.57],[x-8,-3095.57])
  p.visitors([x-36,-3104],[x+36,-3104])
  p.visitors([x-36,-3141],[x+36,-3141])
  for(const side of sides){
    const u=x+side*56.5,v=x+side*16.5
    const foot=p.data.land(u,-3054.5)+.13,rear=p.data.land(v,-3158.62)+.1
    p.flight(u,-3054.5,-3094.7,7.9,foot,lower)
    p.flight(v,-3158.62,-3144.75,6.6,rear,y)
    for(const a of sides){
      p.rail(u+a*3.91,-3054.5,u+a*3.91,-3094.7,foot,'stone',lower-foot)
      p.rail(v+a*3.2,-3158.62,v+a*3.2,-3144.75,rear,'stone',y-rear)
    }
    const a=x+side*46
    for(const [start,end,from,to] of [[-3063,-3071,p.data.land(a,-3063)+.12,y-7.4],
      [-3076.3,-3082.9,y-7.4,y-4.89],[-3089.5,-3094.7,y-4.89,lower]]){
      p.flight(a,start,end,7.8,from,to)
      for(const k of sides)p.rail(a+k*3.9,start,a+k*3.9,end,from,'stone',to-from)
    }
    p.slab(x+side*78.4,-3079.2,31.2,24.6,lower,8.7)
    p.slab(x+side*75,-3099,24.4,15.1,lower,8.7)
    p.slab(x+side*62,-3109,16,8,lower+.01,8.7)
    p.slab(x+side*77.3,-3077.4,20.6,16,y+1.2,3.48,'brick',{bases:[4,3]})
    const wing=x+side*77.3
    p.flight(wing,-3091.25,-3085.4,5.7,lower,y+1.2)
    for(const k of sides){
      p.rail(wing+k*10.18,-3069.51,wing+k*10.18,-3085.31,y+1.2)
      p.rail(wing+k*10.18,-3085.31,wing+k*2.94,-3085.31,y+1.2)
    }
    p.rail(wing-10.18,-3069.51,wing+10.18,-3069.51,y+1.2)
    p.rail(x+side*39.82,-3101,x+side*39.82,-3144.6,y)
    p.rail(x+side*39.82,-3101,x+side*6.25,-3101,y)
    p.rail(x+side*39.82,-3144.6,v+side*3.3,-3144.6,y)
    p.rail(u+side*4,-3094.83,x+side*60.8,-3105.1,lower)
    p.rail(x+side*60.8,-3112.9,x+side*60.8,-3144.6,lower)
    p.rail(x+side*51.91,-3094.8,x+side*50,-3094.8,lower)
    p.rail(x+side*42,-3094.8,x+side*6.2,-3094.8,lower)
    p.object('sign',u+side*6,-3048,2.65,.28,2.36,{inscription:'hanyuan'})
    p.visitors([u,-2980],[u,-3051],11)
    for(let i=0;i<21;i++){
      const v=-2979-i*8,a=x+side*(105+sin(i)*6)
      p.tree(a,v,9+cos(i)*1.66,i%3?'plane':'pine')
      if(i<9)p.tree(x+side*76,v,1.1,'shrub')
      if(i>9&&i<20)p.tree(x+side*(93+4*cos(i)),v-41,11.1+3.52*sin(i),'scholar')
      if(i<10)p.tree(x+side*(24+4*i),-3158+sin(i),11.8+2.78*cos(i),'pine')
    }
  }
  p.rail(x-13.2,-3144.6,x+13.2,-3144.6,y)
}
