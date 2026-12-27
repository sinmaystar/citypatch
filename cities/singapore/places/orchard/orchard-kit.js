// Orchard / Claymore. All coordinates in this street model are metres.
// A frontage's positive depth points outwards, positive U is the right
// hand of an observer in the street. Assets can be exported without DOM.
import * as T from 'three'
import {CityKit} from '../../streets/kit.js'
const {hypot,atan2,cos,sin}=Math
export const C=.9019573440372142,S=.4318251376857705
export const X=-5935.640476728562,Z=-3510.7376220630954
export const street=(u,v)=>[X+C*u-S*v,Z+S*u+C*v]
export const local=(x,z)=>[(x-X)*C+(z-Z)*S,(z-Z)*C-(x-X)*S]
export const stone=0,window=1,polished=2,lamp=3,bronze=4,tile=5,basalt=6,shop=7,shutter=8,fabric=9,plant=10,ink=11
export const cream=0xe3dfd2,porcelain=0xe9e6e0,slate=0x3a4143,black=0x202323,brass=0xb8975f,steel=0xa4a8a6,lamplight=0xffdc9f
export class Batch extends CityKit{
 coords=[];code=stone;wrap=null
 face(c,a,b,e,d,shade=1){
   super.face(c,a,b,e,d,shade)
   const n=this.coords,style=this.code
   if(this.wrap){
      const [u,v,x,y]=this.wrap
      n.push(u,v,style,x,v,style,x,y,style,u,y,style)
   }else{
      n.push(0,0,style,0,0,style,0,0,style)
      if(d)n.push(0,0,style)
   }
 }
 quad(c,code,a,b,d,e,wrap){
    this.code=code;this.wrap=wrap
    this.face(c,a,b,d,e)
    this.wrap=null
 }
 put(root,name,shade,mat){
    const obj=super.put(root,name,shade,mat)
    if(obj)obj.geometry.setAttribute('store',new T.Float32BufferAttribute(this.coords,3))
    return obj
 }
}
export class Span{
 constructor(ctx,a,b,y){
    const dx=b[0]-a[0],dz=b[1]-a[1]
    this.ctx=ctx;this.x=a[0];this.z=a[1];this.y=y
    this.length=hypot(dx,dz)
    this.u=dx/this.length;this.v=dz/this.length
    this.angle=atan2(dz,dx)
    this.batch=ctx.main
 }
 pt(i,j,k){
   return [this.x+i*this.u-k*this.v,this.y+j,this.z+i*this.v+k*this.u]
 }
 sub(i,j,d,tilt=0){
   const [x,y,z]=this.pt(i,j,d)
   const a=this.angle+tilt
   const b=new Span(this.ctx,[x,z],[x+cos(a),z+sin(a)],y)
   b.batch=this.batch
   return b
 }
 box(c,i,j,k,w,h,d,kind=stone){
    const p=this.pt(i,j,k),b=this.batch
    b.code=kind;b.box(c,...p,w,h,d,this.angle)
 }
 rod(c,a,b,r,R=r,n=8,kind=polished){
    const v=this.batch
    const p=this.pt(...a),q=this.pt(...b)
    v.code=kind;v.rod(c,p,q,r,R,n)
    // Close the ends of tabletops, pastries and shades. CityKit's generic
    // tubes deliberately omit end caps to keep handrails inexpensive.
    if(n>=7&&R>=.028&&p[0]===q[0]&&p[2]===q[2]){
       const side=Math.sign(q[1]-p[1])
       let prev=[q[0]+R,q[1],q[2]]
       for(let i=1;i<=n;i++){
          const t=i*2*Math.PI/n,next=[q[0]+R*cos(t),q[1],q[2]-side*R*sin(t)]
          v.face(c,q,prev,next)
          prev=next
       }
    }
 }
 panel(c,i,j,d,w,h,kind=window,n=1,m=1,u=0,v=0){
   this.batch.quad(c,kind,this.pt(i-w*.5,j-h*.5,d),this.pt(i+w*.5,j-h*.5,d),
     this.pt(i+w*.5,j+h*.5,d),this.pt(i-w*.5,j+h*.5,d),[u,v,u+n,v+m])
 }
 sign(i,j,d,w,h,text,style=0,color=0xffffff){
   this.ctx.signs.push({text,style,color,pts:[this.pt(i-w*.5,j-h*.5,d),this.pt(i+w*.5,j-h*.5,d),this.pt(i+w*.5,j+h*.5,d),this.pt(i-w*.5,j+h*.5,d)]})
 }
 light(i,j,d,strength=.654){
    this.ctx.lamps.push([...this.pt(i,j,d),strength])
 }
 solid(i,j,k,w,h,d){
   const pts=[]
   for(const side of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     const [x,y,z]=this.pt(i+w*.5*side[0],0,k+d*.5*side[1])
     pts.push(x,z)
   }
   this.ctx.sg.obstacle(pts,this.y+j-h*.5,h)
 }
}

