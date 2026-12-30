import {paint} from './materials.js'
import {volute} from './carving.js'

const {PI,sin,cos}=Math
const white=paint(0xe1dacc,13,.477),stone=paint(0xc3bcad,13,.31),shadow=paint(0x948c7c,1,.135)
const iron=paint(0x443d35,9,.13),wood=paint(0x574239,11,.173)
const brass=paint(0x948256,10,.427),patina=paint(0x53462a,10,.214)
const leaves=paint(0x465719,31,.022),lamp=paint(0xf5e2aa,0,-1.13)

// Ground contact and silhouette from the view looking north at the
// arrow tower. Keep an east-west crossing open in front of the planting.
export function screen(data,place,x,z,y){
 const stands=[],lanterns=[],beds=[]
 function base(u,v,h,w,d){
  data.obstacle([x+u-w,z+v-d,x+u+w,z+v-d,x+u+w,z+v+d,x+u-w,z+v+d],y,h)
 }
 base(0,0,4.43,1.574,.854)
 for(const s of [-1,1]){
  for(const [t,h,r] of [[3.069,2.11,1.062],[5.97,3.161,1.22]]){
   stands.push({u:s*t,h,r})
   base(s*t,0,h,r,.588)
  }
  lanterns.push([s*19.713,1.046])
  base(s*19.713,1.046,3.88,.399,.399)
  beds.push([s*19.113,2.712])
  base(s*19.113,2.712,1.11,3.88,.634)
 }
 place([x,y,z],{kind:'screen',x,y,z,stands,lanterns,beds})
}

function medallion(k,p,r,tone,trim,n){
 const count=k.fine?32:12
 const pt=(a,t,d)=>p(r*t*cos(a),r*t*sin(a),d*r)
 for(let i=0;i<count;i++){
  const a=2*PI*i/count,b=2*PI*(i+1)/count
  const strip=(color,r0,v0,r1,v1)=>k.face(color,pt(a,r0,v0),pt(b,r0,v0),pt(b,r1,v1),pt(a,r1,v1))
  strip(trim,1,0,.964,.041)
  strip(tone,.964,.041,.886,.063)
  strip(trim,.886,.063,.849,.022)
  k.face(trim,pt(a,.849,.022),pt(b,.849,.022),pt(0,0,.022))
 }
 if(!k.fine)return
 const q=(u,v,h)=>p(u,v,.022*r+h)
 for(let j=0;j<n;j++){
  const a=j*PI*2/n
  volute(k,q,tone,trim,.481*r*cos(a),.481*r*sin(a),a+1.871,.299*r)
  k.rod(tone,pt(a,.761,.023),pt(a,.761,.059),r*.042,r*.009,5)
 }
 volute(k,q,tone,trim,0,0,1.964,.396*r)
}

function lantern(k,p){
 k.rod(stone,p(0,0,0),p(0,.341,0),.465,.368,8)
 k.rod(white,p(0,.341,0),p(0,2.47,0),.189,.146,8)
 k.rod(stone,p(0,2.47,0),p(0,2.641,0),.148,.464,8)
 k.box(lamp,...p(0,2.878,0),.431,.468,.431)
 if(k.near){
  for(const u of [-.238,.238])for(const v of [-.238,.238]){
   k.box(stone,...p(u,2.872,v),.088,.482,.088)
  }
  k.glow(p(0,2.894,.273),.62,.498,.254,.087)
 }
 k.rod(white,p(0,3.115,0),p(0,3.267,0),.212,.793,6)
 k.rod(stone,p(0,3.267,0),p(0,3.479,0),.793,.16,6)
 k.rod(white,p(0,3.479,0),p(0,3.651,0),.164,.127,8)
 k.rod(white,p(0,3.651,0),p(0,3.894,0),.127,.007,8)
}

function planting(k,p){
 // A rounded clip with an uneven upper surface and a deeper shaded base.
 let last
 for(let i=0;i<=24;i++){
  const u=i/3-4
  const bulge=.937-.593*Math.max(0,Math.abs(u)-3.116)**2
  const curve=[]
  for(let j=0;j<=10;j++){
   const a=j*Math.PI*.152-.778
   const h=.435+.653*bulge*sin(a)+.032*sin(i*3.38+j*4.25)
   curve.push(p(u,h,.697*bulge*cos(a)))
   if(i&&j)k.face(leaves,last[j-1],curve[j-1],curve[j],last[j],.89,[0,0,1,1])
   if(j&&(i===0||i===24))k.face(leaves,curve[j-1],curve[j],p(u,.214,0))
  }
  last=curve
 }
 if(k.near)k.shadow(p(-4,.082,.51),p(4,.082,.51),p(4,.082,1.173),p(-4,.082,1.173))
}

export function monument(k,{x,y,z,stands,lanterns,beds}){
 const p=(u,h,v)=>[x+u,y+h,z+v]
 const block=(tone,u,h,w,height,d)=>k.box(tone,...p(u,h,0),w,height,d)
 const medal=(u,h,v,r,tone,trim,n)=>{
  if(k.near)medallion(k,(a,b,c)=>p(u+a,h+b,v+c),r,tone,trim,n)
 }
 block(shadow,0,.124,3.148,.248,1.708)
 block(white,0,.298,2.967,.123,1.642)
 block(stone,0,.419,2.846,.135,1.562)
 block(white,0,1.255,2.521,1.564,1.364)
 block(stone,0,2.054,2.703,.168,1.487)
 block(white,0,2.209,2.931,.157,1.632)
 block(stone,0,2.346,2.566,.124,1.516)
 k.rod(white,p(0,2.406,0),p(0,2.618,0),.833,.695,10)
 k.rod(stone,p(0,2.615,0),p(0,2.907,0),.695,.859,10)
 // The rim tilts back slightly at the top.
 const center=p(0,3.452,0)
 k.rod(white,p(0,3.371,-.38),p(0,3.533,.38),.962,.956,24)
 k.rod(stone,p(0,3.371,-.38),p(0,3.369,-.386),.962,.001,24)
 k.rod(white,p(0,3.533,.38),p(0,3.534,.385),.956,.001,24)
 if(k.near){
  medallion(k,(u,v,h)=>[center[0]+u,center[1]+.084+.978*v+.209*h,center[2]+.386-.209*v+.978*h],.919,white,stone,6)
  medal(0,1.275,.683,.641,white,stone,6)
  for(const s of [-1,1])block(stone,s*.974,1.22,.067,1.465,1.408)
 }
 for(const {u,h,r} of stands){
  const tall=h>2.8
  const start=tall?.588:.036
  const span=h-start
  block(iron,u,.182,2*r,.364,1.176)
  block(wood,u,.416,2*r-.148,.219,1.046)
  block(wood,u,start+span/2,2*r-.244,span-.19,.845)
  block(iron,u,h-.161,2*r-.038,.169,.912)
  block(iron,u,start+span/2,2*r-.431,span-.415,.86)
  if(!k.near)continue
  medal(u,tall?2.119:1.016,.431,tall?.407:.486,brass,patina,5)
  const outer=r-.181
  for(const s of [-1,1]){
   block(iron,u+s*outer,start+span/2,.159,span,.982)
   for(const v of [start+.211,h-.166]){
    const stud=d=>p(u+s*outer,v,d)
    k.rod(brass,stud(.485),stud(.549),.069,.044,7)
   }
  }
  for(const a of [.192,h-.161])for(let i=-3;i<=3;i++){
   const stud=d=>p(u+i*.224,a,d+(a<.35?.132:0))
   k.rod(brass,stud(.451),stud(.522),.032,.008,5)
  }
 }
 for(const [a,b] of lanterns)lantern(k,(u,v,w)=>p(u+a,v,w+b))
 for(const [a,b] of beds)planting(k,(u,v,w)=>p(u+a,v,w+b))
}
