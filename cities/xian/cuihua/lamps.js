import {M} from './finishes.js'
import {paint} from '../heritage/finishes.js'
import {station} from './trails.js'

const {min,max,round}=Math
const iron=paint(0x3d433e,0,0,.42)
const rim=paint(0x8c7954,0,0,.51)

// The two warm globes, separated by a short crossbar, recur around
// the lake and behind the white fleet. The poles share the rail line.
function lamp(f,x,y,z){
  const point=(u,h)=>[x+u,y+h,z]
  const n=f.level===2?7:4
  f.rod(point(0,-.16),point(0,2.843),.059,iron,n,.032,false)
  f.rod(point(-.39,2.857),point(.39,2.857),.032,iron,n,.032,false)
  if(f.level>0){
    f.rod(point(0,-.063),point(0,.416),.109,iron,n,.071)
    f.rod(point(0,.376),point(0,.411),.08,rim,n,.082,false)
  }
  for(const k of [-1,1]){
    const globe=h=>point(k*.39,h)
    if(f.level===2){
      f.rod(globe(2.873),globe(2.935),.039,M.lamp,9,.112,false)
      f.rod(globe(2.935),globe(3.012),.112,M.lamp,9,.136,false)
      f.rod(globe(3.012),globe(3.089),.136,M.lamp,9,.112,false)
      f.rod(globe(3.089),globe(3.144),.112,M.lamp,9,.036)
    }else{
      f.rod(globe(2.872),globe(3.02),.072,M.lamp,n,.127,false)
      f.rod(globe(3.02),globe(3.152),.127,M.lamp,n,.016)
    }
    if(f.level<1)continue
    f.rod(globe(2.783),globe(2.914),.043,rim,n,.087)
    f.rod(point(0,2.532),globe(2.858),.017,iron,4,.017,false)
  }
}

// A metre-scale interpolation on the receiving deck carries the spill
// at dusk. No dynamic lights or extra transparent planes are needed.
export function walkway(f,run,material){
  const {w,d,rise,style,guard}=run,b=d*.5
  const bridge=style==='span',dual=style==='dam'||bridge
  const count=bridge?Number(!!run.light):guard&&w>=10?round(w/17.6):0
  const rails=dual?[-1,1]:[guard]
  const centres=[]
  for(let i=0;i<count;i++)for(const side of rails){
    const t=bridge?0:(i+.5)/count
    const [u,v]=station(run,t,side*(b-.125))
    if(f.level>=0)lamp(f,u,t*rise,v)
    centres.push([u,v])
  }
  for(const h of run.spill??[])for(const k of rails)centres.push([h,k*(b-.125)])
  const sections=!centres.length||f.level<0?1:max(2,round(w/1.91))
  const lanes=dual&&d>4&&f.level>0?3:1
  const lit={...material,lamp:16}
  const point=(i,j)=>{
    const t=i/sections,v=b-d*j/lanes
    return [station(run,t,v)[0],rise*t,v]
  }
  for(let i=0;i<sections;i++)for(let j=0;j<lanes;j++){
    const ring=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)]
    const sheet=ring.flatMap(([x,,z])=>[x+(run.offset??0),z])
    f.quad(centres.length?lit:material,...ring,sheet)
    if(!centres.length)continue
    const {used,finish}=f.batch
    let index=(used-4)*8+5
    for(const [x,,z] of ring){
      let intensity=0
      for(const [u,v] of centres){
        const d2=((x-u)**2+(z-v)**2)/8
        intensity+=1/(1+d2)**1.5
      }
      finish[index]=min(255,round(intensity*167))
      index+=8
    }
  }
}
