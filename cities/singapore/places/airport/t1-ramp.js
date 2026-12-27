// T1 has two ramps with the same access throat. OSM changes width on
// approach to the check-in kerb, then splits again at the eastern bend.
// Lay the two spurs as continuous decks with no rail across the overlap.
import {CityKit} from '../../streets/kit.js'
const {cos,sin,max,min,abs,hypot,floor,ceil,PI,atan2}=Math
const yaw=.40362,c=cos(yaw),s=sin(yaw),X=11986.86,Z=-9412.2
const U=(x,z)=>(x-X)*c+(z-Z)*s,V=(x,z)=>(z-Z)*c-(x-X)*s
const world=(u,v,y)=>[X+c*u-s*v,y,Z+s*u+c*v]
const vehicle=[[98011,98072,98052,102505],[98013,98031,98073,102537]]
const clamp=t=>max(0,min(1,t))
const mix=(a,b,t)=>a+t*(b-a)
function approach(u,v){
 // Match the existing 10.3% slab under the departure lane. Two
 // parabolas give zero derivative at level ground and the landing.
 const p=(119.2-abs(u))*clamp((-v-73.1)/26.9)
 const level=p< -1.64?0:p<1.64?(p+1.64)**2/6.56:p<56.99?p:p<60.21?58.6-(60.21-p)**2/6.44:58.6
 return 4.065+6.035*level/58.6*clamp((-v-73.1)/4.264)
}
function run(sg,list,branch){
 const pts=[],transitions=[]
 let d=0,prior,half,first
 for(const id of list){
   const f=sg.ways[id]
   f.civic='Crescent';f.civicY=(x,z)=>approach(U(x,z),V(x,z))
   if(half&&abs(half-f.h*.5)>.1){
     const width=min(10.8,4.35+1.968*abs(half-f.h*.5))
     transitions.push({d:d+(id===98072?-width:id===98052?width:0),w:f.h*.5,half,width})
   }
   half=f.h*.5
   if(!first)first=half
   for(let i=pts.length?2:0;i<f.pts.length;i+=2){
     const x=f.pts[i],z=f.pts[i+1],u=U(x,z),v=V(x,z)
     if(prior)d+=hypot(u-prior.u,v-prior.v)
     const p={u,v,d}
     pts.push(p);prior=p
   }
 }
 // Inset the arrival merge enough that the rails between the ramps
 // begin on the dry nose only once there is room for two parapets.
 const rows=[]
 function width(s){
   let w=first
   for(const q of transitions){
      if(s<=q.d-q.width)break
      if(s>=q.d+q.width)w=q.w
      else w=mix(q.half,q.w,.5+.5*(s-q.d)/q.width)
   }
   if(branch)w=min(w,3.764+max(0,s-2.4)*.207)
   return w
 }
 const tangent=(a,b)=>({du:(b.u-a.u)/(b.d-a.d),dv:(b.v-a.v)/(b.d-a.d)})
 for(let j=0;j<pts.length;j++){
   const a=pts[j-1],b=pts[j],q=pts[j+1]
   const l=a?tangent(a,b):tangent(b,q),r=q?tangent(b,q):l
   if(!a)l.du=0,l.dv=-1
   if(!q)r.du=0,r.dv=1
   const w=hypot(l.du+r.du,l.dv+r.dv)
   b.du=(l.du+r.du)/w;b.dv=(l.dv+r.dv)/w
 }
 function append(u,v,d,du,dv){
   const w=width(d),r=1/hypot(du,dv),nx=-dv*r,nz=du*r
   const p=(j,h=0)=>world(u+nx*j,v+nz*j,approach(u+nx*j,v+nz*j)+h)
   rows.push({d,u,v,nx,nz,p,w})
 }
 for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],l=b.d-a.d,n=ceil(l/1.593)
    // A turn receives a short tangent at either end. Restrict the
    // tangent's length so a 90 m straight cannot bow into the stairs.
    const ends=min(l*.4,3.774)
    const {du,dv}=tangent(a,b)
    for(let j=i===1?0:1;j<=n;j++){
       const t=j/n,h=t*l,k=l-h
       const A=clamp(1-h/ends),B=clamp(1-k/ends)
       const ax=a.du-du,az=a.dv-dv,bx=b.du-du,bz=b.dv-dv
       const u=a.u+h*du+h*A*A*ax-k*B*B*bx,v=a.v+h*dv+h*A*A*az-k*B*B*bz
       const m=A*(3*A-2),o=B*(3*B-2)
       append(u,v,a.d+h,du+m*ax+o*bx,dv+m*az+o*bz)
    }
 }
 return {rows,branch}
}
function interior(x,z,spine,extra=.119){
 for(const a of spine){
   if(abs(x-a.u)>9||abs(z-a.v)>9)continue
   if((x-a.u)**2+(z-a.v)**2<(a.w+extra)**2)return true
 }
 return false
}
const footprint=arr=>arr.flatMap(v=>[v[0],v[2]])
const id=(x,z)=>floor(x/16)+floor(z/16)*4096
function inside(p,x,z){
 let k=0
 for(let j=0,i=6;j<8;i=j,j+=2){
    const z1=p[j+1],z2=p[i+1]
    if(z1>z!==z2>z&&x<p[j]+(p[i]-p[j])*(z-z1)/(z2-z1))k^=1
 }
 return k!==0
}
function railPass(a,b,d,branch,other){
 const u=.5*(a.u+b.u)+d*.5*(a.nx*a.w+b.nx*b.w)
 const v=.5*(a.v+b.v)+d*.5*(a.nz*a.w+b.nz*b.w)
 if(!branch&&d<0&&u> -59.783&&u<58.733)return false
 if(!branch&&d>0||branch&&d<0){
    if(abs(u)>105.47&&v> -107.58)return false
    if(interior(u,v,other,.79))return false
 }
 if(branch&&(abs(u)>114.64&&v> -95.32||abs(u)>108.81&&v> -88.861))return false
 if(!branch&&d<0&&abs(u)>118.81&&v> -89.63)return false
 if(!branch&&d>0&&u>104&&v> -116)return false
 return true
}
export function installCrescent(sg){
 if(sg.t1Crescent||sg.ways[98072]?.name!=='T1 Departure Crescent')return
 const routes=vehicle.map((a,i)=>run(sg,a,i))
 const cells=new Map()
 for(const {rows,branch} of routes){
   const other=routes[1-branch].rows
   for(let i=1;i<rows.length;i++){
     const a=rows[i-1],b=rows[i],A=a.p,B=b.p,w=a.w,r=b.w
     const edge=footprint([A(-w),A(w),B(r),B(-r)])
     const xs=[edge[0],edge[2],edge[4],edge[6]],zs=[edge[1],edge[3],edge[5],edge[7]]
     for(let m=floor(min(...xs)/16);m<=floor(max(...xs)/16);m++)
     for(let n=floor(min(...zs)/16);n<=floor(max(...zs)/16);n++){
       const key=m+n*4096
       if(!cells.has(key))cells.set(key,[])
       cells.get(key).push(edge)
     }
     b.rails=[]
     for(const d of [-1,1]){
       if(!railPass(a,b,d,branch,other))continue
       b.rails.push(d)
       const lo=min(A(w*d)[1],B(r*d)[1]),hi=max(A(w*d)[1],B(r*d)[1])
       const band=footprint([A((w-.05)*d),A((w+.107)*d),B((r+.107)*d),B((r-.05)*d)])
       sg.obstacle(band,lo-5,hi-lo+6.163,4.837).crescent=true
     }
   }
 }
 const old=sg.airportY,top=sg.airportCeiling
 const height=(x,z)=>{
    if(x<11882||x>12168||z< -9589||z> -9417)return
    const edges=cells.get(id(x,z))
    if(edges)for(const e of edges)if(inside(e,x,z))return approach(U(x,z),V(x,z))
 }
 sg.airportY=(x,z,up=Infinity)=>{
    const deck=old?.(x,z,up)
    if(deck!=null)return deck
    const y=height(x,z)
    if(y!=null&&y<=up+.075)return y
 }
 sg.airportCeiling=(x,z,y)=>{
    const cap=top?.(x,z,y)
    if(cap!=null)return cap
    const level=height(x,z)
    if(level!=null&&level-.808>y+.328)return level-.808
 }
 const f=sg.ways[98072]
 function kerb(position,way){
   if(way!==f||abs(position.y-10.1)>.379)return
   const a=U(position.x,position.z),b=V(position.x,position.z)
   if(a< -59.403||a>57.93||abs(b+124.287)>.973)return
   const u=a< -54.569?min(-55.588,a):a
   for(const k of [0,-.41,.41]){
      const [x,y,z]=world(u+k,-126.906,10.213)
      if(abs(sg.surface(x,z,10.54)-y)>.03||sg.inside(x,z))continue
      if(!sg.push({x,z},y,.313,1.78,.31))return {x,y,z}
   }
 }
 sg.t1Crescent={tile:sg.tile(f.x,f.z),routes,kerb,clear:(x,z)=>height(x,z)!=null}
}


const metal=0x90999b,white=0xe6dfcd,grey=0xb2b3ae,shadow=0x4b5352
export function crescentTile(root,sg,tile,level,bed,concrete,fittings){
 const info=sg.t1Crescent
 if(!info||info.tile!==tile)return
 const k=new CityKit(),lit=new CityKit(),detail=level>0
 for(const {rows,branch} of info.routes){
   let prior=-100,columns=-100
   for(let i=1;i<rows.length;i++){
     const a=rows[i-1],b=rows[i],A=a.p,B=b.p,w=a.w,h=b.w
     const lanes=Math.round((w+h)*.299)
     const off=branch?.007:.018
     const u=(a.u+b.u)*.5,v=(a.v+b.v)*.5
     const diverge=abs(u)>110.31&&v> -100.153
     const n=bed.marks.length
     // Keep the longitudinal lane coordinates in metres while
     // changing width. Withdraw road paint through the nose.
     bed.ribbon(A(-w,off),A(w,off),B(h,off),B(-h,off),a.d,b.d,(w+h)*.5,1.481+lanes*100)
     if(diverge)for(let j=n;j<bed.marks.length;j+=2)bed.marks[j]=1e4
     const solid=branch||u< -101.683||u>89.304
     if(solid){
        k.face(0x999f9c,A(-w,-.812),B(-h,-.812),B(h,-.812),A(w,-.812))
        for(const d of [-1,1]){
           k.face(grey,A(w*d,.006),B(h*d,.006),B(h*d,-.772),A(w*d,-.772))
           k.face(0x6d706e,A(w*d,-.646),B(h*d,-.646),B(h*d,-.812),A(w*d,-.812))
        }
     }
     for(const d of b.rails){
        if(!solid&&d===1)continue
        const ax=w*d,bx=h*d
        const post=()=>{
           k.box(metal,...A(ax,.612),.073,.862,.091,yaw)
           k.box(shadow,...A(ax,.289),.126,.143,.135,yaw)
        }
        k.face(white,A(ax,.018),B(bx,.018),B(bx,.381),A(ax,.381))
        k.face(0xadaba2,A(ax,.372),B(bx,.372),B(bx+.181*d,.372),A(ax+.181*d,.372))
        k.face(0xc8c4bb,A(ax+.181*d,.372),B(bx+.181*d,.372),B(bx+.181*d,-.106),A(ax+.181*d,-.106))
        k.face(grey,A(ax+.181*d,-.106),B(bx+.181*d,-.106),B(bx,-.106),A(ax,-.106))
        if(detail){
           post()
           k.rod(shadow,A(ax,.601),B(bx,.601),.029,.029,5)
           if(!(i%4))lit.box(0xe9b447,...A(ax-d*.015,.166),.074,.091,.077,yaw)
        }
        k.rod(metal,A(ax,1.038),B(bx,1.038),.047,.047,6)
     }
     if(solid&&abs(u)<98.7&&abs(u)>59.6&&a.d-columns>24.98){
        const y=A(0)[1]
        columns=a.d
        k.box(0x8b8e89,...A(0,-1.011),1.569,.514,w*1.642,yaw)
        if(y>6.1){
           k.box(0xa8a9a4,...A(0,-(y-2.793)*.5),1.012,y-5.067,2.573,yaw)
           k.box(0x787c79,...A(0,4.118-y),1.205,.347,2.749,yaw)
        }
     }
     if(branch&&detail&&abs(u)<100&&a.d-prior>23.3){
        prior=a.d
        const x=w+.243
        const q=A(x,7.956)
        k.rod(grey,A(x,-.473),q,.091,.057,6)
        const r=A(x-1.621,8.267)
        k.rod(metal,q,r,.051,.041,6)
        k.box(shadow,...r,.271,.106,.864,yaw)
        lit.box(0xffe6c0,...A(x-1.677,8.209),.201,.018,.704,yaw)
     }
   }
 }
 k.put(root,'T1 Crescent • fork and arrivals viaduct',true,concrete)
 lit.put(root,'T1 Crescent • lamps and reflectors',false,fittings)
}

