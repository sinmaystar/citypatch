import {BufferGeometry,Float32BufferAttribute,Vector3} from 'three'

const {sin,cos,abs,PI}=Math
const tau=2*PI

// Coordinates are metres, with the front of each sculpture along +Z.
// The sections share normals within a continuous form. Cuffs, lamellae
// and hands have separate edges. UVs carry clay value and relief style.
export class Clay{
  points=[]
  finish=[]
  indices=[]
  constructor(detail){
    this.detail=detail
  }
  skin(rows,n,sample){
    let i=this.points.length/3
    for(let j=0;j<rows;j++){
      for(let k=0;k<n;k++){
        const [x,y,z,shade,pattern]=sample(j,tau*k/n)
        this.points.push(x,y,z)
        this.finish.push(shade,pattern)
        if(j>0){
          const a=i+k,b=i+(k+1)%n
          this.indices.push(a-n,b-n,b,b,a,a-n)
        }
      }
      i+=n
    }
  }
  form(rows,n,shade=1,pattern=0,carve){
    this.skin(rows.length,n,(j,phi)=>{
      const [y,x,z,w,d,t=1]=rows[j]
      const u=sin(phi),v=cos(phi)
      const p=[x+w*u,y,z+d*v,t*shade,pattern]
      if(carve)carve(p,u,v)
      return p
    })
  }
  oval(x,y,z,w,h,d,n,shade=1){
    const rings=n<=5?3:n<=8?4:6
    this.skin(rings,n,(j,phi)=>{
      const t=PI*(j/(rings-1)-.5)
      return [x+w*cos(t)*sin(phi),y+h*sin(t),z+d*cos(t)*cos(phi),shade*(.86+.14*sin(t)),0]
    })
  }
  // Parallel transport the transverse axis across bends in a raised seam.
  cord(path,r,n=5,shade=1){
    const points=path.map(([x,y,z])=>new Vector3(x,y,z))
    let u
    const frame=points.map((p,j)=>{
      const v=(points[j+1]??p).clone().sub(points[j-1]??p).normalize()
      u??=abs(v.y)<.864?new Vector3(0,1,0):new Vector3(1,0,0)
      const b=u.clone().cross(v).normalize()
      u=v.clone().cross(b)
      return [b,u]
    })
    this.skin(path.length,n,(j,phi)=>{
      const p=points[j],a=frame[j][0],b=frame[j][1]
      const q=path[j][3]??r,f=q*sin(phi),h=q*cos(phi)
      return [p.x+f*a.x+h*b.x,p.y+f*a.y+h*b.y,p.z+f*a.z+h*b.z,shade,0]
    })
  }
  base(w,h,d){
    const points=[[-w,d],[w,d],[w,-d],[-w,-d]].map(([x,z])=>[x/2,z/2])
    for(let i=0;i<4;i++){
      const [x,z]=points[i],[a,b]=points[(i+1)%4]
      const n=this.points.length/3
      this.points.push(x,0,z,a,0,b,a,h,b,x,h,z,0,h,0)
      this.finish.push(.42,0,.51,0,.71,0,.72,0,.89,0)
      this.indices.push(n,n+1,n+2,n+2,n+3,n,n+3,n+2,n+4)
    }
  }
  geometry(){
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(this.points,3))
    g.setAttribute('uv',new Float32BufferAttribute(this.finish,2))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    g.userData.shared=true
    return g
  }
}
