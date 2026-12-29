import {serviceRooms} from './parcels.js'

const {abs,max,min}=Math
const sides=[-1,1]
export const axis=1512.375
export const first=4134.375
export const interval=28.25
export const margin=26.325
const bank=34.625
const broad=52.416
const last=4386.125
const lip=.18

// The parallel north-south walks in the survey lie 57.875 m apart.
// Their alternating cross paths set the spacing between terrace heads.
// The south return widens into a separate transverse pool.
function terrace(t,p,next,ground){
  const span=next.a-p.b
  const steps=p.index===0?4:3
  const rise=p.index===0?.117:.104
  const z=p.b+span/2
  const cap=next.y+lip
  const step=(x,z,k)=>{
    const blend=max(0,min(1,(abs(x-axis)-22)/4.325))
    return (cap-(steps-1-k)*rise)*(1-blend)+blend*ground(x,z)
  }
  const height=(x,z)=>step(x,z,max(0,min(steps-1,Math.floor((z-p.b)*steps/span))))
  const s=t.add('sluice',axis,z,{w:2*margin,d:span,y:cap,steps,step,height})
  t.plot({...s,kind:'step'},s.w,s.d,height)
  t.block(s,0,-span/2+.081,43.87,.091,.52-(steps-1)*rise,-(steps-1)*rise)
  t.walk([axis-24.2,z+.442],[axis+24.2,z+.442],height,5.374)
}

function promenade(t,ground){
  const lamps=[]
  function pave(l,r,a,b){
    const w=r-l,d=b-a
    const p=t.add('paving',(l+r)/2,(a+b)/2,{w,d,y:0,height:ground,lights:lamps})
    t.plot(p,w,d,ground)
  }
  pave(axis-bank,axis+bank,4125.875,first)
  pave(axis-64,axis+64,last,4393.25)
  pave(axis-64,axis+64,4416.375,4428.625)
  for(const side of sides){
    const line=d=>axis+side*d
    const band=(w,r,a,b)=>side===1?pave(line(w),line(r),a,b):pave(line(r),line(w),a,b)
    for(let i=0;i<9;i++){
      const z=first+i*interval
      band(margin,bank,z,min(z+interval,last))
      const p=t.add('squareLamp',line(27.608),z+3.33,{side})
      t.block(p,0,0,.81,.81,6.43)
      lamps.push({x:p.x,z:p.z,r:10.73,gain:.81})
      for(const offset of [7.48,21.605]){
        const v=z+offset
        if(v>last-2||[4241,4291,4347,4354].some(a=>abs(a-v)<7.45))continue
        const tree=t.add('squareTree',line(32.03),v,{side,seed:i*9+offset})
        t.block(tree,0,0,2.28,2.28,.57)
        t.trees.push({x:tree.x,z:v,y:tree.y+.253,kind:'scholar',h:8.691+.916*Math.sin(tree.seed)})
        lamps.push({x:tree.x,z:v,r:7.19,gain:.613})
      }
    }
    band(broad,64,4393.25,4416.375)
    t.walk([line(28.617),4133],[line(28.595),4386.1],ground,2.583)
    t.walk([line(29.482),4386.1],[line(29.476),4133],ground,3.166)
    t.walk([line(54.933),4388],[line(54.691),4427],ground,3.472)
  }
  for(const z of [4129.312,4132.77,4387.93,4391.25,4418.196,4423.06]){
    const r=z<4200?29.4:55.042
    t.walk([axis-r,z],[axis+r,z+.087],ground,z<4200?2.842:3.34)
  }
}

function serviceHalls(t){
  // The western footprints survive in the survey. The matching eastern
  // sound tower uses the same setback and dimensions as the western one.
  for(const [left,bottom,right,top,h,tower] of serviceRooms){
    const d=right-left,w=bottom-top,z=(top+bottom)/2
    const x=(left+right)/2
    for(const side of tower?sides:[-1]){
      const site=t.add('serviceHall',axis+side*(axis-x),z,{w,d,h,tower,angle:side*Math.PI/2})
      t.block(site,0,0,w,d,tower?5.16:h)
      if(tower)t.block(site,0,0,5.46,5.46,13.48,5.16)
      t.plot(site,w+.67,d+1.15)
    }
  }
}

export function northSquare(t){
  const ground=(x,z)=>t.data.grade(x,z)+.15
  const rows=[]
  function pool(a,b,r){
    const z=(a+b)*.5,y=t.data.grade(axis,z)-.094
    const p=t.add('springs',axis,z,{a,b,w:2*r,d:b-a,y,index:rows.length})
    t.plot(p,p.w,p.d,()=>y-.263)
    rows.push(p)
  }
  for(let i=0;i<9;i++){
    const z=first+i*interval
    pool(z,i===8?last:z+interval-2.52,margin)
    if(i)terrace(t,rows[i-1],rows[i],ground)
  }
  pool(4393.25,4416.375,broad)
  serviceHalls(t)
  promenade(t,ground)
  return function water(x,z){
    if(z<first||z>4416.375||abs(x-axis)>broad)return
    const row=rows[min(9,Math.floor((z-first)/interval))]
    if(z>row.a&&z<row.b&&abs(x-axis)<row.w/2)return row.y
  }
}
