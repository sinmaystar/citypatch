import {random} from '../../../src/engine/sampling.js'
import {lingying} from './lingying.js'

const {abs,cos,floor,hypot,max,min,sin}=Math
const left=3060,top=29652,step=1,cols=109,rows=167

// The upper rock is continuous. Strata tilt south along the west face,
// breaking into shorter vertical joints under the gate and saddle.
function relief(x,z,seed){
  const a=x-lingying.x,b=z-lingying.z
  const u=.9822*a-.1879*b,v=.1879*a+.9822*b
  const west=1-hypot((u+34)/25,(v+17-.34*(u+34))/31)
  const south=1-hypot((u-5)/12,(v-23)/12)
  const north=1-hypot((u+19-.21*(v+68))/14,(v+68)/32)
  const nose=1-hypot((u+.7)/12,(v+46)/7.63)
  const band=west>max(north,nose,south)?v-.339*u:u-.176*v
  const strike=band+.35*sin(.76*band)+.113*sin(u*.76+v*.38)
  const lip=max(west,south,north,nose)+.071*cos(.431*u-.63*v)+.127*(seed()-.5)
  const rough=sin(.537*strike)+.81*sin(1.349*strike)+.58*sin(1.063*strike)
  const joint=sin(strike*.598)+.447*cos(strike*.224)+.124*sin(u*.493+v*.621)
  const fissure=max(0,1-abs(joint)*2.22)
  const crossing=max(0,.78-abs(sin(.331*u+.387*sin(.49*v)))*3.84)
  const exposed=max(0,min(1,lip*3.8+.33))
  return {
    lift:exposed*(2.27+.54*rough+.434*seed()-1.13*fissure-.42*crossing)-(1-exposed)*2.15,
    shade:.995-.514*fissure-.278*crossing,tone:floor(3*(.5+.483*sin(strike*.47)))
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
    levels[k]=outcrop?lift:min(lift,-2.1)
    shades[k]=shade
    tones[k]=tone
    raised[k]=+outcrop
  }
  const cells=[],used=new Uint8Array(levels.length)
  for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){
    const k=j*cols+i
    if(raised[k]||raised[k+1]||raised[k+cols]||raised[k+cols+1]){
      cells.push(k)
      used[k]=used[k+1]=used[k+cols]=used[k+cols+1]=1
    }
  }
  // The bare rock occupies only part of the spur. Sample terrain once
  // per visible vertex, including the lip that sinks into the soil.
  for(let k=0;k<levels.length;k++)if(used[k]){
    const x=left+step*(k%cols),z=top+step*floor(k/cols)
    levels[k]+=area.soil(x,z)-site.y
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
