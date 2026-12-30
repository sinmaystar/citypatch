import {paint} from '../heritage/finishes.js'
import {tau} from '../../../src/engine/sampling.js'

const {sin,cos}=Math
const tones=[0x786c5c,0x998571,0xaba398,0x928372,0x746a60].map(n=>paint(n,.097,0,.16))
const grass=paint(0x7a8a3a,.17,35)
const stems=paint(0x667138,.13,33)
const heads=[
  [0xcb8085,0xeec2b1,0xc6697c],
  [0xe5a034,0xf1d994,0xd68221],
  [0xdcd9ba,0xaca2ba,0x856ea1]
].map(a=>a.map(n=>paint(n,.36,33)))

export function shingle(f,{r,h,seed}){
  if(f.level<0)return
  function rock(u,v,s,i){
    const tone=tones[Math.floor(seed*3+i*4.6)%tones.length]
    const edge=(j,k)=>{
      const a=tau*j/6,m=s*r*(.91+.13*cos(a*3+seed))
      return [u+m*k*cos(a),s*h*(k===1?.19+.23*cos(a+seed):.83+.177*sin(a+seed)),v+.66*m*k*sin(a)]
    }
    for(let j=0;j<6;j++){
      const a=edge(j,1),b=edge(j+1,1)
      const c=edge(j+1,.64),d=edge(j,.64)
      f.quad(tone,a,b,c,d,undefined,[.71,.71,.96,.96])
      f.quad(tone,[u,h*s,v],d,c,[u,h*s,v])
      f.quad(tone,[a[0],-.47,a[2]],[b[0],-.47,b[2]],b,a,undefined,[.41,.41,.71,.71])
    }
  }
  rock(0,0,1,0)
  if(f.level>1)for(let i=1;i<=2;i++){
    const a=i*tau/3+seed
    rock(1.04*r*cos(a),.82*r*sin(a),.32+.14*sin(4*a),i)
  }
}

const pollen=paint(0xe0ae36,.24,33)

function bloom(f,tip,azimuth,color,r){
  const [x,y,z]=tip
  const at=(a,d,h)=>{
    const dx=d*cos(a),dz=d*sin(a)
    return [x+dx,y+h+.48*(dx*cos(azimuth)+dz*sin(azimuth)),z+dz]
  }
  const uv=[0,y,.5,y,1,y,.5,y]
  for(let j=0;j<5;j++){
    const a=azimuth+j*tau/5
    f.quad(color,tip,at(a-.54,r*.69,.011),at(a,r,.026),at(a+.54,r*.69,.011),uv)
  }
  f.quad(pollen,at(0,.021,.013),at(1.57,.021,.013),at(3.14,.021,.013),at(4.71,.021,.013),uv)
}

export function meadow(f,{h,seed,swatch,depth=1}){
  if(f.level<0)return
  for(let j=0;j<3;j++){
    const a=seed+j*tau/3
    const point=(s,t)=>[s*cos(a)*.97-t*.16,h*t-.16,depth*(s*sin(a)*.97+t*.21)]
    const u=seed*14.66+j*11.21
    f.quad(grass,point(-1,0),point(1,0),point(1,1.24),point(-1,1.24),[u,0,u+21,1.24])
  }
  const n=f.level<2?3:7
  for(let j=0;j<n;j++){
    const a=seed+j*2.4,c=cos(a),s=sin(a)
    const u=.68*c*(1-.21*sin(a*4)),v=.69*depth*s
    const y=h*(.88+.24*sin(a*6)+.16*cos(8.2*a))
    const tip=[u,y,v],color=heads[swatch][j%3]
    if(f.level<2){
      f.quad(color,[u-.06,y-.036,v],[u+.06,y-.036,v],[u+.046,y+.043,v+.07],[u-.046,y+.043,v+.07])
      continue
    }
    for(const k of [-1,1]){
      const w=k<0?.013:0,d=k>0?.013:0
      f.quad(stems,[u*.56-w,-.154,v*.56-d],[u*.56+w,-.154,v*.56+d],
        [u+w*.42,y,v+d*.42],[u-w*.42,y,v-d*.42],[0,0,1,y])
      const base=[u*.74,y*.41,v*.74],mid=[u*.78+k*.156*c,y*.53,v*.78+k*.156*s]
      f.quad(stems,base,[mid[0]-.034*s,mid[1],mid[2]+.034*c],[u+k*.24*c,y*.607,v+k*.24*s],
        [mid[0]+.034*s,mid[1],mid[2]-.034*c],[0,base[1],.5,mid[1],1,.607*y,.5,mid[1]])
    }
    bloom(f,tip,a,color,.064+.012*s)
  }
}
