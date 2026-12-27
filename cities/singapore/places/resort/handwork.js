// Small-batch millwork for the active terminal floors. Coordinates stay in
// the surveyed Jewel frame for lighting and sub-centimetre vertex accuracy.
import * as T from 'three'
import {station} from './link.js'
const {cos,sin,PI,hypot,round}=Math
const colour=new T.Color(),inks=new Map()
function ink(rgb){
 let v=inks.get(rgb)
 if(!v){
   colour.setHex(rgb)
   v=[round(colour.r*255),round(colour.g*255),round(colour.b*255)]
   inks.set(rgb,v)
 }
 return v
}
function batch(){
 const p=[],n=[],i=[],a=[],c=[]
 function quad(k,rgb,m,q,r,s){
    const ux=q[0]-m[0],uy=q[1]-m[1],uz=q[2]-m[2]
    const vx=r[0]-m[0],vy=r[1]-m[1],vz=r[2]-m[2]
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
    const d=hypot(x,y,z)
    if(d<1e-10)return
    const ax=round(x*127/d),ay=round(y*127/d),az=round(z*127/d)
    const off=a.length,[red,green,blue]=ink(rgb)
    const put=v=>{
      p.push(v[0],v[1],v[2]);n.push(ax,ay,az);c.push(red,green,blue);a.push(k)
    }
    put(m);put(q);put(r)
    i.push(off,off+1,off+2)
    if(s){
       put(s);i.push(off,off+2,off+3)
    }
 }
 function mesh(mat,name,layer,receive){
   if(!i.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('normal',new T.Int8BufferAttribute(n,3,true))
   g.setAttribute('color',new T.Uint8BufferAttribute(c,3,true))
   g.setAttribute('surface',new T.Uint8BufferAttribute(a,1))
   g.setIndex(i)
   g.computeBoundingBox();g.computeBoundingSphere()
   const m=new T.Mesh(g,mat)
   m.name=name;m.receiveShadow=receive;m.renderOrder=layer
   return m
 }
 return {quad,mesh}
}
const faces=[[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4]]
// Bottles and rails use smooth-enough octagonal sections, with actual
// end caps so a passenger looking down cannot see through a support.
export class Fittings{
 constructor(sg,name,placards){
   this.sg=sg;this.name=name;this.placards=placards
   this.wood=batch();this.lamp=batch();this.glass=batch()
   this.frame(0,0,0)
 }
 frame(x,y,z,angle=0){
    this.x=x;this.z=z;this.y=y;this.angle=angle
    this.c=cos(angle);this.s=sin(angle)
    return this
 }
 at(u,h,v){
   return [this.x+this.c*u-this.s*v,this.y+h,this.z+this.c*v+this.s*u]
 }
 label(text,u,y,v,w,h,style='way',angle=0){
    this.placards.push([text,this.at(u,y,v),this.angle+angle,w,h,style])
 }
 wall(u,z,w,d,h,name='barrier',base=0){
    const ring=[]
    for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const [x,,v]=this.at(u+i*w*.5,0,z+j*d*.5)
      ring.push(...station(x,v))
    }
    const f=this.sg.obstacle(ring,this.y+base-.005,h+.005,.005)
    f.interior=name
    return f
 }
 surface(k){return k===7?this.lamp:k===9?this.glass:this.wood}
 q(k,col,a,b,c,d){
   this.surface(k).quad(k,col,this.at(...a),this.at(...b),this.at(...c),d&&this.at(...d))
 }
 box(col,x,y,z,w,h,d,k=0,a=0,mask=63){
   const C=cos(a),S=sin(a),v=[],b=this.surface(k)
   for(let i=0;i<8;i++){
     const u=i&1?w*.5:-w*.5,r=i&4?d*.5:-d*.5
     v.push(this.at(x+C*u-S*r,y+(i&2?h:-h)*.5,z+S*u+C*r))
   }
   for(let j=0;j<6;j++)if(mask&(1<<j)){
     const [l,m,o,p]=faces[j]
     b.quad(k,col,v[l],v[m],v[o],v[p])
   }
 }
 post(col,x,y,z,Y,r,k=2,count=8,r1=r,cap=true){
   const b=this.surface(k)
   const mid=this.at(x,y,z),top=this.at(x,Y,z)
   let first=this.at(x+r,y,z),second=this.at(x+r1,Y,z)
   for(let j=1;j<=count;j++){
      const angle=j*2*PI/count,c=cos(angle),s=sin(angle)
      const lower=this.at(x+r*c,y,z+r*s),upper=this.at(x+r1*c,Y,z+r1*s)
      b.quad(k,col,first,second,upper,lower)
      if(cap){b.quad(k,col,top,upper,second);b.quad(k,col,mid,first,lower)}
      first=lower;second=upper
   }
 }
 rod(col,A,B,r,k=2,count=7){
   const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],d=hypot(dx,dy,dz)
   if(d<.0001)return
   const C=dx/d,S=dy/d,T=dz/d,proj=hypot(T,C)
   const u=proj<.00001?1:T/proj,v=proj<.00001?0:-C/proj
   const point=(q,t)=>{
      const c=cos(t)*r,s=sin(t)*r
      return this.at(q[0]+c*u+s*S*v,q[1]+s*(T*u-C*v),q[2]+c*v-s*S*u)
   }
   const b=this.surface(k)
   let from=point(A,0),to=point(B,0)
   for(let j=1;j<=count;j++){
      const t=2*PI*j/count,left=point(A,t),right=point(B,t)
      b.quad(k,col,from,left,right,to);from=left;to=right
   }
 }
 finish(root,mats,range,items){
   for(const [b,m,layer,label] of [[this.wood,mats.Jewel,0,'millwork'],[this.lamp,mats.Lamps,0,'lighting'],[this.glass,mats.Glass,8,'glazing']]){
      const mesh=b.mesh(m,this.name+' / '+label,layer,b===this.wood)
      if(!mesh)continue
      mesh.visible=false
      items.push({mesh,range,box:mesh.geometry.boundingBox})
      root.add(mesh)
   }
 }
}

