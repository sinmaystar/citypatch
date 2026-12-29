// Both entrances face the boulevard. The northern door opens on the
// passage behind the vendor, the central door on the unbuilt forecourt.
export function museum(t,p){
  const {w,d,h,angle}=p
  const pitch=(w-.68)/7,front=d/2-1.24,depth=9.35,back=front-depth
  const height=(x,z)=>t.data.grade(x,z)+.15
  const mid=front-depth/2
  const [x,z]=t.point(p,0,mid)
  const bays=[],posts=[],cases=[]
  p.lobby={front,back,pitch,bays,posts,cases,height}
  t.plot({x,z,angle},w,depth,height)
  t.block(p,0,(back-d/2)/2,w,back+d/2,h)
  t.roof(p,0,mid,w,depth,h,3.81)
  t.roof(p,0,front+1.085,w,2.17,3.81,3.43)
  for(const s of [-1,1])t.block(p,s*(w/2-.17),mid,.34,depth,h)
  for(let i=0;i<=7;i++){
    const u=(i-3.5)*pitch
    posts.push(u)
    t.block(p,u,front+1.47,.46,.46,3.43)
  }
  const displays=['cup','ewer','mirror',null,'horse',null,'ewer']
  for(let i=-3;i<=3;i++){
    const u=i*pitch,style=displays[i+3],door=!style
    const sill=door?1.552:0
    bays.push({u,sill})
    if(door)t.block(p,u,front,sill*2,.216,3.81,2.794)
    for(const s of [-1,1]){
      const span=pitch/2-sill
      t.block(p,u+s*(sill+span/2),front,span,.216,3.81)
    }
    if(!door)cases.push({u,v:front-1.82,w:2.931,d:1.172,style})
    if(i%2===0)cases.push({u,v:back+1.52,w:1.748,d:1.672,style:i===0?'mirror':i>0?'cup':'horse'})
  }
  for(const item of cases)t.block(p,item.u,item.v,item.w,item.d,2.371)
  visitors(t,p)
}

// The cart opens east. Leave its middle free for a player and let
// customers approach from the windows and the two neighbouring stalls.
function visitors(t,site){
  const {front,back,pitch,height}=site.lobby
  const at=(u,v)=>t.point(site,u,v)
  const ground=(x,z)=>t.data.grade(x,z)+.135
  const cart=[1477,4957]
  const facing=([x,z],[u,v])=>Math.atan2(u-x,z-v)
  function route(from,to,surface,open,close,options){
    const y=surface((from[0]+to[0])/2,(from[1]+to[1])/2)
    t.paths.push({from,to,y,height:surface,kind:'qujiang',open,close,...options})
  }
  for(const s of [-1,1]){
    const a=[cart[0]+1.91,cart[1]+1.812*s],b=at(s>0?pitch:pitch*3,front+2.33)
    const c=[cart[0]+3.42,cart[1]+2.466*s],d=[1481.0875,s>0?4969.83:4943.34]
    route(a,b,ground,10,24,{browse:[facing(a,cart),site.angle]})
    route(c,d,ground,10,24,{browse:[facing(c,cart),s>0?Math.PI:0]})
    route(at(3.31*pitch*s,front+.757),at(.02*pitch*s,front+.757),ground,9,22,{indoor:true,spacing:4.093})
    route(at(pitch*2.84*s,back+3.217),at(pitch*.41*s,back+3.294),height,9,19,{indoor:true,spacing:4.76})
  }
  for(const u of [0,pitch*2]){
    route(at(u,back+3.76),at(u,front+1.342),height,9,19,{indoor:true,spacing:4.68})
  }
}
