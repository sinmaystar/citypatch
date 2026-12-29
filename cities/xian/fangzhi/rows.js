import {P,mark} from './finish.js'
import {drying} from './household.js'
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
  g.wall(x-.852,entry+1.53,x-.138,entry+2.227,z+.814,P.glass,[0,0,3,3])
  g.wall(x+.138,entry+1.53,x+.852,entry+2.227,z+.814,P.glass,[0,0,3,3])
  g.box(x,entry+2.478,z+.983,3.093,.193,1.69,P.base)
  if(g.level>0){
    g.wall(x-.034,entry-.2,x+.034,entry+2.47,z+.813,P.steel)
    g.box(x,entry+2.357,z+1.118,.637,.132,.219,P.lamp)
    g.box(x+1.22,entry+1.743,z+.808,.389,.214,.065,P.patina)
    mark(g,'unit',x+1.22,entry+1.771,z+.853,.316,.159)
    for(const sign of [-1,1])g.box(x+sign*.127,entry+1.02,z+.875,.034,.311,.062,P.brass)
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
  if(j>0&&t>.62&&t<.79)drying(g,x,y+2.159,z+1.843,t)
  if(t>.84){
    g.floor(a-.065,f,b+.065,z+1.977,y+2.752,P.verdigris)
    g.wall(a-.065,y+2.539,b+.065,y+2.752,z+1.977,P.patina)
  }
  if(t<.19){
    for(const h of [.612,1.308]){
      g.wall(a,y+h,b,y+h+.041,z+1.45,P.iron)
      g.floor(a,z+1.187,b,z+1.45,y+h,P.steel)
    }
    for(let k=-2;k<3;k++)g.wall(x+k*.486-.015,y+.61,x+k*.486+.015,y+1.35,z+1.453,P.iron)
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

function end(g,s){
  const {h,w,d}=s,z=w/2
  const left=g.frame.i===1
  const ground=s.ends[left?0:1]
  g.wall(-d/2,-3.68,d/2,ground+.74,z,P.base)
  g.wall(-d/2,ground+.74,d/2,h,z,s.seed%2===0?P.grey:P.brick)
  if(g.level<1)return
  for(const sign of [-1,1]){
    const x=sign*5.64
    g.box(x,-3.42,z+.094,.239,h+3.21,.206,P.cement)
    g.rod([x,ground-.41,z+.247],[x,h-.13,z+.247],.083,P.iron,6,.083,false)
    for(let j=1;j<s.n;j++)g.box(x,j*3.04,z+.232,.207,.067,.221,P.zinc)
  }
  const x=left?-3.719:3.719
  g.box(x,ground+.83,z+.136,1.47,.957,.284,P.verdigris)
  g.wall(x-.618,ground+1.052,x+.616,ground+1.682,z+.289,P.steel)
  for(let i=0;i<4;i++){
    const u=x-.507+i*.337
    g.wall(u-.091,ground+1.196,u+.092,ground+1.534,z+.318,P.soot)
    g.wall(u-.063,ground+1.345,u+.054,ground+1.493,z+.324,P.milk)
    g.wall(u-.019,ground+1.763,u+.019,ground+4.12,z+.101,P.iron)
  }
  g.wall(-5.66,ground+4.11,5.66,ground+4.199,z+.085,P.dark)
  for(let j=0;j<4;j++){
    const a=(j-1.5)*.694
    g.wall(a-.191,h-1.37,a+.191,h-.88,z+.031,P.soot)
  }
  if(!left||s.seed%2!==0)return
  const y=ground+.627
  g.box(1.464,y,z+.088,5.39,1.827,.22,P.patina)
  ledge(g,1.464,y+1.818,z,5.76,.11,.53,P.sage)
  mark(g,'bulletin',1.464,y+1.398,z+.213,1.54,.332)
  for(let i=0;i<7;i++){
    const a=(i-1)*.714
    g.wall(a-.294,y+.141,a+.294,y+1.274,z+.209,i%3===2?P.tan:P.paper)
    g.wall(a-.208,y+1.054,a+.206,y+1.146,z+.217,i%2===1?P.oxide:P.sage)
    for(let j=0;j<6;j++)g.wall(a-.212,y+.236+j*.128,a+.217,y+.264+j*.128,z+.218,P.cement)
  }
}

function roof(batch,s,cover){
  // One exposed sheet at roof height, even at the far depth limit.
  const g=batch.facade(s),{w,d,h}=s
  const reach=g.level<0?0:.24
  g.floor(-w/2-reach,-d/2-reach,w/2+reach,d/2+reach,h,cover)
  if(g.level<0)return
  for(let side=0;side<4;side++){
    const f=batch.facade(s,side)
    const a=f.frame.w/2+reach,z=f.frame.d/2
    f.wall(-a,h-.276,a,h,z+reach,P.cement)
    f.floor(-a,z,a,z+reach,h-.276,P.base)
  }
}

export function flats(batch,s){
  const g=batch.facade(s),{w,h,seed:i}=s
  for(const side of [0,2])dormitory(batch.facade(s,side),s)
  for(const side of [1,3])end(batch.facade(s,side),s)
  roof(batch,s,P.membrane)
  if(g.level<0)return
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
  const g=batch.facade(s),{h,n}=s
  const pigment=[P.brick,P.grey,P.cement,P.plaster,P.red][s.seed%5]
  roof(batch,s,P.slate)
  for(let side=0;side<4;side++){
    const f=batch.facade(s,side),width=f.frame.w,z=f.frame.d/2,bays=round(width/4.38)
    f.wall(-width/2,-5,width/2,.53,z,P.base)
    f.wall(-width/2,.53,width/2,h,z,pigment)
    if(g.level<0)continue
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
