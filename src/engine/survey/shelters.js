// Type 5 with no minimum storey denotes a freestanding roof over open
// ground. Derive the supports once so walking and the renderer agree.
export function openShelters(data){
  for(const f of data.buildings){
    if(f.type!==5||f.bot)continue
    const p=f.pts
    const feet=f.posts=[]
    const y=data.base(f)
    const clear=Math.max(2.24,f.h-.23)
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const u=p[i]-p[j],v=p[i+1]-p[j+1]
      const d=Math.hypot(u,v)
      if(d<2.56)continue
      const n=Math.ceil(d/10.1)
      for(let k=0;k<n;k++){
        const t=(k+.5)/n
        const x=p[j]+t*u,z=p[j+1]+t*v
        if(feet.some(a=>Math.hypot(a.x-x,a.z-z)<2.5))continue
        const base=Math.max(-2,data.land(x,z)-.18)
        feet.push({x,z,base})
        const r=.105
        data.obstacle([x-r,z-r,x+r,z-r,x+r,z+r,x-r,z+r],base,y+clear-base)
      }
    }
  }
}
