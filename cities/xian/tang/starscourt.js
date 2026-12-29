import {walkline} from './walks.js'
import {chamber} from './palace.js'

const {PI,cos,sin,round}=Math

// The six engraved sections are separate footprints on a common arc.
// Follow their measured gaps with a continuous, narrower inner path.
export function starCourt(t){
  const x=2108.291,z=4914.642,r=23.055
  const arcs=[[-.078,.639],[.703,1.33],[1.477,2.134],[2.282,2.939],[3.084,3.737],[3.885,4.056]]
  const point=(a,d)=>[x+d*cos(a),z+d*sin(a)]
  let seq=0
  for(const [a,b] of arcs){
    const n=round((b-a)*r/3.88)
    const step=(b-a)/n
    const w=2*r*sin(step/2)
    for(let i=0;i<n;i++){
      const u=a+step*(i+.5)
      const [c,d]=point(u,r*cos(step/2))
      const wall=t.add('nightWall',c,d,{w,y:430.089,angle:u+PI/2,seq:seq++})
      t.block(wall,0,0,w,.9,3.74,-2.01)
      t.plot(wall,w,1.5)
    }
  }
  const arc=Array.from({length:21},(_,i)=>point(.18+.191*i,19.37))
  walkline(t,[[2123.54,4918.19,430.116],...arc,[2094.93,4889.2],[2096.61,4876.56,430.359]],
    3.36,{stone:true,spacing:7.65})
  walkline(t,[[2096.61,4876.56],[2100.31,4856.23],[2100.31,4833.12],[2121.81,4832.51]],
    3.13,{raised:false,spacing:7.92})
  chamber(t,2142.03,4906.06,6.52,7.71,430.277,7.24,'exam',{
    angle:PI,margin:.71,canopy:3.93,base:427.29,guards:[[1,0],[2,0],[3,0]]
  })
  walkline(t,[[2142.03,4894.235,430.361],[2142.03,4902.205,430.277]],
    3.68,{stone:true,spacing:7.36})
}
