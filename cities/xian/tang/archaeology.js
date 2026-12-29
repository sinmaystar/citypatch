import {paint} from '../heritage/finishes.js'
import {P,board} from './material.js'
import {spill} from './carpentry.js'

const {sin,cos}=Math
const sides=[-1,1]
const patina=paint(0x42524b,.241,0,.29)
const charcoal=paint(0x393c39,.178,9,.119)
const bed=paint(0x635443,.088,9,.087,24)
const stone=[0x9b8c76,0xb69c7a,0x746c5f,0x8f806a,0x938473].map(c=>paint(c,.197,0,.191,24))

// A narrow chamfer with unequal corner wear. The stones share a continuous
// buried foot while each cap has its own split edges and tool marks.
function block(g,x,y,z,w,h,d,m,seed){
  if(g.level===0){
    g.box(x,y,z,w,h,d,m)
    return
  }
  const outline=[[-1,-.74],[-.841,-1],[.779,-1],[1,-.734],[1,.838],[.858,1],[-.871,1],[-1,.828]]
  const ring=(i,t,k)=>{
    const [a,b]=outline[i%8]
    const delta=k+.047*cos(seed+i%8)
    return [x+w*a*.5*delta,y+h*t+.046*sin(seed+4*i%8),z+d*b*.5*delta]
  }
  const center=[x,y+h+.019,z]
  for(let i=0;i<8;i++){
    const a=ring(i,0,1),b=ring(i+1,0,1),c=ring(i+1,.856,.993),d=ring(i,.856,.993)
    const l=ring(i,1,.879),r=ring(i+1,1,.879)
    g.quad(m,a,b,c,d,undefined,[.391,.386,.88,.814])
    g.quad(m,d,c,r,l)
    g.quad(m,l,r,center,center)
  }
}

export function inlet(batch,p){
  if(batch.level<0)return
  const g=batch.facade(p)
  for(let i=0;i<p.floors.length;i++){
    const y=p.floors[i]-p.y
    const u=(i-6.5)*1.16
    g.box(u,y-.593,0,1.179,.821,3.89,bed)
    for(const s of sides){
      const seed=7*i+s*4.78
      if(g.level>0)block(g,u,y+.116,s*.691,1.147,.16,1.369,stone[(i+2)%5],seed)
      const t=.58+.105*cos(seed)
      block(g,u,y-.19,s*1.633,1.163,.784,.728,stone[(i+2*s+5)%5],seed)
      if(g.level===0||i>9&&s>0||i%6===1)continue
      block(g,u,y+.54,s*1.655,1.132,t-.219,.674,stone[(i+1)%5],seed+1.24)
    }
  }
  if(g.level<1)return
  for(const side of sides){
    for(let i=0;i<p.floors.length;i+=2){
      const peg=j=>[(j-6.5)*1.16,p.floors[j]-p.y,side*2.179]
      const [x,y,z]=peg(i)
      g.rod([x,y-.318,z],[x,y+.849,z],.054,patina,6)
      if(i===0)continue
      const [a,b]=peg(i-2)
      for(const h of [.381,.78]){
        const middle=[(x+a)*.5,(y+b)*.5+h-.098,z]
        g.rod([a,b+h,z],middle,.016,P.ink,4,.018,false)
        g.rod(middle,[x,y+h,z],.018,P.ink,4,.016,false)
      }
    }
  }
}

export function inletTablet(batch,p){
  if(batch.level<0)return
  const g=batch.facade(p)
  g.box(0,-.221,0,5.128,.43,1.11,charcoal)
  g.box(0,.193,0,4.861,1.139,.687,charcoal)
  g.box(0,1.328,0,4.996,.128,.803,patina)
  g.wall(-2.216,.61,2.216,1.098,.359,board('inlet',1.27,1))
  if(batch.level<1)return
  for(const s of sides){
    g.box(s*2.367,.169,0,.17,1.189,.732,patina)
    g.box(s*1.546,.283,.401,.714,.064,.169,P.ink)
    g.box(s*1.546,.345,.414,.639,.031,.061,P.light)
  }
  spill(g,0,.739,3.697,.456)
}
