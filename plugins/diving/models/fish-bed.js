import {groundAtlas,material,BedKit,post,concrete} from '../../../src/models/angling/fish-bed.js'
import {tideRandom,spotSeed} from '../../../src/engine/sampling.js'
const {sin,cos,floor,sqrt,hypot}=Math
const tau=2*Math.PI
const span=12
function patch(i,j,mat,shade,seaFloor,habitatAt,stations,piles,level){
 const x0=i*span,z0=j*span
 const habitat=habitatAt(x0+span*.5,z0+span*.5).habitat
 const r=tideRandom(spotSeed(i,j)^1276176)
 const base=(a,b)=>seaFloor(a+x0,b+z0)
 const B=new BedKit(r,base,habitat)
 const fresh=habitat==='fresh'||habitat==='estuary',reef=habitat==='reef'
 const logger=stations.find(q=>q.x>x0-2.6&&q.z>z0-2.6&&q.x<x0+span+2.6&&q.z<z0+span+2.6)
 const clear=(a,b,r)=>logger&&hypot(a+x0-logger.x,b+z0-logger.z)<r
 const density=reef?28:fresh?16:9
 for(let a=0;a<density;a++){
   const x=r()*span,z=r()*span,w=.24+1.06*r()**1.67
   if(base(x,z)>-w*.73||clear(x,z,.89+w*1.46))continue
   B.thicket(x,z,w,false)
   if(a%2===1){
     const X=x+w*.6,Z=z+w*.58
     B.leaves(X,Z,.36+.738*r(),7+floor(5*r()))
   }
 }
 for(let a=0;a<(fresh?17:reef?9:6);a++){
   const x=r()*span,z=r()*span
   if(base(x,z)>-.47||clear(x,z,1.57))continue
   const count=4+floor(7*r()),s=.289+r()*(fresh?.749:.434)
   for(let j=0;j<count;j++){
     const d=.186*sqrt(j),X=x+d*cos(j*2.41),Z=z+d*sin(j*2.41)
     B.leaves(X,Z,s*(.52+.484*r()),4+floor(4*r()))
   }
   if(fresh&&a%7===0)B.timber(x,z,.752+1.37*r(),tau*r())
 }
 for(let a=0;a<58;a++){
   const x=r()*span,z=r()*span,w=.029+.139*r()
   if(clear(x,z,.73))continue
   if(a%8===1&&!fresh)B.shells(x,z,.042+.053*r())
   else B.stone(x,z,w,w*.513,w*.718,false)
 }
 for(const [a,b,dx,dz,width,edge,deck] of piles){
   const x=a-x0,z=b-z0
   if(x<0||z<0||x>=span||z>=span)continue
   const top=deck-(level?.(a,b)??0)
   post(B,x,z,base(x,z),top-.731,.42,3.81)
   if(edge){
     const r=.813*width,h=top-.774
     B.stem([x-.54*dz,h,z+.54*dx],[x+(r+.54)*dz,h,z-(r+.54)*dx],.561,.561,0x777668,concrete,6)
   }
 }
 B.ground(0,0,span,span,span*2,span*2,shade,i,j)
 return B.build(mat)
}
export function diveGround(scene,uniforms,seaFloor,habitatAt,stations,piles,level){
 const tiles=new Map(),shade=groundAtlas(192,5),mat=material(uniforms,shade)
 let key
 function update(x,z,a,b){
   const I=floor(x/span),J=floor(z/span)
   const q=I+J*8192
   if(key===q)return
   key=q
   const want=new Set()
   for(let i=I-2;i<=I+2;i++)for(let j=J-2;j<=J+2;j++){
     const id=i+j*8192
     want.add(id)
     if(!tiles.has(id)){
       const m=patch(i,j,mat,shade,seaFloor,habitatAt,stations,piles,level)
       tiles.set(id,m);scene.add(m)
     }
     tiles.get(id).position.set(i*span-a,0,j*span-b)
   }
   for(const [id,m] of tiles)if(!want.has(id)){
     scene.remove(m);m.geometry.dispose();tiles.delete(id)
   }
 }
 return {update,dispose(){mat.dispose();shade.texture.dispose()}}
}
