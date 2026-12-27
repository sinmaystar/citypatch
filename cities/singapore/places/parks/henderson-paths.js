// Ground-level joins for the Henderson deck. The shaded stair descends
// to Henderson Road. The other fork passes through Mount Faber Plaza.
import {contains} from '../../map/data.js'
const {min,max,hypot,abs,ceil,round}=Math
const mix=(a,b,t)=>a+(b-a)*t
function hull(points){
  const p=points.flatMap(q=>[q.x,q.z])
  return {left:min(...points.map(q=>q.x)),top:min(...points.map(q=>q.z)),right:max(...points.map(q=>q.x)),bottom:max(...points.map(q=>q.z)),pts:p}
}
function expand(p){
  const a=[]
  for(let i=0;i<p.length;i+=2)a.push([p[i],p[i+1]])
  return a
}
function segments(pts){
  const q=pts.map(([x,z,w])=>({x,z,w,s:0}))
  for(let i=0;i<q.length;i++){
    const a=q[i],b=q[i+1]
    if(b){
      a.len=hypot(b.x-a.x,b.z-a.z)
      a.dx=(b.x-a.x)/a.len;a.dz=(b.z-a.z)/a.len
      b.s=a.s+a.len
    }
    const before=q[i-1]||a,after=b?a:before
    const scale=1/(1+before.dx*after.dx+before.dz*after.dz)
    a.rx=(before.dz+after.dz)*scale
    a.rz=-(before.dx+after.dx)*scale
  }
  return q
}
function nearest(q,x,z){
  let best=1e7,u,v=1e5,width=0
  for(let i=1;i<q.length;i++){
    const a=q[i-1],b=q[i]
    const ds=(x-a.x)*a.dx+(z-a.z)*a.dz
    const t=max(0,min(ds,a.len))
    const x0=x-a.x-a.dx*t,z0=z-a.z-a.dz*t,d=x0*x0+z0*z0
    if(d>=best)continue
    best=d;u=a.s+t;v=d
    width=mix(a.w,b.w,t/a.len)
  }
  return {u,v,width}
}
function addLane(sg,list,id,pts,source,rise,forced,stone=true){
  const q=segments(pts),end=q.at(-1).s
  function p(s,w=0,y=0){
    let i=1
    while(i<q.length-1&&q[i].s<s)i++
    const a=q[i-1],b=q[i],k=(s-a.s)/a.len,r=mix(a.w,b.w,k)
    return {x:a.x+a.dx*(s-a.s)+mix(a.rx,b.rx,k)*r*w,z:a.z+a.dz*(s-a.s)+mix(a.rz,b.rz,k)*r*w,y,s,w}
  }
  // Sample the transverse slope on both sides. A forward and reverse
  // grade envelope stops the centre or outer edge lifting through the slab.
  const marks=[]
  for(let i=1;i<q.length;i++){
    const a=q[i-1],n=ceil(a.len/(rise?.344:.667))
    for(let j=0;j<n;j++)marks.push(a.s+a.len*j/n)
  }
  marks.push(end)
  const heights=marks.map(s=>{
    let high=.1
    for(let k=-1;k<=1;k+=.25){
      const v=p(s,k)
      high=max(high,sg.land(v.x,v.z))
    }
    return max(high+.081,forced(s,end))
  })
  const grade=rise?.327:.153
  for(let i=1;i<heights.length;i++)heights[i]=max(heights[i],heights[i-1]-grade*(marks[i]-marks[i-1]))
  for(let i=marks.length-2;i>=0;i--)heights[i]=max(heights[i],heights[i+1]-grade*(marks[i+1]-marks[i]))
  if(rise){
    const y=heights[0]
    for(let i=0;i<heights.length;i++)heights[i]=y+Math.ceil((heights[i]-y)/rise-.00001)*rise
  }
  function at(s){
    let i=0,j=marks.length-1
    while(i+1<j){
      const b=(i+j)>>1
      if(marks[b]>s)j=b;else i=b
    }
    return rise?heights[i]:mix(heights[i],heights[j],(s-marks[i])/(marks[j]-marks[i]))
  }
  const a={
    id,q,marks,heights,at,point:p,end,rise,stone,
    test(x,z,upTo){
      const k=nearest(q,x,z)
      return k.v<(k.width+.039)**2&&at(k.u)<=upTo+.04
    },
    y(x,z){return at(nearest(q,x,z).u)},
    clear(x,z,margin){
      const k=nearest(q,x,z)
      return k.v<(k.width+margin)**2
    }
  }
  if(source){
    source.civic=id
    source.civicY=(x,z)=>a.y(x,z)
    source.civicWalk=Float32Array.from(pts.flatMap(([x,z])=>[x,z]))
  }
  list.push(a)
  return a
}
function platform(list,name,points,height){
  const f=hull(points)
  const a={id:name,polygon:points,level:height,
    test(x,z,upTo){return upTo+.03>=height&&contains(f,x,z)},
    y(){return height},clear(x,z){return contains(f,x,z)}}
  list.push(a)
  return a
}
export function ridgePathways(sg,q,point){
  const routes=q.paths,all=q.approach
  const stair=routes.find(f=>f.pts.length>20&&f.flags&16)
  const faber=routes.find(f=>f.pts.at(-2)===-7294.75)
  const spur=routes.find(f=>f.pts.length===4&&f.pts[0]<-7500)
  const plazaHeight=61.462
  const p1=point(273.97,-3.85),p2=point(273.97,3.727)
  const flare=[p1,[-7303.92,-71.39],[-7295.83,-64.979],[-7291.61,-65.16],
    [-7291.34,-73.72],[-7293.83,-77.88],[-7303.24,-83.924],[-7305.98,-85.747],p2]
  platform(all,'Faber Plaza',flare.map(p=>Array.isArray(p)?{x:p[0],z:p[1]}:p),plazaHeight)
  const cheek=point(273.93,-3.89)
  sg.obstacle([cheek.x,cheek.z,-7303.92,-71.39,-7304.103,-71.299,cheek.x-.183,cheek.z+.081],plazaHeight-.197,1.227)
  for(const f of routes){
    if(f===stair||f===spur||f===faber)continue
    f.civic='Plaza'
    f.civicY=()=>plazaHeight
  }
  if(faber){
    addLane(sg,all,'Faber',
      expand(faber.pts).map(([x,z],i)=>[x,z,i===3?2.33:1.886]),faber,0,
      (s,l)=>plazaHeight-min(.679,s*.071))
  }
  if(stair){
    const lane=addLane(sg,all,'Henderson Steps',
      [[-7304.94,-81.47,1.386],[-7305.43,-88.37,1.275],
        [-7307.06,-97.785,1.196],[-7307.065,-103.14,1.196],
        ...expand(stair.pts).slice(1).map(([x,z],i)=>[x,z,i>8?1.13:1.077])],
      stair,.148,(s,l)=>s<6?61.462:s<24?61.462-(s-6)*.133:-1)
    const y=max(...lane.heights.filter((_,i)=>lane.marks[i]>14.6&&lane.marks[i]<22.7))
    for(let i=0;i<lane.heights.length;i++){
      const d=max(0,15.18-lane.marks[i],lane.marks[i]-22.79)
      lane.heights[i]=max(lane.heights[i],y-lane.rise*Math.floor(d/0.448))
    }
    platform(all,'Hut',[[-7315.13,-103.58],[-7307.69,-103.58],[-7307.69,-97.17],[-7315.13,-97.17]].map(([x,z])=>({x,z})),y)
    q.shelterY=y
    for(const dx of [-1.812,1.812])for(const dz of [-1.911,1.911]){
      const x=-7312.1+dx,z=-100.6+dz,d=.177
      sg.obstacle([x-d,z-d,x+d,z-d,x+d,z+d,x-d,z+d],y,2.497)
    }
  }
  if(spur){
    const last=point(37.407,-3.869)
    const t=sg.ways.find(f=>f.pts[0]===-7541.875&&f.pts[1]===-264.625&&f.flags&16)
    if(t){
      t.pts=t.pts.slice(0,-4)
      t.civicWalk=t.pts
    }
    addLane(sg,all,'Hill link',
      [[-7521.125,-199.25,.986],[-7516.25,-197.625,.985],[-7512.014,-195.981,.986],[last.x,last.z,.986]],
      spur,0,(s,l)=>mix(71.184,last.y+.026,s/l),false)
  }
  addLane(sg,all,'Hill Gate',[[-7531.75,-230,1.166],[-7531.5,-226.875,3.673]],null,0,
    (s,l)=>mix(71.608,72.132,s/l),false)
  // A solitary plaza tree echoes the Mount Faber nutmeg, with arched
  // leaves below the rim of the timber bench. Keep the branch paths free.
  const c=Math.cos(.634),d=Math.sin(.634),beds=sg.serpentineBeds??=[]
  const coord=(u,v)=>[-7300.43+c*u-d*v,-74.231+d*u+c*v]
  const grow=(u,v,k,angle,w,h,t,r)=>{
    const [x,z]=coord(u,v)
    beds.push([x,plazaHeight+.069,z,k,angle,w,h,t,r])
  }
  grow(-.691,.073,22,2.116,1.612,.904,1,185)
  for(let i=0;i<37;i++){
    const u=-2.907+.487*Math.floor(i/3)+.073*Math.cos(i*9.49)
    const v=(i%3-1)*.528+.067*Math.sin(i*4.21)
    if((u+.691)**2+(v-.073)**2<.22)continue
    grow(u,v,23,i*2.9973,.846+.095*Math.sin(i*7.4),.862+.173*Math.cos(i*8.532),i%5,64)
  }
  sg.obstacle([[-3.329,-1.335],[3.329,-1.335],[3.329,1.335],[-3.329,1.335]]
    .flatMap(([u,v])=>coord(u,v)),plazaHeight,.478)
  // At the stair edges use the grade of the actual bank. Taller
  // heliconia only where a railing separates the trail from the planting.
  const foliage=(v,i,h,k=7)=>{
    const y=sg.land(v.x,v.z)
    if(y<=.6||y<v.y-1.027||y>v.y+.19||sg.inside(v.x,v.z))return
    beds.push([v.x,y-.033,v.z,k,i*2.39,.826*h,h,(i*3)%5,67])
  }
  for(const lane of all){
    if(lane.marks&&lane.id!=='Hill Gate'){
      for(let i=1;i*1.41<lane.end-1.7;i++){
        const s=1.41*i,a=Math.cos(s*1.261)
        if(lane.rise&&(s<4.391||s>13.143&&s<25.011))continue
        const side=i%2?1:-1
        const v=lane.point(s,side*(1.781+.26*a),lane.at(s))
        foliage(v,i,.947+.367*Math.sin(s*2.41),i%4===2?5:i%4?7:9)
        if(i%3)foliage(lane.point(s,-side*(1.414-.219*a),lane.at(s)),i,.681+.116*a,23)
      }
    }
    if(!lane.marks||!lane.rise&&lane.id!=='Hill link')continue
    lane.rail=[]
    for(const side of [-1,1]){
      const n=ceil(lane.end/1.612)
      for(let i=0;i<n;i++){
        const s=lane.end*i/n,t=lane.end*(i+1)/n
        if(!i||i===n-1||side>0&&s<22.9&&t>14.9)continue
        const a=lane.point(s,side*.946,lane.at(s)),b=lane.point(t,side*.946,lane.at(t))
        const c=lane.point(t,side*1.02),d=lane.point(s,side*1.02)
        lane.rail.push({a,b})
        sg.obstacle([a.x,a.z,b.x,b.z,c.x,c.z,d.x,d.z],0,max(a.y,b.y)+.947,min(a.y,b.y)-.32)
      }
    }
  }
}

