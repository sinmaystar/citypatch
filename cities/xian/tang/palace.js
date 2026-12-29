import {court} from './terraces.js'
import {walkline} from './walks.js'

const {PI,ceil,max,round}=Math
const sides=[-1,1]

function postLine(t,p,x,z,u,v){
  const n=max(1,round(Math.hypot(u-x,v-z)/4.17))
  const bays=n%2?n:n+1
  for(let i=0;i<bays;i++){
    const a=x+(u-x)*i/bays,b=z+(v-z)*i/bays
    p.posts.push([a,b])
    t.block(p,a,b,.39,.39,p.canopy)
  }
}

function columns(t,p){
  const x=p.w*.5-p.margin,z=p.d*.5-p.margin
  for(const s of sides){
    postLine(t,p,-s*x,s*z,s*x,s*z)
    postLine(t,p,s*x,s*z,s*x,-s*z)
  }
}

function balustrade(t,p,face,gap){
  const w=face%2?p.d:p.w,d=face%2?p.w:p.d
  const a=w*.5-.16,b=d*.5-.16
  const side={...p,angle:p.angle+face*PI*.5}
  for(const [lo,hi] of gap?[[-a,-gap*.5],[gap*.5,a]]:[[-a,a]]){
    p.rails.push([face,lo,hi,b])
    t.block(side,(hi+lo)*.5,b,hi-lo,.17,1.12)
  }
}

// The deck and stair surfaces exist independently of the current mesh.
// A rising stair has two longer treads for resting at one-third points.
export function stair(t,x,from,to,width,top,options={}){
  const angle=from>to?PI:0
  const y=options.base??t.data.surface(x,from)+.018
  const d=Math.abs(to-from),rise=top-y
  const n=ceil(rise/.158),step=rise/n
  const treads=[],depth=(d-2.4)/n
  let edge=-d*.5
  for(let i=1;i<=n;i++){
    const landing=i===round(n/3)||i===round(n*2/3)
    const end=edge+depth+(landing?1.2:0)
    treads.push({edge,end,y:i*step})
    edge=end
  }
  const p=t.add('stair',x,(from+to)*.5,{y,angle,d,w:width,rise,step,treads,...options})
  function height(x,z){
    const v=(z-p.z)*(angle?-1:1)
    return y+(treads.find(t=>t.end>=v)?.y??rise)
  }
  t.plot(p,width,d,height)
  const ramp=t.block(p,0,0,width,d,rise)
  ramp.roofY=height
  for(const s of sides){
    const rim=t.block(p,s*(width*.5-.16),0,.29,d,rise+1.09)
    rim.roofY=(x,z)=>height(x,z)+1.09
  }
}

export function chamber(t,x,z,w,d,y,h,name,options={}){
  const p=t.add('chamber',x,z,{name,w,d,y,h,base:t.data.grade(x,z)-.62,
    margin:1.77,canopy:5.53,posts:[],rails:[],...options})
  t.plot(p,w+1.5,d+1.5)
  t.plot(p,w,d,()=>y)
  const platform=t.block(p,0,0,w,d,0)
  platform.platform=true
  if(!p.landing)t.roof(p,0,0,w,d,h,p.canopy)
  if(p.core){
    const [u,v,gap=0]=p.core
    if(gap){
      for(const s of sides)t.block(p,s*(u+gap)*.25,0,(u-gap)*.5,v,h)
    }else t.block(p,0,0,u,v,h)
  }
  if(!p.landing)columns(t,p)
  for(const [face,gap] of options.guards??[])balustrade(t,p,face,gap)
  return p
}

export function ziyun(t){
  const x=2401,z=5206.8125
  imperialCourt(t)
  const terrace=t.data.grade(x,z)+10.46
  const p=chamber(t,x,z,53.25,33.375,terrace,28.63,'ziyun',{
    margin:3.33,canopy:6.17,core:[36.4,17.5,8.1],palace:true,reflect:true,
    guards:[[0,13.2],[2,18.1]]
  })
  const front=z-p.d*.5,back=z+p.d*.5
  stair(t,x,5163.37,front,18.1,terrace)
  stair(t,x,5248.88,back,13.2,terrace)
  t.walk([x,front+.28],[x,back-.28],()=>terrace,4.76,'park')
  for(const s of sides){
    t.walk([x-22.2,z+10.93*s],[x+22.2,z+10.93*s],()=>terrace,5.9,'park')
    const u=x+41.75*s
    for(const v of [5199,5218.5]){
      const projection=v===5199
      const guards=[[0,0],[2,0],[s===1?3:1,0],[s===1?1:3,4]]
      chamber(t,u,v,11,11,terrace,10.11,projection?'terrace':'',{
        reflect:projection,guards,margin:2.04,canopy:5.78
      })
    }
    const from=x+26.625*s,to=u-5.5*s
    const nodes=Array.from({length:9},(_,i)=>{
      const q=i/8
      return [from+q*(to-from),5199,terrace+4.34*q*(1-q)]
    })
    walkline(t,nodes,3.79,{stone:true})
    const axis=(from+to)*.5
    chamber(t,axis,5218.5,Math.abs(to-from),3.79,terrace,0,'',{
      guards:[[0,3.58],[2,0]],landing:true
    })
    stair(t,axis,5260.625,5220.395,3.58,terrace)
    for(const [a,b] of [[front,5197],[5201,5216.5],[5220.5,back]]){
      p.rails.push([s>0?3:1,s>0?z-b:a-z,s>0?z-a:b-z,26.45])
      t.block(p,26.45*s,(a+b)*.5-z,.17,b-a,1.12)
    }
  }
}

function imperialCourt(t){
  const north=[],south=[],shelf=[]
  // The ceremonial apron between the staircase and the water is open.
  t.plot({x:2401,z:5156},119,67)
  chamber(t,2401,5128.51,88.3,5.63,430.17,0,'',{
    landing:true,base:427.74,guards:[[2,0],[1,0],[3,0]]
  })
  for(const s of sides){
    const x=2401+s*31.4375
    const y=t.data.land(x,5304.375)+.135
    chamber(t,x+5.93*s,5269.625,18,8.25,432.617+.116*s,7.41,'',{
      angle:PI/2,core:[11.62,3.53],canopy:4.26,margin:1.21
    })
    chamber(t,x-6.81*s,5291.82,17.375,8.75,433.233+.136*s,7.87,'',{
      angle:PI/2,core:[11.26,4.6],canopy:4.37,margin:1.06
    })
    walkline(t,[[x,5278.625],[x,5304.375,y],[2401+s*9.875,5304.375,433.38]],
      2.87,{raised:false,roof:true})
    for(let i=0;i<6;i++)north.push([2401+s*(5.63+8.22*i),5148])
    for(const z of [5161,5170,5179,5188])shelf.push([2401+s*15.17,z],[2401+s*37.51,z])
    for(const z of [5266,5276,5286])south.push([2401+s*12.54,z])
  }
  let prev
  for(const x of [2357.63,2381.55,2396.67,2417.84,2440.5]){
    const z=5134
    const central=x===2381.55
    const width=central?7.91:.76
    const p=t.add('lotus',x,z,{central,y:t.data.land(x,z)+.097})
    t.block(p,0,0,width,width,central?22.89:8.36)
    if(prev)prev.next={d:p.x-prev.x,high:p.y+(central?13.73:7.03)}
    prev=p
    north.push([x,z,false,true])
  }
  const watch=court(t,2401,5143.82,101.13,25.38,north)
  watch([2353,5139.63],[2447,5139.63],7.25)
  watch([2354,5145.11],[2449,5145.11],9)
  const entry=court(t,2401,5173.62,90.33,32.996,shelf)
  entry([2359,5159],[2443,5159])
  for(const s of sides)entry([2401+s*11.7,5163],[2401+s*11.7,5189])
  const back=court(t,2401,5277.47,40.14,29.77,south)
  back([2383,5272],[2419,5272],7.1)
  walkline(t,[[2401,5248.88],[2401,5262.59]],9.19,{raised:false,paving:.17})
  walkline(t,[[2401,5286.2],[2401,5291.875,433.38]],8.1,{raised:false})
  chamber(t,2401,5300.5625,19.75,17.375,433.38,13.03,'yuan',{
    core:[13.87,9.68,6.84],double:true
  })
  t.walk([2401,5292],[2401,5309],()=>433.38,6.5,'park')
}
