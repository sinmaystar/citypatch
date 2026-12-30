import {face,position} from '../heritage/layout.js'
import {spotSeed} from '../../../src/engine/sampling.js'

const {max,PI}=Math
const floor=.356,ceiling=4.32
const threshold=.036,ramp=4.47
const level=v=>threshold+(floor-threshold)*Math.min(1,max(0,-v/ramp))
const lower=-13.86,upper=-9.09,back=-18.12,half=10.71,opening=1.018,end=38.54

// A walkable interpretation inside the seven-storey footprint. The room
// follows the central diagonal doorway, with the lift in the west wing.
export function installHotel(data,site,rect){
  const frame=face(site,0),{c,s}=frame
  const {f,y,h}=site,p=f.pts
  const at=(u,v)=>position(frame,u,v)
  const fixtures=[],staff=[],guests=[]
  const lobby=y+floor
  function box(kind,u,v,w,d,top,base=floor,angle=0){
    const size=angle===0?[w,d]:[d,w]
    rect(data,frame,u,v,...size,base+top,base)
    fixtures.push({kind,u,v,w,d,top,base,angle})
  }
  // Cut the lobby from the lower storey only. All levels above the
  // suspended ceiling retain the exterior wall and original roof.
  const outline=[
    [-opening,0],[-opening,-.53],[-half,-.53],[-half,back],
    [half,back],[half,lower],[end,lower],[end,upper],[half,upper],
    [half,-.53],[opening,-.53],[opening,0]
  ]
  const body=[...p.slice(0,46),...outline.flatMap(pair=>at(...pair)),...p.slice(46)]
  data.obstacle(p,y,h,ceiling)
  data.obstacle(body,y-1,ceiling+1)
  rect(data,frame,0,.15,2.1,.72,ceiling,3.204)
  for(const dir of [-1,1]){
    rect(data,frame,dir*5.93,.02,9.824,.85,ceiling)
    box('door',dir*1.076,-.532,1.97,.096,3.19,threshold,dir*PI/2)
    for(const v of [-4.17,-12.56])box('column',dir*5.04,v,.732,.732,ceiling-level(v+.38),level(v+.38))
    box('pot',dir*2.69,-1.5,.69,.69,1.421,level(-1.5))
    box('sofa',dir*9.57,-5.59,3.641,.932,.964,floor,dir*PI/2)
    box('table',dir*7.88,-5.59,2.46,.836,.514,floor,dir*PI/2)
    box('pot',dir*9.54,-2.166,.658,.658,1.907,level(-2.166))
    box('pot',dir*9.54,-8.23,.67,.67,1.721)
  }
  box('reception',0,-15.65,8.33,1.04,1.123)
  box('case',5.86,-15.38,1.31,.738,1.107)
  box('case',7.32,-15.38,.964,.661,.816)
  box('concierge',-8.38,-13.19,3.16,.94,1.063)
  box('route',-10.37,-10.99,1.42,.49,1.851,floor,PI/2)
  for(const u of [13,23.4,32.21]){
    box('planter',u,upper-.44,2.238,.728,.946)
    box('seat',u+1.41,lower+.48,3.19,.858,.948)
  }
  for(const [a,b] of [[-2.536,-16.76],[1.18,-16.76],[-8.84,-14.29]]){
    const [x,z]=at(a,b)
    staff.push({x,y:lobby,z,yaw:site.angle+PI,role:'vendor',style:a>0?7:8,seed:spotSeed(x*16,z*16)})
  }
  const walk=(a,b,v,spacing,browse)=>guests.push({
    from:at(a,v),to:at(b,v),height:()=>lobby,spacing,open:0,close:24,
    kind:'market',indoor:true,seed:spotSeed(v*16,a*16),browse
  })
  walk(-8.3,6.6,-9.67,4.87)
  walk(-3.81,3.81,-13.88,4.133,[site.angle,site.angle])
  walk(11.95,end-2.88,-11.81,9.24)
  const deck=h+.128
  const steps=[]
  for(let j=0;j<5;j++){
    const a=j?46.05+.52*(j-1):40.88,b=j<4?46.05+.52*j:56.3
    const top=deck+j*.135
    steps.push({a,b,top})
    rect(data,frame,(a+b)*.5,-11.52,b-a,7.86,top,h-.065)
    for(const v of [-7.641,-15.399])rect(data,frame,(a+b)*.5,v,b-a+.013,.147,top+1.13,top-.132)
  }
  rect(data,frame,56.224,-11.52,.142,7.878,deck+1.67,deck+.44)
  const lights=[],plinths=[]
  for(const v of [-8.07,-15.008]){
    for(const u of [43.73,45.54,48.12,55.68]){
      if(v< -13&&u<44)continue
      const y=u<46?deck:steps.at(-1).top
      lights.push({u,v,y})
      rect(data,frame,u,v,.17,.17,y+.517,y)
    }
  }
  for(const dir of [-1,1]){
    const v=-11.41+dir*2.48
    plinths.push(v)
    rect(data,frame,41.32,v,.842,1.182,deck+.15,deck)
  }
  for(const u of [43.38,50.25,54.25]){
    const base=deck+(u>47?.54:0)
    box('planter',u,-14.792,2.314,.929,.791,base)
    if(u>47)box('seat',u,-13.858,2.853,.819,.882,base)
  }
  guests.push({from:at(49.06,-10.441),to:at(55.2,-10.441),y:y+deck+.54,
    spacing:4.63,open:7.38,close:22.78,kind:'tower',seed:3713,subject:{x:-60.625,z:-1.3125}})
  const width=Math.hypot(p[46]-p[44],p[47]-p[45])
  function room(x,z){
    const dx=x-site.x,dz=z-site.z
    const u=c*dx+s*dz,v=c*dz-s*dx
    return v>=back-.07&&v<=.047&&Math.abs(u)<=half+.07||
      u>half&&u<=end+.07&&v>=lower-.02&&v<=upper+.02
  }
  const edge=22
  return site.foyer={
    frame,outline,fixtures,lights,plinths,steps,deck,ceiling,floor,threshold,ramp,level,half,passage:end,back,lower,upper,
    edge,pavilion:3.842,head:3.204,start:width/2-opening,end:width/2+opening,
    paths:guests,vendorLimit:staff.length,
    vendors(visible,p){
      for(const q of staff)if((q.x-p.x)**2+(q.z-p.z)**2+(q.y-p.y)**2<34**2)visible.push(q)
    },
    inside(p){return p.y>=y-.12&&p.y<y+ceiling&&room(p.x,p.z)},
    surface(x,z,upTo,ground){
      if(upTo<y)return ground
      const v=c*(z-site.z)-s*(x-site.x)
      if(upTo>=y+deck&&v>=-15.45&&v<=-7.59){
        const u=c*(x-site.x)+s*(z-site.z)
        const step=steps.find(q=>u>=q.a&&u<=q.b)
        if(step&&y+step.top<=upTo)return max(ground,y+step.top)
      }
      if(!room(x,z))return ground
      const h=y+level(v)
      return h<=upTo?max(ground,h):ground
    }
  }
}
