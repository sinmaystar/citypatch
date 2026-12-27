
// The surveyed carriageways and parallel footpaths describe a single
// structure. Fit a common orthogonal frame, retaining each original way
// for road navigation, traffic, pedestrians and map labels.
const {abs,max,min,hypot,atan2,sin,PI,ceil}=Math
const clamp=t=>max(0,min(1,t))
const ease=t=>t*t*(3-2*t)
const civil=[
 // name, centre endpoints, side offset, painted road edge, deck edge,
 // rise, ramp length, phase of the opposite bank
 ['Anderson',-3252.375,-1382.125,-3197.625,-1338.375,2.54,7.634,11.65,2.413,0,0],
 ['Elgin',-3621.0625,-1583.3125,-3656.5625,-1527.5,0,8.862,11.651,2.361,0,0],
 ['Coleman',-3812.8125,-1595.5625,-3760.625,-1661.625,0,17.391,22.047,2.43,0,.568],
 ['Read',-4107.875,-1539.875,-4103.594,-1607.25,0,0,6.154,1.861,0,0],
 ['Esplanade',-3077.25,-1576.5,-3132.0625,-1291.75,0,16.411,22.161,3.52,68.331,0],
]
const supported=(id,x,z)=>{
 if(id==='Anderson')return x> -3259&&x< -3194&&z> -1393&&z< -1329
 if(id==='Elgin')return x> -3650&&x< -3609&&z> -1591&&z< -1529
 if(id==='Coleman')return x> -3833&&x< -3750&&z> -1659&&z< -1603
 if(id==='Read')return abs(x+4106)<.5&&abs(z+1569)<1
 return x> -3140&&x< -3050&&z> -1591&&z< -1292
}
// A skew span reaches the river bank at a different chainage in each
// lane. Subdividing only along the survey centreline leaves a long
// diagonal over the grade break. Cut across the *actual* grade contours,
// including both end joints. The station grid is shared by the slab,
// road and path at every LOD. Carry paint UVs through the cuts.
function skewSlices(station,lo,hi){
 const count=ceil((hi-lo)/1.75),step=(hi-lo)/count
 return (poly,emit)=>{
   let start=Infinity,end=-Infinity
   for(const v of poly){
     const t=station(v[0],v[1])
     start=min(start,t);end=max(end,t)
   }
   for(let i=max(0,Math.floor((start-lo)/step)+1);i<=count;i++){
     const at=lo+step*i
     if(at>=end-1e-7)break
     if(at<=start+1e-7)continue
     const low=[],high=[]
     let a=poly[poly.length-1],d=station(a[0],a[1])-at
     for(const b of poly){
        const e=station(b[0],b[1])-at
        if(d*e<0){
          const t=d/(d-e)
          const cut=a.map((v,j)=>v+t*(b[j]-v))
          low.push(cut);high.push(cut)
        }
        if(e<=0)low.push(b)
        if(e>=0)high.push(b)
        a=b;d=e
     }
     if(low.length>=3)emit(low)
     poly=high
   }
   if(poly.length>=3)emit(poly)
 }
}
function frame(id,x,z,X,Z,offset,curb,w,rise,run,skew){
 const d=hypot(X-x,Z-z),ux=(z-Z)/d,uz=(X-x)/d
 const yaw=atan2(uz,ux),cx=x+ux*offset,cz=z+uz*offset
 const along=(x,z)=>(x-cx)*uz-(z-cz)*ux
 const across=(x,z)=>(x-cx)*ux+(z-cz)*uz
 const start=id==='Coleman'?-8.14:id==='Esplanade'?-1.478:-.266
 const end=d+(id==='Coleman'?3.114:.242)
 // On the north bank Read Bridge continues as a level paved landing.
 // The two riverside paths turn across it before the last OSM vertex.
 const lo=id==='Coleman'?7.83:0,hi=id==='Coleman'?80.99:id==='Read'?d-6.64:d
 const grade=t=>{
   const L=t-lo,R=hi-t
   if(run)return 2.065+rise*ease(clamp(min(L,R)/run))
   return 2.065+rise*sin(PI*clamp(L/(hi-lo)))
 }
 const station=(x,z)=>along(x,z)-skew*across(x,z)
 const road=(x,z)=>grade(station(x,z))
 const slice=skew?skewSlices(station,lo,hi):null
 const y=(u,t)=>grade(t-skew*u)
 const p=(u,t,h=0)=>[cx+ux*u+uz*t,y(u,t)+h,cz+uz*u-ux*t]
 const a=p(0,(start+end)*.5)
 return {id,d,x:cx,z:cz,ux,uz,ax:a[0],az:a[2],yaw,curb,w,run,skew,along,across,road,y,p,start,end,lo,hi,grade,slice,ways:[]}
}
function fitted(B,x,z,extra=0){
 if(abs(x-B.ax)>178||abs(z-B.az)>176)return false
 const u=B.across(x,z),t=B.along(x,z)
 return abs(u)<=B.w+extra&&t>=B.start-extra&&t<=B.end+extra
}
function surface(B,x,z,upTo){
 const u=B.across(x,z),t=B.along(x,z)
 const walk=B.curb>0&&abs(u)>B.curb
 const top=B.y(u,t)+(walk?.119:0)
 if(top<=upTo+.014||top<=2.217)return top
}
function wall(sg,B,u,t,T,w,H,base=.003){
 const a=B.p(u-w*.5,t),b=B.p(u+w*.5,t),c=B.p(u+w*.5,T),d=B.p(u-w*.5,T)
 const y=min(a[1],b[1],c[1],d[1]),Y=max(a[1],b[1],c[1],d[1])
 // A positive bot keeps boats, swimmers and underpasses clear.
 const q=sg.obstacle([a[0],a[2],b[0],b[2],c[0],c[2],d[0],d[2]],y-.2,H+.2+(Y-y),.2+base)
 q.civicDeck=true
}
function posts(sg,B){
 const {id,d,w}=B
 const short=id==='Anderson'||id==='Elgin'
 if(short){
   const N=id==='Anderson'?14:16
   for(const u of [-B.curb,0,B.curb]){
     for(let j=0;j<=N;j++){
       const t=2.41+(d-4.82)*j/N,r=id==='Elgin'?.332:.229
       wall(sg,B,u,t-r,t+r,r*2.114,4.693)
     }
   }
   // The continuous centre sill lies above the ordinary walking step.
   const post=id==='Anderson'?2.41:2.415
   for(let j=0;j<N;j++)wall(sg,B,0,post+(d-2*post)*j/N,post+(d-2*post)*(j+1)/N,id==='Anderson'?.479:.625,.553)
   if(id==='Anderson')for(const t of [1.941,d-1.941]){
     for(const s of [-1,1])for(const u of [s*7.724,s*11.471])wall(sg,B,u,t-.791,t+.791,1.071,6.725)
     wall(sg,B,0,t-.872,t+.872,1.035,5.684)
   }
 }
 const count=ceil(d/5.772)
 for(const s of [-1,1]){
   for(let j=0;j<count;j++){
     const t=B.start+(B.end-B.start)*j/count,T=t+(B.end-B.start)/count
     if(id==='Read'&&t>=d-6.102)continue
     if(id==='Esplanade'&&s<0&&t<145&&T>137)continue
     if(id==='Coleman'&&s<0&&t>58&&t<76)continue
     wall(sg,B,s*(w-.119),t,id==='Read'?min(d-6.102,T):T,.135,1.167)
   }
 }
}
export function attachCivic(sg){
 if(sg.riverWalk||!sg.obstacle||!sg.ways)return
 const spans=civil.map(a=>frame(...a))
 for(let j=-7;j<=-6;j++)for(let i=-17;i<=-12;i++){
   const tile=sg.tile(256*i+1,256*j+1)
   for(const f of tile.ways){
     if(!(f.flags&1)||f.flags&2||f.type>20||f.name==='Jubilee Bridge'||f.name==='Cavenagh Bridge')continue
     const B=spans.find(q=>supported(q.id,f.x,f.z))
     if(!B)continue
     if(B.id==='Esplanade'&&f.pts.length===4&&abs(f.x+3080.438)<.25){
       // A short connector joins the outer walkway to Jubilee Bridge.
       f.joinDeck=true
       continue
     }
     B.ways.push(f)
     f.civic=B.id
     f.civicY=B.road
     if(B.slice&&f.type!==20)f.civicSlice=B.slice
     if(f.type===20&&B.id!=='Read'){
       const u=B.across(f.x,f.z)
       const outer=abs(u)>5
       if(!outer)continue
       const bias=(u<0?-1:1)*((B.curb+B.w)*.5)
       f.civicWalk=f.pts.slice()
       for(let n=0;n<f.pts.length;n+=2){
         const x=f.pts[n],z=f.pts[n+1]
         const t=max(B.start,min(B.end,B.along(x,z)))
         const [U,Y,V]=B.p(bias,t)
         f.civicWalk[n]=U;f.civicWalk[n+1]=V
       }
       f.civicY=(x,z)=>B.road(x,z)+(abs(B.across(x,z))>B.curb?.119:0)
     }
   }
 }
 const blocks=new Map()
 for(const B of spans){
   if(!B.ways.length)continue
   const t=sg.tile(B.ax,B.az)
   // A synthesized tile need not be in sg.blocks. Use the span's nearest
   // actual survey object so the scheduler always sees the structure.
   const f=B.ways.reduce((best,q)=>(q.x-B.ax)**2+(q.z-B.az)**2<(best.x-B.ax)**2+(best.z-B.az)**2?q:best)
   const key=sg.blocks.has(t.id)?t.id:sg.tile(f.x,f.z).id
   if(!blocks.has(key))blocks.set(key,[])
   blocks.get(key).push(B)
   posts(sg,B)
 }
 sg.riverWalk={
   spans,blocks,
   overlaps(x,z,extra=0){
     if(x< -4155||x> -2997||z> -1230||z< -1740)return false
     return spans.some(B=>fitted(B,x,z,extra))
   },
   top(x,z,upTo=Infinity){
     for(const B of spans)if(fitted(B,x,z,.019))return surface(B,x,z,upTo)
   }
 }
}

