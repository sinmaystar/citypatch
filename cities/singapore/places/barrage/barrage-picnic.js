import {P} from './barrage-plan.js'
import {frame,box} from '../botanic/botanic-kit.js'
const {sin,abs}=Math
const lawn=11.265
const blankets=[
 [56.444,12.479,.282,0xb54c36,0xf6ead4],
 [69.64,-25.86,1.683,0x466c75,0xdfe3ce],
 [52.3,-41.467,-1.13,0xb08045,0xf6e0b9],
 [40.744,-64.917,.141,0x9c5147,0xf3e4c6]
]
const blanket=(u,v,yaw)=>frame(...P(u,lawn,v),P.angle+yaw)
export function picnic(k,level){
 if(!level)return
 const n=21,m=16
 for(const [u,v,yaw,base,trim] of blankets){
    const p=blanket(u,v,yaw)
    const q=(i,j,y)=>p((i-n*.5)*.151,y,(j-m*.5)*.149)
    box(k,p,base,0,.009,0,n*.151,.017,m*.149)
    for(let i=0;i<n;i+=2)k.face(trim,q(i,0,.018),q(i,m,.018),q(i+1,m,.018),q(i+1,0,.018),.732)
    for(let j=0;j<m;j+=2)k.face(trim,q(0,j,.019),q(0,j+1,.019),q(n,j+1,.019),q(n,j,.019),.542)
    if(level===2){
       for(let i=0;i<n;i+=2)for(let j=0;j<m;j+=2)
          k.face(trim,q(i,j,.02),q(i+1,j,.02),q(i+1,j+1,.02),q(i,j+1,.02))
       for(let i=0;i<3;i++){
          const x=(i-1)*.213,z=.757+.109*sin(i*3.61)
          k.rod(0xf0e4cc,p(x,.022,z),p(x,.166,z),.045,.051,8)
          k.rod([0xce4a35,0x596a3b,0x8a5236][i],p(x,.041,z),p(x,.117,z),.048,.052,8)
          k.rod(0x993429,p(x,.15,z),p(x+.036,.272,z+.016),.004)
       }
       const hamper=(x,z,w,h,d,c)=>box(k,p,c,x,h,z,w,.022,d)
       box(k,p,0x946446,-.913,.181,-.799,.565,.332,.347)
       for(let j=0;j<8;j++)hamper(-.913,-.799,.578,.048+j*.042,.362,0xb89362)
       hamper(-.913,-.799,.593,.348,.379,0xe0c89c)
       for(const t of [-1,1]){
          box(k,p,0x7f5334,-.913+.193*t,.199,-.799,.034,.348,.392)
          k.rod(0x704932,p(-.913+.112*t,.353,-.799),p(-.913+.108*t,.435,-.799),.013)
       }
       box(k,p,0x855932,-.913,.438,-.799,.243,.032,.037)
    }
 }
}
export function companions(sg,make){
 const people=[]
 const add=(q,yaw,style)=>{
    const w=make(style,88069+people.length*359)
    Object.assign(w,{x:q[0],y:q[1],z:q[2],yaw})
    people.push(w);return w
 }
 for(let i=0;i<blankets.length;i++){
   const p=blanket(...blankets[i])
   add(p(-1.009,0,.209),p.angle+1.404,[4,1,4,0][i])
   add(p(.953,0,-.174),p.angle-1.856,[1,3,0,2][i])
 }
 return g=>{
    const crowd=sg.voyagers
    if(!g.scene||!crowd||abs(g.p.x+1239)>249||abs(g.p.z+638)>244||g.p.y>196)return
    for(const w of people)if((g.p.x-w.x)**2+(g.p.z-w.z)**2<149**2)crowd.push(w)
 }
}
