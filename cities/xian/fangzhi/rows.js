import {P,mark} from './finish.js'
import {seed} from '../blocks/layout.js'

const {round,floor}=Math

// Folded sheet metal and precast window caps share the wall face.
// Keep only the nose and the projecting return visible from the lane.
function ledge(g,x,y,z,w,h,d,p){
  g.wall(x-w/2,y,x+w/2,y+h,z+d,p)
  g.floor(x-w/2,z,x+w/2,z+d,y+h,p)
}

function stair(g,x,z,n,h,entry){
  const w=2.86
  g.box(x,-3.68,z+.27,w,h+3.68,.994,P.plaster)
  for(let j=0;j<n;j++){
    const y=2.99+j*3.04
    g.wall(x-.872,y,x+.872,y+1.572,z+.78,P.glass,[0,0,4,3])
    if(g.level>0)ledge(g,x,y-.066,z+.77,1.88,.103,.18,P.base)
  }
  g.wall(x-1.069,entry-.26,x+1.069,entry+2.45,z+.8,P.patina)
  g.box(x,entry+2.478,z+.983,3.093,.193,1.69,P.base)
  if(g.level>0){
    g.wall(x-.034,entry-.2,x+.034,entry+2.47,z+.813,P.steel)
    g.box(x,entry+2.357,z+1.118,.637,.132,.219,P.lamp)
    g.box(x+.679,entry+1.743,z+.808,.592,.314,.065,P.patina)
    mark(g,'unit',x+.679,entry+1.792,z+.853,.461,.216)
  }
}

function balcony(g,x,y,z,w,j,t){
  const side=t>.54?P.white:P.cement
  const a=x-w/2,b=x+w/2,bottom=j?y:y-3.68,f=z+1.196
  const wall=j>2?P.plaster:side
  g.wall(a,bottom,b,y+3.04,f,wall)
  for(const c of [a,b])g.quad(wall,[c,bottom,z],[c,bottom,f],[c,y+3.04,f],[c,y+3.04,z])
  if(j===g.frame.site.n-1)g.floor(a,z,b,f,y+3.04,P.base)
  g.wall(x-w*.466,y+.86,x+w*.466,y+2.684,z+1.211,t>.36?P.glass:P.milk,[0,j*2,5,j*2+2])
  if(g.level<2)return
  ledge(g,x,y-.088,z,w+.16,.123,1.35,P.white)
  ledge(g,x,y+2.71,f,w,.063,.11,P.plaster)
  for(let k=-1;k<=1;k++){
    const c=x+w*.253*k
    g.wall(c-.025,y+.819,c+.025,y+2.732,z+1.24,side)
  }
  if(t>.84){
    g.floor(a-.065,f,b+.065,z+1.977,y+2.752,P.verdigris)
    g.wall(a-.065,y+2.539,b+.065,y+2.752,z+1.977,P.patina)
  }
  if(t<.19){
    g.wall(a,y+1.15,b,y+1.19,z+1.45,P.iron)
    for(let k=-2;k<3;k++)g.wall(x+k*.486-.015,y+.289,x+k*.486+.015,y+1.19,z+1.453,P.iron)
  }
}

function cooler(g,x,y,z){
  g.box(x,y,z,.778,.531,.424,P.white)
  g.wall(x-.288,y+.061,x+.141,y+.472,z+.219,P.soot)
  g.wall(x+.221,y+.366,x+.343,y+.423,z+.219,P.paint)
  ledge(g,x,y-.057,z-.216,.791,.063,.466,P.iron)
}

function dormitory(g,s){
  const {n,w,d,h}=s,z=d/2
  const groups=s.entries.length,span=w/groups
  const pigment=[P.sand,P.grey,P.plaster,P.brick][s.seed%4]
  g.wall(-w/2,-3.68,w/2,.121,z+.014,P.base)
  g.wall(-w/2,.12,w/2,h,z+.014,pigment)
  if(g.level<0)return
  const front=g.frame.i===0
  for(let j=0;j<n;j++){
    const y=.13+j*3.04
    g.wall(-w/2,y,w/2,y+.21,z+.046,P.plaster)
  }
  for(let i=0;i<groups;i++){
    const c=span*(i+.5)-w/2
    if(front)stair(g,c,z,n-1,h,s.entries[i])
    if(g.level>0)g.box(c-span/2+.141,-.56,z+.083,.112,h+.52,.147,P.base)
    for(let k=-2;k<=2;k++){
      if(!k&&front)continue
      const x=c+k*span/5
      const bay=front?Math.abs(k)===2:k===1
      for(let j=0;j<n;j++){
        const y=.13+j*3.04,r=seed(s.x+j,x+s.z*3)
        if(bay){
          balcony(g,x,y,z,span*.189,j,r)
          continue
        }
        g.wall(x-.973,y+.793,x+.973,y+2.636,z+.079,r>.41?P.glass:P.milk,[k*3,j*2,k*3+3,j*2+2])
        if(g.level<2)continue
        ledge(g,x,y+.691,z,2.09,.121,.214,P.cement)
        ledge(g,x,y+2.615,z,2.09,.129,.305,P.plaster)
        if(r>.64)cooler(g,x+.437,y+.146,z+.24)
        if(j>0||r>.51)continue
        for(let a=-5;a<=5;a++)g.wall(x+a*.183-.012,y+.773,x+a*.183+.012,y+2.663,z+.203,P.steel)
        g.wall(x-1,y+1.53,x+1,y+1.56,z+.217,P.steel)
      }
    }
  }
}

export function flats(batch,s){
  const g=batch.facade(s),{w,d,h,seed:i}=s
  g.box(0,-3.68,0,w,3.68+h,d,P.grey)
  for(const side of [0,2])dormitory(batch.facade(s,side),s)
  if(g.level<0)return
  g.box(0,h-.31,0,w+.58,.31,d+.6,P.cement)
  g.floor(-w/2,-d/2,w/2,d/2,h+.028,P.membrane)
  if(g.level<1)return
  for(let j=0;j<floor(w/8);j++){
    const x=(j+.5)*8-w/2
    if((i+j)%3===0){
      g.box(x,h,0,3.28,2.53,2.46,P.plaster)
      g.box(x,h+2.53,0,3.61,.19,2.87,P.base)
      continue
    }
    const z=(j%2?1:-1)*2.36
    g.rod([x-.894,h+1.28,z],[x+.894,h+1.28,z],.288,P.zinc,8)
    g.quad(P.glass,[x-.734,h+.17,z+1.27],[x+.734,h+.17,z+1.27],
      [x+.734,h+1.28,z],[x-.734,h+1.28,z],[0,0,14,1])
    for(const dir of [-1,1])g.box(x+dir*.724,h,z,.057,1.33,.068,P.steel)
  }
}

export function depot(batch,s){
  const g=batch.facade(s),{w,d,h,n}=s
  const pigment=[P.brick,P.grey,P.cement,P.plaster,P.red][s.seed%5]
  g.box(0,-5,0,w,h+5,d,pigment)
  if(g.level<0)return
  g.box(0,h-.24,0,w+.39,.24,d+.42,P.cement)
  g.floor(-w/2,-d/2,w/2,d/2,h+.025,P.slate)
  for(let side=0;side<4;side++){
    const f=batch.facade(s,side),width=f.frame.w,z=f.frame.d/2,bays=round(width/4.38)
    f.wall(-width/2,-5,width/2,.53,z+.022,P.base)
    for(let j=0;j<n;j++){
      const y=.62+j*3.48
      f.wall(-width/2,y,width/2,y+.124,z+.033,P.cement)
      const span=width/bays
      for(let i=0;i<bays;i++){
        const x=(i+.5)*span-width/2,b=span*.342
        if(j===0&&i===floor(bays/2)&&side%2===0){
          f.wall(x-b,-3.77,x+b,y+2.63,z+.067,P.soot)
          f.box(x,y+2.63,z+.426,b*2+.43,.184,1.24,P.iron)
          continue
        }
        f.wall(x-b,y+.344,x+b,y+2.618,z+.054,(i+j)%3===0?P.milk:P.glass,[i*6,j*4,i*6+6,j*4+4])
        if(g.level===2&&side%2===0){
          ledge(f,x,y+.26,z,b*2+.21,.117,.214,P.plaster)
          ledge(f,x,y+2.581,z,b*2+.27,.144,.27,P.base)
        }
      }
    }
  }
}
