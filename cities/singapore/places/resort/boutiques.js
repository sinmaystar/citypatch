// L1 and L2 link retail. Re-use the measured fascia, window, transom,
// opening, display counters and shelves from jewel_market.py. These
// are curated stock displays, not an assertion about today's tenants.
import * as T from 'three'
import {Fittings} from './handwork.js'
const {PI,abs,round,min,max,sin,cos,floor}=Math
const tau=PI*2
const title=['TRAVEL','WATCHES','SKINCARE','CHOCOLATE','LUGGAGE','COFFEE','BOOKS','LEATHER','APPAREL','TEA HOUSE']
const work=[0x72513e,0x1e3e4b,0x3c7167,0x662c2b,0x51352b,0x344438,0x734935,0x774230,0x394760,0x185849]
const chalk=0xebdfcd,milk=0xeee7dd,amber=0xe7b072,copper=0xb37238,bronze=0xc2945f
const olive=0x49573b,plum=0x8f3c4e,jet=0x1d2325,ash=0x9d7555
const lead=0x5c5d5e,steel=0xbec1bc,ebony=0x392c27,opal=0xd5dbc6,green=0x275454
const cream=0xf5deac,wood=0x694029,tan=0xc3a37c,shade=0x342723,ink=0x272423
const paper=[milk,cream,0x9c4337,0x5b8490,0x626548,0xc88f4b,0xf0c7a7,0x36665e,0xaca8a2,0xe8b975,0x6e4136,0x37455b]
const val=n=>{let a=sin(n*576.329+87.69)*18417.291;return a-floor(a)}
const pick=(q,i)=>q[floor(val(160+i)*q.length)]
const depths=4.52109313,hallDepth=4.52871557
const coat=38,metal=39
const colour=hex=>new T.Color(hex).multiplyScalar(.472).getHex()
const info=[]
for(const side of [-1,1])for(let n=0;n<7;n++){
 const index=n%4
 const x=side*(48.573+index*8.211),z=n<4?12.716:21.896
 const a=n<4?PI:0
 const cafe=(n<4?12+index+side:15+index+side)%2===1
 const glass=cafe?.424:.827
 info.push({x,z,a,cafe,glass,n,side,title:title[n],level:10.1,depth:depths})
}
const arrival=[]
for(const side of [-1,1])for(const [i,z] of [-39.166,-31.48,-23.792,-16.107].entries()){
 const n=(side<0?[5,8,9,0]:[6,7,2,3])[i]
 arrival.push({x:22.36*side,z,a:-side*PI*.5,cafe:i%2===1,glass:i%2?.424:.827,
   n,side,title:title[n],level:4.18,depth:hallDepth})
}
export const boutiqueStaff=[]
const reglazed=new WeakMap()
function removeSamples(root){
 const name='Stores / placards and pull handles'
 const m=root.children.find(c=>c.name===name)
 if(!m)return
 const g=m.geometry
 if(reglazed.has(g)){m.geometry=reglazed.get(g);return}
 // The generic cases in the architectural comparison are individual
 // 3D objects. Replace their triangles only, keeping all fitted joinery.
 // No change to the source polygon set used by the island export.
 const a=g.attributes.position.array,k=g.index.array,kept=[]
 let removed=0
 for(let j=0;j<k.length;j+=3){
    const i=3*k[j],l=3*k[j+1],o=3*k[j+2]
    const Y=(a[i+1]+a[l+1]+a[o+1])/3
    const low=Y<9.96,h=Y-(low?4.18:10.1)
    if(h>.566&&h<1.865){
       const x=(a[i]+a[l]+a[o])/3,z=(a[i+2]+a[l+2]+a[o+2])/3
       const north=z<17.3
       const d=low?abs(x)-22.36:north?12.716-z:z-21.896
       const index=low?round((z+39.166)/7.686):round((abs(x)-48.573)/8.211)
       if(d>.8&&d<4.245&&index>=0&&index<=(low||north?3:2)){
          const b=low?arrival[(x<0?0:4)+index]:info[(x<0?0:7)+(north?0:4)+index]
          const u=low?(z-b.z)*(x<0?1:-1):(x-b.x)*(north?-1:1)
          const h0=.816+.181*(u<0?-1:1)
          const front=abs(u)>1.51&&abs(u)<3.66&&h>h0+.031&&h<h0+.719&&abs(d-.947-b.glass)<.213
          const rear=!b.cafe&&abs(u)<3.279&&abs(d-(b.depth-.502))<.139
          if(front||rear){removed++;continue}
       }
    }
    kept.push(k[j],k[j+1],k[j+2])
 }
 const next=new T.BufferGeometry()
 next.name=g.name
 for(const [n,attribute] of Object.entries(g.attributes))next.setAttribute(n,attribute)
 next.setIndex(kept)
 next.boundingBox=g.boundingBox;next.boundingSphere=g.boundingSphere
 next.userData.replaced=removed
 reglazed.set(g,next)
 m.geometry=next
}
function circle(f,col,x,h,z,r,k=coat,n=18){
 for(let j=0;j<n;j++){
   const p=a=>[x+r*cos(a*tau/n),h+r*sin(a*tau/n),z]
   f.q(k,col,[x,h,z],p(j+1),p(j))
 }
}
function ring(f,col,x,h,z,R,r,k=metal,n=18){
 const p=(a,b)=>[x+b*cos(a*tau/n),h+b*sin(a*tau/n),z]
 for(let j=0;j<n;j++)f.q(k,col,p(j,R),p(j,r),p(j+1,r),p(j+1,R))
}
function tag(f,col,x,y,z,w,h){
 f.box(col,x,y,z,w,h,.017,coat,0,1)
 f.box(colour(col),x,y+.223*h,z-.011,w*.68,.042*h,.007,coat,0,1)
 f.box(colour(col),x,y-.148*h,z-.011,w*.42,.063*h,.007,coat,0,1)
}
function stripe(f,col,x,h,z,w=.103){
 f.box(col,x,h,z,w,.016,.012,coat,0,1)
}
// The paper is recessed between both boards. Printed sheets are
// grouped for the spines, individual illustrated front covers face out.
function book(f,x,y,z,i,h=.343,w=.228){
 const b=pick(paper,i+37),bind=colour(b)
 f.box(cream,x,y+h*.5,z,w-.012,h-.026,.059,coat)
 f.box(b,x,y+h*.5,z-.033,w,h,.021,coat)
 f.box(bind,x-w*.47,y+h*.5,z,.024,h,.083,coat)
 f.box(bind,x,y+h*.5,z+.041,w,.999*h,.018)
 const a=z-.047
 if(i%3===0){
    circle(f,0xf2c67b,x-w*.12,y+h*.613,a,.25*w,coat,13)
    for(let j=0;j<5;j++){
       const d=(j-2)*w*.174,h0=(.17+.213*val(i+j))*h
       f.box(j%2?bind:green,x+d,y+.059+h0*.5,a-.007,w*.145,h0,.008,coat,0,1)
    }
 }else{
    f.q(coat,bind,[x-w*.442,y+.213*h,a],[x+w*.312,y+.166*h,a],[x+.218*w,y+.697*h,a])
    f.q(coat,olive,[x-.274*w,y+.132*h,a-.007],[x+.442*w,y+.207*h,a-.007],[x-.019*w,y+.588*h,a-.007])
    circle(f,cream,x-.187*w,y+.582*h,a-.013,.127*w,coat,9)
 }
 stripe(f,milk,x,y+.844*h,a-.014,.761*w)
 stripe(f,cream,x,y+.756*h,a-.014,.53*w)
 stripe(f,bind,x,y+.087*h,a-.014,.64*w)
}
function books(f,x,y,z,i){
 for(let j=0;j<6;j++){
    let u=x-.804+j*.319
    const h=.333+val(i+j)*.128
    const b=pick(paper,i+j)
    f.box(colour(b),u,y+.198,z,.262,.386,.033,14)
    book(f,u,y+.081,z-.067,i+j,h)
    if(j%2){
       for(let k=0;k<2;k++){
          let a=y+k*.051
          f.box(cream,u,a+.023,z-.245,.274,.044,.187)
          f.box(pick(paper,i+j+k),u,a+.052,z-.245,.291,.012,.189,coat)
       }
    }
 }
}
function bottle(f,x,y,z,i,h,style){
 const body=pick([0xf1d9bd,0x949780,0xc09378,0xc97865,0x396461,0xeebc9c,0xe9e3db,0xbd7850],i)
 const r=style===1?.058:style===2?.034:.044
 const cap=style===1?milk:style===2?jet:bronze
 f.post(body,x,y,z,y+h*.71,r,coat,8)
 f.post(body,x,y+h*.71,z,y+h*.817,r,metal,8,style===1?r:r*.54)
 f.post(cap,x,y+h*.817,z,y+h,r*.68,metal,8)
 if(!style)f.box(amber,x+.018,y+h,z,.083,.023,.024,metal)
 f.box(cream,x,y+h*.42,z-r*.984,r*1.262,h*.29,.006,coat,0,1)
 stripe(f,body,x,y+h*.435,z-r-.005,r*.817)
}
function beauty(f,x,y,z,i){
 for(let k=0;k<3;k++){
   let u=x+(k-1)*.661
   f.box([opal,0xd5b291,0xe5d6bc][k],u,y+.063+.098*k,z+.039,.584,.125+.196*k,.427,coat)
   const top=y+.125+.196*k
   for(let j=0;j<4;j++){
     const p=u+(j-1.5)*.135
     const h=.244+.087*(k%2)+val(i+k+j)*.037
     f.box([0xc68e73,0xbabb9c,0xe7bd9d][k],p,top+h*.62,z+.134,.123,h*1.228,.094,coat)
     stripe(f,cream,p,top+h*.94,z+.079,.082)
     bottle(f,p,top,z-.047,i+k,h,k)
   }
   tag(f,milk,u,top-.082,z-.188,.227,.091)
 }
}
function dial(f,x,y,z,r,brand){
 const dark=brand%2
 circle(f,jet,x,y,z,r*1.08,coat)
 ring(f,dark?steel:amber,x,y,z-.007,r*1.063,r*.854)
 circle(f,dark?milk:0x162b3a,x,y,z-.008,r*.87)
 const ink=dark?ebony:cream
 for(let j=0;j<12;j++){
   const u=tau*j/12
   f.rod(ink,[x+sin(u)*r*.753,y+cos(u)*r*.753,z-.013],
      [x+sin(u)*r*.599,y+cos(u)*r*.599,z-.013],r*.028,coat,4)
 }
 for(const [a,q] of [[-.957,.523],[.928,.732]]){
    f.rod(ink,[x,y,z-.017],[x+sin(a)*r*q,y+cos(a)*r*q,z-.017],r*.045,coat,5)
 }
 circle(f,copper,x,y,z-.021,r*.093,metal,8)
}
function timepieces(f,x,y,z,i){
 for(let j=0;j<5;j++){
   const u=x+(j-2)*.369,h=.114+.096*(2-abs(2-j))
   f.box(j%2?0x243847:chalk,u,y+h*.5,z,.302,h,.297,coat)
   f.box(bronze,u,y+h+.014,z,.303,.039,.298,metal)
   f.box(j%2?ebony:ink,u,y+h+.185,z,.188,.307,.112)
   f.box([copper,tan,jet,plum,steel][j],u,y+h+.209,z-.069,.072,.251,.023,metal)
   dial(f,u,y+h+.224,z-.083,.083,i+j)
 }
}
function gift(f,x,y,z,w,h,d,i){
 const c=[0x466257,0x812d29,0xc66b35,0x533123,0xe8ce98,0x98554a][i%6]
 const lace=i%3?0xdcb982:0x842835
 f.box(c,x,y+h*.5,z,w,h,d,coat)
 f.box(colour(c),x,y+h*.768,z,w+.01,.026,d+.01,coat)
 f.box(lace,x-w*.211,y+h*.506,z,w*.117,h+.011,d+.019,metal)
 f.box(lace,x,y+h+.016,z,w+.006,.016,d*.134,metal)
 for(let j of [-1,1]){
    const u=x-w*.211
    f.rod(lace,[u,y+h+.012,z],[u+w*.129*j,y+h+.051,z],.017,metal,5)
 }
}
function chocolate(f,x,y,z,i){
 for(let j=0;j<5;j++){
   for(let k=0;k<[2,3,2,2,1][j];k++){
     gift(f,x+(j-2)*.389,y+.193*k,z+.131,.337,.155,.249,i+j+k)
   }
 }
 f.box(copper,x,y+.043,z-.165,1.995,.082,.281,metal)
 f.box(ink,x,y+.082,z-.165,1.938,.037,.243)
 for(let j=0;j<15;j++)for(let k of [-1,1]){
    const b=pick([0x572b1b,0xc27c44,0xd5a06e,0xe8cdaa,0x432117],i+j+k)
    let u=x+(j-7)*.124,v=z-.165+.054*k
    f.post(b,u,y+.099,v,y+.172,.048,coat,6,.042)
    if((j+k)%4===0)f.box(plum,u,y+.176,v,.034,.018,.032)
 }
 for(const k of [-1,1])f.box(bronze,x+k*1.018,y+.432,z,.042,.863,.534,metal)
 f.box(steel,x,y+.871,z,2.081,.037,.545,metal)
 f.box(cream,x,y+.854,z,1.906,.023,.116,7)
 f.q(9,0xaebdc2,[x-1.002,y+.088,z-.282],[x-1.002,y+.833,z-.282],[x+1.002,y+.833,z-.282],[x+1.002,y+.088,z-.282])
}
function trunk(f,x,y,z,i,w,h,d,up){
 const body=pick([0x7b3436,0x35465e,0x266860,0xa56838,0xb68f67,0xcaccc2,0x373740],i)
 const band=i%2?bronze:steel
 for(let s of [-1,1]){
   for(let k of [-1,1]){
     f.box(jet,x+s*.357*w,y+.031,z+k*.328*d,.053,.065,.054)
   }
   f.box(body,x,y+.067+h*.5,z+s*d*.26,w,h,d*.474,metal)
   f.box(band,x+s*w*.13,y+.082+h+up*.5,z+.051,.019,up,.022,metal)
 }
 for(let j=-3;j<=3;j++){
    f.box(body,x+j*w*.12,y+.071+h*.498,z-.509*d,.032,h*.784,.019,coat)
 }
 f.box(jet,x,y+.07+h*.55,z,w-.026,h*.912,d*.123)
 f.box(ink,x,y+.079+h+up,z+.051,w*.321,.033,.041)
 f.box(cream,x,y+h*.893,z-.518*d,.083,.054,.011,metal)
 f.box(band,x,y+.036+h,z,w*.205,.022,.108,metal)
}
function luggage(f,x,y,z,i){
 for(let j of [-1,0,1]){
    const h=.711+.123*j
    trunk(f,x+.629*j,y,z+.11*abs(j),i+1+j,.527+.044*j,h,.368,.283-.094*j)
 }
}
function travel(f,x,y,z,i){
 const flip=i%2?-1:1
 trunk(f,x+.56*flip,y,z+.069,i,.514,.739,.373,.148)
 for(let j=0;j<4;j++){
   f.box(paper[(j+i)%paper.length],x-.539*flip,y+.04+j*.087,z+.031,.467,.072,.347,coat,.016*(j-2))
 }
 f.box(ash,x-.204*flip,y+.291,z+.082,.124,.579,.178)
 book(f,x-.105*flip,y+.082,z-.15,i,.486,.322)
 f.post(lead,x-.91*flip,y,z+.084,y+.337,.062,metal)
 f.post(plum,x-.91*flip,y+.337,z+.084,y+.367,.049,coat)
}
function mug(f,x,y,z,i){
 const c=i%3===2?0x354f45:cream
 f.post(c,x,y,z,y+.177,.057,coat,8,.079)
 f.post(0x8c7353,x,y+.054,z,y+.121,.068,coat,8,.075)
 f.post(i%3?jet:copper,x,y+.172,z,y+.195,.083,metal,8,.078)
}
function coffee(f,x,y,z,i){
 if(x<0){
   f.box(ebony,x,y+.201,z,.946,.404,.486,coat)
   f.box(steel,x,y+.429,z,.949,.063,.484,metal)
   f.box(work[5],x,y+.627,z,.86,.353,.415,metal)
   for(let d of [-1,1]){
      f.post(ink,x+.261*d,y+.783,z,y+.924,.084,coat)
      f.post(wood,x+.261*d,y+.924,z,y+1.144,.174,metal,8,.183)
      f.box(steel,x+.261*d,y+.368,z-.212,.141,.117,.225,metal)
      f.box(ebony,x+.261*d,y+.299,z-.369,.061,.046,.248)
   }
   for(let j=0;j<3;j++)mug(f,x-.198+j*.198,y+.481,z-.241,i+j)
   for(let k of [-1,1])for(let m=0;m<3;m++)mug(f,x+.688*k,y,z+.201*(m-1),i)
 }else{
   for(let k=0;k<3;k++){
      const h=.025+.242*k
      f.box(wood,x,y+h,z,1.932,.051,.575,14)
      for(let j=0;j<6;j++){
         const u=x+(j-2.5)*.299
         const tone=pick([amber,0xc36637,0x9a4d25,0xe59e55],j+k)
         f.post(tone,u,y+h+.021,z,y+h+.118,.125,coat,8,.107)
         f.post(k===1?milk:wood,u,y+h+.119,z,y+h+.157,.103,coat,8,.077)
         if(k===1)f.box(0x9d2f32,u,y+h+.161,z,.066,.034,.069)
      }
      f.box(cream,x,y+h-.022,z-.231,1.886,.024,.039,7)
   }
   for(const q of [-1,1])f.box(bronze,x+.975*q,y+.431,z,.033,.873,.556,metal)
   f.box(steel,x,y+.864,z,1.996,.064,.573,metal)
   f.q(9,0xbfc7c8,[x-.944,y+.044,z-.278],[x-.944,y+.822,z-.278],[x+.944,y+.822,z-.278],[x+.944,y+.044,z-.278])
 }
}
const display=[travel,timepieces,beauty,chocolate,luggage,coffee,books,leather,apparel,tea]

// Rear shelves and the deep register are visible through the real glass
// doors. Keep the aisle between the display block and the till open.
const collection=['DEPARTURES','AUTOMATIC','BOTANICALS','SINGLE ORIGIN','CABIN  •  20″','THE ROASTERY','SINGAPORE','ATELIER','THE EDIT','TEA HOUSE']
const copy=['EXPLORE THE REGION','STEEL   /   LEATHER','NEROLI & CEDAR','70% DARK CACAO','CHECKED & CARRY-ON','ESPRESSO  •  KOPI','ART   •   NATURE','SMALL LEATHER GOODS','LINEN   •   COTTON','OOLONG   •   JASMINE']
function wallUnits(f,b,i){
 const {n,cafe,depth}=b,back=depth-.328
 if(!cafe){
   for(let k=0;k<4;k++){
      const y=.607+k*.632
      for(let j=-9;j<=9;j++){
        const p=j*.364,v=i+k*7+j+14
        const c=pick(n===1?[0x273954,ebony,bronze]:n===5?[green,tan,wood]:n===3?[plum,wood,cream,copper]:paper,v)
        const h=.246+val(v+33)*.303
        if(n===6){
          for(let s=0;s<3;s++){
            const tone=pick(paper,v*12+s)
            const height=.327+val(v*5+s)*.213
            const u=p+.116*(s-1)
            f.box(tone,u,y+height*.5,back-.051,.105,height,.243,coat)
            stripe(f,cream,u,y+height*.293,back-.184,.063)
          }
        }else if(n===3){
          f.box(c,p,y+h*.5,back-.056,.301,h,.224,coat)
          f.box(amber,p+.069,y+h*.5,back-.176,.031,h,.018,metal)
          stripe(f,amber,p,y+.153,back-.191,.296)
        }else{
          f.box(c,p,y+h*.5,back-.056,.277,h,.233,coat)
          tag(f,n===1?amber:milk,p,y+h*.589,back-.182,.149,.092)
        }
      }
   }
 }
 const col=work[n]
 const ds=depth-(cafe?.608:.587)
 if(n===1){
    f.box(0x16222a,0,2.014,ds,1.728,1.77,.138)
    dial(f,0,2.143,ds-.121,.567,6)
    f.label(collection[n],0,1.357,ds-.102,1.27,.153,'serif')
 }
 if(n===5){
    const names=['FILTER','WHITE','COLD BREW']
    for(let j=-1;j<2;j++){
       const u=j*2.187
       f.box(0x1a2b26,u,2.554,ds,1.942,1.368,.072,coat)
       f.label(names[j+1],u,2.919,ds-.061,1.643,.172,'dining')
       for(let k=0;k<4;k++){
          stripe(f,opal,u-.302,2.636-k*.172,ds-.059,1.093-.111*val(i+j+k))
          stripe(f,amber,u+.638,2.636-k*.172,ds-.059,.24)
       }
    }
    for(let j=-5;j<=5;j++){
       const z=cafe?back-.604:ds-.14,h=cafe?1.24:.626
       f.box(milk,.373*j,h+.135,z,.315,.267,.221,coat)
       f.post(pick([bronze,wood,ash],j+i),.373*j,h+.269,z,h+.437,.136,metal,7)
    }
 }
 if(cafe&&n!==5){
    for(let side of [-1,1]){
       const x=1.748*side
       for(let k=0;k<2;k++)for(let j=0;j<5;j++){
          const u=x+.29*(j-2),h=1.235+.292*k
          f.box(pick([col,ash,cream,tan],i+j+k),u,h+.132,back-.55,.241,.261,.238,coat)
          stripe(f,milk,u,h+.131,back-.677,.18)
       }
       f.box(wood,x,1.827,back-.551,1.613,.032,.284,14)
       f.box(cream,x,1.814,back-.652,1.531,.029,.035,7)
    }
 }
 if(n!==1&&n!==5){
    f.box(bronze,0,2.531,ds-.063,2.926,1.35,.121,metal)
    f.box(col,0,2.531,ds-.139,2.812,1.243,.054,coat)
    f.label(collection[n],0,2.676,ds-.186,2.61,.235,'serif')
    f.label(copy[n],0,2.341,ds-.186,2.466,.149,'dining')
    stripe(f,amber,0,2.491,ds-.189,1.535)
 }
 for(let s of [-1,1]){
    const z=back-.741
    f.post(bronze,2.488*s,2.676,z,3.61,.019,metal,6)
    f.post(col,2.488*s,2.528,z,2.812,.28,metal,7,.116)
    f.post(cream,2.488*s,2.515,z,2.529,.245,7,8)
 }
 f.box(chalk,0,3.406,back-.472,6.89,.051,.186,7)
}
function till(f,shop){
 const {x,z,n,cafe,a}=shop
 const depth=cafe?1.698:2.487
 const c=work[n]
 const side=n%3===0?-1:1
 const u=.411*side
 f.box(colour(c),u,.112,depth,1.917,.224,.546)
 f.box(c,u,.562,depth,2.023,.873,.661,14)
 f.box(amber,u,.963,depth-.336,1.981,.043,.026,7)
 f.box(chalk,u,1.042,depth,2.14,.106,.749,coat)
 for(let j=-6;j<=6;j++){
    f.box(colour(c),u+.153*j,.571,depth-.341,.026,.691,.029,14)
 }
 const pos=u-.523*side
 f.post(mid,pos,1.092,depth,1.273,.038,metal,6)
 f.box(jet,pos,1.41,depth,.511,.324,.069,metal)
 f.box(green,pos,1.411,depth-.042,.472,.282,.026,coat)
 f.label('JEWEL',pos,1.416,depth-.07,.409,.092)
 f.box(ebony,pos+.55*side,1.146,depth-.212,.238,.106,.156)
 f.box(steel,pos+.546*side,1.204,depth-.19,.188,.014,.113)
 f.box(moss,pos+.546*side,1.205,depth-.213,.116,.017,.036)
}
// Each pair of link bridges has a different combination of staffed and
// self-service windows. A visitor can look in but the glazing stays shut.
for(const b of [...info,...arrival]){
 const {x,z,n,side,a,cafe}=b
 if((n+side)%4===0&&n!==5)continue
 const p=n%3===0?-1:1,u=.477*p,v=(cafe?1.698:2.487)+.757
 boutiqueStaff.push({kind:'vendor',u:x+u*cos(a)-v*sin(a),v:z+u*sin(a)+v*cos(a),
    y:b.level,a,store:true,fitted:(n+side)%3!==0,swatch:work[n]})
}
const mid=0x66625c,moss=0x387961
function fitted(f,b){
 const {n,x,z,a,glass,side,level}=b
 const i=103+n*13+side*11+(level<5?73:0)
 f.frame(x,level,z,a)
 wallUnits(f,b,i)
 till(f,b)
 const door=glass*2,w=level<5?1.259:1.349
 // The two leaves meet at a narrow, transparent gasket. Attach both
 // pull handles to the glass. A worn bronze threshold and the top track
 // return to the jambs instead of ending in mid-air.
 f.box(lead,0,.046,door,w*2,.058,.14,metal)
 f.box(steel,0,.068,door-.068,w*2,.046,.067,metal)
 f.box(lead,0,3.611,door,w*2,.082,.194,metal)
 f.box(bronze,0,3.548,door-.062,w*2,.046,.061,metal)
 f.box(lead,0,1.797,door,.019,3.456,.025,metal)
 f.box(steel,.004,1.797,door-.021,.007,3.456,.024,metal)
 for(const s of [-1,1]){
    for(const y of [.998,1.591]){
       f.rod(lead,[s*.116,y,door-.104],[s*.116,y,door+.038],.023,metal)
       f.box(steel,s*.116,y,door-.008,.069,.069,.024,metal)
    }
    f.box(steel,s*(w-.066),.121,door,.133,.092,.114,metal)
    f.box(steel,s*(w-.082),3.448,door,.155,.116,.116,metal)
 }
 for(const s of [-1,1]){
   const u=s*(level<5?2.484695:2.65923),h=.848+.181*s
   const base=glass+.932
   // Raised stage, gilded edge, vertical backing vanes and individual
   // spot heads. Lamps are real geometry attached to the ceiling.
   f.box(colour(work[n]),u,h+.015,base,2.174,.033,.699,coat)
   f.box(bronze,u,h+.011,base-.356,2.171,.025,.011,metal)
   f.box(cream,u,h-.081,base-.417,1.973,.024,.036,7)
   for(const x of [-.823,.823]){
      f.post(ink,u+x,3.365,base,3.622,.067,metal)
      f.post(milk,u+x,3.289,base,3.397,.112,metal,8,.07)
      f.post(strip,u+x,3.277,base,3.29,.099,7)
   }
   display[n](f,u,h+.032,base,i+(s>0?5:0))
   if(n!==1&&n!==5){
      const k=u+s*.801,p=base+.461
      // The brass-framed portrait is an offset colour study. Its
      // outline, motifs and letters have distinct depths as one passes.
      f.box(bronze,k,1.974,p,.677,2.029,.071,metal)
      f.box(work[n],k,1.974,p-.046,.625,1.973,.035,coat)
      for(const j of [0,1,2]){
         const h0=2.396+j*.102
         ring(f,amber,k+(j-1)*.084,h0,p-.079-j*.007,.186,.177,metal,16)
      }
      f.label(['FLY','','FRESH','CACAO','FLY','','READ','FINE','LIFE','CHA'][n],k,2.125,p-.095,.513,.132,'serif')
      stripe(f,cream,k,1.978,p-.091,.453)
      stripe(f,amber,k,1.914,p-.091,.296)
   }
 }
}
const strip=0xffe6bd
export function boutiques(root,sg,mats,placards,items){
 removeSamples(root)
 for(const side of [-1,1]){
   const f=new Fittings(sg,'Jewel L2 • T'+(side<0?'3':'2')+' retail gallery',placards)
   for(const b of info)if(b.side===side)fitted(f,b)
   f.finish(root,mats,83,items)
 }
 const lobby=new Fittings(sg,'Jewel L1 • arrivals colonnade',placards)
 for(const b of arrival)fitted(lobby,b)
 lobby.finish(root,mats,54,items)
}
// Lift the handles clear of the gussets on three different sizes of
// leather holdall. Overlapping straps have a small, separate brass clasp.
function leather(f,x,y,z,i){
 for(let h=0;h<3;h++){
    const scale=[.899,1,.809][h],a=x+.647*(h-1),v=z+(h===1?-.065:.041)
    const tone=[0x985237,0x56342c,0x35535c,0x873437][(i+h)%4]
    const core=colour(tone),H=.354*scale,r=.128*scale
    f.box(tone,a,y+H*.5,v,.563*scale,H,.248*scale,coat)
    f.box(core,a,y+H*.109,v,.593*scale,.062,.266*scale,coat)
    f.box(tone,a,y+H-.069,v-.126*scale,.558*scale,.151,.027,coat)
    for(const s of [-1,1]){
       const u=a+s*r
       f.box(core,u,y+H*.571,v-.153*scale,.041,H*.784,.026)
       f.box(bronze,u,y+H*.597,v-.171*scale,.063,.047,.021,metal)
       f.box(ink,u,y+H*.597,v-.185*scale,.041,.022,.009)
       f.box(bronze,u,y+H-.021,v-.107*scale,.041,.056,.046,metal)
       let p=[a+r,y+H-.017,v+s*.11*scale]
       for(let j=0;j<9;j++){
          const t=(j+1)*PI/9,q=[a+cos(t)*r,y+H+.191*sin(t),v+s*.109*scale]
          f.rod(core,p,q,.014,coat,5)
          p=q
       }
    }
    f.box(copper,a,y+H*.813,v-.15*scale,.092,.043,.016,metal)
 }
}

// A tailored shirt on a hanger. The torso is a closed loft with a
// pinched waist, folded cuffs, collar and seam. Both sides cast onto
// the shirts behind them from the high track spots.
function linen(f,x,y,z,col){
 const hem=colour(col)
 const layers=[[0,.252,.044],[.065,.253,.047],[.271,.221,.042],
    [.493,.254,.051],[.578,.238,.047],[.648,.092,.042]]
 let row=null
 for(const [v,w,d] of layers){
   const next=[[-w,0],[-.91*w,-d],[-.33*w,-d*.89],[.095*w,-d*1.19],[.77*w,-d],[w,0],
      [.89*w,d],[-.89*w,d]].map(([a,b])=>[x+a,y+v,z+b])
   if(row)for(let j=0;j<8;j++){
      const k=(j+1)%8
      f.q(coat,col,row[j],next[j],next[k],row[k])
   }
   row=next
 }
 f.box(hem,x,y+.297,z-.057,.021,.58,.016,coat)
 for(let k=0;k<5;k++)f.box(cream,x,y+.098+k*.108,z-.072,.014,.014,.011,coat)
 for(let s of [-1,1]){
    const P=(a,b,c)=>[x+a*s,y+b,z+c]
    f.q(coat,hem,P(.003,.561,-.081),P(.086,.677,-.038),P(.146,.56,-.073))
    const A=P(.209,.59,0),B=P(.352,.294,0)
    f.rod(col,A,B,.079,coat,7)
    f.rod(hem,P(.342,.324,0),P(.354,.292,0),.081,coat,7)
    f.rod(wood,P(.227,.586,0),P(0,.689,0),.019,14,5)
 }
 f.post(bronze,x,y+.678,z,y+.759,.013,metal,5)
}
function apparel(f,x,y,z,i){
 const shades=[0x597073,0xb76647,0xede1d2,0x334764,0xc9b9a8,0x696358]
 for(let s of [-1,1])f.post(bronze,x+s*.962,y,z+.041,y+1.17,.018,metal,6)
 f.rod(bronze,[x-.962,y+1.164,z+.041],[x+.962,y+1.164,z+.041],.023,metal,8)
 for(let k=-1;k<=1;k++){
    linen(f,x+.615*k,y+.414,z+.041,shades[(i+1+k)%6])
    for(let j=0;j<4-abs(k);j++){
       f.box(shades[(i+k+j+2)%6],x+.604*k,y+.037+j*.074,z-.049,.452,.07,.281,coat,.052*(j-2))
    }
 }
}
function tea(f,x,y,z,i){
 const tin=(x,y,z,c,h)=>{
   f.post(c,x,y,z,y+h,.111,coat,10)
   f.post(bronze,x,y,z,y+.014,.115,metal,10)
   f.post(amber,x,y+h-.02,z,y+h+.017,.114,metal,10)
   tag(f,cream,x,y+h*.53,z-.108,.124,.129)
 }
 for(let j=0;j<2;j++)for(let k=-3+j;k<=3-j;k++){
   const h=j===0?.292:.251
   tin(x+k*.271,y+j*.309,z+.109,pick([0x193831,0x963e29,0xcb8534,0x2f495b],i+j+k),h)
 }
 f.post(green,x,y,z-.148,y+.196,.113,coat,10,.17)
 f.post(green,x,y+.196,z-.148,y+.303,.17,coat,10,.089)
 f.post(amber,x,y+.302,z-.148,y+.327,.104,metal)
 f.post(ebony,x,y+.327,z-.148,y+.365,.029,coat)
 f.rod(green,[x+.114,y+.087,z-.148],[x+.268,y+.271,z-.148],.047,coat,7)
 f.rod(bronze,[x+.261,y+.264,z-.148],[x+.286,y+.287,z-.148],.048,metal,7)
 for(let j=0;j<8;j++){
    const P=a=>[x-.118-.163*sin(a*PI/8),y+.167+.097*cos(a*PI/8),z-.148]
    f.rod(ebony,P(j),P(j+1),.018,coat,5)
 }
 for(let s of [-1,1]){
   f.post(cream,x+s*.478,y,z-.165,y+.024,.124,coat,10)
   f.post(milk,x+s*.478,y+.024,z-.165,y+.163,.054,coat,10,.091)
   f.post(wood,x+s*.478,y+.158,z-.165,y+.166,.078,coat,10)
 }
}
