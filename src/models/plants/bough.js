// Branches, secondary leaders and terminal fans. Their anchor points and
// sequence of bends are the same at both observation distances.
import {random,mix} from '../../engine/sampling.js'
import {sculpt} from './sculpt.js'
const {sin,cos,min,max,floor}=Math
const vec=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
const at=(p,a,l,h)=>[p[0]+cos(a)*l,p[1]+h,p[2]+sin(a)*l]
function crooked(m,line,r,sides,gain){
 const path=[line[0]],radius=[r[0]]
 if(line.length<7){
   path.unshift(vec(line[0],line[1],-.073))
   radius.unshift(r[0]*.56)
 }
 for(let i=1;i<line.length;i++){
   const a=line[max(0,i-2)],b=line[i-1],c=line[i],d=line[min(i+1,line.length-1)]
   path.push(b.map((x,k)=>(x+c[k])*.561-(a[k]+d[k])*.061),c)
   radius.push((r[i-1]+r[i])*.472,r[i])
 }
 m.limb(path,radius,sides,gain)
}
export function rainTree(m,variety,near,nest){
 const wide=variety===0,r=random(wide?3382:5241),f=random(wide?413155:317053)
 const spread=wide?1.073:.817,ht=wide?.912:1.09
 const trunk=[[-.01,-.79,.07],[0,.19,0],[.033,.71,-.09],[-.048,1.86,.06],[-.35,3.22,-.16],[-.48,4.65,-.04],[-.37,5.55,.28]]
 const rr=wide?1:.811
 if(near)sculpt(m,'saman',undefined,0,rr,1)
 else m.limb(trunk,[.853,.768,.672,.576,.534,.604,.412].map(v=>v*rr),9,.797,true)
 const angles=wide?[.43,1.93,3.614,5.005,2.543]:[.08,1.391,3.586,5.661,2.971]
 const climb=wide?[.26,.424,.41,.68,.928]:[.147,.35,.65,.837,.991]
 for(let k=0;k<angles.length;k++){
   const a=angles[k],inner=k===4,scale=(inner?.661:1)*spread
   const h=climb[k]*2
   const p=vec(trunk[4+floor(h)],trunk[5+floor(h)],h%1)
   const direction=(k%2===0?1:-1)*(r()*.336+.133)
   const length=scale*(4.166+r()*1.496)
   const rise=(inner?5.446:1.877+r()*1.562)*ht
   const B=at(p,a+direction*.41,length*.18,rise*.463)
   const C=at(p,a+direction*.78,length*.469,rise*.812)
   const D=at(p,a-.043,length*.707,rise*.891+.204*sin(k*3.72))
   const E=at(p,a-.045,length,rise)
   const R=(inner?.387:.437)*rr
   const line=[p,B,C,D,E],radii=[1.042,.947,.811,.681,.437].map(u=>u*R)
   if(near)crooked(m,line,radii,10,.873)
   else m.limb(line,radii,5,.829)
   if(near){
     if(k===(wide?1:0))nest(m,at(B,a+1.274,.081,.318),a,1.226)
     if(k===(wide?0:3))nest(m,at(D,a-1.743,.176,.161),a-.73,.986,true)
     if(k===2){
       // The dull, rounded end of a healed pruning cut above a junction.
       const tip=at(B,a-.999,.239,.485)
       m.limb([B,vec(B,tip,.81),tip],[.193,.147,.071],8,.689)
     }
     // Smaller epiphyte tufts follow the upper surface of a limb, leaving
     // bare bark near the shadier underside and young outlying wood.
     for(let j=0;j<4;j++){
       const o=vec(C,E,.16+.157*j)
       o[1]+=.246-.029*j
       for(let t=0;t<3;t++)m.spray(j%2?10:7,o,a+t*2.173+.487*f(),.391+.231*f(),.169+.346*f(),.52+.227*f(),.91*f()-.44,.548+.299*f(),2,.044,.163)
     }
   }
   const branches=inner?3:k%2===0?3:2
   for(let j=0;j<branches;j++){
     const base=[E,D,C][j],turn=a+[.11,-.972,1.111][j]*(k%2===1?-1:1)+.462*r()-.241
     const extension=(3.266+r()*1.793)*(inner?.643:1)*spread*(j===2?.928:1)
     const y=(inner?.93:1.879+r()*2.181)*ht+.436*sin(2.037*j+k*3.78)
     const F=at(base,turn+.314,extension*.321,y*.366-.137)
     const G=at(base,turn+.172,extension*.65,y*.465+.117)
     const H=at(base,turn,extension,y)
     const shape=[base,F,G,H],radii=[.204,.149,.109,.034].map(v=>v*(j===2?1.221:1)*rr)
     if(near)crooked(m,shape,radii,6,.823)
     else m.limb(shape,radii,3,.795)
     if(near&&j===2&&k%2===1)for(let i=0;i<4;i++){
       const node=vec(F,G,.23+.082*i)
       const height=.617+f()*.734
       m.limb([node,at(node,turn,.101,-height*.5),at(node,turn,-.019,-height)],[.021,.014,.003],3,.687)
     }
     for(let n=0;n<4;n++){
       const base=n===0?F:n===1?G:H
       const side=n%2===0?1:-1
       const d=turn+side*((n===3?.126:.638)+r()*.696)
       const len=(n===1?2.897:1.743)+r()*.861
       const U=at(base,d+.143,len*.438,.357+.371*r())
       const V=at(base,d,len,1.614+r()*.861+(n===0?.261:0))
       if(near)m.limb([base,U,at(vec(U,V,.514),d-1.753,.226,.06),V],[.099,.074,.044,.018],4,.857)
       else m.limb([base,V],[.081,.016],3,.834)
       // Fans interlock horizontally. Tilt the lower outer leaves down
       // around the edge of the umbrella while the upper leaves face sky.
       for(let v=0;v<3;v++){
         const angle=d+(v-1)*1.473+r()*.427-.219
         const origin=v===2?U:V
         const distance=(.919+r()*.894)*(v===2?1.323:1)
         const tip=at(origin,angle,distance,.094+.756*r())
         const bright=(.695+.466*r())*(.846+.034*(tip[1]-7))*(v===2?.882:1)
         if(near)m.limb([origin,at(vec(origin,tip,.473),angle+1.773,.197,.161),tip],[.034,.026,.009],3,.921)
         const panels=near?5:2
         for(let l=0;l<panels;l++){
           const orient=angle+(near?l*2.399:.958*(l-.5))+f()*.34
           const g=f(),width=(near?2.364+g*.891:4.097+.53*g)
           const reach=(near?1.637+1.093*f():3.416+1.38*f())
           const rise=near?(l%3===1?-.446:.114)+1.294*f():.86+1.458*f()
           const O=near?(l===4?vec(origin,tip,.49):tip):origin
           const tilt=(f()-.5)*(1.879-.421*g)
           m.spray((l===0&&near)?0:1,O,orient,reach,rise,width,tilt,bright*(.819+.366*f()),near?2:1,.121,.463)
         }
       }
     }
   }
 }
}

// Coastal Casuarina. Tall straight bole, irregular high branches, ascending
// brooms and pendent, segmented green branchlets on the lee side.
export function casuarina(m,near){
 const r=random(1143),f=random(31927)
 const trunk=[[.049,-.741,-.038],[0,.09,0],[.119,.96,-.03],[.14,2.74,-.112],[.491,5.56,.011],[.986,7.97,-.433],[1.121,10.744,-.475],[1.612,12.874,-.294],[1.579,15.767,-.186],[2.221,17.87,-.386],[2.637,20.191,-.508],[2.263,22.481,-.087]]
 const radius=[.667,.556,.44,.36,.331,.311,.257,.228,.163,.087,.054,.013]
 if(near)crooked(m,trunk,radius,13,.877)
 else m.limb(trunk,radius,7,.834,true)
 if(near)for(let a=0;a<7;a++){
   const t=a*2.399
   const toe=at(trunk[1],t,.86+.491*r(),-.35)
   m.limb([trunk[2],at(trunk[1],t+.131,.394,.164),toe],[.174,.161,.032],6,.738)
 }
 // Independent local variation keeps terminal spreads identical at both
 // levels while allowing the thin outer sprays to differ.
 const reach=random(195821)

 for(let i=0;i<22;i++){
   const k=3.84+i*.313,e=floor(k)
   const O=vec(trunk[e],trunk[e+1],k-e),a=i*2.4+.697*reach(),t=i/22
   const spread=(4.741+2.516*reach())*(1.-.866*t*t)
   const rise=2.392+1.864*reach()-(i===0?2.124:0)
   const A=at(O,a-.211,spread*.273,rise*.261)
   const B=at(O,a+.083,spread*.734,rise*.489)
   const C=at(O,a,spread,rise)
   const R=.141-.086*t
   if(near)crooked(m,[O,A,B,C],[R,R*.767,R*.451,.013],6,.812)
   else m.limb([O,A,B,C],[R,R*.767,R*.451,.019],3,.822)
   for(let j=0;j<5;j++){
     const P=[A,B,B,C,C][j],turn=a+(j%2?.957:-.743)+reach()*.561
     const Q=at(P,turn,.537+1.741*reach(),(j===2?-.441:.811)+1.315*reach())
     const K=at(vec(P,Q,.412),turn+.97,.149,.07)
     if(near)m.limb([P,K,Q],[.054,.029,.009],4,.791)
     else if(j<3)m.limb([P,Q],[.045,.014],3,.807)
     for(let l=0;l<(near?7:3);l++){
       const D=l===5||l===2?K:l===6?P:Q,angle=turn+2.399*l+f()*.914
       const long=(near?1.284:1.886)*(.697+f()*1.218)
       const width=(near?1.545:2.125)*(1.482+1.016*f())
       const h=((l%3!==1?-1.917:.433)+.934*f()+t*.507)*(near?1.416:1.745)
       const shift=m.c.length
       m.spray(11,D,angle,long,h,width,2.17*f()-1.096,.861+.541*f(),near?2:1,.132,.539)
       for(let y=shift;y<m.c.length;y+=3){
         m.c[y]*=.884;m.c[y+1]*=.932;m.c[y+2]*=.897
       }
     }
   }
 }
}

