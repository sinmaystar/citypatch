import {M,paint} from './finishes.js'

const plank=paint(0x9c5c38,.92,3,.3)
const endgrain=paint(0x5d3224,.87,3,.24)
const polish=paint(0xac6836,1.17,3,.48)
const gilt=paint(0xd4a553,1.42,3,.54)
const vermilion=paint(0x863126,.97,3,.37)
const blue=paint(0x456566,1.31,3,.31)

function guard(g,a,b,z,y,h=y){
 const n=g.level===2?Math.ceil((b-a)/.195):3
 const rail=(lift,height,thickness,p)=>g.beam(a,y+lift,b,h+lift,z,height,thickness,p)
 rail(.851,.095,.132,endgrain)
 rail(.934,.029,.137,polish)
 rail(.14,.071,.071,vermilion)
 for(let k=0;k<=n;k++){
  const t=k/n,u=a+(b-a)*t,v=y+(h-y)*t
  const pillar=k===0||k===n||k%5===0
  if(pillar){
   g.box(u,v,z,.102,1.04,.102,vermilion)
   g.box(u,v+.998,z,.124,.064,.124,gilt)
  }else{
   g.box(u,v+.185,z,.04,.69,.04,endgrain)
   if(g.level===2)g.box(u,v+.63,z,.062,.126,.062,blue)
  }
 }
}

function stairs(batch,site){
 const {rooms,deck}=site
 const {x,z,top,core,runs}=rooms
 const base=batch.facade(site)
 base.box(x,deck,z,2*core,top-deck+.72,2*core,endgrain)
 base.box(x,top+.72,z,2*core+.093,.23,2*core+.093,plank)
 for(const [i,run] of runs.entries()){
  const g=batch.facade(site,i)
  const {low,high,count,edge}=run
  const sx=[x,z,-x,-z][i],sz=[z,-x,-z,x][i]
  const l=sx-core,r=sx+core,v=sz-edge,m=sz-core
  const plankLength=edge-core,centre=(v+m)*.5
  g.wall(l,deck+.13,r,top+.68,m-.021,M.lattice,[0,0,3,6])
  for(let j=0;j<=5;j++){
   const a=l+2*core*j/5
   g.box(a,deck,m-.045,.062,top-deck+.69,.062,vermilion)
  }
  for(let j=0;j<4;j++)g.box(sx,deck+j*2.255+.06,m-.045,2*core,.086,.08,gilt)
  if(g.level<1)continue
  const step=(high-low)/count,going=2*core/count
  for(let j=0;j<count;j++){
   const a=l+going*j,y=low+j*step
   g.box(a+going/2,y,centre,going,step,plankLength,plank)
   g.box(a+.012,y+step-.042,centre,.083,.042,plankLength,polish)
   if(g.level===2){
    g.box(a+.026,y+step+.002,centre,.015,.002,plankLength-.13,gilt)
    for(const sign of [-1,1])g.box(a+.13,y+step+.001,centre+sign*.61,.023,.002,.023,endgrain)
   }
  }
  g.beam(l,low-.24,r,high-.24,centre,.286,plankLength-.08,endgrain)
  g.beam(l,low-.22,r,high-.22,v,.28,.095,plank)
  guard(g,l,r,v,low,high)
  guard(g,i===0?l:sx-edge,i===3?r:sx+edge,v,top)
  if(i===3){
   guard(g,r,sx+edge,m,top)
   continue
  }
  const half=plankLength/2
  g.box(r+half,high-.23,centre,plankLength,.23,plankLength,plank)
  g.box(r+half,deck,centre,plankLength-.15,high-.24-deck,plankLength-.15,endgrain)
  guard(g,r,sx+edge,v,high)
  const next=batch.facade(site,i+1)
  guard(next,sz-edge,sz-core,-sx-edge,high)
 }
}

function caisson(g,deck,w,d){
 // Recessed square cells rise towards the centre. Keep the east stair clear.
 const n=Math.round(w/1.494),y=deck+7.81
 const a=w/n,b=d/5
 for(let i=-n;i<n;i++)for(let j=-5;j<5;j++){
  const x=i*a,z=j*b
  const {rooms}=g.frame.site
  if(x+a>rooms.x-2.91&&x<rooms.x+2.91&&z+b>rooms.z-2.91&&z<rooms.z+2.91)continue
  const v=y+Math.max(0,2-Math.max(Math.abs(i+.5),Math.abs(j+.5)))*.223
  g.floor(x,z,x+a,z+b,v,M.brocade,[0,0,2,2])
  if(g.level===2){
   g.box(x+.05,y-.21,z+b/2,.101,v-y+.22,b,blue)
   g.box(x+a/2,y-.21,z+.05,a,v-y+.22,.101,blue)
   g.box(x+.05,y-.233,z+b/2,.039,.027,b,gilt)
   g.box(x+a/2,y-.232,z+.05,a,.027,.039,gilt)
   const c=x+a*.53,f=z+b*.53
   g.rod([c,v-.108,f],[c,v-.017,f],.293,vermilion,8,.439)
   g.rod([c,v-.165,f],[c,v-.109,f],.157,gilt,8,.24)
  }
 }
}

function rafters(batch,site){
 const {rooms,deck}=site
 const {top,span,depth}=rooms
 for(const [x,z] of rooms.posts){
  const g=batch.facade(site)
  for(const [a,b] of [[deck,top-.39],[top,top+5.86]]){
   g.rod([x,a,z],[x,b,z],.235,vermilion,batch.level===2?16:8,.21,false)
   g.box(x,a,z,.627,.113,.627,M.coping)
   g.rod([x,a+.112,z],[x,a+.281,z],.31,M.stone,8,.254)
   for(const y of [a+.28,b-.76,b-.23])g.box(x,y,z,.474,.076,.474,gilt)
  }
 }
 const y=top+4.75
 for(let i=0;i<4;i++){
  const g=batch.facade(site,i)
  const w=(i%2?depth:span)-1.5,d=(i%2?span:depth)-1.5
  const knee=w-4.2,cap=d-4.2
  g.box(0,y-.334,cap,2*knee+.45,.371,.352,vermilion)
  g.wall(-knee,y-.291,knee,y-.053,cap+.181,M.beam,[0,0,knee*.74,1])
  g.rod([w,y+.19,d-3.52],[w-3.52,y+.19,d],.198,blue,8)
  g.rod([w,y+.357,d],[knee,y+2.59,cap],.245,vermilion,8)
  g.box(0,y+2.39,cap,2*knee+.42,.415,.35,gilt)
  g.quad(M.brocade,[-w,y+.43,d],[w,y+.43,d],[knee,y+2.64,cap],[-knee,y+2.64,cap],[0,0,2*w,4])
  for(const side of [-1,1])g.box(knee*side,y-.25,cap,.217,2.91,.217,blue)
  if(i===0)g.floor(-knee,-cap,knee,cap,y+2.65,M.beam,[0,0,knee*.5,cap])
  for(let j=1;j<=4;j++)g.box(0,y-.03-j*.105,cap+.091*j,2*knee+.32*j,.117,.184,j%2?blue:gilt)
 }
}

export function woodwork(batch,site){
 const g=batch.facade(site)
 const {rooms,deck}=site
 const {top,boards,span,depth}=rooms
 for(const [l,t,r,b] of boards){
  g.box((l+r)/2,top-.38,(t+b)/2,r-l,.38,b-t,endgrain)
  g.floor(l,t,r,b,top+.003,plank,[l*.41,t*.62,r*.41,b*.62])
 }
 const w=span-1.5,d=depth-1.5
 g.floor(-w,-d,w,d,deck+.009,M.walk,[-w/3,-d/3,w/3,d/3],[.67,.67,.83,.83])
 if(batch.level<1){
  g.floor(-w,-d,w,d,top+5.24,M.soffit)
  return
 }
 // Joints run the full length of the wood gallery.
 for(let i=0;i<4;i++){
  const side=batch.facade(site,i)
  const a=i%2?depth:span,b=i%2?span:depth
  for(let j=1;j<8;j++){
   const z=b-j*.179
   side.floor(-a+.09,z-.008,a-.09,z+.008,top+.006,endgrain)
  }
 }
 stairs(batch,site)
 caisson(g,deck,w,d)
 rafters(batch,site)
}
