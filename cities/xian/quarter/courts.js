import {face,position} from '../heritage/layout.js'

const {cos,sin,PI,abs}=Math
const east=-PI/2+.0496
const axis={x:-475,z:-257.72,angle:east}
const frame=face(axis,0)
const siteAt=(distance,across=0)=>position(frame,across,-distance)
const stone=.108

// W/N survey corners of the five principal buildings, side halls and returns.
// The open gateways replace the closed building prisms at ground level.
const corner=(x,z)=>x+z*524288
const lots=new Set([
  [-699.25,-287],[-583.875,-266.875],[-560,-266.375],[-519.25,-268.375],[-621.375,-269],
  [-624.25,-287.625],[-544.25,-283.125],[-519.625,-273.5],[-520,-251],[-626.125,-249.5],
  [-601.75,-247.875],[-545.75,-247.875],[-600.375,-286.125],[-557.5,-272],[-558.25,-253.625],
  [-519.375,-282.125],[-523.5,-282.375],[-508,-281.75],[-504.75,-245.625]
].map(([x,z])=>corner(x,z)))

export function mosqueLot(f){
  return f.left>=-700&&f.right<=-484&&f.top>=-288&&f.bottom<=-235&&lots.has(corner(f.left,f.top))
}

export function courtLift(x,z,r=0){
  if(x< -702-r||x> -476+r||z< -290-r||z> -234+r)return 0
  const u=(x-axis.x)*frame.c+(z-axis.z)*frame.s
  const v=(x-axis.x)*frame.s-(z-axis.z)*frame.c
  return abs(u)<=20.9+r&&v>=1.65-r&&v<=225+r?stone:0
}

function prismatic(data,site,n,r,bottom,top){
  const frame=face(site,0)
  const pts=[]
  for(let i=0;i<n;i++){
    const a=(i+.5)*2*PI/n
    pts.push(...position(frame,r*sin(a),r*cos(a)))
  }
  data.obstacle(pts,site.y,top,bottom)
}

// Access to the moon terrace is by three short flights. Keep the
// walking surface and camera clearance tied to the same treads.
function terrace(q,s){
  const {w,d}=s
  const depth=34.8,step=.46,h=.77
  s.deck=h
  s.slabs=[]
  s.rails=[]
  function slab(x,z,w,d,y){
    s.slabs.push({x,z,w,d,y})
    q.floor(s,x,z,w,d,y)
  }
  slab(0,(depth-d)/2,w+.93,(depth+d)/2,h)
  slab(0,-d-5.62,7.27,5.62,h)
  const rise=h/5
  for(const x of [-12.8,0,12.8]){
    for(let i=0;i<4;i++)slab(x,depth+step*(i+.5),x?1.82:3.07,step/2,h-(i+1)*rise)
  }
  function rail(x,z,half,side){
    s.rails.push({x,z,half,side})
    q.block(s,x,z,side?.102:half,side?half:.102,h+.94,h)
  }
  for(const side of [-1,1]){
    rail(side*7.02,depth-.072,3.95,false)
    rail(side*16.78,depth-.072,2.15,false)
    rail(side*18.91,(depth-d)/2,(depth+d)/2,true)
    rail(side*13.14,-d+.025,5.85,false)
  }
}

function prayer(q,s){
  const {w,d}=s
  terrace(q,s)
  const wall=7.38
  const front=d-1.36
  const bay=w*2/7
  s.bay=bay
  s.rows=[d-.42,front,-3.84,-12.94]
  s.columns=[]
  for(const z of s.rows)for(let j=0;j<=7;j++){
    if(z===front&&j>1&&j<6)continue
    if(z!==d-.42&&(j===0||j===7))continue
    const x=(j-3.5)*bay
    s.columns.push([x,z])
    q.block(s,x,z,.336,.336,wall)
  }
  q.block(s,0,0,w,d,12.9,wall-.62)
  for(const side of [-1,1]){
    q.block(s,side*w,-.68,.232,d-.68,wall)
    q.block(s,side*(w+2.22)/2,front,(w-2.22)/2,.158,wall)
    q.block(s,side*(w+5.55)/2,-d,(w-5.55)/2,.261,wall)
    q.block(s,side*6.38,-d-5.06,.234,5.18,wall)
  }
  q.block(s,0,-d-10.3,6.61,.243,wall)
  q.block(s,0,-d-9.29,3.37,1.031,6.51)
  q.block(s,0,-d-5.18,6.5,5.18,10.8,wall-.35)
}

function arcades(q,s){
  const {kind,w,d}=s
  const five=kind==='gate',wide=kind==='link'
  const open=wide?4.85:five?1.8:1.75
  const h=five?6.87:wide?4.04:4.91
  s.open=open
  s.h=h
  q.block(s,0,0,w,d,h+2.38,h-1.21)
  if(five)q.block(s,0,0,w,d,h,3.61)
  for(const side of [-1,1]){
    q.block(s,(w+open)*.5*side,0,(w-open)*.5,d-.34,h)
    if(wide)q.block(s,side*1.98,0,.19,d-.34,h)
  }
}

export function courts(data,q){
  const terrain=(a,b=0)=>data.land(...siteAt(a,b))+stone
  function place(kind,a,u,w,d,angle=east){
    const [x,z]=siteAt(a,u)
    const s={kind,x,z,y:terrain(a,u),angle,w,d,id:'hall'}
    q.add('courts',s)
    return s
  }
  q.add('lanes',{id:'court',length:223.35,inner:2.92,outer:20.9,offset:0,
    at:(t,v)=>siteAt(t+1.65,v),kerb:()=>0,base:stone},-586,-259)
  for(const side of [-1,1]){
    for(const [mid,half] of [[121,104],[8.8,7.1]]){
      const m=place('wall',mid,20.68*side,half,.17,east+PI/2)
      q.block(m,0,0,half,.17,2.99)
    }
    const g=place('screen',5.78,side*15.56,5.11,.32)
    q.block(g,0,0,g.w,g.d,3.8)
    for(const [a,w,d,span,n] of [[24,8.78,3.18,16.9,5],[59.65,10.25,3.54,16.5,5],
      [103.55,21.67,3.61,16.61,13],[138.24,11.73,3.52,16.8,7]]){
      const s=place('wing',a,side*span,w,d,east+side*PI/2)
      s.n=n
      q.block(s,0,0,w,d,6.21)
    }
    for(const a of [40.64,82.08,126.34]){
      const start=a<50?8.48:a<90?4.72:5.92
      const mid=(start+20.68)*.5,half=mid-start
      const s=place('wall',a,side*mid,half,.21)
      q.block(s,0,0,half,.21,3.18)
    }
    const wall=place('wall',225,side*10.4,10.41,.21)
    q.block(wall,0,0,wall.w,wall.d,3.29)
  }
  const screen=place('screen',5.78,0,5.55,.36)
  q.block(screen,0,0,screen.w,.36,5.61)
  for(const [kind,a,w,d] of [['gate',40.64,8.48,3.32],['grant',82.08,4.72,2.8],['link',126.34,5.92,1.96]]){
    arcades(q,place(kind,a,0,w,d))
  }
  for(const [kind,a] of [['wood',23.5],['stone',60.42]]){
    const s=place(kind,a,0,5.55,.54)
    s.posts=[-5.02,-2.13,2.13,5.02]
    const wood=kind==='wood'
    for(const x of s.posts)q.block(s,x,0,.362,.61,wood?6.78:5.75)
    q.block(s,0,0,5.56,.52,wood?7.5:5.14,wood?4.1:3.29)
  }
  for(const side of [-1,1]){
    for(const u of [3.17,5.43]){
      const s=place('lamp',34.51,side*u,.73,.25)
      q.block(s,0,0,s.w,s.d,1.79)
    }
    for(const a of [67.19,70.58]){
      const s=place('stele',a,side*3.88,.849,.56)
      q.block(s,0,0,s.w,s.d,4.27)
    }
    const s=place('pool',154.37,6.27*side,2.76,2.76)
    prismatic(data,s,16,2.75,0,.51)
    const cell=place('canopy',155.1,12.52*side,1.81,1.81)
    q.block(cell,0,0,1.85,1.85,5.44)
  }
  const tower=place('tower',105,0,4.24,4.24)
  prismatic(data,tower,8,4.24,0,14.78)
  const pavilion=place('pavilion',142.71,0,4.23,4.23)
  prismatic(data,pavilion,6,4.25,3.21,8.14)
  for(let j=0;j<6;j++){
    const a=(j+.5)*PI/3
    q.block(pavilion,4.03*sin(a),4.03*cos(a),.275,.275,3.52)
  }
  for(const side of [-1,1]){
    q.block(pavilion,side*6.17,0,2.33,2.14,5.33,2.81)
    q.block(pavilion,side*8.19,0,.23,.23,3.6)
  }
  const hall=place('prayer',197.26,0,18.07,15.94)
  prayer(q,hall)
  for(const side of [-1,1]){
    for(const [a,u,depth,width] of [[23.9,9.06,8.19,2.49],[61.1,9.24,11.8,2.49],[104.6,9.74,14.41,2.48],
      [140.58,10.67,7.54,1.83]]){
      const s=place('garden',a,side*u,width,depth)
      q.block(s,0,0,width,depth,.318)
      const n=depth>11?4:2
      for(let j=0;j<n;j++){
        const b=a+depth*((j+.5)*2/n-1)
        const [x,z]=siteAt(b,side*u+.64*sin(a+j))
        q.trees.push({x,z,y:s.y+.16,h:10+2*cos(b)+j*.68,kind:j%2?'scholar':'pine'})
      }
      for(let j=0;j<depth*1.62;j++){
        const [x,z]=siteAt(a-depth+.55+j*1.14,side*u+(j%2?1.2:-1.05))
        q.trees.push({x,z,y:s.y+.17,h:.59+.36*cos(j),kind:'shrub'})
      }
    }
  }
  for(const [a,b,u] of [[9,39,0],[45,78,.6],[88,120,5.87],[89,121,-5.98],[131,155,-.61]]){
    q.paths.push({from:siteAt(a,u),to:siteAt(b,u),y:terrain((a+b)/2,u),open:8.6,close:18,
      spacing:9.6,kind:'court'})
  }
}
