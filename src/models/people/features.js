// A short skin apron joins each lid margin to the rim on the CC0
// decimated heads, which have different socket shapes. Dimensions are
// millimetres here. The cornea underneath is a single radius 12.04 mm.
const {sin,cos,PI,sqrt,max,min,abs}=Math
const pigment=[0,.86,0x301c1d],rim=[1,.89,0xffc9b6],cover=[1,.941,0xfff3ee]
const fit=(v,a,b)=>max(a,min(b,v))
const mix=(a,b,t)=>a+(b-a)*t
const smooth=(v,a,b)=>{v=fit((v-a)/(b-a),0,1);return v*v*(3-2*v)}

export function eyelids({surface},side,X,fitted,style,depth){
 const point=(u,upper)=>upper===(side>0)?u:1-u
 const visitor=style===20||style===21
 const slant=visitor?(fitted?.988:.552):.679
 function margin(t,upper){
   const a=(t-.5)*23.66,b=max(0,sin(t*PI))**.778
   const corner=(fitted?-1.294:-1.899)+slant*(2*t-1)+.237*sin(t*2*PI)
   const open=upper?(fitted?4.792:4.365):(fitted?-3.131:-3.497)
   const y=corner+b*(open-.553*(t-.52)+.126*side*sin(3*PI*t))
   return [a,y]
 }
 function lid(a,y,r=12.36,d=0){
   const relief=sqrt(max(3.92,r*r-a*a-y*y))
   return [X+a*.001*side,y*.001,-.072-.001*(relief+d)]
 }
 for(const upper of [true,false]){
   const k=upper?1:-1
   const n=visitor?34:26
   const samples=[]
   // Project only once per lane. Both lids roll over the same globe
   // before meeting the actual crease of this particular orbital rim.
   for(let i=0;i<=n;i++){
      const v=point(i/n,upper),m=max(0,sin(v*PI))
      const [a,y]=margin(v,upper),sideways=2.881*(v-.5)
      const reach=k*(upper?5.163:4.936)*(.632+.368*m)
      const end=lid(a+sideways,y+reach)
      const h=depth(end[0],end[1])
      samples.push({a,y,reach,sideways,m,baseZ:h<-.062?h:end[2]+.0012})
   }
   surface(cover,n,9,(u,t,i)=>{
      const {a,y,sideways,reach,m,baseZ}=samples[i]
      const r=12.321+.281*sin(t*PI)
      const p=lid(a+sideways*t,y+reach*t,r)
      const fold=.269*max(0,sin(PI*t*1.63))-.41*smooth(t,.52,.9)
      p[2]=mix(p[2],baseZ+.00059,smooth(t,.272,1))-.00098*fold*m
      const shade=upper?.744+.227*sin(PI*t)-.132*smooth(t,.43,.812):.816+.117*sin(PI*t)+.061*t
      return [...p,shade+.061*m,undefined,upper?-1.76:-1.82,t]
   },false)
   surface(upper?pigment:rim,n,4,(u,t)=>{
      const v=point(u,upper),m=max(.02,sin(v*PI))**.63
      const [a,y]=margin(v,upper)
      const thick=upper?(fitted?.536:.458):.402
      const p=lid(a,y+k*m*thick*t,12.394,.255+.331*t)
      return [...p,.672+.262*t+.193*m,undefined,upper?-1.989:-1.86,t]
   },false)
   if(!upper)surface([0,.742,0xffd2bb],n,2,(u,t)=>{
      const v=point(u,false),m=max(.01,sin(v*PI))
      const [a,y]=margin(v,false)
      const p=lid(a,y+.042-.169*t*m,12.438,.313)
      return [...p,.213+.381*m,undefined,-1.92,t]
   },false)
 }
 // Small wet corners close the otherwise visible hole between both
 // lid returns in a three-quarter view. The inner corner is warmer.
 for(const outer of [true,false]){
   const [a,y]=margin(+outer,true),d=outer?1:-1
   surface([1,.887,outer?0xffeee7:0xffb8a6],8,6,(u,t)=>{
      const f=side*d>0?u:1-u
      const p=lid(a+d*(f*2.18-.421),y+(t-.5)*(.831+4.02*sqrt(f)),12.387,.191-.427*f*f)
      return [...p,.749+.116*f+.112*sin(PI*t),undefined,-1.81,t]
   },false)
 }
 // Thin mixed-length fans follow their roots through a blink. Gentle
 // grouping and tip curvature break up the old comb-like edge.
 const count=fitted?32:27
 for(let j=0;j<count;j++){
   const root=.054+.907*(j+.26*sin(7.7*j+side))/count
   const span=sin(PI*root)**.58
   const length=((fitted?2.83:1.99)+1.39*cos(2.49*j)**2+root*.673)*span
   const curl=.26+.39*root+.211*sin(5.25*j+side)
   const cluster=.17*cos(1.287*j+.295*side)+.056*sin(4.688*j)
   surface(pigment,1,5,(u,t)=>{
      const v=root+(point(u,true)-.5)*(.0081+.0087*sin(22.74*j)**2)*(1-.951*t)
      const [a,y]=margin(v,true)
      const p=lid(a,y+.261,12.424,.434)
      p[0]+=length*.001*side*t*(.082+.414*v+cluster)
      p[1]+=length*.001*(.109*t+curl*t*t)
      p[2]-=.001*length*t*(1-.175*t)
      return [...p,.763+.394*sin(1.196*j)**2,undefined,-2,t]
   },false)
 }
}

// Project once at mesh creation. Sampling both margins avoids the
// upright cutout that a flat eyebrow makes over a rounded forehead.
export function eyebrows({surface},side,depth,fitted,style){
 const count=28,rows=[],mark=0
 const wave=(u,sx)=>.00281*sin(PI*u)+.00118*sin(5.92*u+sx)*u
 for(let j=0;j<=count;j++){
    const u=j/count,x=(.01261+.04342*u)*side
    const inflect=1-.328*(2*u-1)**2
    const y=(style===20?.01192:style===21?.01177:.01265+.00228*(+fitted))+.0008*cos(style*4.47)*u
       -(style===20?.00068:style===21?.0021:.00388)*u+.00108*sin(3*PI*u-.28)*u+wave(u,side*.27)+.00034*side*(1-u)
    const span=(style===20?.00253:style===21?.00295:fitted?.00246:.00291)*max(0,sin(PI*u))**.51*inflect*(1.204-.627*u)
    rows.push([x,y,span])
 }
 const at=(u,t)=>{
    u=fit(u,0,1)
    const j=min(count-1,Math.floor(u*count)),k=u*count-j
    const [x,y,span]=rows[j].map((x,i)=>mix(x,rows[j+1][i],k))
    return [x,y+(2*t-1)*span,0]
 }
 surface(mark,count,4,(f,t)=>{
    const u=side>0?f:1-f
    const edge=.482+.075*cos(36*u+side)+.047*sin(71*u+.37*style)
    const span=.802+.072*cos(33*u)+.033*sin(92*u+side)
    const p=at(u,edge+span*(t-.5))
    p[2]=depth(p[0],p[1])-.000694-.00041*sin(PI*t)
    return [...p,1.168+.177*t+.164*cos(82*u+side),undefined,-2.125-u,t]
 },false)
 // Let the fine hairs, rather than the underlying strip, draw the edge.
 // The inner fibres stand up. Past the arch they sweep along the brow.
 for(let j=0;j<68;j++){
    const u=.013+(j+.267*cos(3.4*j+side))/70.4
    const variation=sin(13.526*j+side)
    const width=.00237+.00219*cos(7.48*j)**2
    const span=.012+.089*u+.025*variation
    surface(mark,1,4,(f,t)=>{
        const a=u+t*span+side*width*(f-.5)*(1-.94*t)
        const root=.267+.238*variation
        const k=root+(.874+.145*variation-.44*u)*t
        const p=at(a,k)
        p[1]+=.00036*(2*t-1)+.00053*t*variation
        p[2]=depth(p[0],p[1])-.001014-.00043*sin(PI*t)
        return [...p,.763+1.083*sin(4.27*j)**2+.324*t,undefined,-2.125-u,1.354]
    },false)
 }
}
