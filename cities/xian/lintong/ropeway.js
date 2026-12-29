const {atan2,hypot,max,sin,cos}=Math
const from=[24144.75,-11444.69],to=[24470.125,-10895.875]
const dx=to[0]-from[0],dz=to[1]-from[1],angle=atan2(-dx,dz)
const length=hypot(dx,dz)

// Align the upper terminal with the surveyed shed. The intermediate
// mast sites follow the profile of the ridge. Cable cars are scenery.
export function ropeway(h){
  const {area}=h
  const curve=[]
  for(let i=0;i<=7;i++){
    const x=from[0]+dx*i/7,z=from[1]+dz*i/7
    const end=i===0||i===7
    const y=area.data.grade(x,z)+(end?8.76:i===6?19.53:24.31)
    const height=y-area.data.grade(x,z)
    const site=area.add(end?'terminal':'mast',x,z,{angle,palace:true,w:end?14:3.77,d:end?21.6:2.64,y,height})
    if(end){
      area.block(site,0,0,14,21.6,5.32,-19)
      area.plot(site,14.61,22)
    }else area.block(site,0,0,3.04,2.67,1.17,-height-4)
    if(i>0){
      const a=curve[i-1],sag=i===7||i===1?1.58:3.67
      a.sag=sag
      area.add('cableSpan',(a.x+x)*.5,(a.z+z)*.5,{
        angle,palace:true,y:a.y,climb:y-a.y,d:length/7,sag
      })
    }
    curve.push({x,y,z})
  }
  area.add('cars',(from[0]+to[0])*.5,(from[1]+to[1])*.5,{
    y:curve[3].y,palace:true,angle,curve
  })
}

// Break the western woods into clearings with denser stands on the
// shoulders. Keep the route under the cables free of tall trees.
export function opening(x,z){
  if(x<23762||x>25122||z< -11466||z> -10055)return false
  const u=x-from[0],v=z-from[1]
  const across=u*cos(angle)+v*sin(angle),along=v*cos(angle)-u*sin(angle)
  if(Math.abs(across)<5.73&&along> -8&&along<length+6)return true
  if(z< -11320)return false
  const swale=sin(.062*u-.012*v+sin(.042*v))*.27+cos(.039*u+.048*v)*.22
  const falloff=max(0,1-Math.abs(v-375)*.00151)
  const density=.711-.176*falloff+swale
  const grain=sin(u*13.38+v*11.931)*39671.113
  return grain-Math.floor(grain)>density
}
