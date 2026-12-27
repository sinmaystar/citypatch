// Short side fade. Each lock grows in a single swept field, with
// a broken edge above the temples and a lower part at the small side.
const {sin,cos,PI:pi,abs,max,min,exp}=Math
const blend=(a,b,t)=>a+(b-a)*t
const smooth=(x,a,b)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
const bell=x=>exp(-x*x)
export function shortSweep({surface},rand,point,limit){
 const hair=2
 const profile=(u,t,relief=0)=>{
   const centre=smooth(u,.228,.461)*(1-smooth(u,.559,.774))
   const arch=.0174+.0831*centre
   const toward=u-arch*(1-t)+.0048*sin(4.77*t+.651)*centre
   const shape=limit(u)
   const curl=.081*bell((u-.558)/.074)-.042*bell((u-.413)/.029)
   const rise=smooth(t,.098,.372)*(1-smooth(t,.574,.978))*(.0014+.0062*centre)+.00381*centre*bell((t-.627)/.208)
   // Break the edge of the fringe into unequal sections. Larger locks
   // end together higher at the temple, then overlap finer pointed tips.
   const points=smooth(t,.69,.948)*centre*(.019*sin(98*u+.74)+.009*sin(172*u+1.8))
   const root=t*(shape+.038*centre+curl)+points
   const k=t+.013*sin(31*u+.38)*t
   const q=point(toward,min(.943,k),root,rise+relief-.0033*(1-smooth(t,.014,.217)))
   q[0]+=.0061*smooth(t,.09,.426)*bell((t-.428)/.251)*centre
   q[1]+=.0013*sin(16.63*u+4.972*t)*centre
   q[5]=u-.027*t*centre
   q[6]=.122+.872*t
   return q
 }
 // Around the whorl hair curves across the crown before splitting
 // into the bangs and sides. Start off axis to break the radial pole
 // of the fitted undercoat. Match the outside angle at the temples.
 const crown=(u,t,h)=>{
    const a=u*2*pi+.986*(1-t)**2+.124*(1-t)
    const r=t*.786
    const x=sin(a)*r+.217*(1-t)**2,z=cos(a)*r+.149*(1-t)
    const v=Math.atan2(x,z)/(2*pi)+1
    const angle=Math.hypot(x,z)
    const q=point(v,angle*.753,angle,h-.0048*smooth(t,.736,.994))
    q[5]=u;q[6]=.013+.485*t
    q[3]*=.863+.183*smooth(t,.003,.281)
    return q
 }
 surface([hair,.987,0xffffff],74,14,(u,t)=>{
    return crown(u,t,(.00194+.00124*sin(u*97.13+6*t))*sin(t*pi))
 })
 for(let j=0;j<73;j++){
    const u=(j+.16+.61*rand())/73,w=.008+.014*rand()
    const start=.019+.343*rand(),stop=.673+.312*rand()
    const height=.0021+.0032*rand()
    surface([hair,.761+.573*rand(),0xffffff],2,8,(i,k)=>{
      const v=u+(i-.5)*w*(1-.917*k*k)
      const t=blend(start,stop,k)
      return crown(v,t,.00031+height*(.367+.616*sin(i*pi))*sin(2.989*k))
    },false)
 }
 // The raised volume is tucked directly into the buzzed temple.
 surface([hair,.957,0xffffff],63,19,(u,t)=>{
    const v=.276+.456*u,k=.052+t*.882
    const side=1-smooth(u,0,.197)+smooth(u,.84,1)
    const d=.00167*sin(102*v+2.71*k)+.00083*sin(217*v-2.192*k)
    const p=profile(v,k,d-.0056*(side+(1-smooth(t,.033,.119)))-.0106*smooth(t,.78,1))
    p[3]*=.739+.343*smooth(t,.018,.461)
    return p
 },false)
 for(let j=0;j<67;j++){
    const a=.259+.483*(j+.21+.58*rand())/67
    const w=.0073+.0081*rand()
    const h=.0011+.0031*rand()
    const start=.188+.351*rand(),stop=.858+.078*rand()
    const drift=(rand()-.5)*.0095
    surface([hair,.762+.466*rand(),0xffffff],3,12,(u,t)=>{
       const k=blend(start,stop,t),wide=.83+.165*sin(t*pi)-.811*t**3
       const v=a+(u-.5)*w*wide+drift*(1-t)
       const s=.00017+h*(.097+.891*sin(pi*u))*sin(2.67*t)
       const p=profile(v,k,s)
       p[3]*=.819+.196*sin(u*pi)
       return p
    },false)
 }
 for(let j=0;j<127;j++){
    const v=.284+.433*(j+.87*rand())/127
    const start=.312+.428*rand(),stop=.851+.137*rand()
    const w=.00054+.00169*rand(),h=.00021+.00337*rand()
    const sway=.0033*rand()
    surface([hair,.733+.697*rand(),0xffffff],1,8,(u,t)=>{
       const x=v+(u-.5)*w*(1-.941*t)+sway*sin(3.213*t)
       const p=profile(x,blend(start,stop,t),.00038+h*sin(t*2.267))
       return p
    },false)
 }
}
