const {PI,atan2,hypot}=Math

const routes=[
  [[85,-23.58],[146,-23.58],[153,-27.51],[216,-28.45]],
  [[194.7,-28.23],[194.7,-76.36],[125,-76.36]],
  [[236.16,-87.83],[236.16,-29.47],[334,-29.8],[361,-30.21],[405,-31.79],[457.74,-31.95],
    [466,-34.83],[501,-35.75],[510,-38.37],[536,-38.62],[543,-36.23],[568,-36.43]],
  [[131,12.04],[219,11.59],[240,10.21],[376.8,9.63]],
  [[238.64,10.299],[238.64,113]],
  [[403,10.72],[426,10.18],[457.2,8.95],[502,8.92],[562,9.34],[566.13,14],[566.13,86]],
  [[624,-112],[624,-46.96],[740,-47.35]]
]

function terrace(street,x,z,angle){
  const s=street.add('terrace',x,z,{y:street.paving(x,z),angle})
  street.block(s,0,0,.88,.88,.775)
  for(const a of [0,2*PI/3,-2*PI/3]){
    const [u,v]=street.point(s,-Math.sin(a)*.836,Math.cos(a)*.836)
    street.block({x:u,z:v,y:s.y,angle:angle+a},0,0,.471,.476,.878)
  }
  const ring=[]
  for(let i=0;i<8;i++)ring.push(...street.point(s,1.311*Math.cos(i*PI/4),1.311*Math.sin(i*PI/4)))
  street.data.obstacle(ring,s.y,2.84,2.181)
}

export function amenities(street){
  terrace(street,162.71,-38.42,.138)
  terrace(street,180.18,-38.62,-.563)
  terrace(street,181.54,-48.17,.245)
  terrace(street,163.71,-54.16,.417)
  for(const path of routes){
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i]
      const w=hypot(c-a,d-b),angle=atan2(d-b,c-a)
      street.add('guide',(a+c)/2,(b+d)/2,{w,angle,height:street.paving})
    }
  }

  for(const [x,z,n,angle=0] of [
    [114.7,-22.05,8],[184.47,-31.09,5],[277,-27.72,7],[353,-28.57,6],
    [470,-33.37,5],[155.96,10.53,5],[232.59,85.39,6,PI/2],[361.17,6.88,5],
    [543.12,14,4],[564.08,54.47,4,PI/2],[642.08,-39.77,6]
  ]){
    const s=street.add('bikes',x,z,{n,angle,y:street.paving(x,z)})
    street.block(s,0,0,.76*n,1.84,1.04)
  }

  for(const [x,z,angle=0,cross] of [
    [122,-22.43],[216.73,-25.32,0,'anban'],[240.54,-27.41,0,'anban'],
    [218.13,10.27,PI,'luoma'],[266.74,7.86,PI],[395.95,-29.36],
    [414.72,8.83,PI],[562.77,-36.87,0,'nanxin'],[563.87,7.37,PI,'duanlumen'],
    [621.17,-39.32,0,'nanxin'],[738.18,-39.51,0,'tanshi']
  ]){
    const s=street.add('sign',x,z,{angle,cross,y:street.paving(x,z)})
    street.block(s,0,0,.196,.196,3.84)
    street.block(s,0,0,2.43,.21,3.81,3.14)
    if(cross)street.block(s,0,0,.21,2.27,3.12,2.45)
  }
}
