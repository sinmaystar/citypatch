// The visor and the glasses share the head bone. Rims and lenses
// follow the same front curve so the outline holds up from the side.
const {PI,sin,cos,sign,abs,pow,sqrt,max}=Math
const tau=2*PI
const cloth=k=>[7,k,0xffffff]
const seam=[0,1,0xa89d8e]
const frame=[0,1,0x232527],metal=[0,1,0x929590]
export function runningCap({surface,ell}){
 function panel(u,t,r=0){
    const a=u*tau,angle=t*1.574,s=sin(angle)
    const gather=.00106*sin(6*a-1.5*t)**2*s
    const front=max(-cos(a),0)
    const x=(.0882+r+gather)*sin(a)*s
    const z=.004+(.1105+r+gather+.0078*front*s)*cos(a)*s
    const y=.0295+(.1063+r)*cos(angle)+.0044*s*front-.0053*cos(a)*s+.0016*front
    return [x,y,z,.829+.164*sin(6*a+.85)**2]
 }
 surface(cloth(1),39,13,(u,t)=>panel(u,t))
 surface(cloth(.693),39,4,(u,t)=>panel(u,.964+.052*t,.0009*sin(t*PI)))
 for(let i=0;i<6;i++){
    const angle=(i+.5)/6
    surface(cloth(.63),3,11,(u,t)=>panel(angle+(u-.5)*.0053,.04+.93*t,.00018+.00046*sin(u*PI)),false)
    const p=panel(angle+.084,.576,-.00084)
    ell(cloth(.448),p[0],p[1],p[2],.0028,.0024,.0028,6)
 }
 ell(cloth(.78),0,.1354,.004,.0076,.0028,.0076,9)
 // A slightly concave front edge, contrasting underside and double
 // row of top-stitching. The temples clear both sunglass hinges.
 function bill(u,t,d=0){
    const v=2*u-1
    const x=.0861*v*(.924+.076*sin(t*PI))
    const r=sqrt(max(0,1-v*v))
    const y=.0482-.0172*v*v-.0106*t-.0022*t*t+d
    const z=-.023-.059*r-.027*t-.072*t*r
    return [x,y,z]
 }
 surface(cloth(.914),31,7,(u,t)=>bill(1-u,t),false)
 surface(cloth(.342),26,3,(u,t)=>bill(u,t,-.0034),false)
 surface(cloth(.583),31,3,(u,t)=>bill(1-u,1,-.0034*t),false)
 for(const lane of [.808,.887])surface(cloth(1.294),26,2,(u,t)=>bill(1-u,lane+t*.011,.00051),false)
 // A pair of reflective sewn chevrons, original and brand-free.
 for(const s of [-1,1])surface(seam,4,2,(u,t)=>panel(.5+s*.0091+(u-.5)*.019,.794+.044*t+s*.026*(u-.5),.00117),false)
}

export function sunglasses({surface,rod,ell},sport){
 function lens(u,t,side,d=0){
   const a=tau*u
   const f=x=>sign(x)*pow(abs(x),sport?.759:.644)
   const w=sport?.0312:.02662
   const h=sport?.0194:.02052
   const q=f(sin(a))*t,r=f(cos(a))*t
   const x=.03422+w*q+.0019*r
   const y=-.001+h*r+.0015*q+.0026*r*q
   const z=-.1032+(sport?5.88:4.39)*x*x+.00477*r*r+d
   return [x*side,y,z]
 }
 for(const side of [-1,1]){
    const along=u=>side>0?u:1-u
    surface([0,1,sport?0x293737:0x3a332f],26,6,(u,t)=>{
       const p=lens(along(u),t,side)
       return [...p,.832+.062*cos(u*tau),undefined,-4.35,+sport]
    })
    surface(frame,26,6,(u,t)=>{
      const p=lens(along(u),.997-.0608*cos(PI*t),side,-.0031*sin(t*PI)-.0003)
      return p
    })
    const a=lens(.25,1,side),b=[.0754*side,.003,-.063],c=[.077*side,.007,.007]
    rod(frame,a,b,.0032,.0036,7)
    rod(frame,b,c,.0033,.0019,7)
    rod(frame,c,[.074*side,-.004,.018],.002,.0018,6)
    ell(metal,a[0],a[1],a[2]-.0021,.0018,.0012,.0009,7)
    const inner=lens(.817,1,side)
    rod(frame,[0,sport?.0057:.0083,-.108],inner,.0023,.0018,7)
    ell(frame,0,sport?.0057:.0083,-.108,.0029,.0024,.0025,7)
    ell(frame,.0096*side,-.006,-.096,.0031,.0054,.0028,7)
 }
}
