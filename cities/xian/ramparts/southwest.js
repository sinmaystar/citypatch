import {paint} from './materials.js'

const {PI,cos,sin,acos,asin}=Math
const rim=paint(0x8b8276,5,.249),stone=paint(0x77736b,1,.103)
const grey=paint(0x626564,9,.044),worn=paint(0xa29782,13,.276)

// Fit to the 13 vertices along the inner edge of the moat park
// (OSM 246573697). The upper brick courses taper towards the crest.
const cx=-2055.31,cz=854.44,radius=10.386,platform=1.9
const flights=14,rise=platform/flights,run=.296

export function southwest(kit,x,y,z,width){
 const top=y+platform,center=[cx,top,cz]
 const p=(r,a,h=top)=>[cx+r*cos(a),h,cz+r*sin(a)]
 const first=asin((z-cz)/radius),last=-acos((x-cx)/radius)
 const south=p(radius,first,y),west=p(radius,last,y)
 const corner=[x,y,z],east=[x+width,y,z],north=[x,y,z-width]
 kit.slab([corner,east,[x+width,y,z-width],north])
 kit.edge(east,south,'outer',-1)
 kit.edge(west,north,'outer',-1)

 // Follow the outside all the way from the south curtain to the west
 // curtain. The open sector faces into the city, towards the cycle way.
 const segments=22
 let a=p(radius,first)
 for(let i=1;i<=segments;i++){
  const t=first+(last+2*PI-first)*i/segments
  const b=i===segments?p(radius,last):p(radius,t)
  kit.slab([center,b,a])
  // Keep the upper silhouette at the fitted radius. The visible
  // faces broaden by about eleven centimetres per metre of drop.
  const slope=.11/radius
  kit.edge(a,b,i%3===2?'parade':'outer',-1,false,[
   (a[0]-cx)*slope,(b[0]-cx)*slope,(a[2]-cz)*slope,(b[2]-cz)*slope
  ])
  a=b
 }

 // The wheel path remains on the flat apron. The inner arc has short
 // stone steps, each with a level collision surface and a facing riser.
 const rows=[]
 for(let i=0;i<flights;i++){
  const r=radius+i*run,h=top-i*rise
  const edge=[]
  for(let j=0;j<=6;j++){
   const angle=last+(first-last)*j/6
   const b=p(r,angle,h)
   edge.push(b)
   if(!j)continue
   const a=edge[j-1]
   if(i===0)kit.slab([center,b,a])
   else{
    const inner=q=>[q[0],h,q[2]]
    kit.slab([inner(rows[i-1][j-1]),a,b,inner(rows[i-1][j])])
   }
  }
  rows.push(edge)
 }
 kit.place(center,{kind:'angle',center,rows})
}

// The records describe 16 column stones in a regular eight-sided
// foundation. Recess the traces into the paving to keep the top open.
function sockets(k,[x,y,z]){
 const half=PI/8,r=3.2/(2*sin(half))
 const p=(i,d,h)=>[x+d*cos(i*PI/4+half),y+h,z+d*sin(i*PI/4+half)]
 for(let i=0;i<8;i++){
  const a=p(i,r,.023),b=p(i+1,r,.023)
  k.tread(stone,p(i,r-.233,.016),p(i,r+.233,.016),p(i+1,r+.233,.016),p(i+1,r-.233,.016))
  if(!k.near)continue
  k.tread(rim,p(i,r-.164,.019),p(i,r+.164,.019),p(i+1,r+.164,.019),p(i+1,r-.164,.019))
  for(const t of [0,.5]){
   const u=a[0]+(b[0]-a[0])*t,v=a[2]+(b[2]-a[2])*t
   const seat=h=>[u,y+h,v]
   k.rod(grey,seat(.017),seat(.024),.249,.235,12)
   k.rod(stone,seat(.024),seat(.03),.235,.2,12)
   k.rod(worn,seat(.03),seat(.035),.2,.001,12)
  }
 }
}

export function platformTop(k,{center,rows}){
 sockets(k,center)
 const lower=([x,y,z],dy=rise)=>[x,y-dy,z]
 for(const [i,row] of rows.entries()){
  for(let j=1;j<row.length;j++){
   const a=row[j-1],b=row[j]
   k.face(stone,a,b,lower(b),lower(a))
   if(k.near)k.face(rim,a,b,lower(b,.041),lower(a,.041))
  }
  if(i===0)continue
  for(const j of [0,row.length-1]){
   const a=lower(rows[i-1][j]),b=row[j],height=(flights-i)*rise
   k.face(stone,a,b,lower(b,height),lower(a,height))
  }
 }
}

// Two flights on the city side share a high landing. Keep the measured
// step paths (838033054 and 838033055) inside the parapets and the path
// on the wall (447563464) through the corner clear in both directions.
export function stairHead(side){
 if(side==='W')return {bottom:786,top:821}
 if(side==='S')return {bottom:-1982.875,top:-2019.75}
}

export function citySteps(kit,grade,head,west,inner,join){
 const [x,y,z]=inner(join)
 const apron=[-2030.57,y,831.064]
 const wall=inner(head.top)
 const low=inner(head.bottom)
 low[1]=grade(low[0],low[2])+.085
 const first=west?[-2031.57,low[1],low[2]]:[low[0],low[1],828.939]
 const last=west?[apron[0],y,head.top]:[head.top,y,apron[2]]
 kit.slab([first,last,wall,low],'stairs')
 kit.slab([wall,[x,y,z],apron,last])
 const sign=west?-1:1
 kit.edge(first,last,'cheek',sign)
 kit.edge(last,apron,'inner',sign)
}
