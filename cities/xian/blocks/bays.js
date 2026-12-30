const {abs,min,max,round,floor,hypot}=Math

export function plainWalkup(m){
  return m.style==='brick'&&m.finish<=1&&m.r<.4
}

// A staircase faces the access lane. On the sunward long wall, living
// rooms and enclosed balconies take its place. The long eave may face
// either way in the source ring, so choose the sunny side in world space.
export function frontage(m,edge){
  const {c,s,w}=edge
  const tower=m.style==='tower',lane=m.style==='lane'
  const main=abs(c*m.c+s*m.s)>.71
  const end=!main&&m.length>m.width*1.53
  const sunny=abs(c)>.36?c>0:s>0
  const n=max(1,round(w/(tower?3.53:lane?3.22:3.38)))
  const pitch=w/n
  const access=!end&&w>=(lane?4.8:tower?11.6:8.6)&&(!sunny||lane&&m.height<10||m.r>.77&&w>18)
  const wings=access?min(5,max(1,round(w/(tower?31:20)))):0
  const doors=[]
  for(let j=0;j<wings;j++)doors.push(floor(n*(j+.5)/wings))
  return {n,pitch,tower,lane,end,sunny,doors}
}

export function edgeOf(p,reverse,i,j){
  const a=reverse?j:i,b=reverse?i:j
  const x=p[a],z=p[a+1],dx=p[b]-x,dz=p[b+1]-z,w=hypot(dx,dz)
  if(w<.01)return
  return {x,z,c:dx/w,s:dz/w,w,end:j}
}
