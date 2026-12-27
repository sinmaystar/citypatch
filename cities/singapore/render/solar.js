// Singapore Standard Time. A fixed date keeps the sun's path repeatable
// for races and photography. East = X, north = -Z. NOAA fractional-year
// approximation for declination and the equation of time, UTC+8.
import {Vector3} from 'three'
const {PI,sin,cos,min,max,floor}=Math
const radians=PI/180,latitude=1.2867*radians,longitude=103.8544
export const wrapHour=t=>t-floor(t/24)*24
export const solarDate=360 // December 26, non-leap year
export function solar(hour,out=new Vector3(),day=solarDate){
 const y=2*PI/365*(day-1+(hour-12)/24)
 const eq=229.18*(.000075+.001868*cos(y)-.032077*sin(y)-.014615*cos(2*y)-.040849*sin(2*y))
 const dec=.006918-.399912*cos(y)+.070257*sin(y)-.006758*cos(2*y)+.000907*sin(2*y)-.002697*cos(3*y)+.00148*sin(3*y)
 const angle=(hour*15+eq*.25+longitude-120-180)*radians
 return out.set(-cos(dec)*sin(angle),
  cos(latitude)*cos(dec)*cos(angle)+sin(latitude)*sin(dec),
  sin(latitude)*cos(dec)*cos(angle)-cos(latitude)*sin(dec))
}
export const hhmm=h=>{
 const t=floor(wrapHour(h)*60+.00001)%1440
 return String(floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
}
export function skyMotion(minutes,weather){
 const h=wrapHour(minutes/60)
 const step=(a,b,x)=>{const p=min(1,max(0,(x-a)/(b-a)));return p*p*(3-2*p)}
 // A moving bank of clouds, a short local shower, then gaps in the cloud
 // cover with wet streets. No network request or time-of-day dependency.
 const pulse=(a,b,c,d)=>step(a,b,h)*(1-step(c,d,h))
 const clouds=pulse(5.1,6.6,7.6,9.5)*.48+pulse(11.82,13.31,14.37,15.86)*.93+pulse(16.87,17.54,18,18.85)*.78+pulse(21.1,22.16,22.89,23.91)*.96
 const rain=pulse(13.02,13.36,13.84,14.31)*.98+pulse(17.39,17.54,17.76,18.07)*.63+pulse(22.08,22.29,22.59,22.78)*.89
 const water=pulse(13.12,13.46,14.21,15.45)+pulse(17.43,17.64,18.09,19.26)*.74+pulse(22.13,22.37,22.99,23.98)
 switch(weather){
  case 'clear':return [0,0,0]
  case 'cloud':return [.89,0,.04]
  case 'squall':return [1,1,1]
  case 'damp':return [.27,0,.92]
  default:return [clouds,rain,water]
 }
}
