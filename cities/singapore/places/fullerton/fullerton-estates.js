// One Fullerton. The long waterfront datum is measured directly between
// the two tangent points on the surveyed boundary. The two open crossings
// use the air-rights volume at the central vestibule and the OSM footway.
import {CityKit,hash,random,tau} from '../../streets/kit.js'
import {edge,legend,tile,ground,estatePaint,white,ceramic,stone,ash,glass,sky,navy,smoke,
 steel,black,lead,light,wood,brass,metal,zinc,bronze,sunlit,amber,roundTree} from './fullerton-kit.js'
import {paintWaterboat} from './fullerton-waterboat.js'
const {abs,sqrt,min,max,sin,cos,atan2,ceil,floor,hypot,PI}=Math
const x0=-3080.375,z0=-1256.625,len=hypot(-52.25,142.875),fx=-52.25/len,fz=142.875/len
const at=(s,v)=>[x0+fx*s+fz*v,z0+fz*s-fx*v]
const p=(s,h,v)=>[x0+fx*s+fz*v,ground+h,z0+fz*s-fx*v]
const along=(x,z)=>fx*(x-x0)+fz*(z-z0)
const east=(x,z)=>fz*(x-x0)-fx*(z-z0)
const yaw=atan2(fz,fx),flat=ground+.015
const main='One Fullerton',old='The Fullerton Waterboat House'
const outline=[
  [[-9.923,-15.96],[-8.703,-20.41],[-5.673,-24.26],[-.76,-25.79],[43.64,-25.79],[45.105,-4.248],
   [1.219,-4.248],[-3.26,-4.981],[-7.516,-8.06],[-9.34,-11.672]],
  [[65.916,-25.775],[86.442,-25.775],[86.442,-4.24],[65.919,-4.24]],
  [[92.323,-25.743],[148.619,-25.517],[153.172,-23.92],[156.037,-20.127],[156.961,-15.643],
   [156.246,-10.858],[153.788,-7.159],[150.103,-5.281],[146.389,-4.253],[92.323,-4.253]]
]
const vestibule=[45.116,65.927]
const arcades=[[45.105,65.917],[86.442,92.323]]
const bars=[
 [21.982,38.321,0,'BAY  BISTRO'],[68.881,82.786,1,'SINGAPORE  KITCHEN'],
 [95.333,109.164,2,'RIVER  GRILL'],[112.931,128.466,0,'海 湾 酒 家'],[133.785,148.121,3,'THE   TERRACE']
]
const cloth=[0x183933,0xa89777,0x9c3829,0x3c474b]
function obstruct(sg,ring,base,h,bot=0){
 sg.obstacle(ring.flat(),base,h,bot)
}
function profileAreas(sg,site){
 const excluded=new Set()
 sg.customBuildings??=new Set()
 for(let j=-6;j<=-5;j++)for(let i=-13;i<=-12;i++){
    const t=sg.tile(256*i+1,256*j+1)
    for(const f of t.buildings){
       const part=(f.flags&2)&&f.h===12&&f.x> -3150&&f.x< -3080&&f.z> -1278&&f.z< -1118
       if(f.name!==main&&f.name!==old&&!part)continue
       f.flags|=1;sg.customBuildings.add(f)
       if(f.name===old){site.waterboat=f;site.waterId=t.id;continue}
       if(f.name===main){site.one=f;site.oneId=t.id}
       excluded.add(f)
    }
 }
 if(!site.one)return
 // Remove the original parent collision once. Both lobes and the two
 // elevated connecting spans are inserted back with independent bases.
 for(let j=-21;j<=-17;j++)for(let i=-51;i<=-48;i++){
   const id=i+j*4096,q=sg.walls.get(id)
   if(q?.some(f=>excluded.has(f)))sg.walls.set(id,q.filter(f=>!excluded.has(f)))
 }
 for(const part of outline)obstruct(sg,part.map(([s,v])=>at(s,v)),2.036,11.921)
 for(const [a,b] of arcades){
   const ring=[at(a,-26.01),at(b,-26.01),at(b,-3.917),at(a,-3.917)]
   obstruct(sg,ring,2,12,a<50?8:4.879)
 }
}
export function prepareEstates(sg,site){
 profileAreas(sg,site)
 if(!site.one)return
 const raised=site.top
 site.top=(x,z,upTo)=>{
    const y=raised(x,z)
    if(y!=null)return y
    if(x> -3055||x< -3159||z< -1274||z> -1091)return
    const s=along(x,z),v=east(x,z)
    if(s> -4.81&&s<159.467&&v>=-27.91&&v<12.951+.006844*s)return flat
 }
 site.dining=[]
 site.lamps.push([-3170.12,4.976,-1321.875,.623],[-3152.066,4.951,-1332.106,.561],
    [-3177.418,4.638,-1333.831,.427],[-3180.027,4.915,-1346.218,.592])
 for(const v of [-5.497,-22.414])site.lamps.push([...p(55.067,7.614,v),1.038])
 const pole=(s,v,r,h)=>{
    const q=[]
    for(let j=0;j<8;j++)q.push(at(s+cos(j*tau/8)*r,v+sin(j*tau/8)*r))
    obstruct(sg,q,2.018,h)
 }
 for(const side of [-1,1]){
    for(const v of [-6.921,-22.791])pole(54.981+side*4.812,v,.401,8)
    for(const v of [-.023,-27.884])pole(55.127+side*(15.318/2-.127),v,.158,6.517)
 }
 for(let j=0;j<=22;j++){
    const s=.75+(148-.75)*j/22
    if(abs(s-89.3)<2.013||abs(s-55.55)<10.45)continue
    for(const v of [-.764,-27.473])pole(s,v,.193,4.724)
 }
 for(const s of [47.608,62.889])pole(s,-3.216,.547,2.46)
 for(const [a,b,style] of bars){
    const r={yaw,i:401,venue:'ONE FULLERTON',p:(u,v)=>p(u,.015,v)}
    const n=floor((b-a)/2.447)
    for(let j=0;j<n;j++){
       const s=a+(.5+j)*(b-a)/n
       sg.riverMarket?.seating(r,s,3.098,(j+style)%2===0)
       site.dining.push(s)
    }
    for(const s of [a+.151,b-.151]){
       const [x,y,z]=p(s,3.501,4.061)
       site.lamps.push([x,y,z,.476])
       obstruct(sg,[at(s-.09,3.992),at(s+.09,3.992),at(s+.09,4.163),at(s-.09,4.163)],2.044,3.731)
    }
 }
 for(let s=16;s<=149;s+=17.469){
    const [x,y,z]=p(s,4.229,8.245)
    site.lamps.push([x,y,z,.973])
    obstruct(sg,[at(s-.11,8.12),at(s+.11,8.12),at(s+.11,8.37),at(s-.11,8.37)],2.023,4.48)
 }
}
function stadium(n=16){
 // Asymmetric half ellipses at the two ends connect the long, slightly
 // splayed office glazing to the overhung rotunda next to the park.
 const q=[]
 for(let j=0;j<=n;j++){
    const a=PI*(j/n+.5)
    q.push([-.482+12.807*cos(a),-14.731+14.395*sin(a)])
 }
 for(let j=0;j<=n;j++){
    const a=PI*(j/n-.5)
    q.push([148.197+11.367*cos(a),-14.219+13.91*sin(a)])
 }
 return q
}
const roofHeight=(s,v)=>10.411+.465*sin(.05841*s+.55)+.466*cos(.0812*s-.197)+1.328*(1-((v+13.893)/16.315)**2)
function blade(k,g,level){
 const near=level===2,N=level?16:8
 const rim=stadium(N),center=-14.435
 const deck=(s,v)=>p(s,roofHeight(s,v),v)
 const body=[[-.482,-14.721],[148.197,-14.219]]
 for(let side=0;side<2;side++){
   const [S,Z]=body[side]
   for(let j=0;j<N;j++){
      const a=rim[side*(N+1)+j],b=rim[side*(N+1)+j+1]
      const A=[S+(a[0]-S)*1.142,Z+(a[1]-Z)*1.13],B=[S+(b[0]-S)*1.142,Z+(b[1]-Z)*1.13]
      const off=(P,h=0)=>p(P[0],h+roofHeight(...P),P[1])
      k.face(j%2?0xb4b7ac:0xbebeb2,deck(S,Z),deck(...A),deck(...B))
      k.face(zinc,off(A),off(B),off(B,-.366),off(A,-.366))
      k.face(ash,off(A,-.366),off(B,-.366),off(b,-.966),off(a,-.966))
      if(level)k.rod(lead,off(A,-.176),off(B,-.176),.073,.073,4)
      if(near){
         k.rod(metal,off(A,.013),deck(S,Z),.047,.047,4)
         k.rod(light,off(a,-.862),off(A,-.288),.121,.061,6)
         g.rod(amber,off(A,-.338),off(B,-.338),.023,.022,4)
      }
   }
 }
 // The ribs span both eave lines. A narrow clerestory illuminates the
 // arcade without requiring separate translucent meshes down its length.
 const n=level?52:15,Nv=level?12:4
 const point=(j,i,h=0)=>{
   const t=j/n,s=-.482+(148.197+.482)*t
   const eave=16.266+(15.718-16.266)*t
   const v=-14.721+t*.502+(2*i/Nv-1)*eave
   return p(s,h+roofHeight(s,v),v)
 }
 for(let j=0;j<n;j++){
   for(let i=0;i<Nv;i++){
     const inner=level&&abs(i+.5-Nv*.5)<1
     k.face(inner?glass:i%3===1?0xb5b6aa:0xc2c1b5,point(j,i),point(j+1,i),point(j+1,i+1),point(j,i+1))
     if(level){
       k.rod(zinc,point(j,i),point(j,i+1),.049,.049,4)
       if(i===5||i===7)k.rod(steel,point(j,i),point(j+1,i),.121,.121,4)
     }
   }
   for(const s of [0,Nv]){
      const a=h=>point(j,s,h),b=h=>point(j+1,s,h),I=s?s-1:1
      k.face(steel,a(0),b(0),b(-.333),a(-.333))
      k.face(lead,a(-.157),b(-.157),b(-.217),a(-.217))
      k.face(ash,a(-.334),b(-.334),point(j+1,I,-.973),point(j,I,-.973))
      if(near){
        g.rod(amber,a(-.388),b(-.388),.024,.024,4)
        k.rod(metal,a(-.288),point(j,I,-.893),.086,.134)
      }
   }
 }
}
function upper(k,g,level){
 const n=level?16:8,rim=stadium(n)
 for(let j=0;j<rim.length;j++){
    const A=rim[j],B=rim[(j+1)%rim.length]
    const d=hypot(B[0]-A[0],B[1]-A[1]),Q=ceil(d/(level?1.756:6.83))
    const s=(B[0]-A[0])/d,v=(B[1]-A[1])/d
    const pt=(a,h,w=0)=>p(A[0]+a*s+w*v,h,A[1]+a*v-w*s)
    const curve=(a,h=0,w=0)=>pt(a,h+roofHeight(A[0]+a*s,A[1]+a*v),w)
    const joints=Array.from({length:Q+1},(_,i)=>i*d/Q)
    if(d>120){
       for(const along of vestibule){
          const u=(along-A[0])/s
          const nearest=Math.round(Q*u/d)
          if(abs(joints[nearest]-u)<.41)joints[nearest]=u
          else joints.push(u)
       }
       joints.sort((a,b)=>a-b)
    }
    for(let i=0;i+1<joints.length;i++){
      const a=joints[i],b=joints[i+1]
      const S=A[0]+s*(a+b)*.5
      if(d>120&&S>vestibule[0]&&S<vestibule[1]){
         k.face(lead,pt(a,7.921),pt(b,7.921),pt(b,8.19),pt(a,8.19))
         k.face(glass,pt(a,8.18),pt(b,8.18),curve(b,-.396),curve(a,-.396))
         if(level){
            k.rod(metal,pt(a,8.052,.061),curve(a,-.396,.061),.074,.063,6)
            k.rod(zinc,curve(a,-.78,.078),curve(b,-.78,.078),.067,.067,4)
         }
         continue
      }
      // A continuous band in a subdued blue and champagne colour scheme.
      k.face(i%5===3?glass:sky,pt(a,5.468),pt(b,5.468),curve(b,-.396),curve(a,-.396))
      k.face(zinc,pt(a,4.695,.06),pt(b,4.695,.06),pt(b,5.478,.06),pt(a,5.478,.06))
      if(!level)continue
      k.face(lead,pt(a,4.763,.077),pt(b,4.763,.077),pt(b,4.863,.077),pt(a,4.863,.077))
      k.face(metal,pt(a,5.227,.086),pt(b,5.227,.086),pt(b,5.478,.086),pt(a,5.478,.086))
      k.rod(metal,pt(a,5.396,.061),curve(a,-.322,.061),.053,.047,5)
      k.rod(zinc,pt(a,7.422,.022),pt(b,7.422,.022),.036,.036,4)
      if(level===2){
        k.rod(zinc,curve(a,-.963,.053),curve(b,-.963,.053),.039,.039,4)
        k.rod(light,curve(a,-.431,.048),curve(b,-.431,.048),.051,.051,4)
        k.rod(lead,pt(a,5.638,.053),pt(b,5.638,.053),.034,.034,4)
      }
    }
 }
 const v=(s,side)=>-14.731+.512*((s+.482)/148.679)+side*(14.395-.485*((s+.482)/148.679))
 const [X,Y]=vestibule
 for(let side=0;side<2;side++){
   const s=vestibule[side]
   const q=rim.slice(side*(n+1),(side+1)*(n+1))
   q.push([s,v(s,side?1:-1)],[s,v(s,side?-1:1)])
   tile(k,q.map(q=>at(...q)),4.692,0xa3a18f,true)
   k.face(sky,p(s,4.692,v(s,-1)),p(s,4.692,v(s,1)),p(s,8.066,v(s,1)),p(s,8.066,v(s,-1)))
   if(level)for(let j=0;j<16;j++){
      const V=v(s,-1)+j*(v(s,1)-v(s,-1))/16
      k.rod(light,p(s,4.646,V),p(s,8.055,V),.069,.067,4)
   }
 }
 tile(k,[at(X,v(X,1)),at(Y,v(Y,1)),at(Y,v(Y,-1)),at(X,v(X,-1))],7.921,0xa79c8a,true)
}
function entrance(k,g,sign,s,span,side,height,level){
 const line=edge(k,at(s-span*.5,side),at(s+span*.5,side),side> -14?1:-1,sign)
 const x=span*.5
 const {p:P,box,panel,rod,label}=line
 box(lead,x,height,0,span+.389,.368,1.665)
 box(white,x,height+.171,.037,span+.466,.074,1.743)
 g.face(sunlit,P(.037,height-.121,.856),P(span-.037,height-.121,.856),
    P(span-.037,height-.064,.856),P(.037,height-.064,.856))
 for(const a of [.127,span-.127]){
    rod(steel,[a,-.078,.09],[a,height-.094,.09],.145,.122,9)
    rod(black,[a,-.074,.09],[a,.269,.09],.177,.161,8)
 }
 if(level===2){
    const C=.892
    box(black,x,height+.746,C,span*.831,1.181,.122)
    legend(k,g,line,'ONE FULLERTON',x,height+.741,abs(C)+.073,span*.751,.746,side> -14?1:-1)
    for(const h of [-.516,.499])box(bronze,x,height+.746+h,C+.068,span*.831,.021,.026)
    for(let i=-1;i<=1;i++)rod(zinc,[x+i*span*.317,height+.744,C-.021],[x+i*span*.317,height+.744,0],.036)
 }
}
const hall=color=>color===0?0x234549:color===1?0x72392e:color===2?0x3f4645:0x363b34
function windowLine(k,g,sign,A,B,level,index){
 const e=edge(k,at(...A),at(...B),1,sign),{p:P,box,panel,rod,label,d}=e
 const bays=ceil(d/2.028),span=d/bays
 const side=A[1]> -6&&B[1]> -6
 const long=d>12
 const seed=floor(hash(A[0],A[1],735)*983)
 const base=(A[0]<6&&B[0]<6)?1.017:.04
 const y=(base+3.974)*.5
 for(let j=0;j<bays;j++){
    const u=(j+.5)*span,curb=seed+j
    panel(curb%4?smoke:glass,u,y,0,span+.004,3.974-base)
    panel(curb%7===2?zinc:lead,u,4.35,0,span+.01,.789)
    if(!level)continue
    panel(steel,u-span*.5,y,.029,.079,3.998-base)
    panel(metal,u,base+.428,.037,span,.083)
    panel(steel,u,3.233,.055,span,.089)
    panel(zinc,u,3.899,.043,span,.173)
    if(level===2){
      panel(lead,u-span*.5+.037,y,.047,.037,3.937-base)
      if(j%3!==1)panel(0x94a793,u,base+1.198,.039,span-.128,.064)
      if(curb%3===1){
         panel(0x90857b,u,1.972,.054,.071,2.817)
         for(const a of [-.121,.121])rod(0xac9b68,[u+a,1.046+base,.128],[u+a,1.911+base,.128],.024)
      }
      if(curb%3===1){
         const v=u-span*.5
         box(steel,v,2.322,.156,.233,4.791,.248)
         box(lead,v,.312,.177,.265,.722,.313)
      }
    }
 }
 if(!level)return
 panel(stone,d*.5,base*.5-.199,.022,d,base+.412)
 if(long&&side){
    for(const [a,b,c,name] of bars){
       if(a<A[0]||a>B[0])continue
       const u=(a+b)*.5-A[0]
       box(hall(c),u,3.958,.164,b-a,.887,.242)
       label(name,u,3.974,.297,min(b-a-1,6.471),.726)
    }
 }
 if(!long&&index===0&&A[0]< -3&&B[0]< -3&&d>4&&A[1]< -10){
    box(0x25493d,d*.5,3.859,.17,d-.05,.745,.278)
    label(A[1]< -14?'THE   BAY':'PALM  BEACH',d*.5,3.859,.323,d-.623,.493)
 }
}
function shell(k,g,sign,level){
 for(let b=0;b<outline.length;b++){
   const a=outline[b]
   for(let j=0;j<a.length;j++){
     const A=a[j],B=a[(j+1)%a.length]
     windowLine(k,g,sign,B,A,level,b)
   }
 }
 // Columns support the curved first-floor balcony. Narrow eave lights
 // are independent of the structural faces and remain in shadowed areas.
 const M=22
 for(let i=0;i<=M;i++){
    const s=.75+(148-.75)*i/M
    if(abs(s-89.3)<2.013||abs(s-55.55)<10.45)continue
    for(const v of [-.764,-27.473]){
       const point=h=>p(s,h,v)
       k.rod(zinc,point(-.088),point(4.731),.187,.17,level===2?12:6)
       if(!level)continue
       k.rod(white,point(.009),point(.296),.217,.2)
       k.rod(lead,point(4.183),point(4.379),.224,.227)
       k.rod(steel,point(4.384),point(4.721),.212,.391,8)
       if(level===2){
          k.rod(0xb4bbb3,point(.457),point(1.096),.191,.19,9)
          g.rod(amber,point(4.377),point(4.399),.225,.225,9)
       }
    }
 }
 if(level){
   for(const [s,v] of [[-11.861,-16.144],[-8.944,-6.597],[-7.91,-24.201],[-3.64,-1.927],
     [152.31,-2.178],[157.344,-8.285],[157.623,-19.836],[150.419,-26.017]])
       k.rod(steel,p(s,.041,v),p(s,4.696,v),.194,.176,9)
   entrance(k,g,sign,55.127,15.318,-.023,6.593,level)
   entrance(k,g,sign,55.127,15.318,-27.884,6.593,level)
   for(const side of [-1,1]){
      const s=54.981+side*4.812
      for(const v of [-6.921,-22.791]){
          k.rod(steel,p(s,-.178,v),p(s,7.963,v),.391,.347,14)
          k.rod(lead,p(s,.017,v),p(s,.486,v),.451,.423,12)
          k.rod(zinc,p(s,7.319,v),p(s,7.946,v),.399,.621,12)
          if(level===2){
             g.rod(amber,p(s,7.253,v),p(s,7.312,v),.393,.396,12)
             for(const h of [.191,.412,.781,2.963,5.159,7.214])
                k.rod(light,p(s,h,v),p(s,h+.029,v),.412-h*.006,.412-h*.006,12)
          }
      }
      for(const v of [-6.921,-22.791]){
          const u=55.127+side*7.511,V=v> -14?-.023:-27.884
          k.rod(metal,p(u,6.448,V),p(s,7.429,v),.104,.121,6)
          k.rod(metal,p(u,6.449,V),p(u,7.921,V> -14?-1.64:-27.297),.093,.102,6)
      }
   }
   for(let v=-1.4;v> -28;v-=2.711){
       k.box(zinc,...p(55.482,7.829,v),20.767,.229,.256,yaw)
       if(level===2)for(const side of [-1,1]){
         const plug=54.856+side*2.712
         g.face(amber,p(plug-1.533,7.701,v-.042),p(plug+1.533,7.701,v-.042),
            p(plug+1.533,7.701,v+.042),p(plug-1.533,7.701,v+.042))
       }
   }
 }
}


function arcade(k,g,labels){
 const seat=(c,s,y,v,w,H,d)=>k.box(c,...p(s,y,v),w,H,d,yaw)
 // Etched glass wayfinding stands are set back from the public through-line.
 for(const side of [-1,1]){
    const s=side<0?47.608:62.889
    const e=edge(k,at(s-.714,-3.216),at(s+.714,-3.216),1,labels)
    e.box(lead,.714,.092,0,1.628,.124,.604)
    e.box(zinc,.714,1.316,0,1.383,2.348,.244)
    e.box(0x253235,.714,1.318,0,1.354,2.307,.266)
    for(const s of [-1,1]){
       const placard=(word,h,style=4,w=1.054,H=.205)=>{
          const a=.714+w*s*.5,b=.714-w*s*.5,v=s*.144
          labels.label(word,style,e.p(a,h-H*.5,v),e.p(b,h-H*.5,v),e.p(b,h+H*.5,v),e.p(a,h+H*.5,v))
       }
       placard('ONE  FULLERTON',2.237,4,1.141,.274)
       placard('MARINA  BAY',1.856,2,1.154,.281)
       placard('Merlion Park',1.484)
       placard('Clifford  Pier',1.197)
       placard('Raffles Place MRT',.909)
       placard('Fullerton Road',.622)
       g.face(amber,e.p(.129,2.01,.143*s),e.p(1.299,2.01,.143*s),
          e.p(1.299,2.037,.143*s),e.p(.129,2.037,.143*s))
    }
 }
 const rng=random(8518)
 for(const side of [-1,1]){
    const s=55.128+side*7.191
    for(const v of [-8.323,-18.372]){
       seat(0x343434,s,.314,v,1.112,.623,4.418)
       seat(zinc,s,.611,v,1.13,.032,4.422)
       seat(0x453f37,s,.638,v,1.052,.016,4.332)
       for(let j=0;j<9;j++){
          const [x,z]=at(s+.44*(rng()-.5),v+1.98-.501*j)
          roundTree(k,x,.583,z,1.062+rng()*.391,rng)
       }
    }
 }
 // Stone joints and the contrasting brass frame of the entrance mat.
 for(const v of [-.157,-27.254]){
    for(const d of [-.732,.732])seat(0x6b6656,55.348,.028,v+d,10.61,.012,.03)
    seat(0x676963,55.348,.027,v,10.56,.013,1.411)
    for(let j=-6;j<=6;j++)seat(0x535650,55.348,.038,v+j*.101,10.554,.008,.043)
 }
}

// Sheltered open-air dining, independently accessible from the main walk.
// The seating coordinates are set once in prepareEstates for NPCs and E.
function patio(k,g,sign,level){
 const shade=(c,s,h,v,w,H,D)=>k.box(c,...p(s,h,v),w,H,D,yaw)
 const plank=(c,a,b,v,V,h,H=h)=>k.face(c,p(a,h,v),p(b,h,v),p(b,H,V),p(a,H,V))
 const name=(word,s,v,h,w,H,kind=4)=>sign.label(word,kind,p(s+w*.5,h-H*.5,v),p(s-w*.5,h-H*.5,v),
    p(s-w*.5,h+H*.5,v),p(s+w*.5,h+H*.5,v))
 // An exposed promenade in parallel to the OSM pedestrian way. The
 // outer polished coping belongs to the seawall built in sg-street-quays.
 for(let j=0;j<51;j++){
   const a=-4.789+j*3.221,b=a+3.221
   const lo=a<0?p(a,.015,-23.119):p(a,.015,-27.885)
   const hi=a<0?p(b,.015,-23.119):p(b,.015,-27.885)
   k.face(j%4===1?0xb2aea2:0xbcb6a8,lo,hi,p(b,.015,12.951+.006844*b),p(a,.015,12.951+.006844*a))
   if(!level)continue
   plank(0x908f87,a,a+.029,0,12.951+.006844*a,.017)
   for(const v of [6.743,9.293])plank(0x767976,a,b,v,v+.161,.018)
 }
 for(const [a,b,style,text] of bars){
   const w=b-a,mid=(a+b)*.5
   const clothColor=cloth[style]
   plank(0xbb9373,a,b,1.677,4.969,.033)
   if(level===2)for(let j=0;j<21;j++){
      const v=1.677+j*.156
      plank(0x685c4e,a,b,v,v+.006,.034)
   }
   const n=ceil(w/1.867)
   for(let i=0;i<n;i++){
      const u=a+w*i/n,V=a+w*(i+1)/n
      const color=i%3===1&&style===1?0xb2a58e:clothColor
      plank(color,u,V,-.927,4.221,3.891,3.298)
      plank(color,u,V,4.221,4.221,3.298,3.048)
      if(level){
         plank(0xceba97,u,V,4.229,4.229,3.106,3.079)
         k.rod(lead,p(u,3.774,-.863),p(u,3.183,4.194),.054,.046,4)
      }
   }
   if(level===2)name(text,mid,4.239,3.198,min(w-.884,text.length*.187),.198)
   shade(zinc,mid,3.192,4.064,w,.129,.123)
   for(const u of [a+.151,b-.151]){
      k.rod(lead,p(u,-.021,4.05),p(u,3.347,4.05),.065,.067,6)
      if(!level)continue
      k.rod(black,p(u,2.466,4.047),p(u,3.321,2.892),.038,.037)
      k.rod(zinc,p(u,3.132,4.077),p(u,3.697,-.616),.081,.06)
   }
   if(!level)continue
   // Short planter boxes on either side leave an opening facing the bay.
   const rng=random(floor(a*3583))
   for(const s of [-1,1]){
      const u=mid+s*w*.333
      shade(0x433e34,u,.34,4.839,w*.307,.638,.421)
      shade(wood,u,.713,4.839,w*.312,.112,.471)
      shade(0x273a1d,u,.822,4.839,w*.307,.218,.397)
      if(level===2){
        for(let r=0;r<16;r++){
           const h=.973+.182*rng(),X=u+w*.313*(rng()-.5),v=4.738+.19*rng()
           const col=rng()>.493?0x588243:0x395d2e
           k.face(col,p(X-.168,.792,v),p(X+.151,.794,v+.035),p(X+.123,h,v+.093),p(X-.129,h+.036,v))
           if(r%3===1)k.face(0xb04d7e,p(X-.06,h-.073,v+.028),p(X+.121,h-.086,v+.034),p(X,h+.041,v+.078))
        }
      }
   }
   if(level===2){
      for(let i=0;i<n;i++){
         const s=a+(i+.5)*w/n
         k.rod(0x383626,p(s,3.418,1.539),p(s,3.096,1.539),.015,.017,5)
         k.rod(0x813f27,p(s,2.969,1.539),p(s,3.113,1.539),.229,.088,9)
         g.rod(amber,p(s,2.931,1.539),p(s,2.97,1.539),.139,.198,8)
      }
   }
 }
 if(level)for(let s=16;s<=149;s+=17.469){
    const P=h=>p(s,h,8.245)
    k.rod(steel,P(-.039),P(4.017),.109,.078,8)
    k.rod(lead,P(.036),P(.381),.175,.147,7)
    k.rod(zinc,P(3.771),P(4.022),.102,.173,8)
    g.rod(amber,P(4.011),P(4.426),.151,.153,8)
    k.rod(lead,P(4.419),P(4.511),.175,.114,9)
    if(level===2){
      const rng=random(floor(s*643))
      const [x,z]=at(s+1.12,8.216)
      roundTree(k,x,.028,z,1.271,rng)
    }
 }
 if(level===2){
    for(let s of [8.47,44.62,66.817,104.726,131.236]){
       const [x,z]=at(s,1.288)
       roundTree(k,x,.028,z,1.446,random(floor(s*1451)))
    }
 }
}
export function estateTile(root,sg,tile,level,labels){
 const site=sg.fullerton
 if(!site||tile.id!==site.oneId&&tile.id!==site.waterId)return
 const k=new CityKit(),g=new CityKit(),one=tile.id===site.oneId
 if(one){
    blade(k,g,level);upper(k,g,level);shell(k,g,labels,level);patio(k,g,labels,level)
    if(level===2)arcade(k,g,labels)
 }else paintWaterboat(k,g,labels,site,level)
 k.put(root,one?'One Fullerton • waterfront promenade':'The Fullerton Waterboat House',level===2,estatePaint(sg))
 if(g.p.length)site.shine(g,root,sg)
}

