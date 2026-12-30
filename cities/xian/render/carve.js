const {sin,cos,PI,ceil}=Math

// Cross sections can taper and shift to follow a muzzle, joint or tail.
// Each row is [height, centre X, centre Z, radius X, radius Z].
export function carve(g,rows,p,n=8){
  let last,prev
  for(const [k,[y,x,z,w,d]] of rows.entries()){
    const ring=[],normals=[]
    const low=rows[Math.max(0,k-1)],high=rows[Math.min(k+1,rows.length-1)]
    const dy=high[0]-low[0]
    for(let i=0;i<n;i++){
      const a=2*PI*i/n
      const c=cos(a),s=sin(a)
      ring.push([x+w*c,y,z+d*s])
      if(w+d<1e-7){
        normals.push([0,k?1:-1,0])
        continue
      }
      const dx=high[1]-low[1]+c*(high[3]-low[3])
      const dz=high[2]-low[2]+s*(high[4]-low[4])
      const u=dy*d*c,v=-dx*d*c-dz*w*s,t=dy*w*s
      const len=Math.hypot(u,v,t)||1
      normals.push([u/len,v/len,t/len])
    }
    if(last)for(let i=0;i<n;i++){
      const j=(i+1)%n
      g.quad(p,last[i],ring[i],ring[j],last[j],undefined,null,[prev[i],normals[i],normals[j],prev[j]])
    }
    last=ring
    prev=normals
  }
}

export function lobe(g,x,y,z,w,h,d,p,n=8){
  const rows=[],m=ceil(n*.5)
  for(let i=0;i<=m;i++){
    const a=PI*(i/m-.5),r=cos(a)
    rows.push([y+sin(a)*h,x,z,w*r,d*r])
  }
  carve(g,rows,p,n)
}

// Sweep a taper through [x,y,z,r] sections. Carry the previous radial
// direction through each bend to avoid a seam at a vertical tangent.
export function curl(g,rows,p,n=6){
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
  const unit=v=>{
    const len=Math.hypot(...v)||1
    return v.map(f=>f/len)
  }
  let u,last,prev
  for(const [k,[x,y,z,r]] of rows.entries()){
    const low=rows[Math.max(0,k-1)],high=rows[Math.min(k+1,rows.length-1)]
    const tangent=unit([high[0]-low[0],high[1]-low[1],high[2]-low[2]])
    const v=unit(cross(tangent,u??(Math.abs(tangent[2])>.88?[0,1,0]:[0,0,1])))
    u=cross(v,tangent)
    const ring=[],normals=[]
    for(let i=0;i<n;i++){
      const a=2*PI*i/n
      const [l,m,h]=u.map((f,j)=>f*cos(a)+v[j]*sin(a))
      ring.push([x+r*l,y+r*m,z+r*h])
      normals.push([l,m,h])
    }
    if(last)for(let i=0;i<n;i++){
      const j=(i+1)%n
      g.quad(p,last[i],last[j],ring[j],ring[i],undefined,null,[prev[i],prev[j],normals[j],normals[i]])
    }
    last=ring
    prev=normals
  }
}
