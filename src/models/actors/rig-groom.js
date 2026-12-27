// The head and the 96 × 34 scalp cross-sections use the same local origin.
// Guide locks follow the scalp even behind the ears and on the hairline.
// At distance the material's broad comb direction carries the silhouette.
import {scalp} from '../../../art/sg-people-profile.js'
import {MathUtils} from 'three'
const {lerp:L,smoothstep:S}=MathUtils
const {sin,cos,abs,exp,PI,max,min,floor}=Math
const tau=2*PI
const bell=x=>exp(-x*x)
const guide=Uint8Array.from(atob(scalp),v=>v.charCodeAt(0))
function sample(u,t){
 const i=(u+2)*96,j=min(32.99,t/.072)
 const a=floor(i),b=floor(j),k=a%96,l=(a+1)%96
 const q=r=>L(guide[96*r+k],guide[96*r+l],i-a)
 return .055+L(q(b),q(b+1),j-b)/3000
}
function limit(u){
 const a=u*tau,c=cos(a),s=sin(a),f=abs((u+.5)-floor(u+.5)-.5)*360
 const fore=S(f,108,166)
 const notch=exp(-Math.pow((f-108.12)/6.913,4)),corner=bell((f-139)/13)
 const nape=(.024*sin(a*7)+.071*cos(3*a)+.018*cos(11*a+1.3))*S(c,.104,.801)
 const curtain=.998+.067*S(s,-.366,.553)+.037*sin(6*a)+.018*cos(9*a)+.029*sin(a*4-.77)
 const arc=2.214-.054*abs(s)-.644*S(f,42,79)+.269*notch-.099*S(f,101,127)
 const tip=L(arc,curtain,S(f,113,143))-corner*.154+nape
 const stroke=(.0083*sin(22*a)+.0077*cos(15*a+1.53)+.0066*cos(39*a)+.0081*sin(51*a))*(.771+.663*fore)
 return tip+stroke*.549
}
function lockPoint(u,ratio,offset=0,fringe=0,guide=undefined){
 const a=u*tau,c=cos(a),s=sin(a),f=abs((u+.5)-floor(u+.5)-.5)*360
 const fore=S(f,108,166)
 const tip=limit(u)
 const end=tip+fringe
 const d=min(ratio/.947,1)
 const t=guide??end*d
 const spread=.48+.52*S(f,92,177)
 const lift=.0132-.011*S(d,.143,.798)
 const wave=sin(16*a+6*d)*.00051+sin(25*a+7.16*d)*.00036
 const part=.00586*bell((u-.432-.081*(1-d))/.022)*S(f,108,139)
 const base=.00106+.00048*S(tip,1.011,2.841)
 const slope=S(t,0,.433)
 const quiff=.0048*fore+.00337*fore*bell((s+.41)/.577)
 const high=.0117+((lift+quiff-part)*(.951+.089*sin(4*a)*sin(PI*.84*d))-.0117)*slope
 const fall=S(d,.632*spread,.975)
 const skin=sample(u,t)
 // Keep the last tapered undercoat ring outside the temple even
 // between guide samples. Lock roots fade back to the skin colour.
 const recessed=-.00025*fall*S(d,.773,.937)*(1-.61*fore)
 const r=skin+L(high,base+.00221*fore,fall)+wave*sin(d*2.62)+offset-recessed-.012*S(ratio,.941,1)
 const y=.013+r*cos(t)
 const crest=.00188*S(f,108,166)*S(d,.54,.737)
 const x=r*s*sin(t)-.0094*S(y,.058,.13)
 const z=.006+r*c*sin(t)-crest
 const u0=u-.074*(1-d)*S(f,98,141)+.0041*sin(6*d+4*a)+.016*sin(2*a+d)*sin(d*PI)
 const light=(.974+.139*sin(u0*114)+.147*cos(u0*89+2*d))*(1+.624*S(d,.64,1)*(1-fore))
 return [x,y,z,light,undefined,u0,ratio]
}
export function groom({surface}){
 surface(2,147,36,(u,t)=>lockPoint(u,t))
 let seed=2123
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 // Use fine curved sections with tapered edges over a closed undercoat.
 // They have no alpha test, so motion and the shadow pass stay stable.
 for(let j=0;j<137;j++){
   const x=j<86?.286+.431*(j+random())/86:(j+random()-86)/51
   const high=S(x,.29,.394)*(1-S(x,.612,.713))
   const long=high>.21
   const width=.0031+random()*.0069
   const sweep=(.003+.084*high)*(.477+.614*random())
   const curl=(.0045+.0061*random())*high
   const root=long?.06+.242*random():.14+.42*random()
   const stop=.879+.079*random()
   const spike=(.0011+.00366*random())*(.47+.53*high)
   const edge=(.017+.091*random())*(.453+.547*high)
   const gray=.773+.498*random()
   // Interpolate polar angle along each lock. Driving it by the moving
   // longitude made a lock crossing the temple notch zigzag in profile.
   const t0=limit(x+sweep)*root/.947,t1=(limit(x)+edge)*min(1,stop/.947)
   surface([2,gray,0xffffff],2,long?13:9,(u,t)=>{
      const arc=(u-.5)*width*(.93-.917*t*t+.28*sin(PI*t))
      const a=x+arc+sweep*(1-t)+curl*sin(6*t+.919*j)
      const lift=(.00053+.83*spike*sin(PI*u)+.41*spike)*sin(t*2.98)+.00032
      const q=lockPoint(a,L(root,stop,t),lift,0,L(t0,t1,t))
      q[3]*=.8+.218*sin(PI*u)+.114*t
      q[5]=x+arc+.0013*sin(3*t+j)
      q[6]=min(.994,.947*L(t0,t1,t)/limit(a))
      return q
   },false)
 }
 // Short broken layers follow the taper above the ears. Their widths
 // fall below a hair group at the tips, where the scalp colour takes over.
 for(let i=0;i<114;i++){
    const sign=i%2?1:-1
    const x=(.032+.287*random())*sign
    const depth=.226+.437*random(),tip=.684+.285*random()
    const curve=sign*(.017+.048*random())
    const width=.0026+.0053*random()
    const t0=limit(x+curve)*depth/.947,t1=(limit(x)+.01)*min(tip/.947,1)
    surface([2,.742+.367*random(),0xffffff],2,8,(u,t)=>{
      const lane=(u-.5)*width*(1-.98*t*t)
      const offset=.00034+(.00062+.00172*sin(PI*u))*sin(t*PI)
      const angle=x+curve*(1-t)+.0048*sin(t*4.27+i)+lane
      const q=lockPoint(angle,L(depth,tip,t),offset,0,L(t0,t1,t))
      q[5]=x+lane+.00271*sin(2.73*t+i*.57)
      q[6]=min(.994,.947*L(t0,t1,t)/limit(angle))
      return q
    },false)
 }
 // Tapered groups of fine hairs cross the edge, avoiding an unbroken
 // painted line around the forehead and the trimmed sides.
 for(let i=0;i<167;i++){
    const x=.267+.464*(i+random())/167,fade=S(x,.31,.39)*(1-S(x,.594,.689))
    const width=.00073+.00064*random(),offset=.00217*random()
    const arc=(.0036+.0147*fade)*(.713+.667*random())
    const t0=limit(x+arc)*(.702+.124*random()),t1=limit(x)+.014+.074*random()
    surface([2,.837+.763*random(),0xffffff],2,7,(u,t)=>{
       const lane=(u-.5)*width*(1-.986*t*t)
       const angle=x+arc*(1-t)+lane+.0019*sin(t*4.251+i)
       const q=lockPoint(angle,.782+.164*t,.0002+offset*(.61+.39*sin(u*PI))*sin(t*PI),0,L(t0,t1,t))
       q[5]=x+lane;q[6]=.709+.237*t
       return q
    },false)
 }
}
