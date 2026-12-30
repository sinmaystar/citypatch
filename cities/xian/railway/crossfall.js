import {closest,key} from '../../../src/engine/survey/data.js'
import names from '../overhead/lines.json' with {type:'json'}

const {abs,min,max,hypot,floor}=Math

// The two sampled polylines can have very different node spacings at the
// same crest. Compare elevations in cross-section before enforcing the
// last grade limits, using the interpolation between deck samples.
export function sharedBed(decks,rails){
  const main=new Map()
  for(const deck of decks){
    const {f}=deck
    if(f.rapid!=null&&f.name===names[f.rapid])main.set(f,deck)
  }
  const lift=new Map()
  for(const {f,points} of main.values()){
    for(let i=1;i<points.length-1;i++){
      const p=points[i],a=points[i-1],b=points[i+1]
      if(p.end||p.stop)continue
      const x=b.x-a.x,z=b.z-a.z,len=hypot(x,z)
      const bin=key(floor(p.x/64),floor(p.z/64))
      for(const g of rails.get(bin)??[]){
        if(g===f||g.name!==f.name||!main.has(g))continue
        const hit=closest(g,p.x,p.z,8**2)
        if(!hit||abs(x*(hit.x-p.x)+z*(hit.z-p.z))>.41*len)continue
        const {points:other,starts}=main.get(g),j=hit.i/2
        const k=starts[j-1],n=starts[j]-k,s=k+hit.t*n
        const idx=min(floor(s),other.length-2),t=s-idx
        const y=other[idx].y*(1-t)+other[idx+1].y*t
        if(y-p.y<.065||y-p.y>1.2)continue
        lift.set(p,max(lift.get(p)??p.y,min(p.cap,y-.036)))
      }
    }
  }
  for(const [p,h] of lift)p.y=h
}
