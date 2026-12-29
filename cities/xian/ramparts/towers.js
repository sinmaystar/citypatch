import {paint} from './materials.js'
import {roof} from './roofs.js'

const {atan2,round,min,max}=Math
const brick=paint(0x968f86,1,.56),limestone=paint(0x9a9894,5,.36)
const posts=paint(0x762e28,0,.67),doors=paint(0x612624,0,.49),rust=paint(0x5b2925,0,.47)
const bracket=paint(0x2a5471,0,.85),blue=paint(0x214267,0,.91)
const trim=paint(0xb39958,0,1.26),inlay=paint(0x548778,0,.73)
const glass=paint(0x221e20,0,.29),screen=paint(0x432925,0,.51),light=paint(0x392c2c,0,-.225)
const mortar=paint(0x746b5b,1,.126)
const recess=0x231e1c

function facade(frame,s,end,v){
 const {k,p,box}=frame
 const q=(u,y,d=0)=>end?p(s*(v+d),y,u):p(u,y,s*(v+d))
 const block=(color,u,y,d,w,h,z)=>end?
  box(color,s*(v+d),y,u,z,h,w):box(color,u,y,s*(v+d),w,h,z)
 const panel=(tone,a,b,c,d,z)=>k.face(tone,q(a,c,z),q(b,c,z),q(b,d,z),q(a,d,z))
 return {k,q,block,panel}
}

function lattice(wall,x,y,w,h,large){
 const {k,panel}=wall,a=x-w/2,b=x+w/2
 panel(screen,a-.107,b+.107,y-.117,y+h+.113,.031)
 panel(large?light:glass,a,b,y,y+h,.052)
 if(!k.near)return
 const n=k.fine?max(4,round(w/.255)):3
 for(let j=1;j<n;j++){
  const u=a+w*j/n
  panel(doors,u-.031,u+.031,y,y+h,.069)
 }
 for(let i=1;i<=3;i++){
  const v=y+h*i/4
  panel(doors,a,b,v-.029,v+.027,.073)
 }
 if(k.fine&&large){
  const r=min(w,h)*.236
  for(const s of [-1,1]){
   const u=x+s*r,v=y+h/2+s*r
   panel(posts,u-.034,u+.034,y+h/2-r,y+h/2+r,.082)
   panel(posts,x-r,x+r,v-.035,v+.035,.085)
  }
 }
}

function studdedDoor(wall,x,y,w,h){
 const {k,panel,block,q}=wall
 panel(recess,x-.55*w,x+.55*w,y,y+h+.16,.027)
 panel(doors,x-w/2,x+w/2,y,y+h,.043)
 if(!k.near)return
 block(rust,x,y+h+.14,.092,w+.39,.235,.198)
 panel(recess,x-.034,x+.034,y,y+h,.054)
 for(const s of [-1,1]){
  const u=x+s*w*.137
  panel(trim,u-.08,u+.08,y+h*.45-.114,y+h*.45+.114,.068)
  if(k.fine)for(let j=1;j<=5;j++)for(let i=1;i<=4;i++){
   const a=x+s*i*w*.107,b=y+j*h/6
   k.rod(trim,q(a,b,.044),q(a,b,.107),.052,.027,4)
  }
 }
}

function cornice(wall,w,y,bays,projection){
 const {k,block,panel}=wall
 block(blue,0,y-.52,projection*.6,w+.38,.59,projection+.32)
 if(k.level<0)return
 const ext=projection*1.1
 block(bracket,0,y-.203,projection*.71,w+.71,.182,projection+.53)
 block(trim,0,y-.78,projection*.74,w+.59,.054,projection+.41)
 if(!k.near)return
 for(let j=0;j<=bays;j++){
  const x=(j/bays-.5)*w
  block(inlay,x,y-.533,ext+.164,.323,.446,.424)
  block(bracket,x,y-.423,ext+.249,.782,.133,.366)
  if(k.fine){
   block(posts,x,y-.271,ext+.386,1.112,.126,.338)
   panel(trim,x-.104,x+.104,y-.459,y-.317,ext+.538)
   for(const dir of [-1,1]){
    const u=x+dir*.241
    panel(blue,u-.06,u+.06,y-.361,y-.113,ext+.609)
   }
  }
  if(j===bays)break
  const a=x+.34,b=x+w/bays-.34
  panel(bracket,a,b,y-.688,y-.388,ext+.177)
  panel(trim,a,b,y-.594,y-.556,ext+.184)
  panel(inlay,(a+b)/2-.22,(a+b)/2+.22,y-.648,y-.446,ext+.191)
 }
}

function gallery(frame,w,d,lo,hi,level){
 const {k,role}=frame
 const sentry=role==='sentry',gate=role==='gatehouse'
 const base=level===0
 const material=gate&&!base?rust:brick
 const margin=base?1.16:.67
 frame.box(material,0,(hi+lo)/2,0,w-2*margin,hi-lo,d-2*margin)
 for(const end of [false,true])for(const sign of [-1,1]){
  const length=(end?d:w)-2*margin,depth=(end?w:d)/2-margin
  const bays=end?3:gate?11:3
  const spacing=length/bays
  const wall=facade(frame,sign,end,depth)
  const {block,q}=wall
  const projection=margin-.16
  cornice(wall,length+.27,hi,bays,projection)
  for(let j=0;j<=bays;j++){
   const u=(j/bays-.5)*length
   k.rod(posts,q(u,lo,projection),q(u,hi-.54,projection),gate?.208:.154,gate?.178:.131,k.fine?8:4)
   if(k.near){
    block(limestone,u,lo+.136,projection,.496,.291,.476)
    if(k.fine){
     k.rod(trim,q(u,lo+.263,projection),q(u,lo+.327,projection),.24,.233,6)
     k.rod(bracket,q(u,hi-.96,projection),q(u,hi-.78,projection),.217,.232,6)
    }
   }
   if(j===bays)continue
   const x=u+spacing*.5
   const doorway=base&&!end&&(j===(bays-1)/2||gate&&(j===1||j===9))
   if(doorway)studdedDoor(wall,x,lo,spacing*.81,hi-lo-1.39)
   else if(!base){
    lattice(wall,x,lo+(gate?1.397:.88),spacing*(gate?.918:.512),hi-lo-(gate?2.42:2.087),gate)
   }
  }
  if(base){
   block(limestone,0,lo+.036,margin*.51,length+.8,.127,margin+.59)
  }else if(!sentry){
   block(posts,0,lo+.227,projection,length+.413,.184,.198)
   block(posts,0,lo+.866,projection,length+.464,.122,.146)
   if(k.near)for(let i=0;i<bays*4;i++){
    const x=(i/(bays*4)-.5)*length
    wall.panel(rust,x-.05,x+.05,lo+.212,lo+.921,projection+.05)
   }
  }
  if(k.near){
   const half=length/2
   k.shadow(q(-half,hi-.16,.118),q(half,hi-.16,.118),q(half,hi-3.25,.118),q(-half,hi-3.25,.118),.715)
   k.shadow(q(-half,lo+.04,.136),q(half,lo+.04,.136),q(half,lo+1.11,.136),q(-half,lo+1.11,.136),.396)
  }
 }
}

function battery(frame,w,d,h,outer){
 const {k,box}=frame
 const rows=outer?2:4,top=h-(outer?3.32:5.22)
 box(brick,0,top*.5,0,w,top,d)
 for(const end of [false,true])for(const s of [-1,1]){
  const width=end?d:w
  const wall=facade(frame,s,end,(end?w:d)*.5)
  const {block,panel,q}=wall
  const count=end?3:outer?6:12,spacing=width/(count+.21)
  cornice(wall,width,top,count,.37)
  const l=width*.5
  k.shadow(q(-l,top-.16,.197),q(l,top-.16,.197),q(l,top-2.71,.197),q(-l,top-2.71,.197),.69)
  for(let j=0;j<rows;j++){
   const y=1.931+(top-2.85)*j/rows
   const size=(top-2.02)/rows*.497
   block(rust,0,y+size+.143,.124,width*.985,.263,.27)
   for(let i=0;i<count;i++){
    const u=(i-(count-1)/2)*spacing
    if(outer||s<0&&!end){
     lattice(wall,u,y,spacing*.484,size,!outer)
    }else{
     const half=min(.71,spacing*.206)
     panel(recess,u-half,u+half,y,y+size,.032)
     if(k.near){
      block(rust,u,y+.032,.119,half*2.28,.145,.293)
      block(0x341f1b,u,y+size-.102,.148,half*2,.197,.209)
      block(mortar,u+half,y+.5*size,.083,.097,size,.116)
     }
    }
   }
  }
 }
 roof(frame,w+3.6,d+3.7,top,outer?2.65:4.28,outer?.87:1.09,true)
}

export function tower(k,{center,side,role,w,d,h}){
 const [x,y,z]=center,ux=side==='S'?1:side==='N'?-1:0,uz=side==='E'?-1:side==='W'?1:0
 const yaw=atan2(uz,ux)
 const p=(u,v,t)=>[x+ux*u-uz*t,y+v,z+uz*u+ux*t]
 const box=(tone,u,v,t,w,h,d)=>k.box(tone,...p(u,v,t),w,h,d,yaw)
 const frame={k,p,box,role,horizontal:!!ux}
 box(limestone,0,.224,0,w+.115,.509,d+.115)
 if(k.near){
  for(const s of [-1,1]){
   k.shadow(p(-w/2,.045,s*d/2),p(w/2,.045,s*d/2),
    p(w/2+2,.045,s*(d/2+2.32)),p(-w/2-2,.045,s*(d/2+2.32)))
   k.shadow(p(s*w/2,.045,-d/2),p(s*w/2,.045,d/2),
    p(s*(w/2+2),.045,d/2+2.32),p(s*(w/2+2),.045,-d/2-2.32))
  }
 }
 if(role==='archers'||role==='outerGate'){
  battery(frame,w,d,h,role==='outerGate')
  return
 }
 const sentry=role==='sentry',gate=role==='gatehouse'
 const n=sentry?2:3,top=gate?15.97:sentry?7.96:12.28
 for(let i=0;i<n;i++){
  const v=.478+(top-.478)/n*i,next=.478+(top-.478)/n*(i+1)
  const width=w-i*.58,depth=d-i*.52,crown=i===n-1
  gallery(frame,width,depth,v,next,i)
  const overhang=crown?gate?5.75:3.4:gate?3.72:2.81
  const lift=crown?gate?5.12:sentry?2.12:3.14:gate?1.32:.887
  roof(frame,width+overhang,depth+overhang,next,lift,crown?gate?1.34:.986:gate?.86:.62,crown)
 }
}
