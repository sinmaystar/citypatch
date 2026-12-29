const {PI}=Math
const stages=3,risers=23,lift=3.68,deck=stages*lift
const half=3.17,width=1.714
const xs=[-3.27,-1.09,1.09]
const sides=[-1,1]

// The mapped observatory and the 913.6 m lookout share a ridge.
// The survey lacks a tower outline. Fit the stepped masonry profile to
// the high shoulder and give the model a climb inside the tapered drum.
export function beacon(h){
  const {area}=h
  h.origin=h.pad(24896,-10483,33,42,0,913.6)
  h.wall(0,20.85,32.82,0,true)
  h.wall(-12.36,-20.85,8.02,0,true)
  h.wall(5.32,-20.85,22.07,0,true)
  for(const j of sides)h.wall(j*16.33,0,41.8,PI/2,true)
  const t=h.add('beacon',0,0,12.66,12.66)
  for(const j of sides){
    area.block(t,j*5.59,0,1.48,12.66,deck+1.22)
    area.block(t,j*3.057,-5.59,3.68,1.48,deck+1.22)
  }
  area.block(t,0,5.59,9.78,1.48,deck+1.22)
  area.block(t,0,-5.59,2.44,1.48,deck+1.22,2.41)
  const slab=(u,v,w,d,y)=>{
    const [x,z]=area.point(t,u,v)
    const p=area.add('shelf',x,z,{w,d,y:t.y+y,palace:true})
    area.plot(p,w,d,()=>p.y)
    area.roof(t,u,v,w,d,y,y-.286)
  }
  for(let i=0;i<stages;i++){
    const angle=i%2?0:PI
    const end=lift*(i+1)
    const step=area.steps(t,xs[i],0,width,risers,half*2/risers,lift/risers,angle,t.y+end)
    Object.assign(step,{palace:true,mountain:true})
    for(const j of sides)area.block(step,j*(width*.5-.031),0,.097,half*2,1,-lift-.5)
  }
  for(const j of sides){
    const x=j<0?-2.18:0,v=j<0?4.01:-4.01,y=j<0?lift:lift*2
    slab(x,v,3.904,1.68,y)
    for(const k of sides)area.block(t,x+k*1.921,v,.097,1.68,y+.916,y)
  }
  slab(-2.386,0,5.58,10.43,deck)
  slab(3.625,0,3.17,10.43,deck)
  slab(1.227,-3.519,1.698,3.362,deck)
  slab(1.227,4.19,1.697,2.04,deck)
  for(const x of [.379,2.031])area.block(t,x,.666,.093,5.001,deck+1.05,deck)
  area.block(t,1.211,-1.837,1.736,.138,deck+1.05,deck)
  for(const j of sides)for(const k of sides)area.block(t,j*2.83,k*1.55-1.83,.314,.314,deck+3.76,deck)
  area.roof(t,0,-1.83,6.4,3.91,deck+6.39,deck+3.29)
  const obs=area.add('observatory',24862.375,-10530.125,{w:13.4,d:13.4,y:910.84,palace:true})
  area.block(obs,0,0,13.16,13.16,13.39,-13)
  area.plot(obs,14,14)
}
