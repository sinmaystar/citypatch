import * as T from 'three'
const {max,min,abs,round,sin,cos,PI}=Math
import {Fittings} from './handwork.js'
import {airSigns} from './jewel-signs.js'
const steel=0x8e999c,chrome=0xbdc2c1,asphalt=0x333a3f,glass=0x9aaeb2,black=0x202727,oak=0xa77a52,gilt=0xcd9956
const amber=0xffd18c,milk=0xe1ddce,green=0x4bddb9
const sites=[
  {id:3,X:-167.676,A:244.537,B:293.241,x:-143.63,z:313.4,side:-1},
  {id:2,X:167.132,A:277.721,B:337,x:137.73,z:310.2,side:1}
]
function pane(f,u,w,z,h1=.144,h2=2.59){
 f.q(9,glass,[u-w,h1,z],[u-w,h2,z],[u+w,h2,z],[u+w,h1,z])
 f.box(steel,u,.092,z,2*w,.16,.085,2)
 f.box(chrome,u,1.22,z,2*w,.043,.096,2)
 f.box(amber,u,1.121,z,2*w,.039,.038)
 f.box(black,u,2.546,z,2*w,.083,.09)
}
const converted=new WeakMap()
function expose(surfaces,onDispose){
 // Retain the existing illuminated header, call button, threshold,
 // terminal partition and sign. Cut the old closed fill panels only.
 for(const m of surfaces){
   const lift=m.name==='Terminal / wayfinding and soffits'
   const screens=m.name==='Cladding / terminal hall glazing'
   const supports=m.name==='Terminal / landside transfer halls'
   if(!lift&&!screens&&!supports)continue
   const g=m.geometry
   onDispose(()=>{m.geometry=g})
   if(converted.has(g)){m.geometry=converted.get(g);continue}
   const p=g.attributes.position.array,k=g.index.array,kept=[]
   let removed=0
   for(let i=0;i<k.length;i+=3){
      const a=3*k[i],b=3*k[i+1],c=3*k[i+2]
      const x=p[a],y=p[a+1],z=p[a+2]
      const q=x<0?sites[0]:sites[1]
      let drop=false
      if(lift&&abs(x-q.x)<3.8&&abs(z-q.z)<3.23&&y>=10.08){
         const big=j=>abs(abs(p[j+2]-q.z)-3.191)<.013&&(abs(p[j+1]-10.1)<.013||abs(p[j+1]-14.748)<.013)
         const panel=j=>abs(p[j+2]-q.z)<1.761&&abs(p[j]-q.x)<.193&&p[j+1]>=10.08&&p[j+1]<13.419
         drop=big(a)&&big(b)&&big(c)||panel(a)&&panel(b)&&panel(c)
      }
      if(!lift&&y>17.175&&y<20.053&&abs(abs(x-q.X)-3.615)<.122&&z>=q.A-.16&&z<=q.B+.17){
         const post=j=>abs(abs(p[j]-q.X)-3.615)<.119&&p[j+1]>=17.174&&p[j+1]<20.05
         drop=post(b)&&post(c)
      }
      if(drop)removed++
      else kept.push(k[i],k[i+1],k[i+2])
   }
   const next=new T.BufferGeometry()
   next.name=g.name
   for(const [n,a] of Object.entries(g.attributes))next.setAttribute(n,a)
   next.setIndex(kept)
   next.boundingBox=g.boundingBox;next.boundingSphere=g.boundingSphere
   next.userData.openings=removed
   converted.set(g,next);m.geometry=next
 }
}
// The boarding trigger is downstairs. Travel is via the lift; the
// guideway platform above is enclosed behind a separate glass screen.
function liftDoors(q,root,sg,mats,labels,moves,staticParts){
 const {side,x,z,id}=q,a=-side*PI*.5
 const f=new Fittings(sg,'T'+id+' • passenger lift',labels).frame(x,10.1,z,a)
 // Replace the old solid shaft with an inset steel vestibule.
 f.box(asphalt,0,4.101,1.891,6.382,1.094,3.77,2)
 f.box(steel,0,1.787,3.658,6.382,3.593,.223,2)
 f.box(oak,0,1.603,2.96,3.228,3.279,.172,14)
 f.box(0x363337,0,1.722,2.85,2.731,2.986,.163)
 f.box(steel,0,1.881,2.749,2.554,2.051,.056,2)
 f.box(black,0,2.112,2.687,1.492,.569,.06)
 f.label('SKYTRAIN',0,2.114,2.642,1.394,.195,'transit')
 f.box(chrome,0,3.305,1.293,3.345,.141,3.399,2)
 f.box(milk,0,3.21,1.473,2.957,.059,2.492,7)
 f.box(0x665d51,0,.137,1.667,3.401,.221,2.615)
 f.box(chrome,0,.138,.214,3.301,.235,.851,2)
 f.rod(chrome,[-1.563,1.121,2.592],[1.563,1.121,2.592],.036)
 f.box(amber,0,.341,2.727,2.792,.064,.102,7)
 for(const s of [-1,1]){
    f.box(steel,s*2.392,1.767,1.891,1.603,3.537,3.764,2)
    f.box(black,s*1.561,1.721,1.568,.059,3.354,3.134)
    for(let i=0;i<5;i++){
       f.box(chrome,s*1.53,1.531,.399+i*.539,.041,2.689,.519,2)
    }
    f.rod(chrome,[s*1.374,1.123,.438],[s*1.374,1.123,2.573],.035)
    f.box(milk,s*1.421,3.166,1.422,.07,.056,2.603,7)
    const move=new Fittings(sg,'T'+id+' • moving lift leaf '+s,labels).frame(x,10.1,z,a)
    move.box(steel,s*.797,1.638,-.062,1.591,3.176,.069,2)
    move.box(0xaeb0a8,s*.799,1.593,-.107,1.517,2.983,.025,2)
    move.box(black,s*.038,1.638,-.117,.063,3.138,.053)
    move.box(chrome,s*.105,1.639,-.128,.038,3.129,.045,2)
    move.box(asphalt,s*.808,.266,-.136,1.451,.403,.022,2)
    move.box(gilt,s*.805,.491,-.143,1.434,.042,.038,2)
    move.box(black,s*.808,1.162,-.151,1.445,.006,.017)
    move.box(black,s*.808,2.473,-.151,1.445,.006,.017)
    const parts=[]
    move.finish(root,mats,98,parts)
    for(const {mesh} of parts)moves.push({mesh,s:-s*side,portal:true,q})
 }
 f.finish(root,mats,134,staticParts)
}
function screen(q,root,sg,mats,labels,moves,fixture,track,route){
 const {rail,spacing,start,end,carriage}=track
 const distance=q.side<0?start:end,centres=[]
 const side=(route===0?-1:1)*q.side
 const plane=q.X+side*4.094
 for(const k of [-1,0,1]){
    const car=carriage(distance+k*spacing,route===0?rail:-rail)
    for(const j of [-1,1])centres.push(car.z+2.97*j*sin(car.a)+1.363*side*cos(car.a))
 }
 centres.sort((a,b)=>a-b)
 const label='T'+q.id+' • platform '+route
 const f=new Fittings(sg,label,labels).frame(plane,17.214,0,PI/2)
 const moving=[-1,1].map(s=>new Fittings(sg,label+' / sliding screen '+s,labels).frame(plane+.151*side,17.214,0,PI/2))
 const separation=.946
 const count=centres.length
 for(let i=0;i<=count;i++){
    const a=i===0?q.A:centres[i-1]+separation
    const b=i===count?q.B:centres[i]-separation
    const n=max(1,round((b-a)/2.4))
    const w=(b-a)/n
    for(let j=0;j<n;j++){
       pane(f,a+(j+.5)*w,.5*w,0)
       if(j>0)f.box(steel,a+j*w,1.303,0,.057,2.608,.114,2)
    }
    if(i===count)continue
    const u=centres[i]
    for(let j=0;j<2;j++){
       const dir=j===0?-1:1
       const leaf=moving[j],cx=u+.5*separation*dir
       pane(leaf,cx,.5*separation,0)
       for(const k of [-1,1])leaf.box(asphalt,cx+k*.459,1.271,0,.037,2.54,.081)
       f.box(steel,u+dir*.967,1.319,0,.113,2.646,.131,2)
       f.box(black,u+dir*1.093,1.643,0,.138,1.781,.109,2)
       f.box(amber,u+dir*1.096,1.758,side*.061,.053,.214,.044,7)
       for(let k=0;k<4;k++)f.box(gilt,u+dir*1.174,.017,-side*(.346+.167*k),.149,.022,.092)
    }
    f.box(asphalt,u,2.837,.011,2.544,.561,.227)
    f.box(amber,u,2.562,.008,1.882,.047,.232,7)
    f.label(q.id+'   •   '+String(i+1).padStart(2,'0'),u,2.848,side*.144,1.438,.237,'transit',side>0?PI:0)
    f.box(chrome,u,.006,.296*side,1.821,.031,.874,2)
    f.box(black,u,.026,.041*side,1.701,.014,.066)
 }
 const z=(q.A+q.B)*.5
 f.box(asphalt,z,2.775,.002,q.B-q.A,.414,.341)
 f.box(steel,z,3.192,.033,q.B-q.A,.414,.402,2)
 // Wayfinding occupies the inside face of the back wall, one
 // position opposite each exit. Keep the steel return and ceiling
 // grilles clear and light the space at the passenger's eye level.
 for(const [j,u] of centres.entries()){
    f.frame(q.X+side*6.314,17.214,u,-side*PI/2)
    f.box(0x43454a,0,1.557,.043,3.847,3.074,.186,2)
    f.box(0x967659,0,1.662,-.069,3.659,2.942,.071,14)
    f.box(black,0,1.923,-.131,3.284,1.552,.146,2)
    f.box(0x13242b,0,1.891,-.203,3.189,1.427,.023)
    f.box(amber,0,2.712,-.174,3.179,.048,.085,7)
    f.label('Terminal '+q.id,0,2.293,-.232,2.546,.351,'transit')
    const rail=side*q.side>0
    const via=j%3===0?'Arrivals':j%3===1?'MRT   •   Train':'Jewel   •   T1'
    f.label((rail?'←    ':'')+via+(rail?'':'    →'),0,1.876,-.232,2.749,.222,'way')
    f.label('CHANGI     AIRPORT',0,1.453,-.232,1.904,.124,'light')
    f.box(0xecce8d,0,1.679,-.228,2.842,.015,.013)
    f.box(chrome,0,.208,-.122,3.661,.312,.123,2)
    f.box(amber,0,.391,-.173,3.492,.026,.062,7)
    f.box(milk,0,3.118,-.179,3.72,.144,.466,2)
    f.box(0xf4f1e4,0,3.053,-.347,3.347,.063,.048,7)
    for(const s of [-1,1]){
       f.box(chrome,1.809*s,1.686,-.131,.127,2.997,.237,2)
       f.box(amber,1.81*s,1.659,-.265,.027,2.692,.04,7)
    }
 }
 f.finish(root,mats,133,fixture)
 for(const [j,m] of moving.entries()){
    const parts=[]
    m.finish(root,mats,123,parts)
    for(const {mesh} of parts)moves.push({mesh,s:j?1:-1,q,route})
 }
}
export function landingScreens(root,sg,finish,track,onDispose){
 const {mats,terminalSurfaces}=finish
 finish.openPlatforms=()=>expose(terminalSurfaces,onDispose)
 finish.openPlatforms()
 onDispose(()=>{delete finish.openPlatforms})
 const slides=[],labels=[],parts=[]
 for(const q of sites){
   liftDoors(q,root,sg,mats,labels,slides,parts)
   for(const route of [0,1])screen(q,root,sg,mats,labels,slides,parts,track,route)
 }
 const lettering=airSigns(root,labels)
 if(lettering)lettering.name='Skytrain • screen door numbers'
 return {slides,lettering,parts}
}
