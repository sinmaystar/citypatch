import {paint} from './materials.js'
import names from './inscriptions.json' with {type:'json'}

const stone=paint(0x998f84,2,.083)
const steel=paint(0x696c69,9,.151)
const blade=paint(0x414247,9,.198)
const dark=paint(0x292c2a,9,.126)
const bronze=paint(0x9a783e,10,.56)
const chestnut=paint(0x87313a,11,.31)
const canvas=paint(0x8c7c75,11,.149)
const hem=paint(0x594745,12,.102)
const lit=paint(0xffce92,0,-1.25)
const screen=paint(0x253c44,9,.88)
const led=paint(0x75e9c9,0,-1.16)

const glass=paint(0x253140,9,.541)
const roof=paint(0x303443,9,.187),flashing=paint(0x545565,9,.226)
const stucco=paint(0x6b6668,2,.221),thread=paint(0xe7dac1,12,.364)

// Both small kiosks stand outside the scanner channels. The roof
// over each one extends beyond its footprint over the side walk.
export function checkpoint(data,surface,place,z){
 const y=x=>surface(x,z)
 function fixture(x,w,d,h){
  const a=w/2,b=d/2,base=y(x)
  data.obstacle([x-a,z-b,x+a,z-b,x+a,z+b,x-a,z+b],base-.06,h+.06)
  return [x,base]
 }
 const gates=[-76,-74,-72,-70,-68,-58,-56,-54,-52].map(x=>fixture(x,.39,1.58,1.58))
 const posts=[-67.38,-50.37].map(x=>fixture(x,.541,.541,3.52))
 const barriers=[[-66.5,-64.5],[-61.5,-59.5]].map(([a,b])=>{
  const [,height]=fixture((a+b)/2,b-a,.18,1.05)
  return [a,b,height]
 })
 const kiosks=[]
 for(const [centre,width] of [[-78.92,4.71],[-47.16,5.10]]){
  const [u,v]=fixture(centre,3.384,3.47,3.48)
  const a=width/2,b=2.053
  data.obstacle([u-a,z-b,u+a,z-b,u+a,z+b,u-a,z+b],v,3.794,3.176)
  kiosks.push({x:u,y:v,width})
 }
 const meter=fixture(-76.7,.934,.671,.846)
 const x=-72
 const canopy=[x,y(x),z]
 for(const side of [-1,1]){
  for(const end of [-1,1]){
   const u=x+side*4.61,v=z+end*1.152
   data.obstacle([u-.074,v-.074,u+.074,v-.074,u+.074,v+.074,u-.074,v+.074],y(x)-.14,3.35)
  }
 }
 data.obstacle([x-5,z-1.93,x+5,z-1.93,x+5,z+1.93,x-5,z+1.93],y(x),3.616,2.944)
 place(canopy,{kind:'entry',gates,posts,barriers,canopy,kiosks,meter})
}

function kiosk(k,{x,y,width},z){
 const box=(tone,u,h,v,w,d,l)=>k.box(tone,x+u,y+h,z+v,w,d,l)
 box(stucco,0,1.597,0,3.384,3.274,3.47)
 box(roof,0,3.441,0,width-.15,.482,3.91)
 box(flashing,0,3.694,0,width,.129,4.106)
 box(roof,0,3.753,0,width-.135,.082,3.978)
 if(k.level<0)return
 box(dark,0,3.232,0,width-.092,.096,3.996)
 box(stone,0,.138,0,3.426,.306,3.516)
 for(const sign of [-1,1]){
  const pane=(tone,u,h,v,w,d,l)=>box(tone,u,h,v*sign,w,d,l)
  const face=(tone,u,h,v,w,d,l)=>box(tone,v*sign,h,u,l,d,w)
  for(const part of [pane,face]){
   const t=part===pane?1.735:1.692
   part(roof,0,1.892,t+.025,2.816,1.446,.091)
   part(glass,0,1.916,t+.079,2.723,1.334,.044)
   part(flashing,0,1.148,t+.13,2.885,.092,.332)
   part(lit,0,3.18,t+.079,2.416,.042,.081)
   if(!k.near)continue
   for(const u of [-1.446,1.446])part(roof,u,1.72,t+.019,.104,2.974,.143)
   for(const u of [-.481,.481])part(steel,u,1.919,t+.112,.043,1.412,.04)
   for(const h of [1.372,2.397])part(steel,0,h,t+.115,2.726,.051,.038)
   for(const h of [.34,2.972])part(bronze,0,h,t+.039,2.761,.041,.053)
  }
  k.glow([x,y+3.156,z+sign*1.847],1.641,.263,.152,.081)
 }
 if(!k.near)return
 const side=x< -63?-1:1
 box(roof,side*1.849,1.436,.874,.098,2.654,.969)
 box(glass,side*1.902,1.989,.874,.017,1.034,.783)
 box(bronze,side*1.944,1.177,.603,.091,.334,.072)
 box(roof,0,3.403,2.01,1.857,.41,.063)
 const q=(u,h)=>[x+u,y+h,z+2.047]
 k.title(names.gate,q(-.722,3.206),q(.722,3.206),q(.722,3.594),q(-.722,3.594))
}

function scanner(k,x,y,z){
 k.box(blade,x,y+.061,z,.39,.166,1.58)
 k.box(steel,x,y+.526,z,.35,.907,1.51)
 k.box(dark,x,y+1.027,z,.379,.116,1.574)
 k.box(bronze,x,y+.954,z,.368,.032,1.54)
 k.box(chestnut,x,y+.538,z+.767,.296,.717,.051)
 k.box(blade,x,y+1.226,z+.49,.066,.309,.102)
 k.box(steel,x,y+1.384,z+.49,.323,.39,.075)
 k.box(screen,x,y+1.394,z+.537,.282,.306,.032)
 if(!k.fine)return
 k.box(led,x,y+1.296,z+.558,.219,.021,.011)
 k.box(led,x,y+1.014,z+.791,.176,.041,.01)
 for(const sign of [-1,1]){
  k.box(steel,x+sign*.183,y+.50,z-.08,.041,.71,.491)
  k.rod(dark,[x+sign*.194,y+.33,z-.317],[x+sign*.194,y+.33,z+.163],.041)
  k.box(bronze,x+sign*.162,y+.473,z+.783,.029,.819,.034)
 }
}

function awning(k,x,y,z){
 for(const side of [-1,1])for(const end of [-1,1]){
  const u=x+side*4.61,v=z+end*1.152
  k.box(steel,u,y+.081,v,.276,.189,.274)
  k.box(hem,u,y+1.622,v,.089,3.146,.089)
  k.rod(steel,[u,y+2.29,v],[u-side*.56,y+3.03,v],.027)
  k.rod(steel,[u,y+2.51,v],[u,y+3.03,z+end*1.80],.027)
 }
 for(const sign of [-1,1]){
  k.box(hem,x,y+3.063,z+sign*1.81,9.94,.173,.168)
  k.box(lit,x,y+2.972,z+sign*1.563,8.16,.037,.039)
  const p=(u,v,h)=>[x+u,y+h,z+sign*v]
  k.face(canvas,p(-5,1.93,3.14),p(5,1.93,3.14),p(5,.008,3.618),p(-5,.008,3.618))
  k.face(hem,p(-5,1.93,2.947),p(5,1.93,2.947),p(5,1.93,3.14),p(-5,1.93,3.14))
  for(const side of [-1,1])k.face(canvas,p(side*5,0,3.617),p(side*5,1.93,3.14),p(side*5,0,3.14))
  for(let i=-5;i<=5;i++){
   k.rod(hem,p(i,1.88,3.109),p(i,0,3.578),.037)
   k.rod(steel,p(i,1.91,3.151),p(i,0,3.63),.012)
  }
  if(!k.near)continue
  for(let i=0;i<24;i++){
   const a=10*i/24-5,b=10*(i+1)/24-5
   const u=p(a,1.931,2.95),v=p(b,1.931,2.95),w=p((a+b)/2,1.931,2.874)
   k.face(hem,u,v,w)
   if(!k.fine)continue
   k.rod(thread,u,w,.012,.012,4)
   k.rod(thread,w,v,.012,.012,4)
   if(i%4===1){
    const x=(a+b)/2,h=3.029
    k.face(thread,p(x-.103,1.939,h),p(x,1.939,h-.072),p(x+.103,1.939,h),p(x,1.939,h+.072))
    k.face(hem,p(x-.049,1.944,h),p(x,1.944,h-.041),p(x+.049,1.944,h),p(x,1.944,h+.041))
   }
  }
 }
 k.box(steel,x,y+3.615,z,10.04,.071,.117)
 k.box(hem,x,y+3.116,z,9.98,.13,2.61)
 k.glow([x,y+2.73,z],1.64,.51,.325,.161)
}

function foldingFence(k,left,right,y,z){
 const centre=(left+right)/2
 for(const h of [.18,.983])k.box(blade,centre,y+h,z,right-left,.043,.063)
 const n=Math.ceil((right-left)/.39)
 for(let j=0;j<=n;j++){
  const x=left+(right-left)*j/n
  k.box(dark,x,y+.554,z,.035,1.019,.043)
  k.rod(steel,[x,y+.081,z],[x,y+.096,z+.104],.075,.075,7)
  if(j===n||!k.fine)continue
  const u=left+(right-left)*(j+1)/n
  for(const s of [-1,1]){
   const v=z+s*.038
   k.rod(blade,[x,y+.57+s*.345,v],[u,y+.57-s*.345,v],.018)
  }
 }
}

export function arrival(k,{gates,barriers,posts,canopy,kiosks,meter}){
 const [x,y,z]=canopy
 for(const house of kiosks)kiosk(k,house,z)
 if(k.level<0)return
 awning(k,x,y,z)
 if(!k.near)return
 for(const [a,b] of gates)scanner(k,a,b,z)
 for(const [a,b,h] of barriers)foldingFence(k,a,b,h,z)
 for(const [a,b] of posts){
  k.box(stone,a,b+.164,z,.541,.342,.541)
  k.box(steel,a,b+1.689,z,.125,2.79,.124)
  k.box(bronze,a,b+2.631,z,.966,1.61,.145)
  k.box(dark,a,b+2.63,z+.069,.914,1.55,.047)
  k.box(dark,a,b+3.465,z,1.103,.104,.293)
  const title=(text,h)=>k.title(text,[a-.421,b+h,z+.096],[a+.421,b+h,z+.096],
   [a+.421,b+h+.278,z+.096],[a-.421,b+h+.278,z+.096])
  title(a<x+10?names.enter:names.leave,2.493)
  title(names.gate,2.172)
  const sign=(u,h)=>[a+u,b+h,z+.118]
  const line=(u,h,v,t)=>k.rod(thread,sign(u,h),sign(v,t),.023,.023,5)
  line(-.218,2.889,-.218,3.167)
  line(.218,2.889,.218,3.167)
  line(-.218,3.167,0,3.288)
  line(.218,3.167,0,3.288)
  line(0,2.886,0,3.141)
  for(const d of [-1,1])line(d*.117,3.027,0,3.141)
  k.glow([a,b+2.69,z+.12],.42)
 }
 const [a,b]=meter
 k.box(stone,a,b+.116,z+.081,.943,.273,.66)
 k.box(steel,a,b+.462,z+.081,.643,.604,.426)
 k.rod(blade,[a,b+.722,z],[a-.15,b+.872,z+.17],.248,.224,8)
}
