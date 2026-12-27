import * as T from 'three'
const {sin,cos,PI}=Math,{smoothstep:S}=T.MathUtils
const silk=[0,1,0x941935],rose=[0,1,0xd84561],linen=[0,1,0xf4f0ea]
const satin=[3,1.24,0xffffff],shade=[3,.756,0xffffff],dark=[0,1,0x171a21],stamp=[0,1,0xc89f64]
export function deskWear(b,fitted){
 const {ell,loft,rod,set,surface,middle}=b
 set(0)
 // The neckband and the cut V meet under both lapels. Project each
 // row back to the chest to pick up the cut of the fitted jacket.
 function strip(swatch,lo,hi,centre,width,depth){
   surface(swatch,middle?3:6,middle?7:19,(u,t)=>{
      const y=lo+(hi-lo)*t,x=centre(t)+(u-.5)*width(t)
      return [x,y,b.front(x,y)-depth-.00162*sin(PI*u),.72+.28*sin(PI*u)]
   },false)
 }
 strip(linen,.258,.518,()=>0,t=>.014+.136*t,.0078)
 for(const direction of [-1,1]){
    const centre=t=>direction*(.011+.078*t)
    strip(shade,.252,.487,centre,t=>.028+.044*t,.009)
    strip(satin,.261,.485,centre,t=>.023+.043*t,.011)
    strip(satin,.458,.506,t=>direction*(.107-.051*t),t=>.054-.023*t,.013)
    surface(linen,6,9,(u,t)=>{
       if(direction<0)u=1-u
       const x=direction*(.045+(.011+.061*u-.045)*t)
       const y=.459+(.082-.014*u)*t+.0021*sin(PI*t)
       const k=S(y,.502,.529)
       const z=(b.front(x,y)-.0173)*(1-k)+(-.082+.041*u)*k-.0062*sin(PI*t)
       return [x,y,z,.816+.185*sin(PI*u)]
    },false)
    set(direction<0?8:9)
    for(let i=0;i<(middle?1:3);i++)ell(stamp,direction*.038,-.485-i*.016,0,.0033,.0048,.0048,8)
    set(0)
 }
 loft(linen,[[.561,.051,.057],[.555,.062,.064],[.541,.069,.071,0,-.002],[.522,.074,.072,0,-.011],[.511,.073,.069,0,-.021],[.498,.071,.066,0,-.029]],0,0,0,26)
 if(fitted){
   // A narrow patterned scarf, folded over a knot on the left.
   loft(silk,[[.558,.062,.067],[.548,.067,.072],[.535,.073,.081],[.522,.079,.087]],0,0,0,22)
   for(const d of [-1,1]){
      const p=t=>-.041+t*(d*.057+.035)
      strip(silk,.387+.069*d,.512,p,t=>.034-.019*t,.019)
      strip(rose,.391+.069*d,.516,t=>p(t)-.009*(1-t),()=>.004,.021)
   }
   ell(rose,-.034,.51,-.108,.022,.017,.016,12)
   rod(linen,[-.041,.515,-.121],[-.029,.505,-.123],.0012,.0012,6)
   set(1)
   for(const d of [-1,1])ell(stamp,d*.08,-.036,-.003,.0044,.0044,.0041,8)
   set(0)
 }else{
   ell(silk,0,.504,-.11,.016,.02,.012,14)
   strip(silk,.279,.499,()=>0,t=>.038-.019*t,.013)
   strip(rose,.283,.491,t=>.007-.006*t,t=>.004-.0031*t,.014)
 }
 strip(shade,.056,.263,()=>0,()=>.006,.0054)
 for(const y of [.236,.176,.116]){
    const z=b.front(0,y)-.012
    ell(dark,.006,y,z,.006,.006,.003,9)
    ell(stamp,.006,y,z-.0027,.002,.002,.001,7)
 }
 // Brushed metal lapel pin, then a nameless badge and border.
 const x=fitted?-.083:-.095,y=.397
 strip(stamp,y-.011,y+.011,()=>x,()=>.059,.015)
 strip(linen,y-.009,y+.009,()=>x,()=>.054,.016)
 strip(dark,y-.001,y+.001,()=>x+.007,()=>.031,.018)
 ell(silk,x-.017,y,b.front(x-.017,y)-.018,.004,.005,.002,8)
}
// A curved cotton bib, tie around the waist and a folded overseas cap.
// Details follow the jacket surface so the apron's side seam never floats
// in front of an arm when reaching across the counter.
export function kitchenWear(b,fitted){
 const {surface,loft,set,middle,ell,rod}=b
 const bib=[7,.961,0xffffff],stitch=[7,1.32,0xffffff],tie=[7,.673,0xffffff]
 const narrow=fitted?.91:1
 set(0)
 const face=(u,t)=>{
    const width=.098+.048*S(t,.102,.546)
    const x=(u*2-1)*width*narrow,y=.449-.538*t
    const folded=.00211*sin(12*u+1.835*t)+.0012*cos(26*u-1.73*t)
    const z=y>.082?b.front(x,y)-.0087-.0029*sin(PI*t)-folded:
       -.121+.035*(2*u-1)**2-.139*(.088-y)-folded
    return [x,y,z,(.916+.046*sin(23*u+1.226*t))*(.716+.268*sin(PI*u))]
 }
 surface(bib,middle?9:21,middle?9:28,(u,t)=>face(1-u,t),false)
 for(const side of [-1,1]){
    const mirror=(side+1)/2
    surface(stitch,2,middle?6:19,(u,t)=>{
       const a=face(mirror-side*(.014+.005*(side>0?u:1-u)),t);a[2]-=.001;return a
    },false)
    rod(tie,[side*.071,.438,-.128],[side*.052,.542,-.06],.0096,.0089,8)
    rod(tie,[side*.052,.542,-.06],[side*.057,.533,.064],.0089,.0084,8)
    rod(tie,[side*.057,.533,.064],[side*.087,.17,.092],.0084,.0073,8)
    ell(stamp,side*.07,.423,b.front(side*.07,.423)-.013,.0035,.0035,.002,9)
 }
 const layer=(fabric,lo,hi,left,right,offset)=>surface(fabric,middle?5:13,middle?3:7,(u,t)=>{
    const a=face(right+(left-right)*u,lo+(hi-lo)*t)
    a[2]-=offset+.0014*sin(PI*u)
    return a
 },false)
 layer(tie,.567,.796,.156,.844,.0029)
 layer(bib,.572,.787,.163,.837,.0059)
 layer(stitch,.579,.582,.166,.832,.0078)
 layer(stitch,.068,.074,.158,.843,.0038)
 layer(linen,.113,.147,.521,.756,.004)
 layer(dark,.127,.133,.558,.706,.006)
 loft(tie,[[.199,.162*narrow,.112],[.193,.168*narrow,.112],[.165,.168*narrow,.113],[.16,.151*narrow,.111]],0,0,0,18)
 set(1)
 const cap=[3,.913,0xffffff]
 loft(cap,[[.153,0],[.152,.048,.061],[.147,.081,.092],[.14,.088,.107],[.109,.09,.116],
    [.072,.092,.117],[.053,.092,.116],[.049,.083,.111]],0,0,.008,22)
 loft(bib,[[.079,.091,.118],[.075,.094,.119],[.059,.094,.119],[.053,.092,.116]],0,0,.008,22)
 loft(stitch,[[.11,.092,.117],[.108,.092,.117]],0,0,.008,22)
}
