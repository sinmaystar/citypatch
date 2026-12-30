import {random} from '../../../src/engine/sampling.js'

const {PI,cos,sin}=Math

// The two circles occupy the top half. The strips below are viewed upright.
export function pantry(g,{rect,line,oval}){
  const milk='#fff1cf'
  rect('#af7339')
  function espresso(x,fern){
    const rand=random(x)
    g.save()
    g.translate(x,64)
    g.rotate(fern?-.53:.537)
    const wash=g.createRadialGradient(0,0,8,0,0,63)
    wash.addColorStop(0,'#d79a51')
    wash.addColorStop(.76,'#b47730')
    wash.addColorStop(.93,'#9a581b')
    wash.addColorStop(1,'#713610')
    oval(wash,0,0,64)
    for(let j=0;j<7;j++){
      g.beginPath()
      g.ellipse(0,2-j,56-4*j,53-4*j,.69,.356*j,4.1+j*.579)
      g.strokeStyle=j%2?'#f6d69161':'#fef7da50'
      g.lineWidth=j%2?1.4:3.1
      g.stroke()
    }
    for(let i=0;i<116;i++){
      const a=PI*2*rand(),r=52+9*rand()
      oval(i%3?'#fbd68580':'#54250b40',r*cos(a),r*sin(a),.33+rand())
    }
    g.fillStyle=milk
    if(fern){
      for(const a of [-1,1]){
        g.save()
        g.scale(a,1)
        for(let j=0;j<6;j++){
          const y=32-11*j,w=31-.892*(j-2)**2
          g.beginPath()
          g.moveTo(0,y)
          g.bezierCurveTo(4,y-12,w-9,y-6,w,y-25)
          g.bezierCurveTo(w+4,y-8,13,y-2,0,y+2)
          g.fill()
        }
        g.restore()
      }
      line(milk,3,0,-36,.75,7,-.8,47)
      oval(milk,0,-32,5,12,.22)
    }else{
      for(const [r,c] of [[1.38,'#ecd09c80'],[1.07,'#cf8f4f'],[.82,milk]]){
        g.fillStyle=c
        g.beginPath()
        g.moveTo(0,-11*r)
        g.bezierCurveTo(26*r,-51*r,52*r,-12*r,16*r,19*r)
        g.quadraticCurveTo(4*r,29*r,0,40*r)
        g.quadraticCurveTo(-7*r,28*r,-19*r,17*r)
        g.bezierCurveTo(-52*r,-13*r,-20*r,-46*r,0,-11*r)
        g.fill()
      }
    }
    g.restore()
  }
  espresso(64,true)
  espresso(192,false)
  rect('#302319',0,128,256,128)
  const packages=['#b98556','#aa7744','#d8b883','#806144','#3f6657','#324f46']
  for(const [j,c] of packages.entries()){
    const x=8+j*26,y=145+j%3*4
    rect(c,x,y,23,185-y)
    rect('#39261e84',x+19,y,4,185-y)
    rect('#f4d1999e',x,y,23,3)
    rect('#fce9ca',x+4,y+9,12,13)
    line('#36241d',1,x+6,y+19,x+14,y+19)
    oval('#513323',x+10,y+14,2,3,-.41)
  }
  for(let j=0;j<3;j++){
    const x=172+j*26,y=144+j*4
    rect('#886540',x,y,21,185-y)
    rect('#dab680',x+4,y,3,185-y)
    rect('#372c2285',x+16,y,5,185-y)
    rect('#cbb493',x-1,y-3,23,5)
    rect('#963d26',x+6,y+8,9,13)
  }
  for(let i=0;i<6;i++){
    const x=23+42*i
    for(let j=0;j<3+i%3;j++){
      const y=246-j*6
      oval('#897972',x,y-2,16,5)
      rect('#f6ecdc',x-9,y,18,3)
      oval(i%2?'#dbd9d2':'#eee1c5',x,y-6,18,7)
      oval(i%2?'#4d797d':'#8e6147',x,y-8,17,4)
      oval('#c1baa8',x,y-10,17,3)
    }
  }
  for(const y of [185,249]){
    rect('#64432f',0,y,256,6)
    rect('#c3935f',0,y,256,1.5)
  }
}
