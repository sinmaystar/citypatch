import {forecourt} from './forecourt.js'
import {chamber,stair} from './palace.js'
import {court} from './terraces.js'

const sides=[-1,1]
const {PI,abs}=Math

function upperFloor(t,p){
  const {gallery:y,stairway:s,voidX,voidZ}=p
  const floor=(l,r,a,b)=>{
    const u=(l+r)*.5,v=(a+b)*.5
    const tile={...p,x:p.x+u,z:p.z+v}
    p.slabs.push([l,r,a,b])
    t.plot(tile,r-l,b-a,()=>p.y+y)
    const base=t.block(p,u,v,r-l,b-a,y,y-.435)
    base.platform=true
    t.shelter(base)
  }
  const stop=(a,b,x,z)=>{
    const dx=x-a,dz=z-b
    p.rails.push([a,b,x,z])
    t.block(p,(a+x)*.5,(b+z)*.5,abs(dx)+.161,abs(dz)+.161,y+1.18,y-.039)
  }
  const inside=s.axis-s.width*.5,outside=s.axis+s.width*.5
  const {w,d}=p.upper
  floor(-voidX,voidX,-d,-voidZ)
  floor(-voidX,voidX,voidZ,d)
  for(const side of sides){
    const slab=(l,r,a,b)=>side<0?floor(-r,-l,a,b):floor(l,r,a,b)
    slab(voidX,inside,-d,d)
    slab(inside,outside,-d,s.top)
    slab(inside,outside,s.bottom,d)
    slab(outside,w,-d,d)
    // At each stair opening the top tread is the only unguarded edge.
    stop(inside*side,s.top,inside*side,s.bottom)
    stop(outside*side,s.top,outside*side,s.bottom)
    stop(inside*side,s.bottom,outside*side,s.bottom)
    stop(voidX*side,-voidZ,voidX*side,voidZ)
    stop(-voidX,voidZ*side,voidX,voidZ*side)
    stop((w-.146)*side,-d+.146,(w-.146)*side,d-.146)
    stop(-w+.146,(d-.146)*side,w-.146,(d-.146)*side)
    stair(t,p.x+side*s.axis,p.z+s.bottom,p.z+s.top,s.width,p.y+y,{indoor:true,base:p.y})
  }
}

// The frame has a wide centre opening on each axis. Walls are interrupted
// at doorways, with a separate lintel volume above walking height.
function frame(t,p,upper){
  const y=upper?p.gallery:0
  const w=upper?13.77:16.79,d=upper?12.46:15.41
  const ceiling=upper?5.34:5.21
  const columns=[]
  const walls=[]
  function post(x,z){
    columns.push([x,z])
    t.block(p,x,z,.567,.567,y+ceiling,y)
  }
  for(const s of sides){
    for(let j=0;j<=7;j++)post((j*2/7-1)*w,d*s)
    for(let j=1;j<7;j++)post(w*s,(j*2/7-1)*d)
  }
  const rx=upper?12.48:13.517,rz=upper?11.17:12.814
  for(let i=0;i<4;i++){
    const site={...p,angle:i*PI/2}
    const r=i%2?rz:rx,v=i%2?rx:rz
    const gate=i%2?(upper?1.26:1.67):2.661
    walls.push({i,r,v,gate})
    for(const s of sides){
      t.block(site,(r+gate)*s*.5,v,r-gate,.296,y+ceiling,y)
    }
    t.block(site,0,v,gate*2,.321,y+ceiling,y+3.77)
  }
  p.tiers.push({x:p.x,y:p.y+y,z:p.z,angle:0,columns,walls,w,d,ceiling,upper})
}

function yuejiang(t){
  const x=3463.125,z=7077.25,w=40,d=37.04
  const y=t.data.land(x,z)+1.812
  const p=t.add('yuejiang',x,z,{w,d,y,h:26.43,canopy:5.63,reflect:true,tower:true,
    upper:{w:16.04,d:14.456},stairway:{axis:10.3,width:3.52,top:-9.39,bottom:8.98},
    voidX:5.18,voidZ:4.59,gallery:7.23,slabs:[],rails:[],tiers:[],exhibits:[]})
  chamber(t,x,z,w,d,y,0,'',{base:y-3.19,landing:true,ashlar:true,guards:[[0,11.83],[1,0],[2,14.21],[3,0]]})
  t.roof(p,0,0,31.47,27.613,p.h,p.gallery+5.13)
  for(const s of sides){
    t.roof(p,s*17.99,0,4.51,d,7.09,5.036)
    t.roof(p,0,s*16.16,31.47,4.722,7.09,5.036)
  }
  stair(t,x,7047.875,z-d*.5,14.17,y,{ashlar:true})
  stair(t,x,7102.375,z+d*.5,11.81,y,{ashlar:true})
  upperFloor(t,p)
  frame(t,p,false)
  frame(t,p,true)
  for(const a of sides)for(const b of sides)t.block(p,p.voidX*a,p.voidZ*b,.56,.56,12.33)
  for(const s of sides){
    for(const v of [-7.192,.21,7.16]){
      const u=6.514*s
      p.exhibits.push({u,v,style:v<0?'ewer':v>1?'horse':'cup'})
      t.block(p,u,v,1.724,1.762,2.161)
    }
  }
  t.walk([x,z-15.04],[x,z+15.04],()=>y,8.47,'park')
  t.walk([x-8.06,z-10.33],[x+8.06,z-10.33],()=>y,9.17,'park')
  t.walk([x-7.55,z-7.37],[x+7.55,z-7.37],()=>y+p.gallery,8.72,'park')
  t.walk([x-9.36,z-13.294],[x+9.36,z-13.294],()=>y+p.gallery,11.26,'park')
  return p
}

export function southBank(t){
  const visit=court(t,3460.25,7078.5,100.128,69.64,[
    [3449.67,7047.79],[3476.58,7047.79],[3437.25,7063.51],[3437.25,7089.27],
    [3453.27,7102.77],[3473.07,7102.77],[3441.49,7107.61],[3485.34,7107.61]
  ])
  forecourt(t,yuejiang(t).x)
  visit([3434.61,7105.83],[3468.59,7105.83],8.41)
  for(let z=7051.75;z<7096;z+=7.42)visit([3432.53,z],[3432.53,z+7.42],10.55)
}
