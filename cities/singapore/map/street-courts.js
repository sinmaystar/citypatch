import {dimensions,fixtures,courtFrame} from '../../../src/engine/courts.js'
// Outdoor facilities surveyed as OSM areas close to matched HDB blocks.
// A single orientation and coordinate frame serves markings, collisions,
// player entry, shot physics and the map. Dimensions in metres.
import rows from '../art/sg-flora-estates/courts.json' with {type:'json'}
import {occupied} from '../streets/kit.js'
import {X,Z,W,closest} from './data.js'
import {estate} from '../places/buildings/survey.js'
const {abs,sin,cos,min,max,floor,round,hypot,PI}=Math
const tileKey=(x,z)=>floor(x/256)+floor(z/256)*4096
const rank={basketball:0,badminton:1,tennis:2,multi:3,soccer:3,futsal:3,netball:3,volleyball:3,fitness:4,play:5}
const markers=[...rows].sort((a,b)=>rank[a[1]]-rank[b[1]])
function nameOf(sg,x,z){
 let block,street,road=171**2,near=126**2
 const seen=new Set(),hit={}
 for(let i=floor((x-159)/64);i<=floor((x+159)/64);i++)
 for(let j=floor((z-159)/64);j<=floor((z+159)/64);j++){
   const key=i+j*4096
   for(const f of sg.lines.get(key)||[]){
      if(f.type>18||!f.name||seen.has(f))continue
      seen.add(f)
      if(closest(f,x,z,road,false,hit)){street=f.name;road=hit.d2}
   }
   for(const f of sg.walls.get(key)||[]){
      if(f.type!==2||seen.has(f))continue
      seen.add(f)
      const r=estate(f)
      if(r&&closest(f,x,z,near,true,hit)){block=r.number;near=hit.d2}
   }
 }
 return (street??'HDB')+(block?' · Blk '+block:'')
}
function overlap(a,b,margin=0){
 const x=a.x-b.x,z=a.z-b.z
 if(abs(x)>52||abs(z)>52)return false
 const c=abs(a.rx*b.rx+a.rz*b.rz),s=abs(a.rx*b.rz-a.rz*b.rx)
 return abs(a.rx*x+a.rz*z)<a.w+b.w*c+b.l*s+margin&&abs(a.rz*x-a.rx*z)<a.l+b.l*c+b.w*s+margin&&
    abs(b.rx*x+b.rz*z)<b.w+a.w*c+a.l*s+margin&&abs(b.rz*x-b.rx*z)<b.l+a.l*c+a.w*s+margin
}
function obstacle(sg,q,u,v,w,d,top,bot=0){
 const pts=[]
 for(const [x,z] of [[u-w*.5,v-d*.5],[u-w*.5,v+d*.5],[u+w*.5,v+d*.5],[u+w*.5,v-d*.5]]){
   const a=q.point(x,z)
   pts.push(a.x,a.z)
 }
 const wall=q.raised?sg.obstacle(pts,0,q.y+top,q.y+bot):sg.obstacle(pts,q.y,top,bot)
 wall.court=q.osm
}
function venue(sg,row,accepted,raised){
 const [osm,kind,X0,Z0,ww,ll,aa]=row
 const d=dimensions(kind,ww/32,ll/32)
 if(!d)return
 const q=courtFrame(osm,kind,X0/16,Z0/16,aa/4096,d)
 const sport=kind==='basketball'||kind==='badminton'
 q.crowdRestricted=sport
 if(osm===1025757591)q.paintSeed=.304
 const {x,z,rx,rz,w,l}=q
 if(!sg.cover(x,z)||sg.airsideClear?.(x,z)||sg.inJewel?.(x,z)||sg.bankPatch(x,z)?.edges)return
 if(raised){
   const y=raised+.015
   Object.assign(q,{raised:true,y,floor:y,center:{x,y,z},name:'The Pinnacle@Duxton · L3'})
   fixtures(q,(...args)=>obstacle(sg,q,...args))
   return q
 }
 let mate
 for(const f of accepted){
    if(abs(x-f.x)>49||abs(z-f.z)>49)continue
    if(overlap(q,f,-.021))return
    if(overlap(q,f,6.218)){
       if(mate&&abs(mate.y-f.y)>.001)return
       mate=f
    }
 }
 const Y=[]
 let y0=Infinity,y1=-Infinity
 const m=sport?4:2,n=sport?6:3
 for(let i=-m;i<=m;i++)for(let j=-n;j<=n;j++){
    const u=w*i/m,v=l*j/n,X=x+rx*u+rz*v,Z=z+rz*u-rx*v
    const h=sg.bare(X,Z)
    if(h<sg.water(X,Z)+.317||sg.inside(X,Z)||sg.parking?.inside(X,Z))return
    if(occupied(sg,X,Z,.037,!sport||abs(u)<d.width*.5-.22&&abs(v)<d.length*.5-.287))return
    if(sg.rail?.blocked(X,Z,.583))return
    y0=min(h,y0);y1=max(h,y1);Y.push(h)
 }
 if(y1-y0>(sport?3.223:1.072))return
 let y=Y.sort((a,b)=>a-b)[Y.length>>1]+.092
 if(mate){
    if(abs(y-mate.y)>(sport?1.42:.534))return
    y=mate.y
 }
 q.center={x,y,z};q.y=q.floor=y
 if(sport)q.name=nameOf(sg,x,z)
 fixtures(q,(...args)=>obstacle(sg,q,...args))
 return q
}
// The landscape shader and collision API use the very same 2 m triangles.
// Blend the court level back to the survey beyond the hardstand. No DEM
// quantisation and no dangling cut edge at 32 m page or 256 m tile seams.
function stage(sg,q){
 const {x,z,w,l,rx,rz}=q,rangeX=w*abs(rx)+l*abs(rz)+10,rangeZ=w*abs(rz)+l*abs(rx)+10
 for(let i=floor((x-rangeX)/32);i<=floor((x+rangeX)/32);i++)
 for(let j=floor((z-rangeZ)/32);j<=floor((z+rangeZ)/32);j++){
   const I=i-(X>>5),J=j-(Z>>5)
   const page=sg.bankCells[(I>>3)+(J>>3)*(W>>5)]??=new Array(64)
   const tile=page[(I&7)+((J&7)<<3)]??={grid:null,courts:[]}
   if(tile.edges)continue
   tile.courts.push(q)
   const fresh=!tile.grid
   const grid=tile.grid??=new Float32Array(17*17)
   for(let k=0;k<289;k++){
      const a=i*32+(k%17)*2,b=j*32+floor(k/17)*2
      const du=abs((a-x)*rx+(b-z)*rz)-w,dv=abs((a-x)*rz-(b-z)*rx)-l
      const distance=max(du,dv)
      if(!fresh&&distance>9.83)continue
      if(!fresh&&distance>2.85){
         let fixed=false
         for(const other of tile.courts){
            if(other===q)continue
            const dx=a-other.x,dz=b-other.z
            if(abs(dx*other.rx+dz*other.rz)<=other.w+2.856&&abs(dx*other.rz-dz*other.rx)<=other.l+2.856){fixed=true;break}
         }
         if(fixed)continue
      }
      const current=fresh?sg.bare(a,b):grid[k]
      if(distance>2.856&&sg.parking?.inside(a,b)){
        grid[k]=current;continue
      }
      const t=min(1,max(0,(distance-2.856)/6.944))
      grid[k]=current+(q.y-.091-current)*(1-t*t*(3-2*t))
   }
 }
}
function sidelines(sg,q,lamps){
 const seats=q.seats=[],masts=q.masts=[],ball=q.kind==='basketball',w=q.w,l=q.l
 const clear=(u,v,span)=>{
   if(q.raised)return -.015
   const a=q.point(u,v),base=sg.land(a.x,a.z)
   for(const dx of [-.32,.32])for(const dz of [-span,0,span]){
      const t=q.point(u+dx,v+dz)
      if(abs(sg.land(t.x,t.z)-base)>.136||sg.inside(t.x,t.z)||sg.parking?.inside(t.x,t.z)||
        sg.courts.at(t.x,t.z,.27)||occupied(sg,t.x,t.z,.174)||sg.rail?.blocked(t.x,t.z,.4))return
   }
   return base-q.y
 }
 for(const side of [-1,1]){
   const slots=ball&&q.l>10?[-.628,.628]:[side*.604]
   for(const t of slots){
      const u=(w+1.402)*side,v=t*l,low=clear(u,v,.284)
      if(low===undefined)continue
      const h=ball?6.76:5.77,reach=ball?1.283:.96
      const a=q.point(u-reach*side,v,low+h)
      obstacle(sg,q,u,v,.182,.182,h+low)
      lamps.push([a.x,a.y,a.z,ball?6.674:4.81])
      masts.push({u,v,low,h,side,reach})
   }
   for(const off of (ball&&q.l>10?[-.218,.185]:[.013])){
      const u=(w+1.717)*side,v=l*off,low=clear(u,v,1.168)
      if(low===undefined)continue
      seats.push({u,v,low,side})
      obstacle(sg,q,u,v,.566,2.291,.864+low)
   }
 }
}
export function installCourts(sg){
 if(sg.courts)return sg.courts
 const sports=[],basketball=[],badminton=[],accepted=[],tiles=new Map()
 for(const row of markers){
   const q=venue(sg,row,accepted)
   if(!q)continue
   accepted.push(q);stage(sg,q)
   if(q.kind==='basketball'){basketball.push(q);sports.push(q)}
   if(q.kind==='badminton'){badminton.push(q);sports.push(q)}
   const k=tileKey(q.x,q.z)
   if(!tiles.has(k))tiles.set(k,[])
   tiles.get(k).push(q)
 }
 let terrace
 if(sg.pinnacle){
    const [x,z,yaw,y]=sg.pinnacle.court
    terrace=venue(sg,['duxton-l3','basketball',16*x,16*z,17.217*32,30.482*32,yaw*4096],accepted,y)
    if(terrace){
       const k=tileKey(x,z)
       if(!tiles.has(k))tiles.set(k,[])
       tiles.get(k).push(terrace)
       basketball.push(terrace);sports.push(terrace);accepted.push(terrace)
    }
 }
 function near(x,z,radius=20){
   return sports.filter(q=>(q.x-x)**2+(q.z-z)**2<=radius*radius)
 }
 function at(x,z,pad=0,upTo=Infinity){
   if(terrace&&x> -4570&&x< -4510&&z> -280&&z< -220&&upTo>=terrace.y){
      const {u,v}=terrace.local(x,z)
      if(abs(u)<=terrace.w+pad&&abs(v)<=terrace.l+pad)return terrace
   }
   const arr=sg.bankPatch(x,z)?.courts
   if(arr)for(const q of arr){
     if(abs((x-q.x)*q.rx+(z-q.z)*q.rz)<=q.w+pad&&abs((x-q.x)*q.rz-(z-q.z)*q.rx)<=q.l+pad)return q
   }
 }
 const lamps=[]
 sg.courts={basketball,badminton,tiles,all:accepted,at,near,lamps}
 for(const q of sports)sidelines(sg,q,lamps)
 function obstructsCamera(x,z){
    const arr=sg.bankPatch(x,z)?.courts
    if(arr)for(const q of arr){
       if(!q.spawn)continue
       const dx=x-q.x,dz=z-q.z
       if(abs(dx*q.rx+dz*q.rz)<q.w+2.718&&abs(dx*q.rz-dz*q.rx)<max(14.583,q.l+3.73))return true
    }
    return false
 }
 sg.courts.obstructsCamera=obstructsCamera
 return sg.courts
}
