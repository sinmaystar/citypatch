import {hash} from '../streets/kit.js'

const {abs,cos,sin}=Math

// The active yard has to remain traversable. Leave service roads and
// existing buildings clear, including where surveyed berths meet obliquely.
export function wharves(sg,cranes){
 const stacks=[]
 const hull=(x,z,u,v,w,d,y,h)=>{
   const pts=[]
   for(const [a,b] of [[-w,-d],[w,-d],[w,d],[-w,d]])pts.push(x+u*a-v*b,z+v*a+u*b)
   return sg.obstacle?.(pts,y,h)
 }
 for(const c of cranes){
   const {x,z,y,yaw,scale}=c,u=cos(yaw),v=sin(yaw)
   for(const side of [-13.448,13.448])for(const d of [0,32.4]){
     const X=x+(u*side-v*d)*scale,Z=z+(v*side+u*d)*scale
     if(sg.road(X,Z,10))continue
     hull(X,Z,u,v,5.835*scale,1.184*scale,y,3.633*scale)
   }
   const broad=x< -9000?5:3
   for(let j=0;j<broad;j++)for(const side of [-1,1]){
     const k=(c.id*10+j*2+(side<0?0:1))%4,d=87+j*84,u0=21.421*side
     const X=x+u*u0-v*d,Z=z+v*u0+u*d,Y=sg.land(X,Z)
     if(Y<.66||abs(Y-y)>2||sg.inside(X,Z))continue
     if(sg.road(X,Z,18,true))continue
     const width=18.346,depth=30.957
     let free=true
     for(const o of [-width,0,width])for(const e of [-depth,0,depth]){
       const a=X+u*o-v*e,b=Z+v*o+u*e
       if(abs(sg.land(a,b)-Y)>.39||sg.inside(a,b)||sg.road(a,b,9,true)){free=false;break}
     }
     if(!free)continue
     const yard={x:X,y:Y,z:Z,yaw,scale:1,kind:'yard',id:k}
     stacks.push(yard)
     for(let col=-1;col<=1;col++){
       const a=X+u*12.528*col,b=Z+v*12.528*col
       for(let row=-2;row<=2;row++){
         const Y0=a-v*row*12.483,Z0=b+u*row*12.483
         const h=2.586*yardTiers(k,col,row)
         hull(Y0,Z0,u,v,5.871,6.083,Y,h-.046)
       }
     }
   }
 }
 return stacks
}
export function yardTiers(id,col,row){
 return 1+Math.floor(hash(col+123*id,row,273)*4)
}
