import {sanctuary} from './sanctuary-plan.js'
import {belfry} from './belfry-plan.js'
import {templeGate} from './gatehouse.js'
import {joinery} from './storeys.js'
import {quarterAt,quarters} from './quarters.js'
import halls from './halls.json' with {type:'json'}

// East/south metres in the Xi'an survey. Half-spans describe the masonry,
// not the outline of the roof. Side order is south, west, north, east.
const towers=[
 {id:'bell',x:-60.625,z:-1.3125,angle:-.0127,w:17.75,d:17.75,deck:8.6,h:36,
  arch:3,spring:2.45,entry:2,colX:10.25,colZ:10.25},
 {id:'drum',x:-384.375,z:-84.5,angle:-.003,w:26.3,d:19,deck:7.7,h:34,
  arch:3,spring:2.52,entry:3,colX:18.3,colZ:10.45},
 {id:'great',x:1512.6875,z:4570.65625,angle:.003,w:22.85,d:23.4,deck:4.2,h:64.517,
  // Floor, half-span and clear wall height. The plaza reflection also
  // reads these triples. Intermediate dimensions follow the south view.
  tiers:[[4.2,12.75,7.36],[14.23,11.57,4.59],[21.88,10.41,4.3],[29.24,9.32,4.03],
   [36.29,8.24,3.68],[42.94,7.13,3.42],[49.33,5.98,3.32]],
  crown:[[54.4,6.62],[55.19,5.13],[56.23,3.62],[57.07,2.72],[57.89,2.2],[58.53,1.92],[59.19,1.33]]},
 {id:'little',x:-520.4375,z:2240.625,angle:-.008,w:11.69,d:11.69,deck:3.2,h:43.94,
  // Approximate the curve from front and oblique views. The lower
  // storeys expose more wall between eaves than the top ones.
  crown:[[41.92,2.51]],
  tiers:[[3.2,5.69,5.98],[10.78,5.34,1.6],[14.16,5.26,1.53],[17.42,5.16,1.47],
   [20.54,5.03,1.4],[23.52,4.87,1.33],[26.38,4.67,1.26],[29.08,4.44,1.19],
   [31.64,4.17,1.13],[34.03,3.87,1.06],[36.26,3.54,.99],[38.32,3.17,.92],[40.2,2.77,.85]]}
]

export const bellTower=towers[0]
export const stoneBays=23,stoneCap=1.146
export const bellStand={
 side:1,u:-14.1,v:14.1,span:1.31,depth:.632,beam:3.54,
 lip:.683,radius:.825,casting:2.47
}

// W/N corner of the original ring, ridge height, inscription and entrance.
// Include the small pavilions flanking the stairs. Leave ticket booths intact.
const corner=(x,z)=>x+z*524288
const hallByCorner=new Map(halls.map(row=>[corner(row[0],row[1]),row]))

const primary=new Set([
 corner(-80.5,-21.25),corner(-70.75,-12),
 corner(-407.5,-101),corner(-421.375,-103.625),
 corner(1499.25,4557.375),corner(-526.125,2233.75)
])

export function claimsHeritage(f){
 if(f.left< -555||f.right>1598||f.top< -104||f.top>4760)return false
 if(primary.has(corner(f.left,f.top)))return true
 if(f.flags&2&&Math.abs(f.x-1512.6875)<1&&Math.abs(f.z-4570.65625)<3)return true
 return hallByCorner.has(corner(f.left,f.top))||!!quarterAt(f)
}

export function face(site,i){
 const angle=site.angle+i*Math.PI/2
 return {site,i,c:Math.cos(angle),s:Math.sin(angle),w:i%2?site.d:site.w,d:i%2?site.w:site.d}
}
export function position({site,c,s},u,v){
 return [site.x+c*u-s*v,site.z+s*u+c*v]
}
function obstacle(data,frame,x,z,w,d,top,bottom=0){
 const pts=[...position(frame,x-w,z-d),...position(frame,x+w,z-d),
  ...position(frame,x+w,z+d),...position(frame,x-w,z+d)]
 return data.obstacle(pts,frame.site.y,top,bottom)
}

export function posts({site,i}){
 const w=i%2?site.colZ:site.colX,d=i%2?site.colX:site.colZ
 if(site.id==='bell')return {w,d,row:[-w,2.3-w,-3.91,-1.44,1.44,3.91,w-2.3,w]}
 const n=7
 const step=(w*2-4.6)/(n-2)
 const row=[-w]
 for(let k=1;k<n;k++)row.push(-w+2.3+step*(k-1))
 row.push(w)
 return {w,d,row}
}

// u follows the stair run, v is its centreline. Landings use equal heights.
function flight(data,site,i,start,end,v,depth,low,high,n){
 const frame=face(site,i),x=(start+end)/2,w=Math.abs(end-start)/2
 const slab=obstacle(data,frame,x,v,w,depth/2,high)
 const top=u=>low+(high-low)*Math.max(1,Math.min(n,Math.ceil((u-start)*n/(end-start))))/n
 if(high>low){
  slab.roofY=(x,z)=>site.y+top((x-site.x)*frame.c+(z-site.z)*frame.s)
  // A full-height camera prism would hide the player on the lower treads.
  slab.noLens=true
 }
 site.stairs.push({frame,start,end,v,depth,low,high,n,top})
}

function balustrades(data,site){
 const {deck,arch,entry,landing,stairs}=site
 const pieces=[],joints=new Set()
 const span=(side,start,end,v,low,high=low)=>{
  const frame=face(site,side)
  const x=(start+end)/2,w=Math.abs(end-start)/2
  const bell=site.id==='bell'
  const height=bell?.677:site.id==='drum'&&low===deck&&high===deck?.72:1
  const rail=obstacle(data,frame,x,v,w,.1,Math.max(low,high)+height,Math.min(low,high))
  if(high!==low){
   rail.roofY=(x,z)=>site.y+height+low+(high-low)*(((x-site.x)*frame.c+(z-site.z)*frame.s-start)/(end-start))
   rail.noLens=true
  }
  const pitch=bell?(2*site.w-.36)/stoneBays:1.83
  const bays=Math.max(1,Math.round(2*w/pitch))
  const piers=[]
  if(bell)for(let i=0;i<=bays;i++){
   const u=start+(end-start)*i/bays,y=low+(high-low)*i/bays
   const pin=position(frame,u,v).map(x=>x.toFixed(3)).join(':')
   if(joints.has(pin))continue
   joints.add(pin)
   piers.push({u,y})
   const cap=obstacle(data,frame,u,v,.119,.119,y+stoneCap,y)
   if(low!==high)cap.noLens=true
  }
  pieces.push({frame,start,end,v,low,high,height,bays,piers})
 }
 for(let i=0;i<4;i++){
  const {w,d}=face(site,i)
  const gap=arch?(i===entry?arch:0):i%2?0:stairs[0].depth/2
  if(gap){
   span(i,-w+.18,-gap,d-.18,deck)
   span(i,gap,w-.18,d-.18,deck)
  }else span(i,-w+.18,w-.18,d-.18,deck)
 }
 if(landing)span(entry,-arch,arch,landing.d+2.64,deck)
 for(const {frame,start,end,v,depth,low,high} of stairs){
  if(low===high){
   const sign=Math.sign(end)
   span(entry,start,end,v+depth/2-.08,low)
   span((entry-sign+4)%4,-sign*(v-depth/2),-sign*(v+depth/2),Math.abs(end)-.08,low)
  }else if(arch){
   span(entry,start,end,v+depth/2-.08,low,high)
  }else{
   for(const sign of [-1,1])span(frame.i,start,end,v+sign*(depth/2-.08),low,high)
  }
 }
 return pieces
}

function installBell(data,site){
 const {side,u,v,span,depth,beam,lip,radius,casting}=bellStand
 const frame=face(site,side),deck=site.deck
 for(const sign of [-1,1]){
  for(const dir of [-1,1])obstacle(data,frame,u+span*sign,v+depth*dir,.143,.143,deck+beam,deck)
  obstacle(data,frame,u+span*sign,v,.143,depth+.15,deck+beam,deck+beam-.51)
 }
 obstacle(data,frame,u,v,span+.32,.162,deck+beam+.21,deck+beam-.24)
 const section=[]
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12
  section.push(...position(frame,u+radius*Math.cos(a),v+radius*Math.sin(a)))
 }
 data.obstacle(section,site.y,deck+lip+casting,deck+lip)
}

// Missing courses, read around the parapet from the south-west corner.
// The tallest surviving fragment stands to the right of the south opening.
const losses=[
 [15,13,10,9,9,10,12,15,15,8,4,2,0,1,5,11],
 [11,10,10,9,8,6,6,8,10,12,12,12,14,16,16,14],
 [14,11,7,5,5,7,11,13,14,14,13,12,12,11,12,12],
 [12,13,12,10,8,6,4,6,8,9,10,11,12,13,14,15]
]

function installCrown(data,site){
 const {base,crown}=site
 const [foot,r]=crown.at(-1)
 if(site.id==='great'){
  const bulb=site.finial=[crown.at(-1),[59.4,1.12],[59.71,.92],[60.13,1.07],[60.79,1.11],[61.15,1.01],
   [61.46,.79],[61.69,.82],[61.98,.87],[62.22,.8],[62.36,.71],[62.54,.93],[62.8,.95],
   [63.06,.77],[63.23,.55],[63.48,.5],[63.81,.43],[64.05,.354],[64.31,.195],[site.h,.096]]
  const cap=obstacle(data,base,0,0,r,r,site.h,foot)
  cap.roofY=(x,z)=>{
   const radius=Math.hypot(x-site.x,z-site.z)
   // The neck can be narrower than the bulb above it. Find the
   // highest ring reached on a vertical descent.
   for(let i=bulb.length-1;i>0;i--){
    const [top,tip]=bulb[i],[y,span]=bulb[i-1]
    if(radius<=tip)return site.y+top
    if(radius<=span)return site.y+y+(top-y)*(span-radius)/(span-tip)
   }
   return site.y+foot
  }
 }else{
  const inset=.58
  const profiles=losses.map(side=>side.map(n=>site.h-.1*n))
  site.rim={inset,profiles}
  for(const [i,edge] of profiles.entries()){
   const side=face(site,i),inner=r*inset
   const pts=[...position(side,-r,r),...position(side,r,r),...position(side,inner,inner),...position(side,-inner,inner)]
   const parapet=data.obstacle(pts,site.y,Math.max(...edge),foot)
   parapet.roofY=(x,z)=>{
    const dx=x-site.x,dz=z-site.z
    const u=(dx*side.c+dz*side.s)/Math.max(.01,dz*side.c-dx*side.s)
    const k=Math.floor((u+1)*.5*edge.length)
    return site.y+edge[Math.max(0,Math.min(edge.length-1,k))]
   }
  }
  obstacle(data,base,0,0,.042,.042,site.h,foot)
 }
}

function installPagoda(data,site){
 const {base,deck,tiers,crown}=site
 const great=site.id==='great'
 obstacle(data,base,0,0,site.w,site.d,deck)
 // One section describes the reveal, eaves and sloping roof seen by
 // both the player and the renderer. All heights are above the courtyard.
 const roof=(edge,lip,upper,top)=>{
  const slab=obstacle(data,base,0,0,edge,edge,top,lip)
  slab.roofY=(x,z)=>{
   const dx=x-site.x,dz=z-site.z
   const span=Math.max(Math.abs(dx*base.c+dz*base.s),Math.abs(dz*base.c-dx*base.s))
   return site.y+lip+(top-lip)*Math.max(0,Math.min(1,(edge-span)/(edge-upper)))
  }
 }
 site.sections=tiers.map(([y,r,h],k)=>{
  const [top,upper]=tiers[k+1]??crown[0]
  const taper=great?.09:k===0?.165:.04
  const edge=r-taper+(great?.73:.742)
  const lip=great&&k===6?top:y+h+(top-y-h)*(great?.58:.79)
  const opening=k===0?(great?1.28:.956):great?1-k*.046:.463-k*.006
  const spring=k===0?(great?2.52:2.38):great?1.94-k*.1:Math.max(.13,h*.84-opening)
  const depth=k===0?1.62:opening*.89
  if(k)obstacle(data,base,0,0,r,r,lip,y)
  else{
   // A closed door stands at the back of each vault. Let visitors
   // walk up to it without crossing into the sealed interior.
   obstacle(data,base,0,0,great?r-depth:r,r-depth,lip,deck)
   const pier=(r-opening)/2
   for(let i=0;i<4;i+=great?1:2){
    const side=face(site,i)
    for(const dir of [-1,1])obstacle(data,side,dir*(pier+opening),r-depth/2,pier,depth/2,lip,deck)
    obstacle(data,side,0,r-depth/2,opening,depth/2,lip,deck+spring)
   }
  }
  if(lip<top)roof(edge,lip,upper,top)
  else obstacle(data,base,0,0,edge,edge,top,y+h)
  return {k,y,r,h,taper,great,opening,spring,depth,edge,lip,upper,top}
 })
 for(let i=1;i<crown.length;i++)roof(crown[i-1][1],crown[i-1][0],crown[i][1],crown[i][0])
 installCrown(data,site)
}

function installTower(data,site){
 const base=site.base
 const {w,d,deck,h,arch,entry}=site
 if(arch){
  const drum=site.id==='drum'
  const dx=(w-arch)/2,dz=drum?d:(d-arch)/2
  for(const sign of [-1,1]){
   if(drum)obstacle(data,base,sign*(arch+dx),0,dx,dz,deck)
   else for(const side of [-1,1])obstacle(data,base,sign*(arch+dx),side*(arch+dz),dx,dz,deck)
  }
  if(!drum)for(let i=0;i<4;i++){
   const frame=face(site,i)
   for(const sign of [-1,1])obstacle(data,frame,sign*2.31,d-1.14,.69,.083,1.86)
  }
  const ceiling=site.spring+arch
  obstacle(data,base,0,0,w,d,deck,ceiling)
  const front=face(site,entry),edge=front.d
  const r=drum?12.4:13.65
  for(const sign of [-1,1]){
   flight(data,site,entry,sign*3.4,sign*r,edge+4.05,2.7,0,4.08,23)
   flight(data,site,entry,sign*r,sign*(r+2.55),edge+2.7,5.4,4.08,4.08,1)
   flight(data,site,entry,sign*r,sign*arch,edge+1.35,2.7,4.08,deck,25)
  }
  obstacle(data,front,0,edge+1.35,arch,1.35,deck,drum?0:ceiling)
  site.landing=front
  site.rooms=joinery(site,(...args)=>obstacle(data,base,...args))
  obstacle(data,base,0,0,drum?11:.9,1,h,26)
  for(let i=0;i<4;i++){
   const side=face(site,i),{d,row}=posts(side)
   for(const u of row.slice(1))obstacle(data,side,u,d,.215,.215,deck+4.2,deck)
  }
  if(drum){
   for(const sign of [-1,1]){
    obstacle(data,base,0,13.15*sign,15.5,.55,deck+2.2,deck)
    for(const x of [-12.3,12.3])obstacle(data,base,x,0,.85,1.8,deck+3.45,deck)
   }
  }else installBell(data,site)
 }else{
  installPagoda(data,site)
  const great=site.id==='great',length=great?6.6:4.75
  // North/south approaches run along local X of the east and west faces.
  for(const s of [-1,1])flight(data,site,1,s*(d+length),s*d,0,great?6.6:3.2,0,deck,great?24:19)
 }
}

function temple(data,f,[,,h,sign,gate,style]){
 const x=(f.left+f.right)/2,z=(f.top+f.bottom)/2
 const width=(f.right-f.left)/2,depth=(f.bottom-f.top)/2
 const side=depth>width,angle=side?(x<1513?-1:1)*Math.PI/2:0
 const w=Math.max(width,depth),d=Math.min(width,depth)
 const a=w*.79,b=d*.71
 const stacked=x<0&&w>9||h>14
 const bays=2*Math.max(1,Math.round((2*a/3.23-1)/2))+1
 const colY=Math.max(gate?2.95:0,stacked?h*.427:h*.58)
 const columns=[]
 if(w>3){
  for(let j=0;j<=bays;j++){
   const u=(j*2/bays-1)*a
   if(!gate||Math.abs(u)>1.42)columns.push(u)
  }
 }
 const site={id:'hall',x,z,y:data.land(x,z),angle,w,d,h,sign,gate,a,b,stacked,columns,colY,depository:style==='depository',pitched:style==='gable'}
 if(style==='shanmen')return templeGate(data,site)
 if(style==='mahavira'||style==='tusita')return sanctuary(data,site,style)
 if(style==='drum'||style==='bell')return belfry(data,site,style)
 const frame=face(site,0)
 for(const x of columns){
  for(const side of [-1,1])obstacle(data,frame,x,side*d*.87,.142,.142,colY)
 }
 if(gate){
  for(const s of [-1,1])obstacle(data,frame,s*(a+1.55)/2,0,(a-1.55)/2,b,colY-.62)
  obstacle(data,frame,0,0,w,d,h,colY-.67)
 }else obstacle(data,frame,0,0,a,b,h)
 return site
}

function terrace(site,x,z,maxY,y){
 if(Math.abs(x-site.x)>35||Math.abs(z-site.z)>35)return y
 const dx=x-site.x,dz=z-site.z
 const along=f=>dx*f.c+dz*f.s
 const across=f=>dz*f.c-dx*f.s
 const a=site.base,b=site.landing
 if(site.y+site.deck<=maxY&&(
   Math.abs(along(a))<=site.w&&Math.abs(across(a))<=site.d||
   b&&Math.abs(along(b))<=site.arch&&across(b)>=b.d&&across(b)<=b.d+2.7
 )){
  const floor=Math.max(y,site.y+site.deck)
  return site.rooms?site.rooms.surface(along(a),across(a),maxY,floor):floor
 }
 for(const {frame,start,end,v,depth,top} of site.stairs){
  const u=along(frame)
  if((u-start)*(u-end)>0||Math.abs(across(frame)-v)>depth/2)continue
  const step=site.y+top(u)
  if(step<=maxY)y=Math.max(y,step)
 }
 return y
}

// The inner path centres the figure and bounds its side and rear plantings.
function installPilgrim(data){
 const x=1512.75,z=4832.875
 const site={id:'pilgrim',x,z,angle:0,y:data.land(x,z),w:1.058,d:.937,plinth:1.72}
 const base=face(site,0)
 obstacle(data,base,0,0,site.w,site.d,site.plinth)
 obstacle(data,base,0,0,.86,.62,site.plinth+5.2,site.plinth)
 return site
}

export function installHeritage(data){
 const platforms=towers.map(def=>{
  const site={...def,y:data.land(def.x,def.z),stairs:[]}
  site.base=face(site,0)
  installTower(data,site)
  site.rails=balustrades(data,site)
  return site
 })
 data.heritage=[...platforms,installPilgrim(data)]
 for(const f of data.buildings){
  const row=hallByCorner.get(corner(f.left,f.top))
  if(row)data.heritage.push(temple(data,f,row))
  else if(f.left>=1432&&f.left<=1590&&f.top>=4459&&f.top<4760){
   const wing=quarterAt(f)
   if(wing)quarters(data,f,wing)
  }
 }
 const rooms=data.heritage.map(site=>site.rooms).filter(Boolean)
 // The paired pines frame Jianfu's depository. Slender conifers in
 // Ci'en break the ridge line seen past Xuanzang from the south plaza.
 // The ages, offsets and heights of these plantings are estimates.
 const trees=[
  {x:-523.35,z:2282.48,kind:'tabuliformis',h:12.28,width:.74,tint:[1.16,1.13,.99]},
  {x:-515.47,z:2282.93,kind:'tabuliformis',h:11.96,width:.71,tint:[1.16,1.13,.99]},
  {x:1506.7,z:4621,kind:'cypress',h:16.4},
  {x:1518.7,z:4621,kind:'cypress',h:15.7},
  {x:1506.7,z:4653,kind:'cypress',h:16.9},
  {x:1518.7,z:4653,kind:'cypress',h:16.1}
 ]
 return {
  trees,
  stairs:p=>rooms.some(r=>r.stairs(p)),
  enclosed:p=>rooms.some(r=>r.enclosed(p)),
  surface(x,z,maxY,y){
   for(const site of platforms)y=terrace(site,x,z,maxY,y)
   return y
  }
 }
}
