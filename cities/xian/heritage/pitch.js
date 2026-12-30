const {abs,min,max}=Math

export const upsweep=(t,u,rise,kick)=>rise*(.32*t+.68*t*t)+kick*u**8*(1-t)**2
export const gableRise=t=>.38*t+.62*t*t
export const straightRise=t=>t*(.49+.51*t)

// Outside the two gable ends the side hip always wins. Extending the
// central ridge there leaves an invisible shelf above the end tiles.
export function roofLevel(site,x,z){
 const {w,d,y,h,portal}=site,{roof,main,eave}=portal
 const dx=abs(x-site.x),dz=abs(z-site.z)
 if(!main){
  if(dz<.149)return y+h+.039+max(0,1-(w-dx)/.88)*.33
  return y+eave+(h-eave-.37)*straightRise(1-dz/d)
 }
 return y+hipLevel(roof,dx,dz)
}

export function hipLevel({w,d,eave,run,rise,kick,peak},dx,dz){
 const inset=min(w-dx,d-dz)
 if(inset<run){
  const ratio=w-dx<d-dz?dz/(d-inset):dx/(w-inset)
  return eave+upsweep(inset/run,ratio,rise,kick)
 }
 const t=1-dz/(d-run)
 const cap=eave+rise+(peak-eave-rise)*gableRise(t)
 return cap+.26*t**3*(dx/(w-run))**8+(dz<.15?.166:0)
}
