// Former fresh-water offices, 3 Fullerton Road. The Streamline Moderne
// parapets and balcony follow both surveyed curves rather than an ellipse.
import {random,tau} from '../../streets/kit.js'
import {edge,legend,tile,ground,white,ceramic,stone,ash,glass,sky,navy,smoke,steel,black,
  lead,light,wood,brass,metal,zinc,bronze,sunlit,amber,roundTree} from './fullerton-kit.js'
const {sin,cos,PI,abs,max,min,hypot,ceil}=Math
const pearl=0xf3efda,shadow=0x9b9177,brown=0x51372b,brassDark=0x7e5f32,brick=0x835342
const lower=4.338,roof=8.914
function outline(f){
 const a=f.pts,q=[]
 for(let j=0;j<a.length;j+=2)q.push([a[j],a[j+1]])
 return q
}
function project(ring){
 // The polygon is clockwise in easting / south coordinates.
 const unit=(a,b)=>{
   const x=b[0]-a[0],z=b[1]-a[1],L=hypot(x,z)
   return [-z/L,x/L]
 }
 const n=ring.length
 return ring.map(([x,z],i)=>{
   const A=unit(ring[(n+i-1)%n],ring[i]),B=unit(ring[i],ring[(i+1)%n])
   const m=max(.862,1+A[0]*B[0]+A[1]*B[1])
   const dx=(A[0]+B[0])/m,dz=(A[1]+B[1])/m
   return (h,v=0)=>[x+dx*v,h+ground,z+dz*v]
 })
}
function porthole(k,g,e,u,h,r){
 const p=(a,d,t)=>e.p(u+cos(a)*d,h+sin(a)*d,t),P=e.p(u,h,.138)
 for(let j=0;j<20;j++){
   const a=tau*j/20,b=tau*(j+1)/20
   k.face(navy,P,p(a,r,.137),p(b,r,.137))
   k.face(white,p(a,r,.138),p(b,r,.138),p(b,r+.071,.193),p(a,r+.071,.193))
   k.face(stone,p(a,r+.071,.193),p(b,r+.071,.193),p(b,r+.126,.089),p(a,r+.126,.089))
   k.rod(brassDark,p(a,r-.012,.158),p(b,r-.012,.158),.018,.021,4)
 }
}
function office(k,g,labels,e,i,level){
 const {p,box,panel,rod,label,d}=e
 const entrance=i===4,road=i<5||i===21,round=i>=11&&i<=16
 const blocked=(i===5||i>=17&&i<20||i===7||i===10)
 const lobby=i===20||i===21
 const A=d*.5
 // A continuous limestone reveal behind each line of teak sash units.
 panel(pearl,A,4.177,0,d+.015,9.042)
 if(blocked){
    if(level===2)for(const h of [2.745,6.577])porthole(k,g,e,A,h,min(.516,d*.21))
    return
 }
 for(let floor=0;floor<2;floor++){
   const b=floor?lower:0,t=floor?roof:lower
   const door=!floor&&(entrance||i===1||i===9||i===12||i===20||i===21)
   const l=b+(door?.086:floor?.631:road?.416:.721),h=t-(floor?.968:.889)
   const w=d-(entrance?.613:round?.56:lobby?.752:.554)
   const panes=ceil(w/1.127),span=w/panes
   const color=floor?smoke:i%3?navy:glass
   panel(color,A,(l+h)*.5,.026,w,h-l)
   if(!level)continue
   panel(brown,A,(l+h)*.5,.013,w+.141,h-l+.155)
   box(ceramic,A,h+.163,.163,w+.351,.141,.329)
   box(white,A,l-.072,.157,w+.266,.106,.311)
   panel(ash,A,h+.061,.152,w+.211,.064)
   for(let j=0;j<=panes;j++){
      const u=(j-panes*.5)*span+A
      panel(brown,u,(l+h)*.5,.068,j===0||j===panes?.103:.071,h-l+.132)
      if(level===2){
        panel(0x947352,u-.017,(l+h)*.5,.074,.019,h-l)
        if(j<panes)panel(bronze,u+span*.5,h-.622,.083,span,.047)
      }
   }
   if(level===2){
      panel(bronze,A,l+.215,.086,w,.079)
      panel(brown,A,h-.57,.078,w,.063)
      if(!door)panel(wood,A,l+.703,.081,w,.051)
      if(door){
         const u=A+(panes%2?.5:0)*span
         for(const x of [u-.122,u+.122]){
            rod(brass,[x,l+.768,.206],[x,l+1.811,.206],.025)
            for(const z of [.784,1.783])rod(wood,[x,l+z,.202],[x,l+z,.061],.021)
         }
      }
   }
 }
 if(!level)return
 if(road||round){
    for(const u of [.109,d-.109])box(white,u,1.996,.089,.193,4.197,.214)
    if(level===2){
       const u=.156
       box(brown,u,2.628,.178,.115,.696,.204)
       g.rod(amber,p(u,2.411,.279),p(u,2.833,.279),.086,.084,6)
       for(const h of [2.38,2.835])rod(bronze,[u,h,.279],[u,h+.069,.279],.115,.121,8)
    }
 }
 if(entrance||i===21||i===12){
    const width=entrance?d+.381:i===12?d-.117:7.778
    box(bronze,A,3.406,.723,width,.192,1.511)
    box(brassDark,A,3.498,.711,width+.033,.039,1.558)
    box(0x353b34,A,3.02,1.401,width-.118,.623,.135)
    if(entrance&&level===2)legend(k,g,e,'WATERBOAT HOUSE',A,3.036,1.477,width-.81,.373,-1)
    else label(entrance?'WATERBOAT   HOUSE':i===12?'WATERFRONT  CAFÉ':'THE   FULLERTON    WATERBOAT   HOUSE',
         A,3.04,1.475,width-.471,.438)
    if(level===2){
       for(const s of [-1,1]){
          const X=A+s*(width*.5-.471)
          rod(steel,[X,3.567,.301],[X,3.413,1.519],.037)
          rod(metal,[X,3.872,.074],[X,3.413,1.519],.03)
          const [x,y,z]=p(A+s*(width*.5-.369),.032,.738)
          roundTree(k,x,.035,z,1.248,random(58781+i*379+s))
       }
       g.face(amber,p(A-width*.5+.336,3.296,.691),p(A+width*.5-.336,3.296,.691),
           p(A+width*.5-.336,3.296,.749),p(A-width*.5+.336,3.296,.749))
    }
 }
 if(entrance&&level===2){
    box(0x3b3527,d-.276,1.624,.237,.537,.741,.088)
    box(brass,d-.276,1.635,.284,.447,.622,.026)
    label('JUBILEE  WALK',d-.276,1.829,.301,.398,.082,1)
    for(let j=0;j<8;j++)panel(brassDark,d-.276,1.711-.039*j,.303,j%3===1?.303:.361,.016)
 }
}
function decks(k,g,ring,F,level){
 const n=ring.length
 for(let i=0;i<n;i++){
   const j=(i+1)%n,A=F[i],B=F[j]
   const L=hypot(ring[i][0]-ring[j][0],ring[i][1]-ring[j][1])
   const bay=t=>t<=4||t>=11&&t<=17
   const D=t=>bay(t)?1.381:t>=20?.826:.607
   const slab=(c,h,H,d,D)=>k.face(c,A(h,d),B(h,D),B(H,D),A(H,d))
   const run=(c,h,h2,d,D,d2,D2)=>k.face(c,A(h,d),B(h,D),B(h2,D2),A(h2,d2))
   slab(shadow,-.187,.038,.021,.021)
   slab(0xc8b99f,.039,.148,.06,.06)
   for(const h of [lower,roof]){
      const a=h===roof?.746:D(i),b=h===roof?.746:D(j)
      run(0xbeaf97,h-.469,h-.287,0,0,a,b)
      slab(pearl,h-.287,h+.104,a,b)
      run(white,h+.104,h+.127,a,b,a-.094,b-.094)
      run(0xc0b4a0,h+.127,h+.128,a-.094,b-.094,-.096,-.096)
      if(h===roof)slab(ceramic,h+.096,h+.349,a-.121,b-.121)
      if(!level)continue
      slab(shadow,h-.276,h-.242,a+.006,b+.006)
      slab(white,h-.198,h-.075,a+.019,b+.019)
      slab(pearl,h+.026,h+.106,a+.026,b+.026)
      const base=h===roof?.316:.113,highest=h+1.198
      const span=ceil(L/1.377)
      for(let v=0;v<span;v++){
         const t=v/span
         const P=y=>{
            const x=A(y,a-.161),z=B(y,b-.161)
            return x.map((e,k)=>e+(z[k]-e)*t)
         }
         k.rod(white,P(h+base),P(highest),.046,.041,5)
         if(level===2)k.rod(metal,P(h+base),P(h+base+.107),.063,.058,6)
      }
      k.rod(white,A(highest,a-.161),B(highest,b-.161),.062,.062,7)
      for(let l=1;l<=3;l++){
         const y=h+base+(1.198-base)*(l/4)
         k.rod(white,A(y,a-.161),B(y,b-.161),.028,.027,4)
      }
      if(level===2){
         g.rod(amber,A(h-.277,a-.09),B(h-.277,b-.09),.019,.019,4)
         if(h===lower&&bay(i))k.rod(white,A(h+.127,.383),A(roof-.376,.383),.097,.092,8)
      }
   }
 }
 tile(k,ring,roof+.125,0xb9a690)
}
function mast(k,x,h,z,level){
 const pole=(a,b,r,R,c)=>k.rod(c,[x,a+ground,z],[x,b+ground,z],r,R,9)
 pole(h,h+.683,.154,.117,steel)
 pole(h+.642,h+4.766,.067,.041,white)
 pole(h+4.685,h+4.781,.061,.041,brass)
 if(!level)return
 // The five stars and crescent sit on the same gently rippled field.
 const pt=(u,v,w=0)=>[x-.061-u,ground+h+4.594-v-.158*u,z+.027+.184*sin(5.417*u)*u+.198*u+w]
 const red=0xcb1433
 for(let j=0;j<18;j++){
    const u=j*.112,v=u+.112
    k.face(red,pt(u,0),pt(v,0),pt(v,.672),pt(u,.672))
    k.face(white,pt(u,.672),pt(v,.672),pt(v,1.344),pt(u,1.344))
 }
 const curve=(a,b,r,R,t,s=0)=>[a+r*cos(t),b+R*sin(t),s]
 for(const side of [-1,1]){
   const P=(a,b)=>pt(a,b,.021*side)
   const top=t=>P(...curve(.437,.34,.275,.275,1.291+3.703*t))
   const inside=t=>P(...curve(.543,.34,.249,.27,1.675+2.937*t))
   for(let j=0;j<15;j++)k.face(white,top(j/15),top((j+1)/15),inside((j+1)/15),inside(j/15))
   for(let j=0;j<5;j++){
      const [u,v]=curve(.562,.339,.16,.16,j*tau/5-PI*.5)
      const star=i=>P(...curve(u,v,i%2?.032:.074,i%2?.032:.074,i*tau/10-PI*.5))
      for(let a=0;a<10;a++)k.face(white,P(u,v),star(a),star(a+1))
   }
 }
}
function rooftop(k,g,level){
 const x=-3158.584,z=-1336.967,r=2.741
 const p=(j,h,R)=>[x+R*cos(j),ground+h,z+R*sin(j)]
 const n=level?28:12
 const top=12.876
 for(let i=0;i<n;i++){
   const a=i*tau/n,b=(i+1)*tau/n
   const ledge=(c,h,H,d,D=d)=>k.face(c,p(a,h,d),p(b,h,d),p(b,H,D),p(a,H,D))
   ledge(pearl,8.771,top,r)
   ledge(white,top-.438,top-.251,r+.083)
   ledge(white,top-.248,top-.144,r+.279)
   ledge(stone,top-.141,top,r+.234,r+.18)
   k.face(ash,p(a,top,r+.186),p(b,top,r+.186),p(a,top,0))
   if(!level)continue
   if(i>=4&&i<11){
      ledge(wood,9.647,11.721,r+.022)
      ledge(navy,9.713,11.627,r+.037)
      k.rod(bronze,p(a,9.643,r+.061),p(a,11.718,r+.061),.038)
   }
   ledge(white,9.336,9.528,r+.107)
   ledge(ceramic,9.282,9.336,r,r+.107)
   ledge(white,11.879,11.976,r+.114)
   if(level===2)g.rod(amber,p(a,12.602,r+.09),p(b,12.602,r+.09),.021,.021,4)
 }
 mast(k,x,top,z,level)
 const deck=edge(k,[-3174.005,-1342.655],[-3168.088,-1337.204],1)
 deck.box(white,4.85,10.271,.325,9.731,2.466,6.117)
 deck.box(0x979486,4.85,11.607,.325,10.247,.249,6.596)
 deck.box(ceramic,4.85,11.766,.325,10.388,.081,6.734)
 for(const s of [-1,1]){
    deck.box(smoke,4.837,10.36,.325+3.087*s,8.589,1.442,.113)
    if(level)for(let j=0;j<9;j++)deck.box(brown,.544+j*1.071,10.372,.325+3.157*s,.072,1.448,.055)
 }
 if(!level)return
 const terrace=[[-3172.07,-1345.62],[-3167.752,-1342.378],[-3166.943,-1331.373],[-3163.727,-1326.688],
    [-3157.148,-1331.661],[-3160.807,-1343.294]]
 const rng=random(71752)
 for(let j=0;j<terrace.length;j++){
   const [X,Z]=terrace[j],H=ground+roof+.129
   const center=(a,u=0,h=0)=>[X+u*cos(a),H+h,Z+u*sin(a)]
   k.rod(wood,center(0),center(0,0,2.674),.05,.044,6)
   const R=1.843+rng()*.473,color=j===1?0x9f532b:0x962c27
   for(let l=0;l<8;l++){
      const a=tau*l/8,b=tau*(l+1)/8
      k.face(color,center(a,0,2.719),center(a,R,2.078),center(b,R,2.078),null,l%2?.889:1.08)
      k.face(color,center(a,R,2.078),center(b,R,2.078),center(b,R,1.991),center(a,R,1.991))
      if(level===2)k.rod(wood,center(a,0,2.612),center(a,R,2.05),.019,.016,4)
   }
   if(level===2){
      k.rod(brown,center(0,0,.028),center(0,0,.716),.096,.088,6)
      k.box(wood,X,H+.746,Z,1.156,.065,1.156,.366)
      for(const a of [.366,PI+.366])k.box(wood,...center(a,.856,.435),.477,.064,.524,a)
   }
 }
 for(const [x,z] of [[-3174.91,-1347.829],[-3177.21,-1343.37],[-3170.01,-1328.62],
    [-3166.1,-1321.628],[-3162.018,-1322.571],[-3155.72,-1327.744],[-3155.918,-1336.761],
    [-3158.21,-1342.257],[-3163.778,-1344.014],[-3169.162,-1346.277]])
    roundTree(k,x,roof+.123,z,1.429+rng()*.422,rng)
}
export function paintWaterboat(k,g,labels,site,level){
 if(!site.waterboat)return
 const ring=outline(site.waterboat),F=project(ring)
 for(let i=0;i<ring.length;i++){
    const e=edge(k,ring[i],ring[(i+1)%ring.length],-1,labels)
    office(k,g,labels,e,i,level)
 }
 decks(k,g,ring,F,level)
 rooftop(k,g,level)
}
