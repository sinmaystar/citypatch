const {cos,sin,floor,round,max}=Math
const bin=(x,z)=>floor(x/16)+floor(z/16)*4096

export const overhang=h=>h*.19

// Bake the contribution from each actual luminaire into the paving at
// tile build. The day/night mix stays with the other inlaid materials.
export class PathLights{
  cells=new Map()
  add({x,z,angle,h}){
    const u=x-sin(angle)*overhang(h),v=z+cos(angle)*overhang(h)
    const r=max(4.37,h*1.81),source={x:u,z:v,decay:1/(r*r)}
    for(let i=u-r;i<=u+r+16;i+=16)for(let j=v-r;j<=v+r+16;j+=16){
      const key=bin(i,j)
      if(!this.cells.has(key))this.cells.set(key,[])
      this.cells.get(key).push(source)
    }
  }
  apply(geometry,spans){
    const pos=geometry.getAttribute('position'),inlay=geometry.getAttribute('inlay')
    for(const [start,end] of spans)for(let i=start;i<end;i++){
      const x=pos.getX(i),z=pos.getZ(i),near=this.cells.get(bin(x,z))
      if(!near)continue
      let strength=0
      for(const p of near){
        const d=((p.x-x)**2+(p.z-z)**2)*p.decay
        strength=max(strength,1-d)
      }
      if(strength>0)inlay.setY(i,inlay.getY(i)+round(16*strength**3))
    }
  }
}
