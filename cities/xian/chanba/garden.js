import {tower} from './grade.js'
import {plinth,foot,verge,bed,floors} from './tower.js'
import {plant,lamp,seat,trail,arc} from './parks.js'

const {PI,abs,cos,sin,hypot}=Math

function summit(park){
  const pos=(u,v)=>park.point(tower,u,v)
  const x=tower.x,z=tower.z
  const ring=arc(x,z,49.5,tower.angle,PI*2,32)
  for(let i=1;i<ring.length;i++)park.walk(ring[i-1],ring[i],()=>tower.y+.17,21)
  for(let j=0;j<4;j++){
    const angle=tower.angle+(j+.5)*PI/2
    for(let i=-3;i<=3;i++){
      const a=angle+i*.113,dir=[cos(a),sin(a)]
      const p=r=>[x+r*dir[0],z+r*dir[1]]
      plant(park,...p(44.2),'shrub',1.06+.16*sin(i*7))
      if(abs(i)===2)lamp(park,...p(53.2),a+PI/2,6.5)
      if(abs(i)===1)seat(park,...p(53.2),a+PI/2,4.4)
      if(i%2===0)plant(park,...p(56.1),i?'pine':'ginkgo',6.71+cos(a))
    }
  }
  const entry=(a,b,w)=>trail(park,[pos(...a),pos(...b)],w,'stone',{spacing:19,offset:.15})
  entry([0,-53],[0,-84],26)
  entry([0,53],[0,62],12)
  entry([53,0],[62,0],13)
  entry([-53,0],[-61,0],13)
  for(const sign of [-1,1]){
    for(let j=0;j<7;j++){
      const v=-55-j*4
      plant(park,...pos(sign*14.8,v),'shrub',.81)
      if(j%3===0)lamp(park,...pos(sign*13.22,v),tower.angle+sign*PI/2,5.83)
    }
  }
  for(let i=0;i<7;i++){
    const t=(i+.41)/7,z=foot+(verge-foot)*t
    for(let j=-2;j<=2;j++){
      const u=j*bed*.38
      plant(park,...pos(u,-z),'shrub',.47+.08*sin(7*i+j),tower.y+.67+plinth*t)
    }
  }
  for(const {i,y,wall} of floors){
    const r=wall+.97
    if(i===0)continue
    for(const sign of [-1,1]){
      park.walk(pos(sign*r,-r+.16),pos(sign*r,r-.16),()=>tower.y+y,13)
    }
  }
}

function grove(park){
  const choices=['pine','shrub','plane','ginkgo','shrub','pine','scholar','shrub']
  const point=(u,v)=>park.point(tower,u,v)
  for(let i=0;i<520;i++){
    const t=i*2.399963,r=Math.sqrt(57**2+52*i)
    const u=r*cos(t),v=r*sin(t)
    if(v<0&&abs(u)<15.5-.22*v||r<76&&abs(u*v)<743)continue
    const [x,z]=point(u,v)
    if(park.reserve(x,z,1.6)||park.data.road(x,z,4.2,true)||park.data.inside(x,z))continue
    if(park.data.shore.signed(x,z)<3.1)continue
    const kind=choices[i%choices.length]
    const h=kind==='shrub'?.91:4.12+2.85*(.5+.5*sin(6.74*t))
    plant(park,x,z,kind,h)
  }
}

export function garden(park){
  // Small service buildings on the lake and southern garden plots. Two
  // narrow one-storey plots have tower-like procedural heights in the survey.
  for(const [x,z,w,d,h,angle] of [
    [10130,-6735,37,21,6.36,-.03],[10246,-6705,42,18,7.71,.13],
    [10450,-6927,10,12,4.7,-.27],[10379,-7017,9,7,3.64,.28]
  ]){
    const chalet=park.add('booth',x,z,{angle,w,d,h})
    park.plot(chalet,w+1,d+1,null)
    park.block(chalet,0,0,w,d,h)
  }
  summit(park)
  grove(park)
}
