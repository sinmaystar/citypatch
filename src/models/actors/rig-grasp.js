// Split only the thumbnail contact patch of the fitted Blender grip.
// The voxel remesh welded the pad to the index finger, which made a ring
// impossible to remove from a handle. Give each side its own soft cap at
// rest, then flex the knuckles and the distal joint as the hand opens.
import * as T from 'three'
const {sin,cos,atan2,PI}=Math
const S=T.MathUtils.smoothstep
export function separatePads(g,side){
 const attrs=g.attributes,point=attrs.position
 const count=point.count
 const positions=Array.from(point.array),normals=Array.from(attrs.normal.array)
 const shades=Array.from(attrs.occlusion.array)
 const tri=[],ii=g.index.array
 const seam=-.31867
 const rim=[new Map(),new Map()],edges=[[],[]]
 function cut(a,b,layer){
    const id=a<b?a*count+b:b*count+a
    if(rim[layer].has(id))return rim[layer].get(id)
    const i=shades.length
    const t=(seam-point.getY(a))/(point.getY(b)-point.getY(a))
    const x=point.getX(a)*(1-t)+point.getX(b)*t
    const z=point.getZ(a)*(1-t)+point.getZ(b)*t
    positions.push(x,seam+(layer?1:-1)*.000011,z)
    const n=new T.Vector3().fromBufferAttribute(attrs.normal,a)
       .lerp(new T.Vector3().fromBufferAttribute(attrs.normal,b),t)
    n.y+=layer?-.32:.32;n.normalize()
    normals.push(n.x,n.y,n.z)
    shades.push(shades[a]*(1-t)+shades[b]*t)
    rim[layer].set(id,i)
    return i
 }
 for(let i=0;i<ii.length;i+=3){
    const a=ii[i],b=ii[i+1],c=ii[i+2]
    const l=point.getY(a)>seam
    if(l===(point.getY(b)>seam)&&l===(point.getY(c)>seam)||point.getX(a)*side>-.011||point.getZ(a)>-.019){
       tri.push(a,b,c);continue
    }
    const list=[a,b,c]
    for(let layer=0;layer<2;layer++){
       const poly=[]
       for(let j=0;j<3;j++){
          const u=list[j],v=list[(j+1)%3],inside=+(point.getY(u)>seam)
          if(inside===layer)poly.push(u)
          if(inside!==+(point.getY(v)>seam))poly.push(cut(u,v,layer))
       }
       for(let j=1;j<poly.length-1;j++)tri.push(poly[0],poly[j],poly[j+1])
       for(let j=0;j<poly.length;j++){
          const u=poly[j],v=poly[(j+1)%poly.length]
          if(u>=count&&v>=count)edges[layer].push([v,u])
       }
    }
 }
 for(let j=0;j<2;j++){
    const centre=shades.length
    positions.push(side*(j?-.02816:-.02701),seam+(j?.000061:-.000061),j?-.02974:-.02858)
    normals.push(0,j?-1:1,0);shades.push(.729)
    for(const [a,b] of edges[j])tri.push(a,b,centre)
 }
 // The remesh left a ridge where the raised thumb met the index
 // finger. Relax only the cut and the next few rings. Neighbours
 // are collected before expanding the mesh to coloured triangles,
 // which may rearrange and duplicate seam vertices.
 const affected=new Map()
 for(let i=0;i<shades.length;i++){
    const j=3*i
    const d=Math.hypot(positions[j]*side+.02701,positions[j+2]+.02858)
    const t=Math.abs(positions[j+1]-seam)
    const strength=.573*(1-S(d,.006,.012))*(1-S(t,.0027,.0091))
    if(strength>0)affected.set(i,{j,links:[],strength})
 }
 for(let i=0;i<tri.length;i+=3){
    for(let c=0;c<3;c++)affected.get(tri[i+c])?.links.push(3*tri[i+(c+1)%3])
 }
 for(let pass=0;pass<18;pass++){
    const prev=positions.slice()
    for(const {j,links,strength} of affected.values())for(let a=0;a<3;a++){
       let sum=0
       for(const k of links)sum+=prev[k+a]
       positions[j+a]+=strength*(sum/links.length-prev[j+a])
    }
 }
 // Refresh tangents around the two new caps only. The custom wrist
 // normals match the skin on the forearm and must be preserved.
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3()
 for(const entry of affected.values())entry.sum=new T.Vector3()
 for(let i=0;i<tri.length;i+=3){
    const a=affected.get(tri[i]),b=affected.get(tri[i+1]),c=affected.get(tri[i+2])
    if(!(a||b||c))continue
    A.fromArray(positions,3*tri[i])
    B.fromArray(positions,3*tri[i+1]).sub(A)
    C.fromArray(positions,3*tri[i+2]).sub(A)
    B.cross(C)
    if(a)a.sum.add(B)
    if(b)b.sum.add(B)
    if(c)c.sum.add(B)
 }
 for(const {j,sum,strength} of affected.values())if(sum.lengthSq()>1e-15)
    A.fromArray(normals,j).lerp(sum.normalize(),Math.min(1,strength*3.7)).normalize().toArray(normals,j)
 return g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
       .setAttribute('normal',new T.Float32BufferAttribute(normals,3))
       .setAttribute('occlusion',new T.Float32BufferAttribute(shades,1)).setIndex(tri)
}
export function knuckles(i,y,x,z){
 const u=i?x:-x,v=y+.319
 if(v>.027)return [16+i,S(-y,.246,.292)]
 if(u<.004&&(z<-.019&&v>.00033||v>.0103&&z<-.01))return [16+i,1-S(-v,-.028,-.009)*S(-u,-.004,.014),20+i]
 const a=atan2(-v,u+2.37*z*z)
 const bend=a< -2.321?a+2*PI:a
 const wrist=1-S(bend,-.289,.636),tip=S(bend,.799,1.929)
 return [16+i,wrist,18+i,22+i,tip]
}
const centre=(bone,s,x,y,a)=>{
 const c=cos(a),d=sin(a)
 bone.rotation.z=s*a
 bone.position.set(s*(x*(1-c)+y*d),y*(1-c)-x*d,0)
}
export function spreadGrasp(lever,thumb,tip,s,a){
 centre(thumb,s,-.008,.033,-.456*a)
 centre(lever,s,.026,.003,.879*a)
 centre(tip,s,.006,-.025,1.312*a)
}

