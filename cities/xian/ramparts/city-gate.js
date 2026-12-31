// From South Street the large vault runs 21.5 m to the door rebate.
// The remaining 7.5 m open onto the inner court. The narrower section
// carries the wall walk south of the gatehouse.
export function yongningPassage(kit,{grade,c,y,front,name,a,b,width,left,right}){
 const start=822.18,door=start+21.5,end=start+29
 const line=front-width,landing=front+10
 const p=(x,z)=>[x,y,z]
 const wall=(x,u,z,v,arch)=>kit.slab([p(x,z),p(u,z),p(u,v),p(x,v)],'wall',arch)
 const edge=(x,z,u,v)=>kit.edge(p(x,z),p(u,v),'inner')
 const profile=(z,r,h)=>({r,sill:grade(c,z)+.105+h-r-y,rise:r})
 const large=profile(start,3.05,8.8),small=profile(end,2.55,5)
 function barrel(z,w,profile,join){
  const l=c-profile.r,r=c+profile.r
  wall(left,l,z,w)
  wall(l,r,z,w,{name,profile,court:true,...join})
  wall(r,right,z,w)
 }
 function mouth(z,r,sign,style){
  const a=sign>0?left:right,b=sign>0?right:left
  const l=c-sign*r,u=c+sign*r
  kit.edge(p(a,z),p(l,z),style)
  kit.edge(p(l,z),p(u,z),style,1,true)
  kit.edge(p(u,z),p(b,z),style)
 }
 barrel(start,door,large,{joinsEnd:true,missingLeaves:true})
 barrel(door,end,small,{joinsStart:true,rebate:large})
 mouth(start,large.r,-1,'inner')
 mouth(end,small.r,1,'threshold')

 // Join the existing stair heads on both sides without moving the
 // galleries or the cross passage used by visitors at ground level.
 wall(a,left,line,landing)
 wall(right,b,line,landing)
 edge(left,line,a,line)
 edge(left,start,left,line)
 edge(right,line,right,start)
 edge(b,line,right,line)
 edge(left,landing,left,end)
 edge(right,end,right,landing)
 const points=[p(left,end),p(right,end),p(right,landing),p(left,landing)]
 kit.place(p(c,(end+landing)/2),{kind:'yard',points,axis:null})
}
