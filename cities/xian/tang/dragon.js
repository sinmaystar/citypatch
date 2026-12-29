import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {rail} from './timber.js'
import {hip,inscription,lantern,spill,turned} from './carpentry.js'

const planks=paint(0x613527,.81,0,.24,11)
const sides=[-1,1]
const {PI,sin,cos,abs}=Math

function hull(batch,p){
  const g=batch.facade(p)
  g.floor(-19.25,-4.06,19.25,4.06,0,planks,[0,0,96,2])
  const bands=[[-21.58,1.07,1.72],[-19.25,4.06,0],[-12.57,4.06,0],
    [13.16,4.06,0],[19.25,4.06,0],[21.31,2.11,.17],[22.12,.35,.51]]
  // A boarding notch interrupts both trailing fins.
  for(const s of sides){
    for(let i=1;i<bands.length;i++){
      const a=bands[i-1],b=bands[i]
      const edge=([x,r,y],u,h)=>[x,y+h,(r+u)*s]
      function strip(t,u,y,v,h){
        g.quad(t,edge(a,u,y),edge(b,u,y),edge(b,v,h),edge(a,v,h))
      }
      if(i>1){
        strip(P.green,-1.25,-2.42,-.09,-.33)
        strip(P.chestnut,-.09,-.33,0,0)
        if(i>4)g.quad(P.umber,edge(a,0,0),edge(b,0,0),[b[0],b[2],0],[a[0],a[2],0])
      }else{
        g.quad(P.chestnut,edge(a,1.07,.32),edge(a,1.07,.94),edge(b,0,.27),edge(b,-.58,-.27))
        g.quad(P.green,edge(a,1.07,.32),edge(b,-.58,-.27),edge(b,-1.25,-2.42),edge(a,.99,-.8))
      }
      if(batch.level<0||i===1)continue
      strip(P.light,-.05,-.13,.02,-.04)
      strip(P.copper,.073,-.31,.064,-.13)
      strip(P.ochre,-.601,-1.53,-.432,-1.38)
    }
    if(batch.level<0)continue
    const f=batch.facade(p,s===1?0:2)
    rail(f,-19.09,19.09,3.91,.016,false)
    if(batch.level>0){
      f.wall(-19.21,-1.13,19.21,-.414,3.99,P.bloom,[0,0,46,1])
      for(const x of [-18.4,-15,15,18.4]){
        turned(f,x,.84,3.91,[[0,.33],[.26,.25],[.98,.12],[1.27,.23]],P.ochre,6)
        lantern(f,x,2.32,3.91,.37)
      }
    }
    const q=batch.facade(p,1)
    rail(q,s===1?1.91:-3.91,s===1?3.91:-1.91,19.09,0,false)
    if(batch.level===2){
      const at=t=>[-19-t*2.76,.18+2.6*t*t,s*(3.91-1.74*t)]
      for(let k=0;k<6;k++){
        g.rod(at(k/6),at((k+1)/6),.174,P.gilding,6,.139,false)
      }
    }
  }
  const stern=batch.facade(p,1)
  stern.wall(-4.06,-2.1,4.06,0,19.25,P.green)
  if(batch.level>=0)rail(batch.facade(p,3),-3.91,3.91,19.09,0,false)
  if(batch.level===2){
    for(const s of sides)for(const v of [1.21,3.51]){
      g.floor(-19.25,v*s-.031,19.25,v*s+.031,.009,P.copper)
    }
  }
}

function carving(g,material,rings){
  const count=g.level<1?5:g.level===1?7:11
  // Cross sections run along the keel. Overlapping tapered jaws leave
  // negative space for the little pearl between the teeth.
  const point=([x,y,w,h],a)=>[x,y+h*sin(a),w*cos(a)]
  for(let i=1;i<rings.length;i++){
    const a=rings[i-1],b=rings[i]
    for(let k=0;k<count;k++){
      const u=k*2*PI/count,v=(k+1)*2*PI/count
      g.quad(material,point(a,u),point(a,v),point(b,v),point(b,u))
    }
  }
}

function dragon(g){
  carving(g,P.gilding,[[16.48,.09,.061,.062],[17.48,.33,.91,.84],[18.86,.67,1.32,1.14],
    [19.87,1.76,1.37,1.59],[20.31,2.73,1.21,1.26],[21.17,2.93,1.24,1.29],
    [21.94,3.02,.91,.85],[22.48,3.08,.738,.41],[23.39,3.21,.822,.57],[23.67,3.22,.08,.03]])
  carving(g,P.ochre,[[20.63,1.99,.98,.61],[21.41,1.96,.84,.4],
    [22.48,1.83,.672,.21],[23.33,1.93,.58,.23],[23.44,2.01,.07,.03]])
  if(g.level<0)return
  turned(g,22.74,2.41,0,[[-.33,.08],[-.17,.31],[.13,.32],[.34,.09]],P.pearl,9)
  for(const s of sides){
    const cord=(mat,pts,n=5)=>{
      for(let i=1;i<pts.length;i++){
        const [x,y,z,r]=pts[i-1],[a,b,c,u]=pts[i]
        g.rod([x,y,z*s],[a,b,c*s],r,mat,n,u,false)
      }
    }
    cord(P.gold,[[20.48,3.55,.8,.216],[19.86,4.56,1.06,.17],[18.82,4.97,1.26,.138],
      [18.02,5.74,1.43,.019]])
    cord(P.gilding,[[19.86,4.56,1.06,.113],[19.91,5.13,1.133,.071],[19.56,5.48,1.22,.011]])
    cord(P.gilding,[[18.9,4.92,1.21,.087],[17.91,5.01,1.46,.027]])
    cord(P.ochre,[[20.77,3.06,.92,.39],[19.82,3.42,1.48,.26],[19.17,3.91,1.77,.028]])
    g.rod([21.37,3.23,s*.89],[21.53,3.29,s*1.27],.529,P.bronze,8,.383)
    g.rod([21.54,3.29,s*1.28],[21.66,3.31,s*1.36],.334,P.pearl,9,.31)
    g.rod([21.69,3.31,s*1.36],[21.76,3.311,s*1.411],.206,P.black,9,.183)
    cord(P.ochre,[[22.14,3.33,.62,.16],[21.68,3.77,1.18,.184],
      [20.94,3.78,1.36,.171],[20.09,4.29,1.61,.084],[19.81,4.39,1.82,.02]])
    cord(P.gold,[[23.03,3.12,.65,.076],[23.16,2.91,1.35,.051],[22.31,2.79,2.03,.044],
      [21.06,2.52,2.47,.051],[20.36,2.73,2.81,.036],[20.29,3.02,2.86,.01]])
    if(g.level<1)continue
    cord(P.jade,[[23.42,3.46,.32,.147],[23.51,3.62,.46,.163]],7)
    g.rod([23.45,3.53,s*.41],[23.57,3.67,s*.53],.122,P.ink,8,.119)
    for(let i=0;i<7;i++){
      const y=3.091-i*.328,v=1.21+.095*sin(i*.92),x=20.74-i*.145
      cord(i%2?P.gilding:P.green,[[x,y,v,.189],[x-.77,y+.19,v+.38,.243],
        [x-1.39,y+.47,v+.274,.097],[x-2.17,y+.81,v+.181,.016]])
    }
    if(g.level<2)continue
    for(let i=0;i<8;i++){
      const x=21.61+i*.254
      g.rod([x,2.83,.41*s],[x+.027,2.41+.14*sin(i*.61),.48*s],.105,P.ivory,6,.006,false)
      const v=1.8-.084*abs(3-i)
      cord(P.gilding,[[x,1.73,.41,.084],[x-.14,v-.367,.58,.088],[x-.48,v-.69,.47,.016]])
    }
    for(let i=0;i<5;i++){
      const y=i*.29+.633
      cord(P.gold,[[20.48,y,0,.053],[20.48+i*.23,y+.08,.41,.053],[20.39+i*.14,y+.21,.78,.035]])
    }
  }
}

function cabin(batch,p){
  const g=batch.facade(p)
  hip(batch,p,14.55,4.63,3.94,1.53,[5.86,1.61],.53,false)
  hip(batch,p,9.11,3.89,8.39,1.91,3.89,.646)
  g.box(0,3.27,0,26.13,.274,7.78,P.beam)
  g.box(0,5.07,0,17.62,.31,6.18,P.green)
  if(batch.level>=0)g.floor(-12.97,-3.87,12.97,3.87,3.263,P.soffit,[0,0,13,4])
  for(let i=0;i<4;i++){
    const f=batch.facade(p,i)
    const w=i%2?2.83:8.4,z=i%2?8.4:2.83
    f.wall(-w,5.31,w,8.31,z,P.screen,[0,0,i%2?3:9,1])
    if(batch.level<0)continue
    f.box(0,7.97,z,2*w+.37,.34,.68,P.green)
    f.box(0,5.27,z,2*w+.31,.16,.51,P.ochre)
    const n=i%2?2:6
    for(let k=0;k<=n;k++){
      const x=w*(k*2/n-1)
      f.box(x,5.36,z,.178,2.77,.185,P.column)
      if(batch.level<1)continue
      f.box(x,7.61,z,.446,.457,.682,P.beam)
    }
    const a=i%2?3.39:12.69,b=i%2?12.55:3.09
    f.box(0,2.97,b,2*a,.428,.439,P.green)
    f.wall(-a,3.06,a,3.291,b+.23,P.bloom,[0,0,a*6,1])
    if(i%2)inscription(f,'dragon',0,2.739,b+.37,2.11,.623)
  }
  if(batch.level<0)return
  for(const [x,v] of p.posts){
    g.rod([x,0,v],[x,3.31,v],.185,P.column,batch.level===2?8:4,.15,false)
    if(batch.level<1)continue
    g.box(x,2.73,v,.34,.29,.368,P.gilding)
    g.box(x,3.14,v,.471,.241,1.069,P.ochre)
    if(x<12.47){
      const a=x+2.085,z=v*1.136
      g.rod([a,2.56,z],[a,3.41,z],.015,P.ochre,4,.015,false)
      lantern(g,a,2.61,z,.337,abs(a)<3)
    }
  }
  if(batch.level===0)for(const [x,v] of p.benches)g.box(x,0,v,3.33,.73,.614,P.beam)
  if(batch.level<1)return
  for(const [x,v] of p.benches){
    g.box(x,.41,v,3.33,.139,.614,P.beam)
    g.box(x,.626,v*1.093,3.33,.29,.113,P.chestnut)
    for(const s of sides)g.box(x+1.34*s,0,v,.134,.94,.59,P.copper)
  }
  for(const x of [-8.34,0,8.34]){
    lantern(g,x,2.69,0,.383,true)
    g.rod([x,2.88,0],[x,3.28,0],.029,P.gilding,5,.036,false)
    spill(g,x,0,7.19,.815)
  }
}

function drum(batch,p){
  const g=batch.facade(p,1)
  const z=-16.57
  g.rod([0,1.16,z-.83],[0,1.16,z],1.02,P.column,14,.886)
  if(batch.level<1)return
  g.rod([0,1.16,z],[0,1.16,z+.067],.863,P.ochre,14,.861)
  g.rod([0,1.16,z+.067],[0,1.16,z+.083],.759,P.ivory,14,.759)
  g.rod([0,1.16,z+.084],[0,1.16,z+.09],.296,P.beam,12,.286)
  for(const s of sides){
    g.box(.58*s,0,z-.23,.119,1.23,.363,P.green)
    g.rod([s*.88,.34,z+.2],[s*.13,1.04,z+.26],.039,P.bronze,5,.066)
    g.rod([s*.19,.95,z+.26],[s*.096,1.07,z+.265],.088,P.column,6,.117)
  }
  if(batch.level<2)return
  for(let i=0;i<21;i++){
    const a=PI*2*i/21
    const x=.797*cos(a),y=1.16+.797*sin(a)
    g.rod([x,y,z+.051],[x,y,z+.114],.036,P.gold,5,.026)
  }
}

export function barge(batch,p){
  hull(batch,p)
  cabin(batch,p)
  dragon(batch.facade(p))
  if(batch.level>=0)drum(batch,p)
}
