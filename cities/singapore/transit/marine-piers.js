// Every ramp uses the same signed shore-normal basis as the quay mesh.
// Positive u is the direction of travel. Positive v goes out over water.
import {aliasesFor,t} from '../travel/messages.js'

const {abs,hypot,min,max,atan2}=Math
const docks=new WeakMap()
// Mooring order is the order of the quay survey and its route geometry.
const survey=[['merlion',396],['clifford',437],['bayfront-south',29],
 ['esplanade',378],['marina-south'],['kusu']]
export const landingNames=survey.map(([id,point])=>{
 const key='pier.'+id
 return [t(key),aliasesFor(key)[0],point]
})
function mooring(index,x,z,ux,uz,setback){
 const l=hypot(ux,uz)
 ux/=l;uz/=l
 const [name,label,o]=landingNames[index]
 const p=(u,v)=>[x+ux*u+uz*v,z+uz*u-ux*v]
 const seat=index<4?5.42:0
 const [bx,bz]=p(0,setback)
 const [ax,az]=p(0,seat)
 return {name,label,index,x,z,ux,uz,p,o,ax,az,bx,bz,near:index===4?8.25:7.34}
}
export function landings(sg){
 let a=docks.get(sg)
 if(a)return a
 const r=sg.quays?.[1]
 if(!r)return []
 a=[]
 for(let i=0;i<4;i++){
   const j=landingNames[i][2]*2
   const x=r[j],z=r[j+1],ux=r[j+2]-x,uz=r[j+3]-z
   a.push(mooring(i,x+ux*.5,z+uz*.5,ux,uz,9.09))
 }
 // Centre lines of the outermost projected OSM jetties.
 a.push(mooring(4,-2001.22,501.32,41,54.5,11.61))
 a.push(mooring(5,-2585.50,5691.55,-.624,-.7815,8.76))
 docks.set(sg,a)
 return a
}
const top=v=>2.163-max(0,min(1,(v-.76)/3.78))*1.197
export function landingHeight(a,x,z){
 for(let j=0;j<a.length;j++){
   const f=a[j],dx=x-f.x,dz=z-f.z
   if(j>3){
     if(abs(dx)>19||abs(dz)>19)continue
     const u=dx*f.ux+dz*f.uz,v=dx*f.uz-dz*f.ux
     if(abs(u)<11.787&&v>-3.545&&v<(j===4?(abs(u)<.965?8.062:6.803):5.294))return 1.819
     continue
   }
   if(abs(dx)>9||abs(dz)>9)continue
   const u=abs(dx*f.ux+dz*f.uz),v=dx*f.uz-dz*f.ux
   if(v< -1.52||v>6.83||u>(v<4.46?1.49:3.89))continue
   return v<-.36?2.047:top(v)
 }
}
// Pontoon, paired fenders, handrails, tactile warning strip and name board.
export function landing(k,labels,q,near){
 const {x,z,ux,uz}=q,yaw=atan2(uz,ux)
 const p=(u,h,v)=>[x+ux*u+uz*v,h,z+uz*u-ux*v]
 const box=(c,a,h,b,w,l,d)=>k.box(c,...p(a,h,b),w,l,d,yaw)
 const rod=(c,a,b,r,R=r,n=6)=>k.rod(c,p(...a),p(...b),r,R,n)
 const navy=0x1f4043,silver=0xb9c5c4,gold=0xc18a32,rope=0x907a5a,black=0x222728,grey=0x687776
 const plank=(u,v,w,t,c,h=0)=>k.face(c,p(u,top(v)+h,v),p(t,top(v)+h,v),p(t,top(w)+h,w),p(u,top(w)+h,w))
 box(0x404c4e,0,.455,5.63,7.77,.97,2.37)
 box(black,0,.36,5.63,7.84,.267,2.466)
 box(navy,0,.788,5.63,7.79,.286,2.46)
 for(const [v,w] of [[-.37,.76],[.76,4.54],[4.54,6.824]]){
   const u=v<4.54?1.486:3.886
   plank(-u,v,w,u,0x494c46,-.021)
   const n=near?Math.round((w-v)/.162):1
   for(let i=0;i<n;i++){
     const a=v+(w-v)*i/n,b=a+(w-v)/n
     plank(-u,a,b-.006,u,[0x866444,0xa37f5f,0x9f7c59,0x927153,0x946c4a][(i+3)%5])
   }
   for(const s of [-1,1])k.face(grey,p(s*u,top(v)-.19,v),p(s*u,top(v)+.016,v),p(s*u,top(w)+.016,w),p(s*u,top(w)-.19,w))
 }
 for(const s of [-1,1]){
   for(const [u,v] of [[3.788,4.614],[3.788,6.62],[1.425,4.614],[1.425,2.66],[1.425,.763],[1.425,-.167]]){
     rod(grey,[u*s,top(v)-.09,v],[u*s,top(v)+1.068,v],.041)
     if(near)box(navy,u*s,top(v)+.058,v,.136,.159,.127)
   }
   for(const h of near?[.37,.63,1.066]:[1.066]){
     let last
     for(const [u,v] of [[3.788,6.62],[3.788,4.614],[1.425,4.614],[1.425,.763],[1.425,-.167]]){
       const pt=[s*u,top(v)+h,v]
       if(last)rod(h>.82?silver:grey,last,pt,h>.82?.038:.023)
       last=pt
     }
   }
   rod(black,[s*3.23,-1.6,5.56],[s*3.23,2.42,5.56],.143,.143,10)
   rod(0xefeee2,[s*3.23,2.41,5.56],[s*3.23,2.626,5.56],.168,.061,10)
   box(black,s*2.661,.568,6.907,.362,.853,.26)
   box(black,s*1.173,.478,6.907,.316,.692,.231)
   box(gold,s*1.284,top(6.28)+.009,6.28,2.556,.013,.138)
   if(!near)continue
   for(let i=0;i<20;i++)box(0xd8b575,s*(.129+i*.12),top(6.28)+.024,6.28,.071,.018,.07)
   for(const v of [6.09,6.261]){
     rod(black,[s*2.893,.925,v],[s*2.893,1.209,v],.052)
     box(grey,s*2.893,1.184,v,.155,.032,.141)
   }
   rod(rope,[s*3.197,1.13,5.57],[s*2.89,1.117,6.151],.029)
 }
 for(const s of [-1,1])rod(navy,[s*1.428,2.048,-.368],[s*1.428,5.066,-.368],.062)
 box(0x162939,0,4.76,-.368,2.993,.621,.129)
 box(0xb29456,0,5.089,-.368,3.046,.039,.144)
 if(near)for(const s of [-1,1]){
   const a=s*1.358,b=-.368+s*.068
   labels.label(q.label,1,p(a,4.504,b),p(-a,4.504,b),p(-a,5.006,b),p(a,5.006,b))
 }
}
export function ferryQuay(f){
 return f.flags&32&&(abs(f.x+2020)<3&&abs(f.z-477)<3||abs(f.x+2582)<3&&abs(f.z-5688)<3)
}
export function islandSign(k,labels,dock){
 const {x,z,ux,uz}=dock
 const yaw=atan2(uz,ux),south=dock.index===4,lip=south?6.803:5.294
 const p=(a,h,b)=>[x+a*ux+b*uz,h,z+a*uz-b*ux]
 const box=(c,a,h,b,w,t,d)=>k.box(c,...p(a,h,b),w,t,d,yaw)
 const rod=(c,A,B,r)=>k.rod(c,p(...A),p(...B),r,r,6)
 const length=23.56,slate=0x516265,chrome=0xb1b5ad,ink=0x1c373b
 box(0x747e79,0,1.589,(lip-3.544)*.5,length,.441,lip+3.544)
 box(0x4a5f5c,0,.713,(lip-3.544)*.5,length-.06,1.42,lip+3.401)
 box(0x2c3d43,0,.299,(lip-3.544)*.5,length+.05,.534,lip+3.6)
 box(0xd2aa5c,0,1.818,lip-.393,length,.013,.138)
 if(south){
   box(0x656e6a,0,1.744,7.404,1.934,.16,1.338)
   for(const s of [-1,1]){
     rod(slate,[s*.929,1.812,7.91],[s*.929,2.727,7.91],.031)
     rod(chrome,[s*.929,2.727,7.91],[s*.929,2.727,6.572],.038)
     rod(slate,[s*.929,1.803,6.572],[s*.929,2.727,6.572],.031)
   }
   for(let j=0;j<7;j++)box(0xa1aaae,0,1.834,6.923+j*.171,1.946,.012,.047)
 }
 for(let j=-6;j<=6;j++)box(0x777b76,j*1.768,1.812,(lip-3.544)*.5,.016,.009,lip+3.544)
 for(let j=-2;j<lip;j+=1.75)box(0x777b76,0,1.812,j,length,.009,.016)
 for(const s of [-1,1]){
   box(0xe4cf77,s*.981,1.819,(lip-2.08)*.5,.066,.012,lip+1.944)
   box(0x89928f,s*3.382,2.177,-1.718,2.946,.082,.631)
   for(const a of [2.316,3.378,4.441]){
     box(0x316073,s*a,2.221,-1.692,.912,.13,.506)
     box(0x2b4a57,s*a,2.512,-1.922,.914,.516,.106)
     rod(slate,[s*a,1.802,-1.733],[s*a,2.207,-1.733],.062)
   }
   for(const a of [2.83,4.641]){
     box(0xd0e3db,s*a,4.961,.167,.113,.083,3.857)
     box(0x092229,s*a,5.012,.167,.196,.083,4.074)
   }
   for(const d of [.43,2.478,4.219]){
     const a=s*1.392
     rod(ink,[a,1.763,d],[a,2.739,d],.049)
     box(chrome,a,1.866,d,.233,.071,.235)
     box(0xe2c776,a,2.694,d,.111,.07,.111)
     if(d<4)box(0x304b5a,a,2.679,d+(d>1?.87:1.016),.037,.092,d>1?1.74:2.042)
   }
 }
 for(const s of [-1,1]){
   for(const a of [1.875,5.989,9.788]){
     box(0x282f2f,s*a,1.143,lip+.134,.494,1.208,.376)
     box(ink,s*a,1.877,lip-.933,.223,.183,.441)
     rod(slate,[s*a,1.834,lip-1.268],[s*a,2.051,lip-1.268],.061)
   }
   for(const a of [2.22,5.1,7.673,10.933]){
     rod(slate,[s*a,1.796,lip-.741],[s*a,2.917,lip-.741],.047)
     box(ink,s*a,1.893,lip-.741,.146,.138,.156)
   }
   for(const h of [2.188,2.46,2.917])rod(chrome,[s*2.22,h,lip-.741],[s*10.933,h,lip-.741],h>2.8?.057:.031)
   for(const d of [-2.492,2.931]){
     rod(slate,[s*4.897,1.8,d],[s*4.897,5.111,d],.094)
     box(ink,s*4.897,1.995,d,.338,.371,.338)
   }
 }
 for(const s of [-1,1]){
   const a=s*4.897
   rod(slate,[a,4.325,-2.469],[a,5.097,-1.576],.043)
   rod(slate,[a,4.325,2.907],[a,5.097,2.07],.043)
   box(0xcaad61,a,2.923,-2.492,.221,.268,.228)
 }
 box(ink,0,5.106,.193,11.092,.266,6.27)
 box(0xc3c4bf,0,5.316,.193,11.33,.216,6.49)
 box(0x19313e,0,4.646,2.989,3.073,.654,.197)
 for(const s of [-1,1]){
   const a=s*1.403,b=2.989+s*.101
   labels.label(dock.label,1,p(a,4.371,b),p(-a,4.371,b),p(-a,4.914,b),p(a,4.914,b))
 }
}
