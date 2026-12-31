// Section through the outer ward of Yongning. The survey follows the
// passage from Z 975.45 to Z 958.20. The steps in the two vaults and
// the recessed face shorten the clear barrel of the tunnel.
const front=975.25,rear=958.2,outerDepth=4.5,recess=1.28
const joint=front-recess-outerDepth
const spring=3.025,rise=2.043,clearance=3.285
const mouth=2.295,inside=2.5
const spread=.117,abutment=24.05
const wingRise=10.378,platformRise=11.789

// Unlike the gate passage the two defensive wings are narrow. Each
// falls towards the south before climbing again to the winch tower.
export function moonCourt(kit,grade,{axis,a,b,end,turn,p}){
 const far=end+13,back=far-front+rear,base=end-8.5
 const ground=grade(axis,front)
 const deck=ground+platformRise
 const wing=ground+wingRise
 const q=(x,v,h=wing)=>p(x,v,h)
 function returnWalk(l,r,outer,inner,dir){
  kit.slab([p(l,turn),p(r,turn),q(r,base),q(l,base)])
  kit.slab([q(l,base),q(r,base),q(r,end),q(l,end)])
  kit.edge(p(outer,turn),q(outer,base),'outer',dir)
  kit.edge(q(outer,base),q(outer,end),'outer',dir)
  kit.edge(q(inner,base),p(inner,turn),'inner',dir)
 }
 returnWalk(a,a+11,a,a+11,1)
 returnWalk(b-11,b,b,b-11,-1)
 function flank(dir){
  const edge=dir<0?a:b
  const l=axis+dir*abutment,r=axis+dir*10
  const north=q(l,base),south=q(l,end)
  const inner=q(r,back,deck),outer=q(r,far,deck)
  const s=-dir
  kit.slab([q(edge-dir*11,base),north,south,q(edge-dir*11,end)])
  kit.slab([north,inner,outer,south])
  // Two ranks of 32 loopholes look back into the court. Divide
  // each half between the straight, splayed and central sections.
  const pierced=(a,b,count)=>kit.edge(a,b,'inner',s,false,null,count)
  pierced(north,q(edge-dir*11,base),8)
  pierced(inner,north,5)
  const flare=dir*spread
  kit.edge(q(edge,end),south,'parade',s,false,[0,flare])
  kit.edge(south,outer,'parade',s,false,[flare,flare])
  kit.edge(outer,q(axis+dir*mouth,far,deck),'inner',s,false,[flare,0])
  pierced(q(axis+dir*inside,back,deck),inner,3)
 }
 flank(-1)
 flank(1)
 function portal(v,w,r,arch){
  const point=(x,z)=>q(axis+x,z,deck)
  const bay=(x,y,arch)=>kit.slab([point(x,v),point(y,v),point(y,w),point(x,w)],'wall',arch)
  bay(-10,-r)
  bay(-r,r,{court:true,...arch})
  bay(r,10)
 }
 const seam=far-front+joint
 const profile={sill:ground+4.36-deck,rise:2.34}
 portal(back,seam,inside,{profile,joinsEnd:true})
 portal(seam,far,mouth,{
  joinsStart:true,rebate:{r:inside,...profile},
  transom:{recess,offset:recess+.546,depth:.24,bar:ground+clearance-deck,top:ground+8.824-deck},
  profile:{sill:ground+spring-deck,rise}
 })
 kit.edge(q(axis+inside,back,deck),q(axis-inside,back,deck),'inner',1,true)
 kit.edge(q(axis-mouth,far,deck),q(axis+mouth,far,deck),'inner',1,true)
 kit.tower(q(axis,end+6.5,deck),'S','outerGate',19.4,9.6,13.011)
 return back
}
