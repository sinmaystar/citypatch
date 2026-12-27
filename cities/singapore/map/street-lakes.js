// The island has a single tidal datum, but each upstream basin has its own
// water table. The sparse patch is independent of the street/airport packs.
// See cities/singapore/geo/reservoirs.py and cities/singapore/geo/RESERVOIRS.md for provenance and units.
import data from '../geo/reservoirs.json' with {type:'json'}
const X=-37888,Z=-24576,W=7680,H=5120
const {floor,round,sqrt,min,max,abs}=Math
function bytes(text){
 const raw=atob(text),a=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i)
 return new DataView(a.buffer)
}
function strips(text,fn){
 const a=bytes(text)
 for(let j=0;j<a.byteLength;j+=7)fn(a.getUint32(j,true),a.getUint16(j+4,true),a.getUint8(j+6))
}
// A normal to each side of a shoreline segment distinguishes the exposed
// bank from the bed. At the vertex use the bisector of the two segments,
// so a bend in the walk does not introduce two opposite signs on dry land.
function edgeIndex(){
 const cell=new Array(W*H/1024)
 for(const lake of data.lakes)for(const q of lake.rings){
   const a=[]
   for(let i=0;i<q.length;i+=2){
    const x=q[i]*.25,z=q[i+1]*.25,dx=q[(i+2)%q.length]*.25-x,dz=q[(i+3)%q.length]*.25-z
    const len=sqrt(dx*dx+dz*dz)
    if(len<.08)continue
    a.push({x,z,dx,dz,nx:dz/len,nz:-dx/len,inv:1/(len*len),y:lake.stage})
   }
   for(let i=0;i<a.length;i++){
    const e=a[i],f=a[(i+1)%a.length],b=a[(i+a.length-1)%a.length]
    e.ax=e.nx+b.nx;e.az=e.nz+b.nz;e.bx=e.nx+f.nx;e.bz=e.nz+f.nz
    const x0=(min(e.x,e.x+e.dx)-X-16)>>5,x1=(max(e.x,e.x+e.dx)-X+16)>>5
    const z0=(min(e.z,e.z+e.dz)-Z-16)>>5,z1=(max(e.z,e.z+e.dz)-Z+16)>>5
    for(let j=z0;j<=z1;j++)for(let k=x0;k<=x1;k++){
      const page=cell[(k>>3)+(j>>3)*(W>>5)]??=new Array(64)
      const tile=page[(k&7)+((j&7)<<3)]??={edges:[],grid:null}
      tile.edges.push(e)
    }
   }
 }
 return cell
}
function refine(sg,tile,x0,z0){
 // Lazily evaluated 2 m triangles at the waterline only. An unresolved
 // tributary remains on the coarse bed and cannot cut across the dam crest.
 const grid=new Float32Array(17*17)
 let k=0
 for(let z=z0;z<=z0+32;z+=2)for(let x=x0;x<=x0+32;x+=2){
   const raw=sg.bare(x,z)
   let best=225,y=0,side=0
   for(const e of tile.edges){
     let a=x-e.x,b=z-e.z
     const t=(a*e.dx+b*e.dz)*e.inv,u=min(1,max(0,t))
     a-=u*e.dx;b-=u*e.dz
     const d=a*a+b*b
     if(d>=best)continue
     best=d;y=e.y
     side=t>1?a*e.bx+b*e.bz:t<0?a*e.ax+b*e.az:a*e.nx+b*e.nz
   }
   if(best>=225||y!==sg.water(x,z)){grid[k++]=raw;continue}
   const d=sqrt(best),rise=side>0?.165:-.224
   const q=min(1,max(0,(d-4)/11)),w=q*q*(3-2*q)
   grid[k++]=(y+rise*d)*(1-w)+raw*w
 }
 // Contour lines recover water edges, while the canopy DEM can put a steep
 // bank through the cast-iron shelter and the Symphony Lake shell. Preserve
 // every wet sample, flatten only the dry foundation within each footprint.
 if(x0>=-7520&&x0<=-7264&&z0>=-4352&&z0<=-3552){
   for(let j=0;j<17;j++)for(let i=0;i<17;i++){
      const k=i+j*17,x=x0+i*2,z=z0+j*2,h=grid[k]
      if(h<.05)continue
      const a=(x+7285.905)**2+(z+3572.86)**2
      const b=(x+7451.63)**2+(z+4285.22)**2
      if(a<14**2){
         const t=min(1,max(0,(sqrt(a)-6)/8)),p=t*t*(3-2*t)
         grid[k]=min(h,.924+max(0,h-.924)*p)
      }else if(b<16**2)grid[k]=min(h,1.081)
   }
 }
 return tile.grid=grid
}
export function lakeBank(sg,tile,x,z){
 const a=floor(x/32)*32,b=floor(z/32)*32,heights=tile.grid??refine(sg,tile,a,b)
 const u=(x-a)*.5,v=(z-b)*.5,i=floor(u),j=floor(v)
 const dx=u-i,dz=v-j,k=j*17+i
 return dx+dz<=1?heights[k]*(1-dx-dz)+heights[k+1]*dx+heights[k+17]*dz:
   heights[k+18]*(dx+dz-1)+heights[k+1]*(1-dz)+heights[k+17]*(1-dx)
}
export function installLakes(sg){
 const a=bytes(data.banks),patch=new Uint8Array(a.buffer)
 for(let j=0;j<a.byteLength;){
    const i=a.getUint32(j,true),count=a.getUint16(j+4,true)
    sg.dem.set(patch.subarray(j+6,j+6+count),i)
    j+=6+count
 }
 strips(data.sills,(i,count,value)=>sg.classes.fill(value,i,i+count))
 // Sparse pages keep the fast path down to two indexed reads even when
 // streaming terrain. The first page is a read-only zero page for the sea.
 const page=new Uint32Array(W*H/256)
 let next=256
 strips(data.stages,(i,n)=>{
   for(let b=i>>8;b<=(i+n-1)>>8;b++)if(!page[b]){page[b]=next;next+=256}
 })
 const water=new Uint8Array(next)
 strips(data.stages,(i,n,v)=>{
   for(let k=i;k<i+n;k++)water[page[k>>8]+(k&255)]=v
 })
 const lakes=[]
 for(const l of data.lakes){
   const lake={name:l.name,y:l.stage,contours:l.rings,rows:[],left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity}
   if(l.strips){
     const t=bytes(l.strips)
     for(let j=0;j<t.byteLength;j+=6){
       const i=t.getUint32(j,true),x=X+(i%W)*8,z=Z+floor(i/W)*8,x1=x+t.getUint16(j+4,true)*8
       lake.left=min(lake.left,x);lake.right=max(lake.right,x1)
       lake.top=min(lake.top,z);lake.bottom=max(lake.bottom,z+8)
       lake.rows.push([x,x1,z])
     }
   }
   lakes.push(lake)
 }
 sg.lakes=lakes
 sg.waterPages=page;sg.waterHeights=water;sg.bankCells=edgeIndex()
}

