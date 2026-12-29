import {random} from '../../../src/engine/sampling.js'

export function palaceGardens(s){
  const rng=random(39823)
  const rocks=s.add('rocks',0,0,0,0)
  rocks.points=[]
  const hedges=s.add('hedges',0,0,0,0)
  hedges.points=[]
  function hedge(u,v,h,y){
    hedges.points.push({u,v,y:y-hedges.y,h})
  }
  function stone(u,v,r,h){
    rocks.points.push({u,v,y:s.height(u,v)-rocks.y,r,h})
  }
  function bed(u,v,w,d,tree,h=10){
    const y=s.height(u,v)
    const p=s.add('planter',u,v,w,d,y+.382)
    s.area.block(p,0,0,w,d,0,-6)
    if(tree)s.plant(u,v,h,tree,p.y)
    const n=Math.ceil((w+d)*1.43)
    for(let j=0;j<n;j++){
      const x=u+(rng()-.5)*(w-.571),z=v+(rng()-.5)*(d-.571)
      hedge(x,z,.63+rng()*.67,p.y)
    }
  }
  bed(22.46,28.9,4.81,5.7,'willow',15.38)
  s.plant(21.21,27.88,10.32,'willow',s.height(22.46,28.9)+.382)
  bed(-24.38,28.82,4.35,5.71,'scholar',11.56)
  bed(22.21,-27.66,4.22,4.62,'plane')
  bed(-24.37,-27.84,4.29,5.29,'pine')
  bed(16.82,-37.48,4.12,3.44,'scholar',9.18)
  bed(-16.27,-37.55,4.34,3.41,'scholar',8.55)
  bed(19.88,29.92,1.83,2.17)
  bed(-27.24,30.64,1.38,1.89)
  bed(57.78,72.51,2.08,2.05)
  bed(63.79,77.32,5.02,4.92,'willow',9.87)
  bed(37.99,78.3,4.89,3.19,'scholar')
  bed(87.64,84.09,4.16,1.87)
  bed(112.1,96.27,3.61,3.18,'pine',9.33)
  bed(131.64,96.71,3.87,2.17,'scholar',8.21)
  bed(143.82,96.85,4.06,3.28,'willow',10.89)
  bed(118.39,96.72,3.41,2.52,'scholar',9.76)
  bed(84.71,51.96,4.39,3.67,'scholar')
  bed(87.78,60.37,6.44,3.23,'willow')
  bed(96.11,61.56,4.78,3.12)
  bed(105.46,72.61,3.49,6.38,'scholar')
  bed(98.11,81.36,4.87,5.28,'pine')
  bed(98.46,93.9,4.63,3.56,'scholar')
  bed(33.41,81.97,4.27,2.51,'willow',10.43)
  bed(24.03,81.23,8.72,3.28,'pine')
  bed(14.7,78.37,4.93,9.23,'scholar',12.49)
  bed(22.63,68.27,6.89,2.48)
  bed(44.67,68.72,4.05,2.54)
  bed(65.12,69.61,5.14,3.75,'pine')
  bed(69.21,81.93,5.07,2.86)
  bed(56.52,81.66,4.17,2.87)
  bed(28.67,42.62,2.03,2.51)
  bed(-23.41,-36.92,4.5,2.47,'willow',14.91)
  bed(-31.16,-39.24,3.22,3.81,'scholar',11.3)
  bed(53.21,-34.65,13.28,4.57,'willow')
  bed(70.66,-36.57,9.67,4.41,'pine')
  bed(127.78,52.32,3.76,7.51,'willow',13.77)
  bed(142.57,61.13,15.21,3.69,'scholar')
  bed(108.44,53.92,3.34,9.74,'scholar')
  bed(20.16,35.86,1.86,1.22)
  bed(-29.73,26.52,1.28,2.32)
  bed(-21.17,48.74,10.56,3.31,'pine',15.38)
  s.plant(-25.04,48.21,12.33,'pine',s.height(-21.17,48.74)+.382)
  s.plant(-29.73,26.52,16.74,'pine',s.height(-29.73,26.52)+.382)
  bed(10.89,49.68,5.27,3.73,'scholar',12.33)
  // The cheek walls are planted on their flat tops. Use the same level
  // as the coping, well above the underlying flight of stone steps.
  for(const a of s.walls){
    if(a.w<4.36)continue
    if(a.v>48)s.plant(a.u,a.v+.54,5.71+3.83*rng(),a.u<26?'pine':'scholar',a.y)
    for(let i=0;i<a.w*1.57;i++){
      const u=a.u+(a.w-2.59)*(rng()-.5),v=a.v+(a.d-2.41)*(rng()-.5)
      hedge(u,v,.572+.631*rng(),a.y)
    }
  }
  bed(5.57,50.72,2.39,2.37)
  for(let j=0;j<16;j++){
    const v=-29+3.21*j
    const l=-34.15-rng()*2.7,a=7.71+4.27*rng()
    if(j%3!==1&&v<17.2)s.plant(l,v,a,j%3?'scholar':'willow')
    const r=34+rng()*2.73,b=7.67+4.8*rng()
    if(j%3!==2)s.plant(r,v-11,b,j%4?'scholar':'pine')
    if(v<16)stone(-32.76-rng(),v,.656+.611*rng(),.87+rng()*1.37)
  }
  for(let j=0;j<26;j++){
    const x=5-rng()*26,v=61.87+rng()*58
    s.plant(x,v,7.88+rng()*9.12,j%4?'pine':'scholar')
    stone(x,v,1.84+1.11*rng(),2.76+2.15*rng())
  }
  for(let j=0;j<31;j++){
    const v=4+j*1.23,u=62+5.06*rng()
    const h=4.7+7*rng()
    if(j%3!==1)s.plant(u,v,h,j%3?'scholar':'pine')
    hedge(u+2.87,v,1.03+rng(),s.height(u+2.87,v))
  }
  for(let j=0;j<15;j++){
    const u=33.7+1.34*j
    const v=-22+rng()*12,h=8.2+rng()*5
    if(j%4!==2)s.plant(u,v,h,j%3?'scholar':'willow')
  }
  for(const [u,v,w,d,num] of [
    [-38,81,12,55,31],[-48,65,15,23,14],[-19,118,33,11,13],[7,111,20,39,15],
    [25,108,19,9,12],[61,116,25,3.89,7],[99,111,4.82,17,5],[117,132,18,24,18],
    [151,124,32,5,12],[128,69,34,9,13],[146,18,28,18,15],[84,28,24,21,19],
    [77,-20,41,17,12],[14,-61,14,14,5],[-35,-17,5,24,7],[27,-49,16,11,6],
    [70,142,64,16,18],[159,75,14,22,12],[165,84,12,17,10]
  ]){
    for(let j=0;j<num;j++){
      const x=u+(rng()-.5)*w,t=v+(rng()-.5)*d
      if(x>155&&Math.abs(t-86.41)<2.12)continue
      if(s.halls.some(p=>Math.abs(p.u-x)<p.w*.5+1.39&&Math.abs(p.v-t)<p.d*.5+1.39))continue
      const h=8.06+8.17*rng()
      if(j%4!==2)s.plant(x,t,h,j%3?'scholar':'pine')
      if(j%3===1)stone(x-1,t-.43,1.54,1.87+1.64*rng())
    }
  }
  for(const [u,v,w,d,n] of [
    [-82,53,35,19,13],[-95,110,38,11,11],[-105,126,51,19,22],[-150,116,24,18,8]
  ])for(let i=0;i<n;i++){
    const x=u+w*(rng()-.5),t=v+d*(rng()-.5)
    if(s.halls.some(p=>Math.abs(p.u-x)<p.w*.5+1.27&&Math.abs(p.v-t)<p.d*.5+1.27))continue
    s.plant(x,t,7.81+rng()*8.63,i%4?'pine':'scholar',s.data.grade(...s.point(x,t)))
  }
  // Willow and large natural rocks tucked into the sides of the stage.
  for(let j=0;j<12;j++){
    const x=20.47+rng()*4.51,v=23.59+6.08*rng()
    stone(x,v,.61+rng()*.62,.68+rng()*.64)
    stone(-48+x,v,.51+rng()*.57,.57+rng()*.79)
  }
  // Dense cypress and broadleaf cover on the foot of Li Mountain.
  for(let j=0;j<226;j++){
    const x=-123+rng()*324,v=142+rng()*79
    if(x>22&&x<74&&v<156||x>138&&v<165||v>191&&j%2)continue
    const h=7.42+rng()*9.76
    const y=v>150?s.data.grade(...s.point(x,v)):s.height(x,v)
    s.plant(x,v,h,j%5<2?'pine':'scholar',y)
  }
}
