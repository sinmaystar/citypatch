const {PI,sin,cos,atan2,hypot,min,max,round}=Math
const span=PI/2,step=.8125
const clamp=(t,a,b)=>max(a,min(b,t))

// Each corner has two concentric stairways. Both arms turn on the
// common landing. The inner arc nearest the traffic stays at deck level.
// Angles run from the east-west span towards the north-south one.
export function corner(data,x,z,dx,dz,deck){
  const north=dz>0
  const at=(u,v)=>[x+dx*u,z+dz*v]
  const project=(a,b)=>[(a-x)*dx,(b-z)*dz]
  const angle=(u,v)=>clamp(atan2(v,u),0,span)
  const bend=t=>north?9.69+2.77*(1-sin(t)):9.55
  const outer=t=>north?15+2.81*(1-sin(t)):16.625+.125*sin(t)
  const point=(t,r)=>at(cos(t)*r,sin(t)*r)
  const edge=(t,j)=>point(t,j===3?outer(t):bend(t)+(2*j-1)*step)
  const floor=t=>data.land(...point(t,bend(t)+step*2))+.063
  const a=floor(0),b=floor(span)
  const mid=deck*.5+(a+b)*.25
  const split=north?.715:PI/4
  const lo=split-.102,hi=split+.102
  // Flatten the last tread into the upper slab before the leading
  // edge of a walker's collision circle reaches the vertical lip.
  function rise(fraction){
    const join=.134
    return (fraction<join?.5*fraction**2/join:fraction-.5*join)/(1-.5*join)
  }
  function height(t,j){
    if(j===2)return deck
    if(t<lo)return mid+(j?a-mid:deck-mid)*(1-rise(t/lo))
    if(t>hi)return mid+(j?b-mid:deck-mid)*(1-rise((span-t)/(span-hi)))
    return mid
  }
  function slope(j){
    return (a,b)=>height(angle(...project(a,b)),j)
  }
  const lookup=[slope(0),slope(1)]
  function surface(a,b,upTo,y){
    const [u,v]=project(a,b)
    if(u<0||v<0||u>18||v>17)return y
    const t=angle(u,v),r=hypot(u,v)
    const q=r-bend(t)
    if(q< -step||r>outer(t))return y
    const h=height(t,q<step?0:q<3*step?1:2)
    return h>upTo?y:max(y,h)
  }
  function steps(build){
    const rows=[[0,lo,round((deck-mid)/.159)],[lo,hi,1],[hi,span,round((deck-mid)/.159)]]
    for(const [a,b,n] of rows){
      const landing=n===1
      for(let j=0;j<2;j++){
        const side=(t,k)=>[...edge(t,j+k),height(t,j)]
        const run=t=>a+(b-a)*t/n
        for(let i=0;i<n;i++){
          const start=run(i),end=run(i+1)
          const p=side(start,0),q=side(end,0),r=side(end,1),s=side(start,1)
          build.step([p,q,r,s],lookup[j])
          if(j===0)build.rail(p,q)
          if(j===1&&!landing)build.rail(p,q)
          if(j===1)build.rail(s,r)
        }
      }
    }
    const face=(t,j)=>[...edge(t,j),deck]
    for(const t of [0,span])build.rail(face(t,1),face(t,2))
    for(let i=0;i<18;i++){
      const a=i*span/18,b=(i+1)*span/18
      build.panel([edge(a,2),edge(b,2),edge(b,3),edge(a,3)])
      build.rail(face(a,2),face(b,2))
      build.rail(face(a,3),face(b,3))
    }
  }
  return {x,z,steps,surface,lookup,mid,point,edge,lo,hi,height}
}
