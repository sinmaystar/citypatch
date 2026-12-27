// Pile centres, deck heights, and bracing axes from the surveyed pier.
export function layer(scene){
 const ways=new Set(),piles=[]
 for(let x=6400;x<7090;x+=256)for(let z=-3840;z<-3060;z+=256)
   for(const way of scene.tile(x,z).ways)if(way.name==='Bedok Jetty')ways.add(way)
 for(const way of ways){
   const {pts:p,h:width,flags}=way
   if(!(flags&32))continue
   for(let j=2;j<p.length;j+=2){
     const x=p[j-2],z=p[j-1],dx=p[j]-x,dz=p[j+1]-z,L=Math.hypot(dx,dz)
     const end=Math.abs(dx)>Math.abs(dz)||Math.abs(p[j]-6703.375)>.12?L:L-width*.5+.158
     const points=[]
     for(let t=3.68;t<end;t+=9.34)points.push(t)
     if(Math.abs(dx)>Math.abs(dz)&&L>5.5)points.push(Math.abs(p[j]-6703.375)<.12?.63:L-.63)
     for(const t of points)for(const u of [-.405*width,.405*width]){
       const X=x+(dx*t-dz*u)/L,Z=z+(dz*t+dx*u)/L
       piles.push([X,Z,dx/L,dz/L,width,u>0,scene.roadY(way,X,Z)])
     }
   }
 }
 return {piles,pier:{
   frame:[6703.375,-3347.25,.936,.352],
   head:[-.53,0,27.148,2.75],
   leg:[-.51,-125,2.75,125]
 }}
}
