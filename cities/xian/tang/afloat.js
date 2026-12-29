import {paint} from '../heritage/finishes.js'
import {lampColors} from './shades.js'
import {turned} from './carpentry.js'

const {PI,cos,sin}=Math
const signal=rgb=>paint(rgb,2.57,0,.3,7)
const silk=lampColors.map(signal),paper=silk[4]
const spray=[paint(0x6ee9ff,2.33,0,.24,8),paint(0xff9cce,2.53,0,.24,8)]

// Alternating valley and mountain folds. The bow and stern turn up above
// the water and a little triangular light catches in the centre fold.
function paperBoat(g,r,color,b){
  const x=r*1.31,z=r*.48
  for(const s of [-1,1])for(const k of [-1,1]){
    const bow=[s*x,.6*r,0],keel=[s*.57*x,-.09*r,0]
    const tip=[s*.401*x,.38*r,k*z],base=[s*.38*x,-.067*r,k*.41*z]
    const a=[0,-.064*r,k*.39*z],m=[0,.282*r,k*z],top=[0,.992*r,0]
    g.quad(color,bow,tip,base,keel)
    g.quad(color,tip,m,a,base,undefined,[.8,.61,.83,1])
    g.quad(b,bow,tip,m,bow,undefined,[1,.42,.5,1])
    g.quad(b,tip,top,m,m)
    if(g.level===2)g.quad(paper,bow,tip,[tip[0],tip[1]-.018,tip[2]],bow)
  }
}

function bloom(g,r,color,b){
  const sides=g.level>0?8:5
  for(let k=0;k<(g.level===2?2:1);k++){
    const angle=k*.37
    const rad=r*(k?.73:1)
    for(let i=0;i<sides;i++){
      const a=angle+i*2*PI/sides
      const pt=(l,h,v)=>[rad*(l*cos(a)-v*sin(a)),h*r,rad*(l*sin(a)+v*cos(a))]
      const tip=pt(1,.44+.356*k,0)
      const root=pt(0,-.12,0)
      const vein=pt(.641,.42+.21*k,0)
      for(const s of [-1,1]){
        const wing=pt(.594,.29+.19*k,.32*s)
        g.quad(k?b:color,root,wing,tip,vein,undefined,[.45,.831,1,.53])
      }
    }
  }
  g.rod([0,.01,0],[0,.46*r,0],.239*r,paper,7,.132*r)
}

export function floating(batch,p){
  if(batch.level<0||batch.level===0&&p.r<1||batch.level===1&&p.r<.23)return
  const g=batch.facade(p)
  const a=silk[p.hue],b=silk[(p.hue+4)%silk.length]
  if(p.lotus)bloom(g,p.r,a,b)
  else if(p.globe){
    const r=p.r
    if(batch.level===1){
      g.rod([0,-.016,0],[0,1.49*r,0],r,a,4,.77*r,false)
      return
    }
    turned(g,0,0,0,[[-.09*r,.34*r],[.16*r,.82*r],[.97*r,r],[1.67*r,.53*r],[1.78*r,0]],a,
      10)
  }else paperBoat(g,p.r,a,b)
}

// Eight radial fans with a gap in the middle for the palace sight line.
// A column's height and colour travel as a single pulse in the shader.
export function fan(batch,p){
  if(batch.level<0)return
  const g=batch.facade(p)
  const n=batch.level===2?13:7
  for(let i=0;i<n;i++){
    const u=2*i/(n-1)-1
    const height=4.21+5.73*(1-u*u)+2.3*cos(p.phase)
    const at=(t,dx=0,dz=0)=>[5.9*u*t+dx,height*4*t*(1-t)-.05,dz+t*6.3]
    const count=batch.level===2?9:5
    for(let j=0;j<count;j++){
      const a=j/count,b=(j+1)/count,m=spray[p.phase%2]
      g.quad(m,at(a,-.118),at(a,.118),at(b,.118),at(b,-.118),[height,a,height,b])
      if(batch.level>0)g.quad(m,at(a,0,-.123),at(a,0,.123),at(b,0,.123),at(b,0,-.123),[height,a,height,b])
    }
  }
}
