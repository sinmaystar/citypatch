const {PI,sin,cos,floor}=Math
const radians=PI/180
export const wrapHour=t=>t-floor(t/24)*24

// NOAA fractional-year approximation. X east and -Z north.
export function solarPosition(hour,out,day,lat,longitude,utcOffset){
 const latitude=lat*radians
 const y=2*PI/365*(day-1+(hour-12)/24)
 const eq=229.18*(.000075+.001868*cos(y)-.032077*sin(y)-.014615*cos(2*y)-.040849*sin(2*y))
 const dec=.006918-.399912*cos(y)+.070257*sin(y)-.006758*cos(2*y)+.000907*sin(2*y)-.002697*cos(3*y)+.00148*sin(3*y)
 const angle=(hour*15+eq*.25+longitude-utcOffset*15-180)*radians
 return out.set(-cos(dec)*sin(angle),
  cos(latitude)*cos(dec)*cos(angle)+sin(latitude)*sin(dec),
  sin(latitude)*cos(dec)*cos(angle)-cos(latitude)*sin(dec))
}
export const hhmm=h=>{
 const t=floor(wrapHour(h)*60+.00001)%1440
 return String(floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
}
