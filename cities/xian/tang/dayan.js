import {apronLamps,axis,first,strip} from './apron.js'
import {turnoutAtPools} from './programme.js'
import {serviceRooms} from './parcels.js'

const {abs,max,min}=Math
const sides=[-1,1]
export {axis,first}
export const interval=28.25
export const margin=26.325
export const lampOffset=27.608
export const firstLamp=first+3.33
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
  // The unfenced end treads remain usable. During evening performances
  // spectators gather on the banks, leaving the centre line clear.
  const start=t.paths.length
  t.walk([axis-24.2,z+.442],[axis+24.2,z+.442],height,8.231)
  for(let i=start;i<t.paths.length;i++)t.paths[i].close=18.75
}

function spectators(t,side,z,ground){
  const x=axis+side*26.986
  const yaw=-side*Math.PI/2
  const at=(r,d)=>[x+side*r,z+d]
  for(const [u,v] of [[5.473,11.781],[8.872,15.139],[13.266,20.482],[17.904,24.585]]){
    const j=.166*Math.sin(2.851*side*z+v)
    t.paths.push({from:at(j,u),to:at(-j,v),y:ground(x,z+(u+v)*.5),height:ground,
      kind:'qujiang',open:10,close:21.5,turnout:turnoutAtPools,spectator:true,browse:[yaw+.327+j,yaw-.118],spacing:2.39})
  }
}

// Leave a sightline and a clear walking strip down the north apron.
function viewingRows(t,side,ground){
  for(const offset of [.942,2.125,3.31,4.541,5.72]){
    for(let i=0;i<17;i++){
      const k=side*offset+2.719*i
      const z=first-offset+.179*Math.sin(k)
      const x=axis+side*(2.79+i*1.228+.196*Math.cos(k))
      const yaw=Math.PI+side*(.306+.148*Math.sin(k))
      t.paths.push({from:[x,z],to:[x+side*5.34,z+.179*Math.cos(k)],
        y:ground(x+side*3.32,z),height:ground,kind:'qujiang',
        open:10,close:21.5,turnout:turnoutAtPools,spectator:true,browse:[yaw,yaw+side*.249],spacing:1.69})
    }
  }
}

function promenade(t,ground,front){
  const lamps=[]
  front.lights=[]
  for(const side of sides)for(const u of apronLamps){
    const x=axis+side*u,z=strip
    const marker={x,z,y:ground(x,z)+.016,r:9.861,gain:.731,cool:true,k:1}
    front.lights.push(marker)
    lamps.push(marker)
  }
  function pave(l,r,a,b){
    const w=r-l,d=b-a
    const p=t.add('paving',(l+r)/2,(a+b)/2,{w,d,y:0,height:ground,lights:lamps})
    t.plot(p,w,d,ground)
  }
  pave(axis-bank,axis+bank,4125.875,first)
  pave(axis-64,axis+64,last,4393.25)
  pave(axis-64,axis+64,4416.375,4428.625)
  for(const side of sides){
    viewingRows(t,side,ground)
    const line=d=>axis+side*d
    const band=(w,r,a,b)=>side===1?pave(line(w),line(r),a,b):pave(line(r),line(w),a,b)
    for(let i=0;i<9;i++){
      const z=first+i*interval
      band(margin,bank,z,min(z+interval,last))
      const p=t.add('squareLamp',line(lampOffset),firstLamp+i*interval,{side})
      t.block(p,0,0,.851,.851,6.531)
      lamps.push({x:p.x,z:p.z,r:10.73,gain:.81})
      spectators(t,side,z,ground)
      for(const offset of [7.48,21.605]){
        const v=z+offset
        if(v>last-2||[4241,4291,4347,4354].some(a=>abs(a-v)<7.45))continue
        const tree=t.add('squareTree',line(32.03),v,{side,seed:i*9+offset})
        t.block(tree,0,0,2.28,2.28,.57)
        tree.h=(i===0?6.031:9.372)+1.49*Math.sin(tree.seed)
        t.trees.push({x:tree.x,z:v,y:tree.y+.253,kind:'scholar',h:tree.h})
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

// An open-sided lighting gallery on the south apron. Keep the north
// and south through-routes and the central passage under the eave clear.
function gallery(t,ground){
  const z=4426.125
  const p=t.add('lightGallery',axis,z,{w:64.25,d:4.11,h:5.043,columns:[]})
  for(const side of sides){
    for(let i=0;i<8;i++){
      const x=side*(2+4*i)
      for(const b of sides){
        const v=b*1.286
        t.block(p,x,v,.617,.608,3.871)
        p.columns.push([x,v])
      }
    }
    for(const [i,x] of [4.946,11.737,19.588,27.162,33.377,41.436,48.72].entries()){
      const u=axis+side*x+Math.sin(7.4*i+side),v=4437.41+3.356*Math.cos(i*7.613+side)
      const y=ground(u,v)-.083
      t.trees.push({x:u,z:v,y,kind:i%3===0?'pine':'scholar',
        h:i<2?16.136+1.16*side:11.616+3.149*Math.sin(5.419*i+side)})
      const well=t.add('wallTree',u,v,{y})
      t.plot(well,3.29,3.29)
      t.block(well,0,0,2.315,2.315,.655)
    }
  }
  t.roof(p,0,0,p.w,p.d,p.h,3.723)
  t.plot(p,p.w,p.d,ground)
  t.walk([axis-34,z],[axis+34,z],ground,5.765)
  t.walk([axis,4417.61],[axis,4430.69],ground,7.161)
}

function serviceHalls(t){
  // The western footprints survive in the survey. The matching eastern
  // sound towers use the same setback and dimensions as the western one.
  for(const [left,bottom,right,top,h,tower] of serviceRooms){
    const d=right-left,w=bottom-top,z=(top+bottom)/2
    const x=(left+right)/2
    for(const side of tower?sides:[-1]){
      const site=t.add('serviceHall',axis+side*(axis-x),z,{w,d,h,tower,angle:side*Math.PI/2})
      t.block(site,0,0,w,d,tower?5.16:h)
      if(tower)t.block(site,0,0,5.66,5.66,tower+3.33,5.16)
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
  gallery(t,ground)
  promenade(t,ground,rows[0])
  return function water(x,z){
    if(z<first||z>4416.375||abs(x-axis)>broad)return
    const row=rows[min(9,Math.floor((z-first)/interval))]
    if(z>row.a&&z<row.b&&abs(x-axis)<row.w/2)return row.y
  }
}
