import {key} from '../../../src/engine/survey/data.js'
import {circle,edge,mouths,turnout} from '../geo/roundabout.js'
import {laneCount} from '../transit/signals.js'

const {hypot,floor,min,max,abs}=Math
const {x,z}=circle
const axes=[[1,0],[0,1],[-1,0],[0,-1]]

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
    const p=f.pts,lanes=laneCount(f),width=f.h/lanes
    for(let j=2;j<p.length;j+=2){
      const a=p[j-2],b=p[j-1],dx=p[j]-a,dz=p[j+1]-b
      const d0=(a-x)*u+(b-z)*v,run=dx*u+dz*v,len=hypot(dx,dz)
      if(abs(run)<.76*len||!len)continue
      const lo=max(74.5,min(d0,d0+run)),hi=min(mouth.end,max(d0,d0+run))
      if(hi-lo<.02)continue
      const l0=(b-z)*u-(a-x)*v,slope=(dz*u-dx*v)/run
      const line=(d,t)=>l0+(d-d0)*slope+t*len/run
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
      // The view from the south gallery shows arrows immediately
      // behind the ochre hatch, following the bend into the circle.
      if(i!==1||run>0||lo>79.5||hi<=79.5||abs(line(79.5,0)-mouth.middle)>10)continue
      for(let lane=0;lane<lanes;lane++){
        const t=(lane+.5-.5*lanes)*width
        function at(y,w){
          const a=x+79.5*u-line(79.5,t)*v+(y*dx-w*dz)/len
          const b=z+79.5*v+line(79.5,t)*u+(y*dz+w*dx)/len
          return [a,data.grade(a,b)+turnout+.011,b]
        }
        k.face(0xc7c3b5,at(-3,-.15),at(-3,.15),at(.6,.15),at(.6,-.15))
        k.face(0xc7c3b5,at(.6,-.45),at(.6,.45),at(3,0))
      }
    }
  }
}
