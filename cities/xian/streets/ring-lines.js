import {southGuides} from './apron-markings.js'
import {key} from '../../../src/engine/survey/data.js'
import {circle,edge,mouths,start,turnout} from '../geo/roundabout.js'
import {eastTurn} from '../transit/east-apron.js'
import {laneCount} from '../transit/signals.js'

const {hypot,floor,min,max,abs}=Math
const {x,z}=circle
const axes=[[1,0],[0,1],[-1,0],[0,-1]]

// The surveyed ribbons run below the apron. Clip their exposed right
// edges to the curved kerb so the plaza paving meets the stone.
export function eastKerb(f){
  if(!eastTurn(f))return
  const side=f.pts[0]>f.pts.at(-2)?-1:1
  return p=>{
    const d=p[0]-x
    if(d<start||d>mouths[0].end)return
    // A chord between coarse vertices can bow 33 cm outside
    // the arc. Taper the inset where the straight strip begins.
    const limit=z+edge(mouths[0],d,side)-side*min(.35,mouths[0].end-d)
    if(side*(p[2]-limit)>0)p[2]=limit
  }
}

// Keep the dashes on the original curved approach even where the
// flared paving hides the survey strips. A single cross section might
// cut both through roads, an island and two outside service lanes.
export function ringLines(k,data,i){
  const [u,v]=axes[i],mouth=mouths[i],ways=new Set()
  for(const offset of [-16,0,16]){
    const a=x+85*u-offset*v,b=z+85*v+offset*u
    for(const f of data.lines.get(key(floor(a/64),floor(b/64)))??[]){
      if(f.type===17&&(f.flags&7)===4&&!f.arc)ways.add(f)
    }
  }
  for(const f of ways){
    const fitted=i===0&&eastTurn(f)
    const p=fitted||f.pts,lanes=laneCount(f),width=f.h/lanes
    for(let j=2;j<p.length;j+=2){
      const a=p[j-2],b=p[j-1],dx=p[j]-a,dz=p[j+1]-b
      const d0=(a-x)*u+(b-z)*v,run=dx*u+dz*v,len=hypot(dx,dz)
      if(abs(run)<.76*len||!len)continue
      const lo=max(i===1?77.35:74.5,min(d0,d0+run)),hi=min(mouth.end,max(d0,d0+run))
      if(hi-lo<.02)continue
      const l0=(b-z)*u-(a-x)*v,slope=(dz*u-dx*v)/run
      const line=(d,t)=>{
        let l=l0+(d-d0)*slope
        // Let the last dashes meet the long straight lane dividers.
        if(fitted){
          const y=f.pts[j-1]+(f.pts[j+1]-f.pts[j-1])*(d-d0)/run-z
          l+=(y-l)*max(0,1-(mouth.end-d)/11)
        }
        return l+t*len/run
      }
      function point(d,t){
        const l=line(d,t),a=x+d*u-l*v,b=z+d*v+l*u
        return [a,data.grade(a,b)+turnout+.011,b]
      }
      for(let lane=1;lane<lanes;lane++){
        const t=(lane-.5*lanes)*width
        for(let end=mouth.end-.42;end>lo;end-=2.87){
          const near=max(lo,end-1.43),far=min(hi,end),d=(near+far)*.5
          const l=line(d,t)
          if(far-near<.023||l<edge(mouth,d,-1)+.64||l>edge(mouth,d,1)-.64)continue
          k.face(0xded9c5,point(near,t-.075),point(near,t+.075),point(far,t+.075),point(far,t-.075))
        }
      }
      if(i===1&&run<0&&lo<=82.6&&hi>82.6&&abs(line(82.6,0)-mouth.middle)<10){
        southGuides(k,data,line,width)
      }
    }
  }
}
