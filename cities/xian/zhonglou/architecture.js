import {ShapeUtils,Vector2} from 'three'
import {position} from '../heritage/layout.js'
import {courses,fanPlan,halfBays,tileLift} from './roofs.js'
import {P,paint} from './material.js'
import {sign} from './artwork.js'

const {PI,cos,sin,atan2,hypot,max,min,floor}=Math

export function frame(batch,x,y,z,angle=0){
 return batch.facade({x,y,z,angle})
}
export function turn(m,u,v,angle=0){
 const [x,z]=position(m.frame,u,v)
 const site=m.frame.site
 return frame(m.batch,x,site.y,z,site.angle+angle)
}
export function side(batch,y,a,b,c,d){
 const m=frame(batch,(a+c)/2,y,(b+d)/2,atan2(d-b,c-a))
 m.span=hypot(c-a,d-b)
 return m
}
export function eachWall(batch,site,fn,pts=site.f.pts){
 for(let i=0;i<pts.length;i+=2){
  const j=(i+2)%pts.length
  const m=side(batch,site.y,pts[i],pts[i+1],pts[j],pts[j+1])
  if(m.span>.01)fn(m,m.span,i/2)
 }
}
export function cap(m,points,y,finish,well){
 const contour=points.map(([x,z])=>new Vector2(x,z))
 const holes=well?[well.map(([x,z])=>new Vector2(x,z))]:[]
 const vertices=well?points.concat(well):points
 for(const [i,j,k] of ShapeUtils.triangulateShape(contour,holes)){
  const vertex=i=>[vertices[i][0],y,vertices[i][1]]
  m.quad(finish,vertex(i),vertex(j),vertex(k),vertex(k))
 }
}
export function shell(batch,site,mat,base=-2,top=site.h,pts=site.f.pts){
 const contour=[]
 for(let i=0;i<pts.length;i+=2)contour.push([pts[i],pts[i+1]])
 const world=frame(batch,0,site.y,0)
 cap(world,contour,top,P.roof,batch.level>=0?site.well:null)
 eachWall(batch,site,(m,w,i)=>{
  const gap=site.retail??site.foyer
  const finish=typeof mat==='function'?mat(i,w):mat
  const wall=(l,b,r,t)=>m.wall(l-w/2,b,r-w/2,t,0,finish,finish.uv,[.67,.67,.94,.94])
  if(i===gap?.edge&&m.level>=0){
   wall(0,base,gap.start,top)
   wall(gap.start,gap.head,gap.end,top)
   wall(gap.end,base,w,top)
  }else wall(0,base,w,top)
  if(m.level>=0&&w>=.6&&i!==site.openParapet&&!site.tiledEaves)m.box(0,top-.15,0,w+.17,.6,.31,P.granite)
 },pts)
}
export function plantRoom(m,{w,d,base:y,rise:h,fans=fanPlan(w,d)}){
 const x=0,z=0
 if(m.level< -1)return
 m.box(x,y,z,w,h,d,P.ash)
 m.box(x,y+h,z,w+.34,.16,d+.35,P.dark)
 if(m.level<0)return
 const half=w/2
 for(const dir of [-1,1]){
  const s=turn(m,x,z+dir*(d/2+.02),dir===1?0:PI)
  s.wall(-half+.33,.23+y,half-.33,y+h-.26,0,P.steel)
  for(let j=.34;j<h-.24;j+=.29){
   s.wall(-half+.31,y+j,half-.31,y+j+.08,.13,P.aluminum)
  }
 }
 for(const {x:u,r} of fans){
  const v=y+h+.16
  m.rod([u,v,z],[u,v+.32,z],r,P.aluminum,10,r,false)
  m.rod([u,v+.303,z],[u,v+.33,z],r,P.aluminum,10)
  m.rod([u,v+.31,z],[u,v+.34,z],r*.92,P.steel,10)
  if(m.level<1)continue
  for(let k=0;k<6;k++){
   const a=k*PI/3,X=cos(a)*r*.87,Z=sin(a)*r*.87
   m.quad(P.grout,[u,v+.36,z],[u+X*.6,v+.36,z+Z*.6],
    [u+X,v+.38,z+Z],[u+X*.85-Z*.32,v+.38,z+Z*.85+X*.32])
  }
 }
}

export function tablet(m,id,x,y,v,w,h,color,light){
 const text=sign(id,color,light)
 const half=.5*min(w,text.aspect*h)
 m.wall(x-half,y,x+half,y+h,v,text)
}

export function lantern(m,x,y,z,r,hook=y+r*1.38){
 const n=m.level>1?12:8
 m.rod([x,y+r*.75,z],[x,hook,z],r*.052,P.wood,5)
 m.rod([x,y+r*.64,z],[x,y+r*.8,z],r*.46,P.gold,n)
 for(let i=0;i<4;i++){
  const a=(i-2)*.55,b=a+.55
  m.rod([x,y+r*.78*sin(a),z],[x,y+r*.78*sin(b),z],r*cos(a),P.red,n,r*cos(b),false)
 }
 m.rod([x,y-r*.82,z],[x,y-r*.68,z],r*.49,P.gold,n)
 m.rod([x,y-r*1.56,z],[x,y-r*.78,z],r*.12,P.gold,6,r*.08)
}

const posters={
 dumplings:P.steamed,mutton:P.bowl,innEast:P.lattice,inn:P.lattice,
 snow:P.cup,chicken:P.lattice,burger:P.lattice,lemon:P.cup,plum:P.cup,herb:P.vase,
 gold:P.ring,goods:P.ring,gem:P.ring,jewelry:P.ring,jade:P.ring,
 craft:P.vase,workshop:P.vase,antique:P.vase,fashion:P.silk,silk:P.silk,art:P.vase,porcelain:P.vase,
 cafe:P.cup,coffee:P.cup,milk:P.cup,tea:P.cup,flavor:P.cup,
 paris:P.bottle,beauty:P.bottle,skin:P.bottle
}
export const poster=name=>posters[name]??P.lattice
const cabinets=[P.wood,P.lacquer,P.enamel,P.brass,P.aluminum]

function steamer(m,x,v,y,n){
 const bamboo=paint(0xe2b07c,.42,0,.23)
 for(let j=0;j<n;j++){
  const a=y+j*.21
  m.rod([x,a,v],[x,a+.19,v],.187,bamboo,10,.187,j===n-1)
  m.rod([x,a+.15,v],[x,a+.178,v],.194,P.wood,10,.194,false)
 }
 const top=y+n*.21
 for(const u of [-.094,0,.094]){
  m.rod([x+u,top,v],[x+u,top+.078,v],.055,P.ivory,6,.016)
 }
}
export function displayLight(m,x,v,w,base,id){
 if(!m.batch.lights)return
 const n=max(1,Math.ceil(w/4.75))
 const cool=id==='phone'
 for(let i=0;i<n;i++){
  const [u,z]=position(m.frame,x+w*((i+.5)/n-.5),v+1.17)
  m.batch.lights.push({x:u,z,y:m.frame.site.y+base,k:cool?1:2,r:cool?5.75:5.4,gain:id?.63:.36})
 }
}

export function storefront(m,g,x,v,w,base,h,id,tone,index=0,display){
 const l=x-w/2,r=x+w/2,b=base+h
 const lip=max(.74,h*.227)
 const soffit=b-lip
 const head=paint(tone,.24,0,.22)
 m.box(x,soffit,v+.22,w-.045,lip,.47,head)
 if(id)tablet(m,id,x,soffit+.087*lip,v+.47,min(w*.91,lip*5.94),lip*.82)
 m.wall(l,base-1.52,r,soffit,v+.024,P.glass)
 m.box(x,base+.08,v+.28,w,.22,.55,P.dark)
 if(m.level<1)return
 displayLight(m,x,v,w,base,id)
 m.box(x,soffit-.082,v+.33,w,.074,.61,P.strip)
 const count=max(2,Math.round(w/2.16)),width=w/count
 for(let i=0;i<=count;i++){
  const u=l+i*width
  if(i===0||i===count)m.box(u,base-.58,v+.468,.24,soffit-base+.64,.158,P.steel)
  else m.wall(u-.035,base-.58,u+.035,soffit+.06,v+.496,P.steel)
  if(i===count)break
  const a=u+.058,c=u+width-.058
  if(g)g.wall(a,base+.24,c,soffit,v+.474,P.glass)
  if(m.level>=2&&(id==='mutton'||id==='dumplings')&&Math.abs(i-count/2)<1.2){
   const mid=(a+c)/2
   m.box(mid,base+.07,v+.23,c-a,1.24,.39,P.wood)
   m.box(mid,base+1.275,v+.24,c-a,.113,.41,P.counter)
   m.wall(a,base+.34,c,base+1,v+.431,P.lattice)
   m.wall(a,soffit-.81,c,soffit-.26,v+.218,P.frieze)
   for(const side of [-1,1])steamer(m,mid+side*.397,v+.232,base+1.39,3+(i+side)%3)
  }else if((i+index)%7===1){
   m.wall(a,base+.42,c,soffit-.23,v+.078,poster(id))
  }else if(m.level>=2&&(i+index)%3===0){
   const mid=(a+c)/2
   if(display?.(m,mid,v,base,width,id,index+i))continue
   m.box(mid,base+.25,v+.195,width-.15,.58,.295,cabinets[(index+i)%5])
   for(let j=0;j<3;j++){
    const y=base+.85+.61*j
    m.floor(a,v+.061,c,v+.384,y,P.brass)
    m.wall(a,y,c,y+.036,v+.384,P.brass)
    for(let k=0;k<4;k++){
     const u=mid+(k-1.5)*width*.21
     const extent=.11+.022*j
     m.wall(u-extent,y+.041,u+extent,y+.31+.137*((i+j+k)%2),v+.258,
      [P.gold,P.ivory,P.vermilion,P.enamel,P.cream][(j+i+k+index)%5])
    }
   }
  }else {
   m.wall(a,base+.32,c,soffit-.073,v+.074,P.window,[i+index,0,i+index+1,1])
   if(m.level>=2){
    m.wall(a,base+.15,c,base+.56,v+.231,P.steel)
    m.wall(a,base+1.14,c,base+1.17,v+.23,P.brass)
    if(i%2===1)m.wall(a+.24,base+.46,c-.21,base+1.09,v+.183,P.lattice)
   }
  }
 }
 if(m.level>1){
  m.box(x,soffit-.61,v+.46,w,.059,.13,P.aluminum)
  for(const s of [-1,1])m.box(x+s*.17,base+.8,v+.57,.04,.74,.061,P.brass)
 }
}

const fired=paint(0x504e4a,.104,0,.427)
const drip=paint(0x605e58,.116,0,.315)
const bead=paint(0x94856e,.21,0,.37)
const eavesChannel=paint(0x474342,3.1,0,.25,8)
const moduleWidth=.281
const profile=Array.from({length:8},(_,i)=>[cos(i*PI/4),sin(i*PI/4)])

function endTile(f,x,y,z,length,back,mat,rosette){
 // The plate and pan tiles cover the underside of the barrel. Its visible
 // half and the round antefix can share their rim.
 const edge=profile.map(([u,v])=>[x+u*.086,y+v*.086,z+.137])
 const foot=i=>[x+profile[i][0]*.065,back+profile[i][1]*.065,z-length]
 for(let i=0;i<4;i++)f.quad(mat,edge[i],foot(i),foot(i+1),edge[i+1])
 const lip=[.72,.93,1,.9]
 if(!rosette){
  for(let i=1;i<4;i++)f.quad(drip,edge[0],edge[2*i-1],edge[2*i],edge[2*i+1],undefined,lip)
 }else{
  const tip=[x,y,z+.166]
  for(let i=0;i<8;i+=2)f.quad(bead,tip,edge[i],edge[i+1],edge[(i+2)%8])
 }
}

function eaveTiles(f,half,run,y,height,inset){
 const n=floor(half/moduleWidth)
 const row=Math.min(.544,inset*.6)
 for(let j=-n;j<=n;j++){
  const x=j*moduleWidth
  if(half-Math.abs(x)<.22)continue
  const dy=y+tileLift(height,x/half,0)
  const length=Math.min(row,half-Math.abs(x)-.12)
  const rear=y+tileLift(height,x/(half-length),length/inset)
  endTile(f,x,dy+.034,run,length,rear+.043,j%4?fired:drip,j%5===0)
 }
}

export function drumRoof(m,{x=0,z=0,base:y,w,d,rise:height,eave:overhang}){
 const lip=y+.25
 m.box(x,y-.16,z,w,.56,d,P.wood)
 for(let side=0;side<4;side++){
  const dir=side%2===0
  const f=turn(m,x,z,side*PI/2)
  const half=(dir?w:d)/2+overhang,run=(dir?d:w)/2+overhang
  const ridge=max(0,half-run),inset=min(half,run)
  if(m.level>=2)eaveTiles(f,half,run,y,height,inset)
  const segments=m.level===2?2*halfBays:m.level>0?12:4
  const spans=m.level===2?courses:3
  const point=(u,t)=>[u*(half-inset*t),y+tileLift(height,u,t),run-inset*t]
  for(let i=0;i<segments;i++){
   const a=i*2/segments-1,b=a+2/segments
   const p=point(a,0),q=point(b,0)
   f.beam(p[0],p[1]-.26,q[0],q[1]-.26,run,.28,.21,P.steel,undefined,m.level>=0?eavesChannel:P.steel)
   for(let j=0;j<spans;j++){
    const c=j/spans,e=(j+1)/spans
    const lower=(half-inset*c)/moduleWidth,upper=(half-inset*e)/moduleWidth
    f.quad(P.slate,point(a,c),point(b,c),point(b,e),point(a,e),
     [a*lower,c*inset*3,b*lower,c*inset*3,b*upper,e*inset*3,a*upper,e*inset*3])
   }
  }
  for(let j=0;j<4;j++)f.rod(point(1,j/4),point(1,(j+1)/4),.16,P.steel,6,.15,false)
  if(w===d&&side===0)f.rod([0,lip+height-.108,0],[0,lip+height+.137,0],.261,fired,10,.157)
  if(ridge>0&&side<2)f.box(0,lip+height-.09,0,ridge*2+.59,.35,.55,P.steel)
 }
}

export function rooftops(batch,site){
 if(site.hips)for(const roof of site.hips)drumRoof(batch.facade(roof.frame.site),roof)
 if(site.rooms&&batch.level>=-1)for(const room of site.rooms)plantRoom(batch.facade(room.frame.site),room)
}
