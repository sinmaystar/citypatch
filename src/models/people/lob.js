// A shoulder-skimming side part. The crown, both side volumes and
// the gathered ends share the same guide field. Offsets are measured
// perpendicular to the cut, so flyaways cannot criss-cross the part.
import {MathUtils} from 'three'
const {lerp:L,smoothstep:S}=MathUtils
const {sin,cos,PI:pi,sqrt,min,max,pow,exp}=Math
const bell=x=>exp(-x*x)
const hair=2,colour=(gain,hex=0xffffff)=>[hair,gain,hex]
const marks=[0,.063,.173,.291,.426,.578,.728,.869,1]
function spline(points,t){
 let i=0
 while(i<marks.length-2&&t>marks[i+1])i++
 const w=marks[i+1]-marks[i],u=(t-marks[i])/w,s=u*u
 const x=points[i],y=points[i+1]
 const a=i===0?y-x:(y-points[i-1])*w/(marks[i+1]-marks[i-1])
 const b=i===marks.length-2?y-x:(points[i+2]-x)*w/(marks[i+2]-marks[i])
 return x+(a+(3*(y-x)-2*a-b)*u+(2*(x-y)+a+b)*s)*u
}

// Each lane begins on a curved part, passes over the parietal ridge
// and ends near the jaw. The tucked side clears the ear while two
// small temple curls hang free.
export function sidePart({surface},rand,style,scalp){
 const left=style===20?-1:1,long=style===3?.018:0
 function head(u){
   const z=-.0848+.1728*u
   const x=-left*(.0156-.007*u+.00137*sin(u*4.1))*(1-S(u,.74,1))
   const y=.0115+.1014*sqrt(max(.061,1-(x/.102)**2-((z-.002)/.105)**2))
   return [x,y,z]
 }
 function guide(s,u,t,r=0,length=0,swing=0){
    const tucked=s!==left
    const front=1-S(u,.01,.327)
    const back=S(u,.862,1)
    const [cx,cy,cz]=head(u)
    const part=(.00021+.00012*sin(53*u))*(1-S(u,.369,.769))*S(u,.04,.128)
    const angle=(2.352+.039*sin(4.32*u+.7))*(1-u)
    const tuck=tucked?.649:.0171
    const edge=(1-u)*tuck
    const a=s*(angle-edge*S(t,.211,.627))
    const sideWave=tucked?.031:.069
    const flow=sideWave*sin(7.35*t+.47)+.043*cos(11.6*t+5.39*u)
    const theta=a+s*(flow+.069*front*S(t,.327,.614)+.013*sin(11.47*u+1.397))*(1-back)*S(t,.117,.419)
    const sn=sin(theta),cs=cos(theta)
    const zone=1-back
    const lift=(tucked?.837:1)*zone
    const off=front*(tucked?1:.372)
    const roll=(.0059*sin(6.88*u+.3)+.0022*sin(17.3*u+1.3))*zone
    const bend=.0027*sin(13.31*u)*zone
    const shoulder=.0038*bell((u-.34)/.236)
    // An inverted bob is a cut, not a flat cylindrical rim. Keep
    // the longer cheek frame, shorter nape and textured intermediate
    // lengths continuous through the under-cut and top layers.
    const feather=.0023*sin(41.6*u+.36*s)+.0019*sin(91.3*u)
    const span=.108+long+L(tucked?.012:.027,.001,S(u,0,.921))
       +.0063*sin(9.3*u+.437*s)+bend-.0069*back+feather
    const texture=.00079*sin(61*u+.79*t)+.00057*sin(104*u-2.58*t)+.00032*sin(207*u+3*t)
    const chunk=(.904*texture+.00028*cos(33*u-1.84*t))*zone
    const A=.078*sn
    const B=.082*sn
    const X=spline([
      cx+s*part,
      cx*.811+.0179*s*zone,
      cx*.529+A*.65,
      B+.0026*sn*lift,
      (.0951+shoulder-.0068*off)*sn,
      (.096+roll+shoulder-.0112*off)*sn,
      (.0926+.79*roll-.0023*off)*sn+.0026*sn*front,
      (.082+roll)*sn+.0019*sn*front,
      (.0707+roll)*sn+.0082*sn*front
    ],t)
    const Z=spline([
      cz,cz*.814+.0218*cs-.0049*front,
      cz*.479+.056*cs-.0116*front+.0031,
      .0073+.104*cs-.0025*front,
      .008+.1091*cs-.0018*front,
      .009+.1092*cs+.0027*front,
      .014+.1088*cs,
      .012+.1021*cs-.0097*front,
      .008+.0954*cs-(tucked?.0091:.0194)*front
    ],t)
    const Y=spline([
       cy,cy+.00256*lift+.00124*zone,
       L(cy,.103-.043*front,.382)-.00296*lift,
       .0678-.0304*front+.0012*zone,
       .0327-.0181*front,
       -.0175-.0136*front,
       -.0618-.0064*front,
       -.0868-.46*long-.0113*front,
       -span-length
    ],t)
    const stand=S(t,.082,.343)
    const liftTop=1-stand
    const density=.839+.094*sin(42.3*u+1.328*t)+.181*sin(87.9*u-1.336*t)+.087*sin(155.4*u+1.447*t)
    const radius=chunk*S(t,0,.12)+r
    const uv=.452+s*(.035+.405*u)+.0013*cos(27*u+4*t)
    const x=X+radius*sn*stand+.148*radius*zone*s*liftTop+swing*s*cs-.00047*(1-S(u,0,.17))*(1-S(t,0,.041))*s
    const y=Y+radius*liftTop
    const z=Z+radius*cs*stand-swing*s*sn
    const shade=density*(.704+.347*S(t,.011,.142)-.19*S(t,.895,1))
    return [x,y,z,shade,undefined,uv,5+t]
 }
 for(const s of [-1,1]){
    const f=raw=>s===1?1-raw:raw
    // Closed underlayer. Its front edge rolls under the swept lock.
    surface(hair,49,29,(u,t)=>guide(s,f(u),t),false)
    surface(colour(.652),21,13,(u,t)=>guide(s,f(1-u),t,-.0115),false)
    // Return the leading lock all the way to the measured skull.
    // Near the lower cheek it folds under the free ends instead.
    const inner=(v,t)=>{
       const p=guide(s,0,t),q=guide(s,.0045,t,-.0115)
       const jaw=S(t,.414,.641)
       const edge=scalp(p)
       const curve=sin(v*pi)
       const uv=p[5]
       for(let k=0;k<3;k++)p[k]=L(p[k],L(edge[k],q[k],jaw),v)
       p[0]+=.0012*curve*s-.0022*(1-S(t,0,.051))*v*s
       p[1]-=.0039*curve*(1-jaw)
       p[2]-=.0019*curve
       p[3]*=.911-.31*v
       p[5]=uv-.039*s*v
       return p
    }
    surface(colour(.912),8,29,(u,t)=>inner(1-f(u),t),false)
    for(let j=0;j<23;j++){
       const v=(j+.421+.19*rand())/23
       const a=.051*rand(),end=.223+.439*rand()
       const width=.0042+.023*rand()
       const bend=.0011+.0022*rand()
       surface(colour(.829+.571*rand()),1,10,(u,t)=>{
          const q=inner(v+(.5-f(u))*width*(1-.866*t),L(a,end,t))
          const rise=sin(t*2.744)
          q[1]-=.0021*rise
          q[2]-=bend*rise
          return q
       },false)
    }
    surface(colour(.776),43,5,(u,t)=>{
       const q=guide(s,f(u),1,-.0115*t)
       q[1]+=.008*t*t-.0018*sin(t*pi)
       return q
    },false)
    // Raised primary locks. A common parameterisation, overlapping
    // taper and consistent comb direction are important at eye level.
    const count=34
    for(let j=0;j<count;j++){
       const lane=(j+.446+.082*rand())/count
       const width=(.914+.429*rand())/count
       const height=.00127+.00344*rand()
       const start=.083*rand(),stop=.987+.013*rand()
       const len=.001+.0081*rand()
       const curl=(rand()-.5)*.0114
       surface(colour(.831+.489*rand()),3,16,(u,k)=>{
          const turn=S(k,.734,1)
          const half=(f(u)-.5)*width*(1-.91*turn)
          const v=L(start,stop,k)
          const x=min(1,max(0,lane+half+.00146*sin(5.87*v+.48*j)))
          const r=.00032+height*(.071+.966*sin(pi*u))*sin(2.81*k)
          const q=guide(s,x,v,r,len*turn,curl*turn)
          q[3]*=.866+.189*sin(pi*u)
          return q
       },false)
    }
    // Free ends break up the line of the bob and turn in towards
    // the neck. The very shortest hairs grow out from the part.
    for(let j=0;j<42;j++){
       const root=(j+.061+.773*rand())/42
       const short=j%4===1
       const fixed=root<.095?.114:0
       const a=short?.051*rand()+fixed:.39+.38*rand()
       const stop=short?.329+.134*rand():.933+.068*rand()
       const amplitude=.0012+.0057*rand()
       const width=.00128+.00341*rand()
       const length=.0017+.0073*rand()
       const side=(rand()-.5)*.0138
       const phase=.272*j
       surface(colour(.76+.721*rand()),1,11,(u,t)=>{
          const k=L(a,stop,t)
          const half=(f(u)-.5)*width*(1-.93*t*t)
          return guide(s,root+half,k,.00041+amplitude*sin(2.818*t),length*pow(t,3.1),side*sin(t*2.622+phase)*t)
       },false)
    }
    // A few forward locks fold in under the jaw. Their lower edges
    // cross, taper and separate before they touch the shirt collar.
    for(let j=0;j<8;j++){
       const lane=.008+.063*rand(),wide=.004+.011*rand()
       const arc=.0031+.0058*rand()
       const bend=.004+.008*rand()
       const phase=.03+.49*rand()
       const stop=.883+.109*rand()
       surface(colour(.87+.52*rand()),2,12,(u,t)=>{
          const k=L(.324+phase*.51,stop,t)
          const edge=S(t,.39,1)
          const x=lane+(f(u)-.5)*wide*(1-.932*edge)
          const q=guide(s,x,k,.0012+.0023*sin(pi*u))
          q[0]-=s*(arc*edge+bend*sin(3.17*t)*t)
          q[1]-=.007*edge
          q[2]-=sin(3.434*t)*arc+.0021*edge
          return q
       },false)
    }
    // Hollow-side fringe and the two sparser wisps by the ear.
    for(let j=0;j<21;j++){
       const center=.0038+.019*rand()
       const length=j<6?(s!==left?.536:.682)+.192*rand():.339+.227*rand()
       const thick=j<6?.0061+.0096*rand():.0015+.00317*rand()
       const arc=.00131+.00661*rand()
       const drop=.0041+.0117*rand()
       const start=.0224*rand()
       surface(colour(.779+.62*rand()),j<4?2:1,13,(u,t)=>{
          const v=L(start,length,t),fade=1-.992*t*t
          const x=center+(f(u)-.5)*thick*fade
          const q=guide(s,x,v,.00116+.00167*sin(pi*u))
          const bend=sin(t*1.68)
          q[1]-=bend*drop
          q[2]-=bend*(arc+.0031*S(v,.259,.638))
          q[0]-=bend*arc*s*(.72+(.452+.44*sin(t*6.41+j))*S(t,.166,.679))
          return q
       },false)
    }
 }
 // A tapered scalp part is visible on the top third only.
 surface([1,.182,0xc48973],2,12,(u,t)=>{
    const [x,y,z]=head(.049+t*.667)
    return [x+.00104*(u-.5)*(1-.936*t),y+.00021,z,.753+.21*sin(pi*u)]
 },false)
}
