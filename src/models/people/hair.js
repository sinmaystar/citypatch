// Closed undercoat fitted to each Blender skull. Hair groups grow
// along guide curves over the crown. No alpha cards, even at the ends.
import {MathUtils} from 'three'
import {shortSweep} from './crop.js'
import {sidePart} from './lob.js'
import {male,female} from '../../../art/sg-people-scalp.js'
const {sin,cos,PI:pi,abs,floor,exp,max,min}=Math
const {lerp:L,smoothstep:S}=MathUtils
const tau=2*pi,hair=2,trim=7
const shade=(slot,n,c=0xffffff)=>[slot,n,c]
const profiles=[male,female].map(s=>Uint8Array.from(atob(s),v=>v.charCodeAt(0)))
const bell=x=>exp(-x*x)
function scalp(data,u,t){
   const k=(u+2)*96,i=floor(k),l=min(32.99,t/.072),j=floor(l)
   const row=n=>L(data[n*96+i%96],data[n*96+(i+1)%96],k-i)
   return .039+L(row(j),row(j+1),l-j)/2500
}
const headAngle=u=>abs(u-floor(u+.5))*360
export function haircut(b,fitted,runner,longHair,style){
 const {surface}=b,data=profiles[+fitted]
 const cropped=style===17||style===26||style===9||style===12||style===15||runner||style===6
 const combed=style===21||style===24||style===29||style===0||style===7||style===13
 const layered=!runner&&fitted&&!longHair
 const fringe=style===1||style===4||style===10
 const side=[24,30,0,1,16,20].includes(style)?1:-1
 let seed=4017+137*style
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function limit(u){
    const f=headAngle(u),a=tau*u
    const ear=2.26-(longHair?.684:style===21?.719:.778)*S(f,42,89)+.103*bell((f-108)/10.6)-.087*S(f,104,131)
    const edge=(style===21?.981:layered?1.014:combed?.922:fringe?1.059:fitted?.984:1.069)+.052*sin(a)*side
    const part=bell((f-139)/13)*(style===21?.116:combed?.166:fitted?.067:.089)
    const wave=.026*sin(a*4+.71)+.015*cos(9*a)+.006*sin(17*a)
    const hairline=L(ear,edge,S(f,108,151))-part+.054*bell((f-111)/8.35)
    return hairline+wave*(combed?.53:1)+.0042*sin(48*a)+.032*cos(5*a)*S(cos(a),.13,.872)
 }
 function point(u,t,angle,spread=0){
    const f=headAngle(u),a=tau*u,c=cos(a),s=sin(a)
    const fore=S(f,98,153),lift=S(angle,.04,.496)
    const fade=S(t,longHair?.798:.619,.963)
    const crest=style===21?.0078:combed?.0118:cropped?.0076:layered?.0051:.0146
    const bulk=(style===21?.0034:combed?.0056:layered?.0021:fringe?.0036:.00068)*fore
    const part=bell((s-.328*side-.271*side*(1-t))/.079)*fore*(style===21?.0023:combed?.0046:layered?.0053:.00113)
    const root=L(crest,crest+bulk-part,lift)
    const ripple=.00063*sin(19*a+3.2*t)+.00041*sin(13*a-5*t)
    const liftLine=.0015+(cropped?.00032:combed?.0015:.00256)*fore
    const depth=L(root,liftLine,fade)+spread+ripple*sin(t*pi)
    // Compress the crown under the cap, leaving the nape and uncovered
    // runners alone. The cap band sits just above the temples.
    const free=scalp(data,u,angle)+depth-.012*S(t,.946,1.)
    const radius=runner&&style!==23?free-.004*S(.013+free*cos(angle),.02,.04):free
    const x=s*sin(angle)*radius+.0051*side*(1-S(angle,.111,1.367))
    const y=.013+radius*cos(angle)
    const z=.006+radius*c*sin(angle)
    const u0=u-(combed?.071:fringe?.061:.032)*side*(1-t)*fore+.0036*sin(5*a+6*t)+.0121*sin(pi*t)*sin(2*a+t)
    const undercut=.392*fade*(1-fore)*(combed||cropped?1:.238)
    const tone=(.936+.148*cos(122*u0)+.076*sin(177*u0+6*t))*(1+undercut)
    return [x,y,z,tone,undefined,u0,t]
 }
 surface(hair,109,19,(u,t)=>{
    const q=point(u,t,limit(u)*min(t/.947,1))
    q[6]=1.28+(longHair?t**3.77:t)*(1-(style===21?.183:0)*S(headAngle(u),115,146))
    return q
 })
 if(layered){
    sidePart(b,rand,style,([x,y,z])=>{
       const v=y-.013,w=z-.006,r=Math.hypot(x,v,w)
       const a=Math.atan2(x,w)/tau,t=Math.acos(v/r)
       const k=(scalp(data,a,t)-.00167)/r
       return [x*k,.013+v*k,.006+w*k]
    })
    return
 }
 if(style===21)shortSweep(b,rand,point,limit)
 const n=style===21?0:longHair?29:cropped?24:combed?61:56
 for(let j=0;j<n;j++){
    const end=longHair?.414+.175*(j+rand())/n:.26+.48*(j+rand())/n
    const front=S(end,.309,.42)*(1-S(end,.596,.693))
    const arc=side*(.014+.055*front)*(.942+.103*rand())
    const root=.081+.323*rand(),tip=.869+.086*rand()
    const width=.0054+.0119*rand()
    const depth=.0012+.0033*rand()
    const extra=(fringe?.119:combed?.069:.079)*(.343+.739*rand())*(.289+.711*front)
    const start=limit(end+arc)*root/.947,stop=(limit(end)+extra)*min(1,tip/.947)
    surface(shade(hair,.621+.722*rand()),2,cropped?7:12,(u,t)=>{
       const lane=(u-.5)*width*(.921-.898*t*t+.263*sin(pi*t))
       const v=end+arc*(1-t)+lane+.0047*sin(t*5.19+j)
       const swell=.00034+depth*(.374+.726*sin(pi*u))*sin(t*3.103)
       const q=point(v,L(root,tip,t),L(start,stop,t),swell)
       const strand=1-S(t,.671,1)
       if(headAngle(end)<134)q[6]=1.28+.66*(1-.124*fitted)+.222*(1-strand)
       q[3]*=.831+.194*sin(pi*u)+.087*t
       q[5]=end+lane+.0018*sin(t*4.17+j)
       return q
    },false)
 }
 // Short flyaways around the hairline are narrower than a millimetre.
 const short=style===21?113:longHair?51:cropped?38:108
 for(let j=0;j<short;j++){
    const end=longHair?.394+.211*(j+rand())/short:.287+.423*(j+rand())/short
    const arc=side*(.0111+.012*rand())
    const width=.00096+.00228*rand()
    const a0=limit(end+arc)*(.653+.176*rand())
    const a1=limit(end)+.007+(.009+rand()*.063)*(style===21?.643:combed?.754:1)
    const spread=.00081+.00158*rand()
    surface(shade(hair,.741+.813*rand()),1,6,(u,t)=>{
       const lane=(u-.5)*width*(1-.935*t)
       const angle=end+lane+arc*(1-t)+.0028*sin(t*5.18+j)
       const q=point(angle,.688+.254*t,L(a0,a1,t),.00027+spread*sin(t*2.99))
       if(style===21){q[6]=1.28+.52+.281*t;q[3]*=.823+.244*t}
       q[5]=end+lane
       return q
    },false)
 }
 if(!layered){
    // Soft sideburns grow down and back, following the sampled skull
    // even behind the ear. Keep the tips subpixel and the roots flush.
    const count=runner?17:combed?31:24
    for(const sign of [-1,1])for(let j=0;j<count;j++){
       const base=.204+.175*(j+.11+.763*rand())/count
       const offset=.0039+.0137*rand(),rise=.044+.108*rand()
       const width=.00078+.00143*rand()
       const length=longHair?.017+.061*rand():.083+.084*rand()
       surface(shade(hair,.822+.669*rand()),1,6,(u,t)=>{
          const lane=(u-.5)*width*(1-.96*t)
          const v=sign*(base+offset*(1-t))+lane
          const angle=limit(v)+t*length-rise*(1-t)
          const p=point(v,.807+.139*t,angle,.00029+.00051*sin(pi*t))
          p[3]*=.817+.36*t;p[6]=longHair?1.897+.153*t:2.049+.207*t
          return p
       },false)
    }
 }
 if(longHair){tieBack(b,rand,runner,style);templeSweep(b,rand,runner,point,limit)}

}

// Hair pulled into a knot follows the line from the temple to the
// nape. The rooted layer stays on the head when the knot swings.
function templeSweep({surface},rand,runner,point,limit){
 const guide=(s,k,t,height=0)=>{
    const end=runner?1.061:1.563
    const start=.439-.062*k
    const u=s*(start*(1-t)+.021*t+.022*sin(pi*t)*k)
    const envelope=limit(u)-.014
    const top=L(.306,end-.459,t)-.146*sin(pi*t)
    const degree=360*abs(u)
    const skull=.979+.625*(1-S(degree,104,151))+.665*(1-S(degree,43,91))
    const edge=L(.247*envelope+.753*skull,end+.517,S(t,.741,1))
    const bend=.021*sin(t*9.41+.199)+.011*sin(7.2*k-3.1*t)
    const arc=L(.844,end-.167,t)+.048*sin(pi*t)
    const angle=L(top,arc,k)+(edge-arc)*k*k*k+bend
    const cover=S(t,0,.189)*(1-S(t,.84,1))*S(k,0,.221)
    const off=(.0015+.00082*sin(63.7*k+1.142*t)+.00051*cos(92.14*k-2.693*t))*cover
    const rise=height+off+.00091-.00161*(1-S(t,.018,.136))-.00256*(1-S(k,0,.164))-.0034*S(k,.967,1)
    const p=point(u,min(.944,angle/skull*.937),angle,rise)
    p[3]=(.963+.061*cos(42.1*k+1.27*t)-.062*sin(93.3*k))*(.788+.463*cover)
    p[5]=.192*k+.0021*sin(14.2*k+2.86*t)
    p[6]=.239+.751*t
    return p
 }
 for(const s of [-1,1]){
    const side=k=>s===1?k:1-k
    surface(shade(hair,.925),27,24,(k,t)=>guide(s,side(k),t),false)
    for(let j=0;j<22;j++){
       const k=(j+.19+rand()*.647)/22
       const start=.032+.147*rand(),end=.836+.144*rand(),width=.0167+.031*rand()
       const swell=.00186+.0012*rand()
       surface(shade(hair,.819+.452*rand()),2,13,(x,t)=>{
          const v=k+width*(side(x)-.5)*(1-.681*t)+.0057*sin(t*6.391+j)
          const p=guide(s,v,L(start,end,t),swell*sin(t*pi)*(.232+.706*sin(pi*x)))
          return p
       },false)
    }
    for(let j=0;j<29;j++){
       const lane=rand(),span=.012+.014*rand()
       const tip=.012+.101*rand(),bend=.018+.026*rand()
       surface(shade(hair,.77+.551*rand()),1,9,(x,t)=>{
          const k=lane+(side(x)-.5)*span*(1-.91*t)
          const p=guide(s,.927+.073*k+.021*t,t*.673+tip,.00191*sin(t*pi))
          p[1]-=.114*sin(t*pi)*bend
          return p
       },false)
    }
 }
}
function tieBack({ell,loft,surface},rand,runner,style){
 const h=runner?.049:style===1?.036:.013
 const z=runner?.087:.091
 ell(hair,0,h,z,.038,.04,.027,13)
 loft(shade(trim,.58),[[.011,.024,.021],[.009,.029,.028],[.003,.031,.028],[-.005,.029,.028],[-.012,.026,.022]],0,h,z+.016,16)
 const length=runner?.174:style===30?.158:.218
 // comb.y in 3..4 marks the suspended part of the knot. The vertex
 // shader bends the full section, including the fine tips, under gravity.
 function lock(u,t,relief=0){
    const w=t*tau,a=u*tau+.34*sin(4.217*t)
    const radius=(.018+.014*S(t,0,.233))*(1-.27*t-.721*S(t,.534,1.04))
    const r=radius*(1+.053*sin(9*a+w)+.036*cos(14*a-w))+relief
    const x=.0052*sin(w-.261)+.0084*t*t+r*sin(a)
    const y=h-length*t+.0016*cos(11*a)*t
    const depth=z+.016+.033*(1-exp(-7.02*t))+.014*t-.0045*sin(w)
    const tone=.884+.143*cos(7*a+.47*w)+.118*sin(11*a-w)
    return [x,y,depth+r*cos(a)*.828,tone,undefined,.253+.283*u,3+t]
 }
 surface(hair,22,16,(u,t)=>lock(u,t))
 for(let j=0;j<22;j++){
    const root=(j+rand())/22
    const tip=.826+.247*rand()
    const span=.029+.043*rand(),offset=.0011+.0056*rand()
    const bend=.093*rand()
    surface(shade(hair,.69+.641*rand()),3,13,(u,t)=>{
        const v=t*tip
        const lane=span*(u-.5)*(1-.956*t*t)
        const a=root+lane+bend*(1-t)+.018*sin(7.11*t+j)
        const relief=.00023+offset*(.312+.674*sin(pi*u))*sin(2.82*t)+.0024*t*t
        const p=lock(a,v,relief)
        p[3]*=.796+.32*sin(u*pi);p[5]=.314+(root+lane)*.284
        return p
    },false)
 }
}
