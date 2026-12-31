import {random} from '../../../src/engine/sampling.js'

const gold='#e6b64d',azure='#253063'

function curl(g,x,y,sx,sy,ink,edge){
  g.save()
  g.translate(x,y)
  g.scale(sx,sy)
  g.beginPath()
  g.moveTo(0,0)
  g.bezierCurveTo(19,4,25,-7,37,-7)
  g.bezierCurveTo(64,-7,54,17,41,12)
  g.bezierCurveTo(34,9,40,3,44,7)
  g.moveTo(11,4)
  g.bezierCurveTo(23,19,37,9,29,5)
  g.strokeStyle=edge
  g.lineWidth=6
  g.stroke()
  g.strokeStyle=ink
  g.lineWidth=3.5
  g.stroke()
  g.restore()
}

export function gateTablet({g,rect,line,disc,mark},name){
  const rand=random(3792)
  rect('#103047')
  for(const x of [0,320])for(const y of [0,320]){
    const a=x?-1:1,b=y?-1:1
    line(gold,3,x+a*29,y+b*18,x+a*10,y+b*18,x+a*10,y+b*56)
    line(gold,1.6,x+a*8,y+b*12,x+a*19,y+b*12,x+a*19,y+b*28,x+a*8,y+b*28)
    for(let j=0;j<29;j++){
      const u=rand()*146
      rect('#a9b7b86b',x+a*u,y+b*(rand()*24),rand()*5,rand()*5)
    }
  }
  for(let j=0;j<7;j++)for(const y of [38,282]){
    const x=49+j*37
    for(const a of [-1,1])for(const b of [-1,1])curl(g,x,y,a*.3,b*.61,gold,'#70501f')
    disc('#ffe498',x,y,2.1,4.2)
  }
  mark(name,'#100c0b',32,75,263,181)
  mark(name,'#915719',31,71,263,181)
  mark(name,'#ffe0a1',29,65,263,181)
  mark(name,gold,29,68,263,181)
}

// The two four-petal ceiling panels share a sheet with the painted
// cloud beams and the orange fret below the shop-facing plaque.
export function gateTrim({g,rect,disc,line,frame}){
  rect('#a92717')
  for(const x of [111,209])for(const y of [22,51]){
    for(const s of [-1,1])curl(g,x,y,x<160?-1.57:1.57,s*.84,azure,'#f4ce90')
  }
  for(let i=-2;i<=2;i++){
    disc('#bb770d',160+i*17,37,23,25-Math.abs(i)*4)
    disc('#d99a1a',160+i*17,37,18,22-Math.abs(i)*4)
    disc('#ba6519',160+i*17,37,14,16-Math.abs(i)*3)
  }
  rect('#37523b',0,72,320,33)
  for(let i=0;i<10;i++){
    const x=i*32+16
    for(const a of [-1,1])for(const b of [-1,1])disc('#dfa7a1',x+a*4,88+b*4,4)
    disc('#edbf54',x,88,4)
  }
  rect('#993218',0,105,320,55)
  for(let x=0;x<=320;x+=80){
    line('#de702d',12,x-41,144,x-18,144,x+5,121,x+39,121)
    line('#de702d',12,x-5,145,x+11,145,x+26,130)
  }
  rect('#f0eeee',0,160,320,160)
  frame('#ae3916',1,163,318,154,0,6)
  frame('#e68b38',2,164,316,152,0,1.8)
  for(const x of [122,198]){
    g.save()
    g.translate(x,240)
    g.scale(1,1.27)
    for(let j=0;j<4;j++){
      g.rotate(Math.PI/2)
      disc('#4b8e69',13,13,9,6)
      g.beginPath()
      g.moveTo(1,0)
      g.quadraticCurveTo(15,-21,36,0)
      g.quadraticCurveTo(15,21,1,0)
      g.fillStyle='#d93716'
      g.fill()
      line('#fa7951',3,6,0,33,0)
      for(const u of [14,25])line('#fff1db',1.8,u-5,0,u,1,u+5,0,u,-1,u-5,0)
    }
    disc('#683920',0,0,7)
    disc('#eed5a2',0,0,6)
    g.restore()
  }
}
