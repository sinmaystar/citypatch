// A park connector can continue through a dozen districts. Keeping the whole
// strip in its centroid block used to leave distant ends without a surface.
// Assign only longitudinal slices to draw blocks. Keep the OSM way itself,
// miter tangents and the full chainage unchanged for physics, paint and routes.
const {floor,ceil,min,max,hypot,abs}=Math
const key=(x,z)=>x+z*4096
export function stripCount(p,i){
 return max(1,ceil(hypot(p[i]-p[i-2],p[i+1]-p[i-1])/75))
}
export function stripOwner(p,i,j,n){
 const t=(j-.5)/n
 return key(floor((p[i-2]+(p[i]-p[i-2])*t)/256),floor((p[i-1]+(p[i+1]-p[i-1])*t)/256))
}
// Store an 8 m walk mask in the existing bridge cells. One byte lookup
// distinguishes a narrow suspended path from a parallel road or rooftop.
function pedestrianDeck(sg,f){
 const p=f.pts
 for(let i=2;i<p.length;i+=2){
    const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z
    const n=ceil(max(abs(dx),abs(dz))/8)||1
    const r=f.h*.5+1.1
    for(let j=0;j<n;j++){
       const a=x+dx*j/n,b=z+dz*j/n,c=x+dx*(j+1)/n,d=z+dz*(j+1)/n
       const west=floor((min(a,c)-r)/8),east=floor((max(a,c)+r)/8)
       const north=floor((min(b,d)-r)/8),south=floor((max(b,d)+r)/8)
       for(let s=north;s<=south;s++)for(let u=west;u<=east;u++){
          const cell=sg.bridges.get(key(u>>3,s>>3))
          if(!cell)continue
          const mask=cell.walkMask??=new Uint8Array(64)
          mask[(u&7)+((s&7)<<3)]=1
       }
    }
 }
}
export function indexParkConnectors(sg){
 if(sg.pathDraw)return
 const draw=sg.pathDraw=new Map()
 const tiles=new Set()
 for(const f of sg.ways){
    if(f.type!==20||f.flags&2||f.pontoon)continue
    if(f.flags&1){pedestrianDeck(sg,f);continue}
    if(f.civic||f.concourse||f.flags&32)continue
    const x=floor(f.x/256)*256+128,z=floor(f.z/256)*256+128
    const dx=max(x-f.left,f.right-x),dz=max(z-f.top,f.bottom-z)
    if(dx*dx+dz*dz<258*258)continue
    const p=f.pts
    tiles.clear()
    for(let i=2;i<p.length;i+=2){
       const n=stripCount(p,i)
       for(let j=1;j<=n;j++)tiles.add(stripOwner(p,i,j,n))
    }
    if(tiles.size<=1)continue
    f.streetParts=true
    for(const id of tiles){
       const list=draw.get(id)
       if(list)list.push(f)
       else draw.set(id,[f])
       // A long link over water may traverse a tile with no other survey.
       if(!sg.blocks.has(id)){
          const i=(id<<20)>>20,j=(id-i)/4096
          const tile=sg.tile(i*256,j*256)
          sg.blocks.set(id,{...tile,buildings:[],ways:[],points:[]})
       }
    }
 }
}
