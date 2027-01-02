// Street edge profiles. Both the contact surface and the rendered kerb
// use the same triangles, including the flared sides of dropped crossings.
import * as T from 'three'
import {hash,occupied} from './kit.js'
import {signalSites,zebraSites} from './signals.js'
import {closest} from '../map/data.js'
const {abs,min,max,floor,ceil,hypot}=Math
const keyOf=(x,z)=>floor(x/16)+floor(z/16)*65536
function floorTriangle(bed,a,b,c){
 const dx=b[0]-a[0],dz=b[2]-a[2],dy=b[1]-a[1]
 const ux=c[0]-a[0],uz=c[2]-a[2],uy=c[1]-a[1]
 const det=dx*uz-dz*ux
 if(abs(det)<.000001)return
 const grid=bed.kerbCells??=new Map()
 const left=floor(min(a[0],b[0],c[0])/16),right=floor(max(a[0],b[0],c[0])/16)
 const top=floor(min(a[2],b[2],c[2])/16),bottom=floor(max(a[2],b[2],c[2])/16)
 for(let i=left;i<=right;i++)for(let j=top;j<=bottom;j++){
   const k=i+j*65536
   let data=grid.get(k)
   if(!data)grid.set(k,data=[])
   data.push(a[0],a[2],a[1],uz/det,-ux/det,-dz/det,dx/det,dy,uy)
 }
}
export function mountKerbs(sg,geometry,bins,plates){
 if(!bins)return
 if(plates?.length){(sg.kerbMats??=new Set()).add(plates);sg.kerbUpdated=true}
 const live=sg.kerbFloors??=new Map()
 for(const [key,values] of bins){
   const data=new Float32Array(values)
   bins.set(key,data)
   let arrays=live.get(key)
   if(!arrays)live.set(key,arrays=[])
   arrays.push(data)
 }
 geometry.addEventListener('dispose',()=>{
   if(plates?.length){sg.kerbMats.delete(plates);sg.kerbUpdated=true}
   for(const [key,data] of bins){
     const arrays=live.get(key)
     if(!arrays)continue
     const i=arrays.indexOf(data)
     if(i>=0)arrays.splice(i,1)
     if(!arrays.length)live.delete(key)
   }
   bins.clear()
 })
}
export function kerbHeight(sg,x,z){
 const bins=sg.kerbFloors?.get(keyOf(x,z))
 if(!bins)return
 let best=-Infinity
 for(let i=0;i<bins.length;i++){
   const a=bins[i]
   for(let k=0;k<a.length;k+=9){
     const u=x-a[k],v=z-a[k+1]
     const s=u*a[k+3]+v*a[k+4]
     if(s<-.00013||s>1.00013)continue
     const t=u*a[k+5]+v*a[k+6]
     if(t>=-.00013&&t+s<=1.00013)best=max(best,a[k+2]+s*a[k+7]+t*a[k+8])
   }
 }
 if(best>-Infinity)return best
}
const crossingLists=new WeakMap()
function cuts(sg,f,distances){
 const found=crossingLists.get(f)
 if(found)return found
 const rows=[],w=f.h*.5
 const add=q=>{
   if(q.mark===4)return
   if(q.x<f.left-1.28||q.x>f.right+1.28||q.z<f.top-1.28||q.z>f.bottom+1.28)return
   const r=closest(f,q.x,q.z,1.28**2)
   if(!r)return
   const i=r.i/2,start=distances[i-1],end=distances[i]
   const tangent=(f.pts[r.i]-f.pts[r.i-2])*q.uz-(f.pts[r.i+1]-f.pts[r.i-1])*q.ux
   if(abs(tangent)<(end-start)*.821)return
   const s=start+r.t*(end-start)
   if(!rows.some(o=>abs(o-s)<2.04))rows.push(s)
 }
 for(let i=floor((f.left-33)/256);i<=floor((f.right+33)/256);i++)
 for(let j=floor((f.top-33)/256);j<=floor((f.bottom+33)/256);j++){
   const tile=sg.tile(i*256+1,j*256+1)
   if(!tile.points.length)continue
   for(const q of signalSites(sg,tile).list)add(q)
   for(const q of zebraSites(sg,tile))add(q)
 }
 crossingLists.set(f,rows)
 return rows
}
function top(bed,a,b,c,d,s,t,w,code,h,k,seed){
 const at=bed.p.length/3
 bed.p.push(...a,...b,...c,...d)
 bed.uv.push(0,s,w,code,w,s,w,code,w,t,w,code,0,t,w,code)
 bed.marks.push(h,seed,h,seed,k,seed,k,seed)
 bed.ix.push(at,at+1,at+2,at,at+2,at+3)
 floorTriangle(bed,a,b,c);floorTriangle(bed,a,c,d)
}
function sidewalk(sg,f,X,Z,ux,uz,w,side,dist){
 const u=side*(w+.443),a=X+ux*u,b=Z+uz*u
 if(f.name==='Cecil Street'){
   const along=.529318*(a+3862)-.848424*(b+333)
   if(along> -5.8&&along<18.1&&.848424*(a+3862)+.529318*(b+333)>5.8)return
 }
 const base=sg.land(a,b)
 if(base<.05||occupied(sg,a,b,.236,false,f)||abs(sg.roadY(f,X,Z)-base)>.466)return
 const p=(d,h)=>{
   const x=X+side*ux*(w+d),z=Z+side*uz*(w+d)
   return [x,sg.land(x,z)+h,z]
 }
 // Approximately 1:14 through the centre of the tactile ramp. A narrow
 // chamfer keeps the stone sill legible in grazing light at wheel height.
 const up=max(0,min(1,(dist-1.55)/1.08))
 const sill=.0719+.1051*up,edge=.078+.091*up
 return [p(-.028,-.109),p(-.028,sill-.012),p(-.013,sill),p(.197,edge),p(1.811,.158),p(1.811,-.131)]
}
export function kerbs(kit,sg,f,bed){
 const w=f.h*.5,a=f.pts,n=a.length/2
 if(n<2)return
 const lengths=new Float64Array(n),nx=new Float32Array(n),nz=new Float32Array(n)
 let ux=0,uz=0
 for(let i=0;i<n;i++){
    const j=2*i
    let vx=ux,vz=uz
    if(i+1<n){
      const x=a[j+2]-a[j],z=a[j+3]-a[j+1],l=hypot(x,z)
      lengths[i+1]=lengths[i]+l
      if(l>.006){vx=-z/l;vz=x/l}
    }
    if(i===0){ux=vx;uz=vz}
    const scale=1/max(.735,1+ux*vx+uz*vz)
    nx[i]=(ux+vx)*scale;nz[i]=(uz+vz)*scale;ux=vx;uz=vz
 }
 const crossing=cuts(sg,f,lengths)
 const seed=hash(f.x,f.z,1287)
 let prev=null
 for(let i=1;i<n;i++){
   const start=lengths[i-1],end=lengths[i],length=end-start
   if(length<.006)continue
   const count=max(1,ceil(length/3.34)),points=[]
   for(let j=prev?1:0;j<=count;j++)points.push(start+j*length/count)
   if(crossing.length){
     for(const s of crossing)if(s>=start-2.683&&s<=end+2.683){
        for(const d of [-2.64,-1.545,0,1.545,2.64]){
           const t=s+d
           if(t>start+.012&&t<end-.012)points.push(t)
        }
     }
     points.sort((x,y)=>x-y)
   }
   for(const s of points){
      if(prev&&s-prev.arc<.008)continue
      const t=(s-start)/length,j=2*i
      const x=a[j-2]+(a[j]-a[j-2])*t,z=a[j-1]+(a[j+1]-a[j-1])*t
      const cx=nx[i-1]+(nx[i]-nx[i-1])*t,cz=nz[i-1]+(nz[i]-nz[i-1])*t
      let dist=20
      for(const c of crossing)dist=min(dist,abs(c-s))
      const next={arc:s,dist}
      for(const side of [-1,1]){
        const b=next[side]=sidewalk(sg,f,x,z,cx,cz,side>0?w-(f.kerbShift||0):w,side,dist)
        const a=prev?.[side]
        if(!a||!b){
          if(b)kit.face(0x8c8e87,b[0],b[2],b[4],b[5])
          if(a)kit.face(0x8c8e87,a[0],a[2],a[4],a[5])
          continue
        }
        kit.face(0x807e78,a[0],a[1],b[1],b[0])
        kit.face(0xb6b4a8,a[1],a[2],b[2],b[1])
        top(bed,a[2],a[3],b[3],b[2],prev.arc,s,.21,21.39,prev.dist,dist,seed)
        top(bed,a[3],a[4],b[4],b[3],prev.arc,s,1.614,20.47,prev.dist,dist,seed)
        if(min(prev.dist,dist)<1.125&&abs(prev.dist-dist)>.003){
          ;(bed.plates??=[]).push([a[3],a[4],b[4],b[3],prev.dist,dist])
        }
        kit.face(0x706d67,a[4],b[4],b[5],a[5])
      }
      prev=next
   }
 }
}
export const walkwayPaint=`
    if(mode>=20.){
      float walk=ends.x;
      float seam=mod(s,1.233);
      float joint=ribbon(min(seam,1.233-seam),.007,dy);
      if(mode==21.){
        float paint=1.-smoothstep(3.4,6.6,walk);
        float alternate=step(.746,mod(s,1.492));
        tint=mix(vec3(.445,.448,.419),mix(vec3(.091,.098,.097),vec3(.71,.70,.65),alternate),paint);
        tint*=1.-joint*.42-.171*ribbon(u-.203,.018,eps);
      }else{
        float castId=floor(s/1.233);
        float noise=fract(sin(castId*13.761+ends.y*57.22)*1543.2);
        tint=vec3(.385,.388,.36)*(.918+.107*noise);
        tint*=1.-joint*.379-.223*ribbon(u-.037,.009,eps)-.167*ribbon(u-1.587,.017,eps);
        // Galvanised longitudinal slotted grate with transverse ties.
        float drain=mod(s+ends.y*9.831,13.561)-6.78;
        if(walk>3.121&&abs(drain)<.514&&u<.439){
           vec2 dp=vec2(u-.195,drain);
           float opening=ribbon(dp.x,.171,eps)*ribbon(dp.y,.428,dy);
           float bars=ribbon(mod(u,.053)-.0265,.008,eps);
           float ribs=ribbon(abs(drain)-.209,.014,dy);
           float edge=max(abs(dp.x)-.143,abs(dp.y)-.391);
           float steel=max(max(bars,ribs),smoothstep(-eps,eps,edge));
           tint=mix(tint,mix(vec3(.031,.042,.048),vec3(.265,.273,.26),steel),opening);
        }
        // Two rows of 300 mm tactile tiles and low, rounded studs.
        if(walk<1.363&&u<.913){
          float outer=ribbon(u-.393,.391,eps)*ribbon(walk,1.209,dy);
          float mat=ribbon(u-.393,.299,eps)*ribbon(walk,1.125,dy);
          vec2 tile=vec2(u-.093,walk);
          vec2 cell=mod(tile,vec2(.06,.05625))-vec2(.03,.028125);
          float textureWeight=1.-smoothstep(.015,.058,eps+dy);
          float hole=ribbon(length(cell),.017,min(eps,.015));
          float highlight=dot(cell,vec2(-27.43,-23.12));
          float channel=max(ribbon(mod(tile.x+.151,.3)-.15,.003,eps),ribbon(mod(tile.y+.140625,.28125)-.140625,.003,dy));
          tint=mix(tint,vec3(.149,.154,.145),outer);
          vec3 plate=vec3(.556,.554,.502)*(1.-channel*.561+hole*(-.21+highlight)*textureWeight);
          tint=mix(tint,plate,mat);
        }
      }
    }
`


// Individual truncated tactile domes only in the nearest few metres.
// Reuse the exact two triangles of the flared ramp. A rigid flat plate on
// a cambered footpath would leave one edge detached from its pavement.
export function tactileMarkers(sg,scene){
 if(!scene)return ()=>{}
 const geo=new T.CylinderGeometry(.0116,.0167,.0056,9,1)
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 const c=[]
 for(let i=0;i<geo.attributes.position.count;i++){
   const up=geo.attributes.normal.getY(i)>.96
   const tone=up?.648:geo.attributes.position.getY(i)>0?.483:.168
   c.push(tone,tone*.989,tone*.909)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
 geo.setDrawRange(0,geo.groups[2].start)
 geo.clearGroups()
 const pool=new T.InstancedMesh(geo,mat,2200)
 pool.name='Dropped crossing • tactile warnings'
 pool.count=0;pool.visible=false;pool.frustumCulled=false
 pool.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(pool)
 const M=new T.Matrix4(),Q=new T.Quaternion()
 const X=new T.Vector3(),Y=new T.Vector3(),U=new T.Vector3(),P=new T.Vector3(),S=new T.Vector3()
 const up=new T.Vector3(0,1,0),anchor=new T.Vector3(Infinity,0,0)
 let craterRevision
 return p=>{
   const asphalt=sg.destruction?.asphalt
   if(!sg.kerbMats||!sg.kerbUpdated&&craterRevision===asphalt?.revision&&anchor.distanceToSquared(p)<.23)return
   craterRevision=asphalt?.revision
   sg.kerbUpdated=false;anchor.copy(p)
   let n=0
   for(const rows of sg.kerbMats)for(const row of rows){
     if(n>=pool.instanceMatrix.count)break
     const [a,b,c,d,s,t]=row
     if((p.x-a[0])**2+(p.z-a[2])**2>15.2**2||abs(p.y-a[1])>10.4)continue
     const low=min(s,t),high=max(s,t)
     X.fromArray(b).sub(U.fromArray(a))
     Y.fromArray(d).sub(U)
     U.crossVectors(X,Y).normalize()
     if(U.y<0)U.negate()
     if(U.y<.91)continue
     Q.setFromUnitVectors(up,U)
     for(let j=0;j<20;j++){
       const walk=(j+.5)*.05625
       if(walk<low||walk>=high)continue
       const y=(walk-s)/(t-s)
       for(let i=0;i<10&&n<pool.instanceMatrix.count;i++){
         const x=(.093+(i+.5)*.06)/1.614
         const f=min(x,y),h=1-max(x,y),m=abs(x-y),r=x>y?b:d
         P.set(a[0]*h+c[0]*f+r[0]*m,a[1]*h+c[1]*f+r[1]*m,a[2]*h+c[2]*f+r[2]*m)
         const dist=P.distanceToSquared(p)
         if(dist>150||asphalt?.depression(P.x,P.z))continue
         const floor=kerbHeight(sg,P.x,P.z)
         if(floor==null||abs(floor-P.y)>.007)continue
         const weight=min(1,(150-dist)/76)
         S.set(Math.sqrt(weight),weight,Math.sqrt(weight))
         P.addScaledVector(U,.0024*weight)
         pool.setMatrixAt(n++,M.compose(P,Q,S))
       }
     }
   }
   pool.count=n;pool.visible=n>0
   if(n)pool.instanceMatrix.needsUpdate=true
 }
}

