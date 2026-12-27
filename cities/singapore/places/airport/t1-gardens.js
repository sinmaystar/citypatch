// Airport Boulevard is a sequence of clipped planting islands between
// divided carriageways. Keep junction sight triangles and elevated walkways
// clear. Placement is inferred from the surveyed road and bridge envelopes.
import {CityKit,occupied,hash} from '../../streets/kit.js'
const {sin,cos,hypot,ceil,max,min,abs}=Math
const yaw=.40362,c=cos(yaw),s=sin(yaw),X=11986.86,Z=-9412.2
const at=(u,v)=>[X+c*u-s*v,Z+s*u+c*v]
const strips=[
  // west curb, Jewel, east curb
  [-135.8,-95,-133.9,-56,4.4,3],[-133.2,-53,-133.8,37,5.3,0],[-133.3,39,-122.1,62.4,4.4,3],
  [-112.145,-64,-111.364,35,2.42,3],[-110.48,37.5,-106.31,58.4,2.1,0],
  [-104.7,-59,-104.2,27,4.5,0],
  [112.75,-58,113.72,16,1.57,0],[136.8,-92,135.183,-5,4.9,3],
  [127.3,-82,127.104,-18,1.6,0],[94.65,-61,98.43,-17,3.5,0],[103.4,-17,103.513,18,2.53,3],
  // road to Jewel and T3
  [-94.3,63,-81.8,76,3.9,3],[-58.7,91.4,-31.8,113.87,4.3,3],
  [-28.53,115.7,-11.877,125.083,3.51,3],[12,126.4,33.1,115.63,3.493,3],
  [34.45,114.74,52.63,98.68,3.73,3],[-76.64,96,-56.69,110.895,2.71,0],
  [-128.68,91.44,-98.78,96.646,4,3],[-100.552,111.74,-72.71,116.97,4.6,0],
  // middle Boulevard and T1 cutting
  [3.61,322.66,3.948,399.94,3.5,3],[2.61,402.112,3.04,540.3,4.453,3],
  [3.33,541,3.69,640,4.529,3],[4.042,641.2,6.54,672.4,2.727,0],
  [24.11,403.42,24.94,475.76,4.2,3],[25.41,487.74,26.941,588.1,4.67,3],
  [27.413,589.7,27.383,691.412,3.743,0],[26.9,701.2,24.7,802.496,3.834,3],
  [-17.658,757.9,-19.71,877.883,3.754,3],[-42.62,530.42,-40.3,654.44,3.18,0],
  [-16.63,404,-17.532,502.25,3.32,3],[-16.873,509.214,-16.862,583.83,2.134,0],
  [0.724,722.72,.619,802.196,3.174,3],[1.76,812.62,1.18,884.28,5.641,3]
]
export function installAirportBeds(sg){
 if(sg.airportBeds||!sg.t1Cut)return
 const beds=sg.airportBeds=new Map(),plants=sg.serpentineBeds??=[],trees=sg.landscape??=[]
 for(const [u,v,U,V,w,canopy] of strips){
    const dist=hypot(U-u,V-v),n=ceil(dist/1.654),width=w*.5
    const ax=((U-u)*c-(V-v)*s)/dist,az=((V-v)*c+(U-u)*s)/dist
    const [X,Z]=at(u,v)
    const point=(t,k)=>[X+t*ax+az*k,Z+t*az-ax*k]
    let prev=null,period=-6
    for(let i=0;i<n;i++){
       const t=dist*i/n,step=dist/n,[x,z]=point(t+step*.5,0),y=sg.land(x,z)
       if(y<3.17||sg.inside(x,z)||sg.clearT4(x,z)||occupied(sg,x,z,width+1.211)||sg.inJewel?.(x,z)){prev=null;continue}
       const tile=sg.tile(x,z)
       const end=(d,r)=>{
          const [x,z]=point(d,r)
          return [x,sg.land(x,z)+.049,z]
       }
       const a=end(t,-width),b=end(t,width),e=end(t+step,width),f=end(t+step,-width)
       const cell={a,b,e,f,seed:hash(x,z),first:!prev,last:true}
       if(prev)prev.last=false
       prev=cell
       if(!beds.has(tile.id))beds.set(tile.id,[])
       beds.get(tile.id).push(cell)
       const rise=hash(z,x,3993)
       if(t-period>(canopy?9.86:17.957)&&i>1&&i<n-1){
          const h=hash(x,z,4013)
          if(canopy&&w>2.23)trees.push([x,z,canopy,.714+h*.33])
          else if(w>3.211&&abs(v)>110)trees.push([x,z,1,.376+h*.146])
          else if(width>1.71)plants.push([x,y+.041,z,22,h*6.28,.926,.714+h*.174,1,83])
          period=t
       }
       const m=w>3.5?2:1
       for(let j=0;j<m;j++){
          const [x,z]=point(t+.386+step*(j*.44+.23*rise),(j-.5*(m-1))*width*.92)
          const p=hash(x,z,3939)
          if(p<.09&&m===1)continue
          const k=p<.146?29:p<.34?23:p<.64?5:p<.89?7:8
          const d=.778+rise*.569
          plants.push([x,y+.027,z,k,6.28*p,d,k===29?.612+p:d*.746,(p*5)|0,67])
       }
    }
 }
}
export function airportBeds(root,sg,tile,level){
 const rows=sg.airportBeds?.get(tile.id)
 if(!rows?.length)return
 const bed=new CityKit()
 const verge=(a,b)=>{
    const h=([x,y,z],n)=>[x,y+n,z]
    bed.face(0x7e8277,h(a,-.157),h(b,-.157),h(b,.064),h(a,.064))
    if(level)bed.rod(0xa9ac99,h(a,.051),h(b,.051),.046,.046,5)
 }
 for(const {a,b,e,f,first,last,seed} of rows){
    const m=a.map((q,j)=>(q+b[j]+e[j]+f[j])*.25)
    m[1]+=.103
    bed.face(0x5d6a36,a,b,m,null,.902+.157*seed)
    bed.face(0x536431,b,e,m,null,.888+.181*seed)
    bed.face(0x586835,e,f,m,null,.892+.168*seed)
    bed.face(0x5e7236,f,a,m,null,.915+.14*seed)
    verge(a,f);verge(b,e)
    if(first)verge(a,b)
    if(last)verge(f,e)
 }
 bed.put(root,'Changi • planted median and rain garden edges',false)
}

