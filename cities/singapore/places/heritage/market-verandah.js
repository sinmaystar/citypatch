import {brass,bronze,metal,teak,cane,mahogany,opal,grain,woven,stone,china,leaf} from './market-work.js'
import {rounds,beds,entries,directories} from './market-plan.js'
import {random,tau} from '../../streets/kit.js'
const {sin,cos,PI}=Math
const iron=0x433b32
const darkTeal=0x234d4c
const straw=grain(0xc29560)
function chair(k,x,h,z,s,brown){
   const at=(a,b,t)=>[x+a*s,h+b,z+t*s]
   const rod=(a,b,r,c=teak,n=6)=>k.rod(c,at(...a),at(...b),r,r,n)
   const tint=brown?grain(0x66402c):straw
   for(const t of [-1,1])for(const a of [-1,1]){
      const X=.206*a,Z=.207*t
      k.rod(tint,at(X,0,Z),at(X*.746,.464,Z*.788),.016,.024,6)
      rod([X*.986,.005,Z*.986],[X*.977,.055,Z*.977],.018,bronze)
      if(a===1){
         rod([.165,.421,Z*.781],[.227,.729,Z*.934],.018,tint)
         rod([.161,.658,Z*.961],[.214,.781,Z*.871],.015,tint)
      }
   }
   k.lathe(tint,x,h,z,[[.393,.197],[.417,.223],[.451,.224]],12)
   k.lathe(woven(brown?0xe7cd98:0xdbab58),x,h,z,[[.441,.219],[.465,.212],[.471,.194]],12)
   // Heat-bent cane. Slightly splayed rear rails carry a nested woven back.
   const seat=(j,y,t=0)=>{
      const a=-1.477+2.954*j
      return at(.069+(.168+t)*cos(a)+.15*(y-.726),y+.031*cos(a),(.209+t)*sin(a))
   }
   for(let j=0;j<12;j++){
      const t=j/12,r=(j+1)/12
      k.rod(tint,seat(t,.684),seat(r,.684),.018,.018,5)
      k.rod(tint,seat(t,.851),seat(r,.851),.018,.018,6)
      k.face(woven(brown?0xb1824d:0xd4ad6e),seat(t,.676),seat(r,.676),seat(r,.856),seat(t,.856))
      if(j%2===1)k.rod(straw,seat(t,.694,.007),seat(t,.845,.007),.006,.006,4)
   }
   for(const t of [0,1])k.rod(tint,seat(t,.679),seat(t,.851),.016)
}
function table(k,x,z,i){
  const y=x<0?-.031:.004
  k.lathe(iron,x,y,z,[[.008,.232],[.035,.227],[.058,.132],[.068,.044],[.673,.041],[.701,.091]],11)
  k.lathe(brass,x,y,z,[[.056,.063],[.09,.064]],11)
  k.lathe(teak,x,y,z,[[.679,.302],[.691,.338],[.737,.341]],18)
  k.lathe(stone(i%2?0xd6caae:0xdacaad),x,y,z,[[.727,.352],[.746,.351],[.752,.339]],22)
  for(const s of [-1,1])chair(k,x+s*.663,y,z,s,i>2)
  k.lathe(china(i%2?0x7b9479:0xb58156),x,y+.752,z+.17,
    [[0,.028],[.006,.036],[.018,.04],[.04,.045],[.057,.044],[.073,.031],[.088,.022],[.111,.019],[.117,.022],[.124,.022],[.124,.017],[.116,.015]],i===1?29:14,false)
  k.lathe(brass,x,y+.752,z+.17,[[.113,.021],[.116,.022]],18,false)
  k.lathe(0x2e3624,x,y+.752,z+.17,[[.102,.016],[.105,.017]],18)
  for(let j=0;j<3;j++){
     const u=x+.07*(j-1),v=z+.209-.041*j
     k.rod(0x66764c,[x,y+.842,z+.17],[u,y+.963,v],.003)
     k.face(0x49724a,[u,y+.893,v-.018],[u-.047,y+.947,v+.033],[u+.004,y+.951,v+.019])
     const tint=i%2?[0xf0cc82,0xefbb7d,0xf2d89e]:[0xfcebc9,0xfff4da,0xf2dbb2]
     const H=y+.955+sin(j*22.733)*.022
     k.rod(leaf(0x71834c),[u,y+.931,v],[u,H,v],.0019)
     for(let l=0;l<7;l++){
        const a=l*tau/7+j*1.1
        const at=(r,s,b)=>[u+r*cos(a)-s*sin(a),H+b,v+r*sin(a)+s*cos(a)]
        const p=at(0,0,-.004),A=at(.013,-.012,.006),B=at(.012,.01,.009)
        const C=at(.027,.009,.014),D=at(.028,-.009,.015),T=at(.032,0,.016)
        k.face(leaf(tint[l%3]),p,A,B)
        k.face(leaf(tint[l%3]),A,D,C,B)
        k.face(leaf(tint[l%3]),D,T,C)
     }
     k.lathe(0xb7662a,u,H,v,[[0,.009],[.012,.006]],7)
     for(let h=0;h<6;h++){
        const a=h*1.0472
        k.rod(0xffda65,[u,H+.005,v],[u+.009*cos(a),H+.016,v+.009*sin(a)],.001,.002)
     }
  }
}
function shrub(k,x,z,w,d,j){
 const rng=random(3731+419*j)
 const height=.472+.16*rng(),base=x<0?-.032:.01
 const oval=d<.613
 const paper=stone([0xa57554,0xb6926b,0xcbc0a1,0x847967][j%4])
 if(oval){
    const r=w*.5
    k.lathe(paper,x,base,z,[[.006,r*.69],[height*.21,r*.794],[height*.841,r],[height,r*.922]],14)
    k.lathe(0x4f422e,x,base,z,[[height,.883*r],[height+.01,.874*r]],12)
 }else{
    k.wrap(bronze,x,base+.043,z,w*.916,d*.967,.084,.029)
    k.wrap(mahogany,x,base+height*.5,z,w,d,height-.124,.032)
    const n=Math.floor(d/.105)
    for(let i=0;i<n;i++){
       const c=z+(i+.5)*d/n-d*.5
       k.box(grain(i%3===2?0x896345:0x976b4d),x-w*.5,base+height*.526,c,.033,height-.13,d/n-.012)
    }
    k.box(0x3a3422,x,base+height-.054,z,w-.041,.032,d-.05)
    for(const s of [-1,1]){
       k.box(teak,x+s*(w*.5-.014),base+height-.061,z,.046,.077,d+.042)
       k.box(teak,x,base+height-.061,z+s*d*.5,w-.03,.078,.051)
    }
 }
 // Variegated spider lilies curve over the rim, with a lower tier
 // filling the bare stems of the heliconias. Leaves overlap at their
 // sheaths. The arcing centre crease survives views under the canopy.
 const floor=base+height-(oval?.017:.052)
 const shoots=oval?3:Math.ceil(d/.195)
 for(let m=0;m<shoots;m++){
    const X=x+(m%2?1:-1)*(.069+.036*rng())
    const Z=z+d*((m+.48+.137*rng())/shoots-.5)*.89
    for(let i=0;i<13;i++){
       const a=2.398*i+1.43*m+.23*rng()
       const length=.091+.21*rng()
       const rise=.212+.522*rng(),curl=.114+.469*rng()
       const width=.009+.021*rng()
       const variegation=rng()>.57
       const hue=[0x56803f,0x557536,0x707936,0x869545,0x49723c][(5*rng())|0]
       const at=(u,q)=>{
          const sw=width*(1-.98*u*u)*q
          const H=floor+rise*u*(1.47-u)-curl*u*u*u*.77+Math.abs(sw)*.369
          const reach=length*1.087*u*u
          const t=a+.381*sin(u*2.046)
          return [X+cos(t)*reach-sin(t)*sw,H,Z+sin(t)*reach+cos(t)*sw]
       }
       for(let l=0;l<5;l++){
          const p=l/5,q=p+.2
          const lit=.62+.442*q
          k.face(leaf(hue),at(p,-1),at(q,-1),at(q,0),at(p,0),lit)
          k.face(leaf(hue),at(p,0),at(q,0),at(q,1),at(p,1),lit*.722)
          if(variegation)k.face(leaf(0xb5b858),at(p,1),at(q,1),at(q,1.179),at(p,1.179),lit)
       }
    }
    if((m+j)%3===1){
       const a=1.917*j+.621*m
       const A=floor+.319+.362*rng(),H=A+.204+.094*rng()
       let last=[X,floor,Z]
       for(let j=0;j<5;j++){
          const u=X+.121*cos(a)*j/5,v=Z+.144*sin(a)*j/5
          const h=A+(H-A)*j/5
          k.rod(leaf(0x647438),last,[u,h,v],.004,.003)
          last=[u,h,v]
          const c=j%3?0xd78f9e:0xefafba
          const b=a+j*2.41
          for(let n=0;n<5;n++){
             const t=n*tau/5
             const point=(r,s,Y)=>[u+cos(b)*r-sin(b)*s,h+Y,v+sin(b)*r+cos(b)*s]
             const p=point(.024,.022*cos(t),.023*sin(t))
             const l=point(.011,.044*cos(t-.496),.042*sin(t-.496))
             const r=point(.009,.047*cos(t+.438),.041*sin(t+.438))
             k.face(leaf(c),p,l,point(.019,.048*cos(t),.049*sin(t)),r)
             k.face(leaf(0xa84068),last,l,p,r)
          }
          k.rod(0xf0c87c,last,[u+.031*cos(b),h-.006,v+.039*sin(b)],.006,.009,6)
       }
    }
 }
 const fronds=oval?13:Math.ceil(21*d)
 const green=[0x54692d,0x355330,0x687b39,0x435c2a,0x7e8d49]
 for(let i=0;i<fronds;i++){
    const angle=rng()*tau,spread=.113+.188*rng()
    const f=i%4===0,tip=f?.501+.318*rng():.221+.313*rng()
    const rise=tip+.184+.113*rng()
    const x0=x+w*(rng()-.5)*.521,z0=z+d*(rng()-.5)*.817
    const T=base+height-.064
    const arch=t=>T+t*(tip+(rise-tip)*3.859*(1-t))
    const at=(t,u)=>{
       const r=.056+spread*t*t
       return [x0+cos(angle)*r-u*sin(angle),arch(t)-Math.abs(u)*.663,z0+sin(angle)*r+u*cos(angle)]
    }
    k.rod(leaf(0x6e763b),at(0,0),at(.273,0),.005)
    const hue=green[(rng()*green.length)|0]
    const step=(t,s)=>at(t,s*(f?.057:.041)*sin(PI*(t-.244)/.767))
    for(let l=0;l<4;l++){
       const t=.244+l*.189,r=t+.189
       for(let side of [-1,1])k.face(leaf(hue),step(t,0),step(t,side),step(r,side),step(r,0),(.68+.356*r)*(side<0?.756:1))
    }
 }
}
function artistBoard(k,ink){
 // Fold-out board leans back on a splayed pair of timber legs.
 const a=2.624,x=-.827,z=-.308
 const point=(u,y,v)=>[x+cos(a)*u-sin(a)*v,y,z+sin(a)*u+cos(a)*v]
 for(const s of [-1,1]){
   for(const t of [-1,1])k.rod(teak,point(s*.274,-.039,t*.224),point(s*.274,1.004,t*.021),.031,.029,6)
   k.rod(brass,point(s*.279,.164,.183),point(s*.279,.164,-.183),.008)
 }
 for(const y of [.162,.989])k.box(teak,...point(0,y,.229-y*.202),.61,.057,.059,a)
 const point2=(u,y)=>point(u,y,.224-(y-.047)*.193)
 k.face(darkTeal,point2(-.259,.17),point2(.259,.17),point2(.259,.984),point2(-.259,.984))
 ink.plaque('road',...point(0,.578,.134),.512,.796,a,.196)
 k.rod(brass,point(-.303,1.014,0),point(.303,1.014,0),.022)
}
function roadster(k){
 const x=-3.289,y=-.034,z=12.648
 const tube=0x254d45,rubber=0x302b27,rim=0xcfc0a1
 const p=(u,h,t=0)=>[x+t-.061*h,y+h,z+u]
 function bar(c,r,...pts){k.pipe(c,pts.map(a=>p(...a)),r,7)}
 function wheel(u){
   const pt=(i,r,t=0)=>p(u+cos(i*tau/30)*r,.346+sin(i*tau/30)*r,t)
   for(let i=0;i<30;i++){
      k.rod(rubber,pt(i,.323),pt(i+1,.323),.023,.023,6)
      k.rod(rim,pt(i,.299),pt(i+1,.299),.011,.011,5)
      if(i%2===0)k.rod(metal,pt(i,.298),p(u,.346,.023*(i%4?1:-1)),.003,.003,4)
      if(i>0&&i<16)k.rod(tube,pt(i,.37),pt(i+1,.37),.013,.013,5)
   }
   bar(brass,.029,[u,.346,-.054],[u,.346,.054])
 }
 wheel(-.519);wheel(.519)
 bar(tube,.019,[-.519,.346],[-.123,.307],[-.244,.814],[-.519,.346])
 bar(tube,.023,[-.122,.31],[.301,.577],[.389,.697])
 bar(tube,.018,[-.207,.66],[-.11,.492],[.367,.773])
 bar(tube,.022,[.519,.347],[.398,.651],[.333,.951])
 bar(bronze,.014,[.333,.858],[.307,1.032])
 bar(metal,.013,[.191,1.019,-.215],[.341,1.052,-.139],[.354,1.024,0],[.341,1.052,.139],[.191,1.019,.215])
 for(const s of [-1,1])bar(mahogany,.02,[.271,1.039,s*.17],[.147,1.026,s*.209])
 bar(iron,.014,[-.243,.747],[-.271,.873])
 k.wrap(mahogany,...p(-.246,.849),.173,.261,.057,.042)
 k.rod(0xc1b29b,p(-.119,.322,-.046),p(-.119,.322,.019),.082,.082,13)
 bar(bronze,.015,[-.119,.329,-.041],[-.065,.193,-.041])
 k.box(iron,...p(-.063,.19,-.083),.107,.025,.083)
 for(let j=0;j<7;j++)k.wrap(woven(0xb48f59),...p(.58,.738+j*.034),.218+j*.012,.248+j*.012,.024,.031)
 for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2)bar(straw,.009,[.58+j*.103,.73,i*.095],[.58+j*.134,.954,i*.137])
}
// Timber backing and brass beading are mounted on the actual piers and
// valance. Every lettered face has a solid back, including in the arcade.
function enamel(k,ink,tag,x,y,z,w,h,a){
 const at=(u,v,t)=>[x+cos(a)*u-sin(a)*t,y+v,z+sin(a)*u+cos(a)*t]
 k.box(mahogany,...at(0,0,.012),w,h,.026,a)
 k.box(brass,...at(0,0,.029),w-.011,h-.011,.011,a)
 k.box(darkTeal,...at(0,0,.036),w-.021,h-.021,.008,a)
 ink.plaque(tag,...at(0,0,.044),w-.027,h-.027,a)
 for(const side of [-1,1]){
    const u=side*(w*.5-.016)
    for(const end of [-1,1]){
       const v=end*(h*.5-.017)
       k.rod(brass,at(u,v,.042),at(u,v,.048),.0056,.001,6)
    }
 }
}
export function veranda(k,ink){
 // Read from the street above the planters, aligned with the actual
 // door leaves rather than the more irregular rhythm of the pergola.
 for(const {z,to} of entries.slice(2)){
    enamel(k,ink,'station'+to[0].id,-3.166,3.231,z,1.397,.298,PI/2)
 }
 for(const [i,q] of directories.entries()){
    enamel(k,ink,'directions'+i,q.x,1.674,q.z,q.width,q.width*2.13,q.a)
 }
 for(let j=0;j<rounds.length;j++)table(k,...rounds[j],j)
 for(let j=0;j<beds.length;j++)shrub(k,...beds[j],j)
 artistBoard(k,ink)
 roadster(k)
 for(const b of [0.131,4.957,8.512,14.366]){
   k.box(brass,-3.109,1.945,b,.081,.192,.073)
   k.box(opal,-3.128,1.92,b,.083,.099,.082)
 }
}

