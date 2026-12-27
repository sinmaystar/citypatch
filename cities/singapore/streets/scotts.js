// The OSM footprint 112291006 is layer=1. Its three coincident bridge
// spans carry two flights and an elevated walk across the carriageway.
const barrierU=.778445,barrierV=.627713
const linkPoint=(u,y,t)=>[-4305.748+barrierU*u+barrierV*t,y,-1157.095+barrierV*u-barrierU*t]
function storeClear(x,z,r){
 if(x< -4356||x> -4230||z< -1203||z> -1105)return false
 const u=(x+4305.748)*barrierU+(z+1157.095)*barrierV
 const t=(x+4305.748)*barrierV-(z+1157.095)*barrierU
 return abs(u)<15.64+r&&abs(t)<15.28+r||abs(u-51.41)<11.2+r&&abs(t-8.85)<2.6+r
}
function shoppingLink(k,sg,quality,link){
 const y=sg.base(link)+link.bot
 const box=(c,u,h,t,w,H,d)=>k.box(c,...linkPoint(u,y+h,t),w,H,d,atan2(barrierV,barrierU))
 for(const t of [-10.48,10.48])for(const u of [-12.26,-.114,12.45]){
   box(0xaca59b,u,-3.103,t,.891,6.645,.84)
   box(0xbcb7a9,u,-.513,t,1.773,.542,1.274)
   box(0x777471,u,-5.986,t,.994,1.249,1.074)
 }
 if(!quality)return
 for(let j=0;j<10;j++)box(0x9b958a,j*3.21-14.049,-.148,-1.122,.428,.321,25.46)
 for(const t of [-10.48,10.48]){
   box(0x847e73,.21,-.224,t,29.01,.47,1.171)
   for(let j=0;j<9;j++)box(0xe3ddc3,j*3.21-12.431,-.129,t*.723,.188,.075,1.991)
 }
 for(let j=0;j<10;j++)box(0x746c62,.12,-.038,j*2.106-9.483,28.796,.103,.064)
}
const {hypot,round,abs,cos,sin,atan2,ceil,min,max,PI}=Math
const deck=33.344
function strip(f,x,z,X,Z,stairs,sg){
 const length=hypot(X-x,Z-z),ux=(z-Z)/length,uz=(X-x)/length
 const p=(w,y,t)=>[x+ux*w+uz*t,y,z+uz*w-ux*t]
 const project=(x1,z1)=>(x1-x)*uz-(z1-z)*ux
 const first=stairs?sg.land(x,z)+.066:deck
 const flights=stairs?max(2,ceil((deck-first)/3.469)):0
 const stepCount=stairs?max(1,round((deck-first)/.172)):0
 const pitch=(deck-first)/(stepCount||1)
 const end=stairs?length-1.281:length
 const run=(end-1.026*(flights-1))/(stepCount||1)
 const steps=[]
 let y=first,t=0
 for(let i=0;i<stepCount;i++){
   const flat=i&&round(i*flights/stepCount)!==round((i-1)*flights/stepCount)&&round(i*flights/stepCount)<flights
   if(flat){
     steps.push([t,t+1.026,y,y]);t+=1.026
   }
   const b=t+run
   steps.push([t,b,y,y+pitch]);t=b;y+=pitch
 }
 // The upper landing overlaps the span. Spend any unused run on
 // intermediate rests rather than letting the rise finish above a road.
 steps.push([t,length,deck,deck])
 const at=d=>{
   if(d<0)return first
   for(const q of steps)if(q[1]>=d)return q[3]
   return deck
 }
 function clear(X,Z,r){
   return project(X,Z)>-1.5-r&&project(X,Z)<length+1.5+r&&abs((X-x)*ux+(Z-z)*uz)<2.45+r
 }
 f.civic='Scotts'
 f.civicWalk=new Float32Array([x,z,X,Z])
 f.civicY=(x,z)=>at(project(x,z))
 f.h=stairs?2.43:2.992
 return {f,x,z,X,Z,length,p,yaw:atan2(uz,ux),steps,at,stairs,clear}
}
export function scottsBridge(sg){
 if(sg.scotts||sg.ways[218166]?.pts[0]!==-5436.875)return
 // On Upper Cross Street the same outline is mapped twice. Way 47298668
 // wraps both the ground-floor department store and its separate elevated
 // shopping link. Retain the two measured parts and their different bases.
 const store=sg.tile(-4300,-1137).buildings
 const outer=store.find(b=>b.name==='OG Building'&&!(b.flags&2))
 const link=store.find(b=>b.name==='OG Building shopping bridge'&&b.bot>=5.8)
 if(outer&&link&&store.some(b=>b.name===outer.name&&b.flags&2)){
   outer.flags|=1;outer.bot=1e3
   for(const t of [-10.48,10.48])for(const u of [-12.26,-.114,12.45]){
      const rect=[[-.489,-.474],[.489,-.474],[.489,.474],[-.489,.474]].flatMap(([a,b])=>{
        const [x,y,z]=linkPoint(u+a,2,t+b);return [x,z]
      })
      sg.obstacle(rect,1.998,link.bot)
   }
   for(const f of sg.ways.slice(249334,249336)){
     if(f.type===20&&f.flags&1){
       f.civic='OG';f.civicY=()=>sg.base(link)+link.bot+.201
     }
   }
 }
 const upper=sg.inside(-5472,-3562)
 if(upper&&upper.x===-5458.1875){
   upper.resortIcon=true;upper.bot=1000;upper.flags|=1
 }
 const [a,b,c]=sg.ways.slice(218164,218167)
 const [P,Q,x,z,X,Z]=c.pts
 const east=strip(a,-5432.968,-3562.014,x,z,true,sg)
 const west=strip(b,b.pts[2],b.pts[3],X,Z,true,sg)
 const main=strip(c,x,z,X,Z,false,sg)
 const legs=[east,west,main],clear=(x,z,r=0)=>storeClear(x,z,r)||x> -5500&&x< -5418&&z> -3580&&z< -3532&&legs.some(q=>q.clear(x,z,r))
 sg.scotts={legs,main,clear,link,linkTile:sg.tile(-4300,-1137),tile:sg.tile(c.x,c.z)}
 const beds=sg.serpentineBeds??=[]
 for(const d of [-1,1])for(let j=0;j<72;j++){
   const t=1.52+j*.542
   const [x,y,z]=main.p(1.658*d,deck+.463,t)
   beds.push([x,y,z,j%4===0?5:9,j*2.371,.318,.256+.047*sin(j*1.255),j%5,53])
 }
 // Thin deck prisms keep the ground level open to traffic. Stairs start
 // above the approach sidewalk and can be climbed directly from either end.
 for(const q of legs){
   const {p,at,length,stairs}=q,w=stairs?1.235:1.541
   const rect=(u,v,a,b)=>[p(u,0,a),p(v,0,a),p(v,0,b),p(u,0,b)].flatMap(c=>[c[0],c[2]])
   if(!stairs)sg.obstacle(rect(-w,w,-1.204,length+1.204),deck-6.03,6.03,5.431)
   for(const s of [-1,1]){
     const n=stairs?ceil(length/.831):1
     for(let i=0;i<n;i++){
       const a=length*i/n,b=length*(i+1)/n
       const u=stairs?1.097:1.421
       if(stairs&&length-a<2.025)continue
       if(!stairs){
         const start=s===1?1.627:-1.234,end=s===1?length+1.234:length-1.627
         sg.obstacle(rect(s*u,s*(u+.117),start,end),deck-3,4.048,2.913)
       }else sg.obstacle(rect(s*u,s*(u+.091),a,b),at(a)-3,4.147+at(b)-at(a),2.891)
     }
   }
 }
}
const concrete=0xc6c2b7,cream=0xebe8d9,matte=0x908d82,frame=0x405552,metal=0xb6c6bd,plate=0x858b85,gold=0xd2a541
export function scottsTile(k,sg,tile,quality){
 const span=sg.scotts
 if(span?.link&&tile===span.linkTile)shoppingLink(k,sg,quality,span.link)
 if(!span||tile!==span.tile)return
 const near=quality===2
 for(const leg of span.legs){
   const {p,stairs,at,length,yaw,steps}=leg
   const box=(c,u,y,t,w,h,d)=>k.box(c,...p(u,y,t),w,h,d,yaw)
   const tube=(c,a,b,r=.027,n=6)=>k.rod(c,p(...a),p(...b),r,r,n)
   const w=stairs?1.24:1.561
   if(stairs){
     for(const [a,b,y,Y] of steps){
       if(b>=length-.001)continue
       box(matte,0,Y-.216,(a+b)*.5,w*2,.432,b-a+.001)
       box(concrete,0,Y-.02,(a+b)*.5,w*2+.003,.041,b-a-.001)
       if(near&&y!==Y){
          box(plate,0,Y+.004,a+.073,2.077,.007,.039)
          box(gold,0,Y+.006,a+.027,2.186,.008,.049)
          box(cream,0,Y-.022,a-.002,2.217,.021,.009)
       }
     }
   }else{
     box(matte,0,deck-.326,length*.5,2*w,.578,length+2.686)
     box(concrete,0,deck-.036,length*.5,2*w-.038,.073,length+2.676)
     if(near)for(let j=0;j<length;j+=1.549)box(plate,0,deck+.003,j,w*1.92,.006,.012)
     for(const t of [.16,length*.494,length-.16]){
       const [x,,z]=p(0,0,t)
       const y=sg.land(x,z)-.24,dy=deck-y-.41
       box(0xbab9ad,0,y+dy*.5,t,1.013,dy,.711)
       box(0xaba998,0,deck-.833,t,2.736,.42,.943)
       box(matte,0,y+.55,t,1.339,1.088,.954)
       if(quality)for(const s of [-1,1])tube(matte,[s*.334,deck-1.711,t],[s*1.109,deck-.773,t],.207,7)
     }
   }
   const end=stairs?length-1.28:length+1.24
   const start=stairs?.036:-1.245,segments=ceil((end-start)/2.631)
   const shade=stairs?.017:0
   for(let j=0;j<segments;j++){
     const t=start+(end-start)*j/segments,T=start+(end-start)*(j+1)/segments
     const y=at(t)+shade,Y=at(T)+shade
     const cap=(u,j=0)=>2.753+.188*(1-(u/w)**2)+j
     if(quality){
       const count=near?12:4
       for(let i=0;i<count;i++){
          const a=(i/count*2-1)*(w+.207),b=((i+1)/count*2-1)*(w+.207)
          const c=i%2?0x88958f:0x83948d
          k.face(c,p(a,y+cap(a),t),p(b,y+cap(b),t),p(b,Y+cap(b),T),p(a,Y+cap(a),T))
          if(near)tube(plate,[a,y+cap(a),t],[a,Y+cap(a),T],.014,4)
       }
       tube(frame,[-w,y+2.595,t],[w,y+2.595,t],.061,6)
       tube(cream,[.16,y+2.712,t],[.16,Y+2.712,T],.042,6)
     }
     for(const side of [-1,1]){
       const x=side*(w-.11)
       if(quality){
          tube(frame,[x,y-.116,t],[x,y+2.768,t],.059,7)
          tube(cream,[x,y-.106,t],[x,y+.095,t],.09,7)
          tube(frame,[side*(w+.116),y+2.641,t],[side*(w+.116),Y+2.641,T],.094,5)
       }
       if(!stairs&&((side===1&&j===0)||(side===-1&&j===segments-1)))continue
       k.face(matte,p(side*w,y-.441,t),p(side*w,Y-.441,T),p(side*w,Y+.159,T),p(side*w,y+.159,t))
       tube(cream,[x,y+.157,t],[x,Y+.157,T],.086,5)
       for(const h of [.57,1.083])tube(metal,[x,y+h,t],[x,Y+h,T],h>.7?.033:.024)
       if(near){
         for(let i=0;i<14;i++){
           const q=i/14,d=t+(T-t)*q,H=y+(Y-y)*q
           tube(frame,[x,H+.141,d],[x,H+1.08,d],.012,4)
         }
         tube(frame,[x,y+.978,t],[x,Y+.978,T],.022)
       }
       if(!stairs&&near&&j>0&&j<segments-1){
         box(frame,side*(w+.107),deck+.268,(t+T)*.5,.344,.338,T-t-.136)
         box(0x385125,side*(w+.099),deck+.449,(t+T)*.5,.296,.068,T-t-.179)
         for(let n=1;n<=9;n++){
           const Z=t+(T-t)*n/10
           const h=.529+.118*sin(Z*4.313)
           tube(0x577337,[side*(w+.107),deck+.427,Z],[side*(w+.268),deck+h,Z+.096],.086,5)
           for(let i=0;i<3;i++){
             const a=2.0944*i+Z
             const pt=(dx,dy,dz)=>p(side*(w+.267+dx),deck+h+.045+dy,Z+.061+dz)
             k.face(n%3?0xb54972:0xe17799,pt(0,.006,0),pt(.051*cos(a),.054,.051*sin(a)),pt(.074*cos(a+.543),.068,.074*sin(a+.543)),pt(.044*cos(a+1.237),.044,.044*sin(a+1.237)))
           }
         }
       }
     }
   }
 }
}

