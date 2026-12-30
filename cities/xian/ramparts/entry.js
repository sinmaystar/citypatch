import {paint} from './materials.js'
import names from './inscriptions.json' with {type:'json'}

const stone=paint(0x998f84,2,.083)
const steel=paint(0x696c69,9,.151)
const blade=paint(0x414247,9,.198)
const dark=paint(0x292c2a,9,.126)
const bronze=paint(0x9a783e,10,.56)
const chestnut=paint(0x87313a,11,.31)
const canvas=paint(0x93837b,16,.071)
const hem=paint(0x675955,12,.07)
const lit=paint(0xffce92,0,-1.25)
const screen=paint(0x253c44,9,.88)
const led=paint(0x75e9c9,0,-1.16)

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
  if(k.fine)for(let j=0;j<34;j++){
   const a=j*10/34-5,b=(j+1)*10/34-5
   k.face(canvas,p(a,1.93,2.949),p(b,1.93,2.949),p(b-.052,1.93,2.88),p(a+.052,1.93,2.88))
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

export function arrival(k,data,{gates,barriers,posts,canopy}){
 if(k.level<0)return
 const [x,y,z]=canopy
 awning(k,x,y,z)
 if(!k.near)return
 for(const [a,b] of gates)scanner(k,a,b,z)
 for(const [a,b,h] of barriers)foldingFence(k,a,b,h,z)
 for(const [a,b] of posts){
  k.box(stone,a,b+.164,z,.541,.342,.541)
  k.box(steel,a,b+1.689,z,.125,2.79,.124)
  k.box(bronze,a,b+2.731,z,.966,1.227,.145)
  k.box(dark,a,b+2.73,z+.069,.914,1.168,.047)
  k.box(dark,a,b+3.334,z,1.103,.104,.293)
  const title=(text,h)=>k.title(text,[a-.421,b+h,z+.096],[a+.421,b+h,z+.096],
   [a+.421,b+h+.278,z+.096],[a-.421,b+h+.278,z+.096])
  title(a<x+10?names.enter:names.leave,2.689)
  title(names.gate,2.378)
  k.glow([a,b+2.69,z+.12],.42)
 }
 for(const a of [-76.7,-50.26]){
  const b=data.ramparts.surface(a,z),side=a< -63?-1:1
  k.box(stone,a,b+.116,z+.081,.943,.273,.66)
  k.box(steel,a,b+.462,z+.081,.643,.604,.426)
  k.rod(blade,[a,b+.722,z],[a+side*.15,b+.872,z+.17],.248,.224,8)
 }
}
