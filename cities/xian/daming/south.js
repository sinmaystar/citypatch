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
}
