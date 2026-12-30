import {random} from '../../../src/engine/sampling.js'
import {lingying} from './lingying.js'

const {abs,cos,floor,hypot,max,min,sin}=Math
const left=3060,top=29652,step=2,cols=55,rows=84

// The upper rock is continuous. Strata tilt south along the west face,
// breaking into shorter vertical joints under the gate and saddle.
function relief(x,z,seed){
  const a=x-lingying.x,b=z-lingying.z
  const u=.9822*a-.1879*b,v=.1879*a+.9822*b
  const west=1-hypot((u+34)/25,(v+17-.34*(u+34))/31)
  const south=1-hypot((u-5)/18,(v-28)/17)
  const north=1-hypot((u+19-.21*(v+68))/14,(v+68)/32)
  const nose=1-hypot((u+.7)/12,(v+46)/7.63)
  const band=west>max(north,nose,south)?v-.339*u:u-.176*v
  const strike=band+.35*sin(.76*band)+.113*sin(u*.76+v*.38)
  const lip=max(west,south,north,nose)+.071*cos(.431*u-.63*v)+.127*(seed()-.5)
  const rough=sin(.537*strike)+.81*sin(1.349*strike)+.58*sin(1.063*strike)
  const fissure=abs(sin(strike*.598)+.286*cos(strike*.224))
  const exposed=max(0,min(1,lip*3.8+.33))
  return {
    lift:exposed*(2.158+.664*rough+.53*seed()-.91*max(0,1-fissure*2.8))-(1-exposed)*2.15,
    shade:.77+.213*min(1,1.96*fissure),tone:floor(3*(.5+.483*sin(strike*.47)))
  }
}

export function escarpment(area){
  const seed=random(293254238)
  const site=area.add('escarpment',left+cols*step*.5,top+rows*step*.5,{y:1600})
  const levels=new Float32Array(cols*rows),shades=new Float32Array(levels.length)
  const tones=new Uint8Array(levels.length),raised=new Uint8Array(levels.length)
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const x=left+step*i,z=top+step*j,k=j*cols+i
    const {lift,shade,tone}=relief(x,z,seed)
    const outcrop=lift>0&&area.clear(x,z,3.27)
    levels[k]=area.soil(x,z)+(outcrop?lift:min(lift,-2.1))-site.y
    shades[k]=shade
    tones[k]=tone
    raised[k]=+outcrop
  }
  const cells=[]
  for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){
    const k=j*cols+i
    if(raised[k]||raised[k+1]||raised[k+cols]||raised[k+cols+1])cells.push(k)
  }
  const indices=(x,z)=>{
    if(x<left||z<top||x>=left+step*(cols-1)||z>=top+step*(rows-1))return -1
    return floor((x-left)/step)+cols*floor((z-top)/step)
  }
  Object.assign(site,{cols,rows,step,levels,cells,shades,tones})
  return {
    bare(x,z){
      const k=indices(x,z)
      return k>=0&&!!(raised[k]||raised[k+1]||raised[k+cols]||raised[k+cols+1])
    },
    surface(x,z,y){
      const k=indices(x,z)
      if(k<0||!(raised[k]||raised[k+1]||raised[k+cols]||raised[k+cols+1]))return y
      const u=(x-left)/step-k%cols,v=(z-top)/step-floor(k/cols)
      const p=levels[k+1],q=levels[k+cols]
      const h=u+v<1?p*u+q*v+levels[k]*(1-u-v):p*(1-v)+q*(1-u)+levels[k+cols+1]*(u+v-1)
      return max(y,h+site.y)
    }
  }
}
