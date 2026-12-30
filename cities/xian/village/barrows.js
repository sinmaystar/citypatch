import {tarp} from './stall-cloth.js'
import {contact} from './contact.js'
import {p} from './palette.js'

function table(g,s,tone){
  const a=s.w*.5,b=s.d*.5
  g.box(0,.684,0,s.w,.082,s.d,p.wood)
  for(const x of [-a+.093,a-.093])for(const z of [-b+.069,b-.069]){
    g.box(x,-.032,z,.043,.739,.047,p.lead)
  }
  if(g.level<1)return
  contact(g,p.asphalt,0,0,s.w*.97,s.d*.914,0,.128)
  g.box(0,.765,0,s.w+.024,.016,s.d+.021,tone)
  for(let i=0;i<4;i++){
    const face=g.batch.facade(s,i)
    const a=face.frame.w*.5+.013,b=face.frame.d*.5+.014
    face.box(0,.293,b-.084,2*a-.22,.061,.042,p.lead)
    const n=Math.ceil(a*8.73)
    const edge=j=>[-a+j*2*a/n,.312+.087*Math.cos(j*1.736),
      b+.056*Math.sin(j*2.341)]
    for(let j=0;j<n;j++){
      const l=edge(j),r=edge(j+1)
      face.quad(tone,l,r,[r[0],.777,b],[l[0],.777,b],undefined,[.73,.84,1,1])
    }
  }
}

function cane(g,a){
  g.box(.506,.781,0,.645,.257,.454,p.walnut)
  g.box(.506,1.023,0,.67,.039,.492,p.bamboo)
  const dark=p.plum
  for(let i=0;i<20;i++){
    const x=.261+(i%5)*.123,z=Math.floor(i/5)*.123-.183
    const h=.237+.106*Math.sin(i*1.67)
    const stick=t=>[x+t*(x-.5)*1.117,1.062+t*h,z+t*z*.47]
    g.rod(stick(-.02),stick(1),.027,i%3?dark:p.wood,6,.023)
    for(const t of [.27,.69])g.rod(stick(t),stick(t+.033),.029,p.bamboo,6,.028,false)
    g.rod(stick(.991),stick(1.006),.023,p.flour,6)
  }
  for(let j=0;j<2;j++){
    const x=-a+.319+j*.527
    const tone=j?p.lime:p.flour
    g.rod([x-.084,.838,-.116],[x+.086,.838,-.116],.029,p.bamboo,5)
    for(let i=0;i<11;i++){
      const dx=(i%6-2.5)*.067+(i>5?.037:0)
      const y=.807+(i>5?.046:0)
      const point=t=>[x+dx*(.653+.73*t),y+.239*(t-.437)**2,
        .306*t-.137+.026*Math.cos(i*2.427)]
      g.rod(point(0),point(.2),.011,p.crust,5,.023,false)
      g.rod(point(.2),point(.421),.023,tone,6,.031,false)
      g.rod(point(.421),point(.66),.031,tone,6,.027,false)
      g.rod(point(.66),point(.968),.027,tone,6,.007,false)
      g.rod(point(.967),point(1),.008,p.walnut,5,.006)
    }
  }
}

function hawthorn(g){
  for(const side of [-1,1]){
    g.box(side*.423,.779,0,.389,.12,.509,p.bamboo)
    g.box(side*.423,.892,0,.401,.018,.536,p.frame)
    for(let i=0;i<9;i++){
      const x=side*.423+(i%3-1)*.109,z=Math.floor(i/3)*.143-.142
      const end=1.368+.058*Math.cos(i*1.638)
      const point=t=>[x+t*side*.154,.907+t*(end-.907),z+t*(z+.089)*.41]
      g.rod(point(-.01),point(1),.007,p.bamboo,4,.007,false)
      const fruit=i%3===1?p.rind:p.apple
      for(let j=0;j<6;j++){
        const t=.971-j*.147
        g.rod(point(t-.115),point(t-.039),.021,fruit,6,.031,false)
        g.rod(point(t-.039),point(t+.036),.031,fruit,6,.014)
      }
    }
  }
  g.rod([0,.78,0],[0,1.052,0],.137,p.chrome,10,.206)
  g.rod([0,1.05,0],[0,1.058,0],.184,p.plum,10)
}

export function barrow(batch,s){
  const g=batch.facade(s)
  table(g,s,s.cane?p.cotton:p.plumCloth)
  const a=s.w*.5+.023
  const profile=s.cane?[[-a,.972],[-.29,1.059],[-.037,1.452],[a+.087,1.449]]:
    [[-a,1.473],[0,1.44],[a,1.477]]
  if(g.level>0)tarp(g,profile,s.d*.5+.028)
  if(g.level<2)return
  if(s.cane)cane(g,s.w*.5)
  else hawthorn(g)
}
