import {index} from '../../../src/engine/survey/data.js'
import {paint} from './materials.js'

const {abs,ceil,hypot,min,max}=Math

// Survey way 369790057 ends at the lip of the central terrace. The
// ticket shop is a separate point on the west side of the screening line.
export const landing=999.45,checkPoint=1010.42

// X, crest Z and the landward end of the fill. Follow the turns in the
// surveyed shore (369790055) and leave a level return at each bridge.
const west=[
 [-122.1,966.7,959],[-110.9,968.2,961.9],[-92.77,973.11,961.9],
 [-85,973.6,961.9],[-79.8,975.46,969],[-74.49,981.92,975.25],[-69,981.92,975.25]
]
const east=[
 [-57,981.92,975.25],[-53,981.92,975.25],[-47.3,976.15,969],[-40,974.3,961.9],
 [-32,972.92,961.9],[-16.56,969.1,961.9],[-4.04,968.46,959]
]
const south=[
 [-122.6,1002.21],[-113.2,1003.17],[-93.2,1007.58],[-80.8,1007.83],
 [-76,1004.51],[-71.3,landing],[-69,landing],[-57,landing],[-54.7,landing],
 [-50,1004.51],[-45.2,1007.83],[-39.47,1008.98],[-14.39,1006.11],[-4.17,1005.45]
]

export function banks(data,floors,place,grade){
 // Keep the wall base, sloping face, lawn and coping on the same section.
 // Continue the photographed incline under the water even at its
 // highest corner. The promenade and the exposed slope keep their grade.
 function support(points,roofY){
  const base=min(...points.map(p=>p[1]))-5
  const high=max(...points.map(p=>p[1]))
  const f=data.obstacle(points.flatMap(([x,,z])=>[x,z]),base,high-base)
  f.platform=true
  f.roofY=roofY
  index(floors,f,0)
 }
 for(const line of [west,east,south]){
  const lawn=line===south,sign=lawn?-1:1
  const drop=4.57,depth=(lawn?3.2:6.45)*drop/3.43
  const surface=(x,z)=>grade(x,z)+(lawn?.066:.14)
  const at=(x,z,h=0)=>[x,surface(x,z)+h,z]
  for(let j=1;j<line.length;j++){
   const [x,z,u=1034]=line[j-1],[r,v,w=1034]=line[j]
   const back=[at(x,u),at(r,w)]
   const a=at(x,z),b=at(r,v)
   const c=at(r,v+depth*sign,-drop),d=at(x,z+depth*sign,-drop)
   const crest=t=>z+(v-z)*(t-x)/(r-x)
   support([a,b,back[1],back[0]],surface)
   // The collision query evaluates a face up to a body radius beyond
   // its edge. The apron must not extend uphill into the flat landing.
   support([a,b,c,d],(s,t)=>surface(s,t)-drop*max(0,sign*(t-crest(s)))/depth)
   const gap=x===-69&&r===-57
   if(!gap){
    const rear=[at(x,z-sign*.3),at(r,v-sign*.3)]
    const rail=[a,b,rear[1],rear[0]]
    const floor=min(a[1],b[1])-.1
    const f=data.obstacle(rail.flatMap(([s,,t])=>[s,t]),floor,1.21+abs(a[1]-b[1]))
    f.roofY=(x,z)=>surface(x,z)+1.04
   }
   place(a,{kind:'bank',a,b,c,d,back,lawn,gap,first:j===1,last:j===line.length-1})
  }
 }
}

const block=paint(0x68665f,5,.11),moss=paint(0x535535,5,.092)
const kerb=paint(0xb9b4a2,5,.23),flag=paint(0x979389,2,.148)
const rail=paint(0x858a7d,9,.171),foot=paint(0x85827a,5,.109)
const grass=paint(0x7b943d,30,.028),strip=paint(0xffdda1,0,-1.06)

export function revetment(k,{a,b,c,d,back,lawn,gap,first,last}){
 const mix=(a,b,t)=>a.map((u,i)=>u+(b[i]-u)*t)
 const side=lawn?-1:1
 const [l,r]=back
 // Stone under the wash line takes a green cast. The last course
 // continues under the water even at the coarsest terrain resolution.
 if(k.level<0)k.tread(block,a,b,c,d)
 else{
  const left=mix(a,d,.72),right=mix(b,c,.72)
  k.tread(block,a,b,right,left)
  k.tread(moss,left,right,c,d)
 }
 k.tread(lawn?grass:flag,a,b,r,l)
 function close(p,q,toe){
  const low=[q[0],toe[1]-.24,q[2]]
  k.face(foot,p,q,low,toe)
 }
 if(first)close(a,l,d)
 if(last)close(b,r,c)
 if(lawn)k.face(foot,l,r,[r[0],r[1]-.23,r[2]],[l[0],l[1]-.23,l[2]])
 if(gap||k.level<0)return

 const len=hypot(b[0]-a[0],b[2]-a[2]),n=ceil(len/2.29)
 const p=(distance,y,z=-.158)=>{
  const point=mix(a,b,distance/len)
  point[1]+=y
  point[2]+=side*z
  return point
 }
 const band=(tone,h,z,v,u)=>k.face(tone,p(0,h,z),p(len,h,z),p(len,v,u),p(0,v,u))
 band(kerb,-.184,.45,.115,.167)
 band(kerb,.115,.167,.115,-.418)
 band(foot,.115,-.418,0,-.418)
 band(strip,.032,.254,.07,.221)
 k.shadow(p(0,.014,-.411),p(len,.014,-.411),p(len,.014,-1.25),p(0,.014,-1.25),.48)
 for(const h of [.226,.886])k.rod(rail,p(0,h),p(len,h),.045,.045,5)
 for(let i=first?0:1;i<=n;i++){
  const s=len*i/n
  k.box(kerb,...p(s,.583),.272,.93,.269)
  if(!k.near)continue
  k.box(foot,...p(s,.206),.352,.215,.369)
  k.box(foot,...p(s,.97),.286,.067,.284)
  k.box(kerb,...p(s,1.052),.322,.109,.319)
  if(i===0)continue
  if(i%3===1)k.glow(p(s,.093,.37),1.48,.389,.164,.054)
  if(k.fine)for(let j=1;j<10;j++){
   const t=s-j*len/n/10
   k.rod(rail,p(t,.23),p(t,.89),.022,.022,4)
  }
 }
}
