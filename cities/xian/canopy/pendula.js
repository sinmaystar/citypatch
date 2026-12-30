const {cos,sin,PI}=Math
function offset([x,y,z],angle,d,h){
  return [x+cos(angle)*d,y+h,z+sin(angle)*d]
}

// Styphnolobium japonicum 'Pendula'. A short graft union carries
// sinuous, nearly horizontal arms. The hanging shoot length increases
// towards the rim and leaves the trunk visible below the canopy.
export function pendula(m){
  const {branch:r,leaf:f,near}=m
  const trunk=[[0,-.44,0],[.03,.07,0],[-.03,.47,.01],[-.081,1.72,-.07],
    [-.052,3.82,.088],[.127,5.07,.04],[.019,5.625,.142],[-.044,5.9,.063]]
  m.wood(trunk,[.459,.393,.299,.252,.238,.24,.326,.237],near?20:7,true)
  if(near)m.collar(trunk[5],1.037,.128)
  for(let j=0;j<10;j++){
    const a=j*2*PI/10+.24*r()
    const reach=1.66+1.43*r(),twist=.76*r()-.35
    const start=trunk[j%2?6:7]
    const elbow=offset(start,a+twist+.67,.485,.395+.33*r())
    const bend=offset(elbow,a+twist-.83,.659,.31+.48*r())
    const root=offset(bend,a,reach-.82,.73*r()-.54)
    const end=offset(root,a+.53,.32,-.41-r()*.47)
    m.wood([start,elbow,bend,root,end],[.175,.148,.107,.069,.024],near?8:5)
    for(let k=0;k<7;k++){
      const p=[root,root,elbow,end,bend,root,bend][k]
      const dir=a+r()*.54+[.26,-.91,.51,.74,-1.39,-.21,.97][k]
      const spread=.431+.47*r(),sag=k===2?.29:.79+r()*1.93
      const hook=offset(p,dir-.39,.28,.46+r()*.36)
      const top=offset(hook,dir+.23,spread*.71,.38-.66*r())
      const crook=offset(top,dir-.07,.223,-sag*.4)
      const tip=offset(crook,dir+.6,.07+.11*r(),-sag*.63)
      if(near)m.wood([p,hook,top,crook,tip],[.05,.04,.031,.018,.004],5)
      else m.wood([p,top,tip],[.053,.032,.006],3)
      for(let n=0;n<7;n++){
        const stem=[hook,top,crook,top,tip,hook,tip][n]
        const yaw=dir+2.34*n+.35*f()
        const up=n===0||n===5
        const peak=offset(stem,yaw,.159+.178*f(),up?.164:.027)
        if(near){
          const join=offset(peak,yaw+.44,.106,-.299)
          m.wood([stem,peak,join],[.012,.009,.003],3)
        }
        const gain=.84+.516*f(),d=up?.77:.18+.168*f()
        const lift=up?.487-.51*f():-.56-.674*f()
        m.spray(peak,yaw,d,lift,.79+.21*f(),f()*.81-.39,gain,n%2,.297,n===5?0:1.112)
      }
    }
  }
}
