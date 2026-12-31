import {paint} from './materials.js'
import plaques from './inscriptions.json' with {type:'json'}

const {atan2,hypot,max,min,round}=Math
const grey=paint(0x807d77,1,.142),stone=paint(0xafaba1,5,.242)
const sill=paint(0x605e5b,5,.134),iron=paint(0x373230,9,.133)
const glass=paint(0x334551,37,.162),silk=paint(0x746452,0,1.26)
const gold=paint(0xb89151,10,.951),wood=paint(0x53312c,11,.519)
const rafter=paint(0x642d22,8,.47),shadow=paint(0x29282e,0,.092)
const cream=paint(0xcabeb0,13,.215),dusk=paint(0x3a3c43,0,.134)
const lamp=paint(0xfad295,0,-1.788),lit=paint(0xffdfaf,0,-3.112)
const velvet=paint(0x215e4b,0,.52),jade=paint(0x43ae72,10,1.739)
const litSilk=paint(0xe8daca,13,.691)
const vermilion=paint(0xad281c,12,.681)
export const shopSigns=new Map([[8,plaques.jade],[13,plaques.jewels],[17,plaques.gold],[21,plaques.jade],[27,plaques.jewels],[36,plaques.jade]])

function display(k,q,flat,u,w,y,variant){
 const base=y+.73
 flat(silk,u-w*.36,u+w*.36,base,base+1.16,.107)
 flat(variant===2?velvet:iron,u-w*.337,u+w*.337,base+.063,base+1.09,.114)
 flat(gold,u-w*.36,u+w*.36,base+.146,base+.19,.12)
 flat(cream,u-w*.34,u+w*.34,base-.097,base+.16,.116)
 flat(lit,u-w*.338,u+w*.338,base+1.048,base+1.09,.122)
 if(!k.fine)return
 const count=variant===1?2:3
 for(let j=0;j<count;j++){
  const t=u+((j+.5)/count-.5)*w*.638
  const large=j===1&&count===3,s=large?1.12:variant===1?1.09:.819
  const stand=(d,h,v=.134)=>q(t+d*s,base+.191+h*s,v)
  const bust=variant===2?shadow:litSilk
  k.face(bust,stand(-.147,0),stand(.147,0),stand(.209,.398),stand(-.209,.398))
  k.face(bust,stand(-.209,.398),stand(.209,.398),stand(.095,.597),stand(-.095,.597))
  const pendant=variant===1||large?jade:gold
  for(const sign of [-1,1])k.rod(gold,stand(0,.253,.15),stand(.121*sign,.519,.15),.014,.008,4)
  k.rod(pendant,stand(0,.15,.166),stand(0,.24,.166),.042,.026,6)
 }
}

function bay(k,q,flat,bar,u,w,y,entry,variant){
 const l=u-w*.5,r=u+w*.5
 flat(glass,l,r,y,4.37,.077)
 flat(shadow,l,r,5.6,9.38,.073)
 flat(dusk,l,r,11.303,14.06,.054)
 if(k.level<0)return
 flat(sill,l,r,4.09,4.57,.111)
 flat(cream,l,r,5.457,7.34,.089)
 flat(cream,l,r,13.48,13.96,.081)
 bar(wood,l,9.838,.106,.232,9.492,.267)
 bar(stone,l,(4.85+y)/2,.092,.32,4.85-y,.318)
 bar(sill,l,y+.266,.136,.381,.608,.357)
 if(!k.near)return
 for(const v of [7.36,9.15,11.44,13.61])bar(wood,u,v,.131,w,.139,.151)
 const n=max(3,round(w/.67))
 for(let i=1;i<n;i++){
  const x=l+w*i/n
  flat(wood,x-.041,x+.041,7.36,9.181,.141)
  flat(wood,x-.048,x+.048,11.5,13.58,.138)
 }
 for(const v of [7.752,8.787,11.914,13.104])flat(rafter,l,r,v-.036,v+.036,.147)
 if(entry){
  const a=min(1.44,w*.409)
  bar(iron,u,3.575,.138,2*a,.13,.127)
  for(const i of [-1,0,1])bar(iron,u+a*i,(3.55+y)/2,.139,.074,3.55-y,.116)
  for(const dir of [-1,1]){
   const t=u+dir*.146
   k.rod(gold,q(t,y+.839,.23),q(t,y+1.577,.23),.027,.027,5)
   for(const h of [.839,1.577])k.rod(gold,q(t,y+h,.149),q(t,y+h,.239),.023,.023,4)
  }
 }else{
  flat(stone,l,r,y-.09,y+.602,.109)
  display(k,q,flat,u,w,y,variant)
  if(w>2.1){
   for(const d of [-1,1])flat(iron,u+d*.391*w-.03,u+d*.391*w+.03,y+.47,4.08,.106)
   for(const h of [2.19,3.38])flat(gold,l,r,h,h+.037,.118)
  }
 }
 flat(lamp,l+.261,r-.261,3.762,3.809,.155)
 if(k.fine)for(const h of [7.545,8.967,11.716,13.363]){
  for(let j=0;j<n;j++){
   const t=l+(j+.5)*w/n
   const a=q(t-.149,h,.151),b=q(t,h+.123,.151),c=q(t+.149,h,.151),d=q(t,h-.123,.151)
   k.face(gold,a,b,c,d)
  }
 }
}

export function shopWalls(k,data,wall,y,inset,lintel){
 for(let i=0;i<wall.length;i++){
  const [x,z]=wall[i],[a,b]=wall[(i+1)%wall.length]
  const w=hypot(a-x,b-z),c=(a-x)/w,s=(b-z)/w,angle=atan2(s,c)
  const q=(u,h,d=0)=>[x+c*u-s*d,y+h,z+s*u+c*d-(i===1&&h<lintel?inset:0)]
  const flat=(tone,l,r,lo,hi,d)=>k.face(tone,q(l,lo,d),q(r,lo,d),q(r,hi,d),q(l,hi,d))
  const bar=(tone,u,h,d,width,height,depth)=>k.box(tone,...q(u,h,d),width,height,depth,angle)
  if(i===1){
   const a=q(0,lintel),b=q(w,lintel),l=q(0,lintel-.004),r=q(w,lintel-.004)
   flat(grey,0,w,-1.34,lintel-.004,0)
   flat(grey,0,w,lintel,14.996,0)
   k.face(cream,a,b,r,l)
   const grade=([x,,z])=>[x,data.land(x,z)+.117,z]
   k.tread(stone,grade(a),grade(b),grade(r),grade(l))
  }else flat(grey,0,w,-1.34,14.996,0)
  if(w<1.96||i===0)continue
  const count=max(1,round(w/3.23)),pitch=w/count,mid=w/2
  const title=shopSigns.get(i)
  for(let j=0;j<count;j++){
   const u=(j+.5)*pitch
   const [a,,b]=q(u,0)
   bay(k,q,flat,bar,u,pitch,data.land(a,b)-y+.117,title&&j===Math.floor(count*.5),(i+j)%3)
  }
  if(k.level<0)continue
  for(const h of [5.11,9.74,14.36]){
   bar(rafter,mid,h-.177,.167,w,.359,.445)
   bar(gold,mid,h-.114,.416,w,.043,.049)
   bar(lamp,mid,h+.024,.243,w,.071,.116)
  }
  if(!title)continue
  const half=min(4.61,w*.457)
  bar(vermilion,mid,6.45,.236,half*2+.216,1.896,.287)
  k.title(title,q(mid-half,5.618,.41),q(mid+half,5.618,.41),q(mid+half,7.255,.41),q(mid-half,7.255,.41))
  bar(sill,mid,5.282,.656,w+.053,.381,1.481)
  bar(lit,mid,5.222,1.425,w,.071,.079)
  if(!k.near)continue
  for(const h of [5.503,7.398])bar(gold,mid,h,.279,2*half+.412,.114,.28)
  for(let j=0;j<count;j++){
   const t=(j+.5)*pitch
   bar(lamp,t,5.071,1.14,.267,.073,.292)
   k.glow(q(t,5.038,1.194),1.57,.183,.105,.054)
  }
 }
}

export function terraceGarden(k,garden,y,beds){
 for(const [x,z,w,d] of beds){
  k.box(stone,x,y+.242,z,w,.508,d)
  k.box(velvet,x,y+.488,z,w-.313,.059,d-.313)
  if(k.near){
   for(const i of [-1,1])k.box(sill,x+i*(w/2-.082),y+.487,z,.191,.096,d+.021)
   for(const i of [-1,1])k.box(sill,x,y+.487,z+i*(d/2-.086),w,.096,.18)
  }
 }
 for(let i=0;i<garden.length;i++){
  const a=garden[i],b=garden[(i+1)%garden.length]
  const p=(t,h)=>[a[0]+(b[0]-a[0])*t,y+h,a[2]+(b[2]-a[2])*t]
  k.rod(iron,p(0,1.052),p(1,1.052),.065,.065,5)
  if(k.level<0)continue
  const n=Math.ceil(hypot(a[0]-b[0],a[2]-b[2])/1.856)
  for(let j=0;j<n;j++){
   const t=j/n
   k.rod(iron,p(t,.03),p(t,1.063),.053,.053,5)
   if(!k.near)continue
   for(let v=0;v<2;v++)k.rod(iron,p((j+v)/n,.231),p((j+1-v)/n,.94),.018,.018,4)
  }
 }
}
