const {min,max,PI,cos,sin}=Math
const brass='#ffc15e',gold='#ffd37c',ice='#9cecdc',ivory='#fff5db',ink='#082834',coral='#fb8266'
export function layout(w,h,touch){
  // Landscape places the deck to starboard. In portrait the deck sits below.
  const side=touch&&w>h*1.15
  const width=w-(side?min(258,w*.34):0)
  const height=h-(touch&&!side?min(260,h*.32):0)
  const unit=max(1,min(94,(width-46)/7,(height-174)/5))
  const wide=max(min(424,width-16),7*unit+28)
  return {w,h,cx:width/2,x:width/2-3*unit,y:height/2-2*unit+7,wide,unit}
}
function circle(c,x,y,r,fill,stroke,line=1){
  c.beginPath()
  c.arc(x,y,r,0,2*PI)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke()}
}
function shape(c,fill,...points){
  c.beginPath()
  c.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath()
  c.fillStyle=fill
  c.fill()
}
function line(c,a,b,x,y,color,size){
  c.beginPath()
  c.moveTo(a,b)
  c.lineTo(x,y)
  c.strokeStyle=color
  c.lineWidth=size
  c.stroke()
}
function glow(c,x,y,r){
  const halo=c.createRadialGradient(x,y,0,x,y,r)
  halo.addColorStop(0,'#fff6bece')
  halo.addColorStop(.34,'#ffe28855')
  halo.addColorStop(1,'#ffd05900')
  circle(c,x,y,r,halo)
}
function lamp(c){
  shape(c,ink,-.35,.38,-.23,.25,.23,.25,.35,.38)
  shape(c,ivory,-.21,.29,-.11,-.25,.11,-.25,.21,.29)
  shape(c,coral,-.18,.14,-.16,.02,.125,-.12,.15,.01)
  c.fillStyle=ink
  c.fillRect(-.045,.155,.09,.135)
  c.fillRect(-.17,-.3,.34,.11)
  shape(c,coral,-.21,-.32,0,-.46,.21,-.32)
  glow(c,0,-.245,.41)
  c.fillStyle=ivory
  c.fillRect(-.114,-.287,.228,.079)
}
function ferry(c,lit,time){
  const sway=sin(time*1.8)*.014
  c.translate(0,sway)
  line(c,-.28,.25,.33,.25,ice,.027)
  line(c,-.18,.307,.23,.307,ice,.014)
  shape(c,coral,-.43,.06,.38,.06,.26,.2,-.3,.2)
  shape(c,ivory,-.27,-.19,.24,-.19,.33,.055,-.35,.055)
  c.fillStyle=ink
  for(let n=0;n<4;n++)c.fillRect(-.23+n*.126,-.135,.087,.096)
  c.fillStyle=coral
  c.fillRect(.07,-.29,.115,.115)
  line(c,-.095,-.19,-.095,-.38,ivory,.025)
  shape(c,lit?gold:coral,-.1,-.38,-.285,-.33,-.1,-.285)
  if(lit)glow(c,-.09,-.29,.42)
}
function buoy(c,lit,time){
  if(lit)glow(c,0,0,.396+.016*sin(3*time))
  shape(c,lit?ivory:coral,0,-.244,.16,0,0,.244,-.16,0)
  if(!lit)shape(c,ink,0,-.148,.09,0,0,.148,-.09,0)
  line(c,-.144,.287,.144,.287,lit?gold:ivory,.028)
}
function mirror(c,slope,selected,time){
  circle(c,0,.058,.326,'#07172588')
  circle(c,0,0,.323,'#0e3440',selected?brass:'#73999e',selected?.044:.025)
  circle(c,0,0,.258,'#164756','#4d7c82',.014)
  if(selected){
    const d=.377+.015*sin(time*3)
    for(const x of [-1,1]){
      shape(c,brass,x*d,0,x*(d+.084),-.06,x*(d+.084),.06)
    }
  }
  c.rotate(slope*PI/4)
  line(c,-.234,.04,.234,.04,'#061e2b',.109)
  line(c,-.24,0,.24,0,ice,.09)
  line(c,-.224,-.026,.21,-.026,ivory,.027)
  for(const x of [-.242,.242])circle(c,x,0,.048,gold)
}
function beam(c,path,time,won){
  c.beginPath()
  path.forEach(({x,y},i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  for(const [width,colour] of [[.19,'#ffda6030'],[.094,won?ice:gold],[.036,'#fffdea']]){
    c.lineWidth=width
    c.strokeStyle=colour
    c.stroke()
  }
  c.setLineDash([.11,.37])
  c.lineDashOffset=-time*.84
  c.strokeStyle=won?'#1e9289':'#bb7315'
  c.lineWidth=.025
  c.stroke()
  c.setLineDash([])
}
function chart(c,time){
  const ocean=c.createLinearGradient(0,-.5,6,4.5)
  ocean.addColorStop(0,'#16465a')
  ocean.addColorStop(.5,'#126065')
  ocean.addColorStop(1,'#10374e')
  c.fillStyle=ocean
  c.fillRect(-.5,-.5,7,5)
  for(let n=0;n<40;n++){
    const x=(n*1.817)%6.58-.3+sin(time*.6+n)*.04,y=(n*3.182)%4.79-.39
    c.beginPath()
    c.moveTo(x-.134,y)
    c.quadraticCurveTo(x-.072,y+.069,x,y)
    c.quadraticCurveTo(x+.071,y+.069,x+.134,y)
    c.strokeStyle='#a2f7eb30';c.lineWidth=.014;c.stroke()
  }
  for(let x=0;x<=7;x++)line(c,x-.5,-.5,x-.5,4.5,'#bcfbeb2c',.012)
  for(let y=0;y<=5;y++)line(c,-.5,y-.5,6.5,y-.5,'#bcfbeb2c',.012)
  for(let i=0;i<56;i++){
    const x=i/8-.5
    for(const edge of [-.5,4.5])line(c,x,edge,x,edge+(edge<0?1:-1)*(i%4?.031:.066),'#f8deb379',.011)
  }
  // Compass rose etched into each chart.
  for(let i=0;i<16;i++){
    const a=i*PI/8
    line(c,6+cos(a)*.26,4+sin(a)*.26,6+cos(a)*.33,4+sin(a)*.33,'#cbead666',.011)
  }
  circle(c,6,4,.26,null,'#cbead666',.011)
  shape(c,'#fce5aa87',6,3.66,6.061,4,6,4.34,5.939,4)
  shape(c,'#cbead65c',5.66,4,6,4.061,6.34,4,6,3.939)
}

export function drawChart(c,w,h,round,ray,labels,touch,time,failed){
  const frame=layout(w,h,touch)
  const {cx,x,y,unit,wide}=frame
  const top=y-unit*.5,bottom=top+5*unit,left=cx-wide/2,right=cx+wide/2
  c.fillStyle='#031a29a8'
  c.fillRect(0,0,w,h)
  c.beginPath()
  c.roundRect(left,top-83,wide,bottom-top+152,19)
  c.fillStyle=ink
  c.fill()
  c.lineWidth=1.8;c.strokeStyle='#cfad76';c.stroke()
  c.textBaseline='middle'
  function type(value,a,b,size,colour,align='center',limit=wide-40){
    c.textAlign=align
    c.font='650 '+size+'px system-ui,"PingFang SC",sans-serif'
    c.fillStyle=colour
    c.fillText(value,a,b,limit)
  }
  const compact=wide<500
  type(labels.title,left+19,top-56,compact?21:25,gold,'left',wide*.58)
  type(labels.chart,right-19,top-56,compact?15:17,ice,'right',wide*.32)
  type(labels.message,cx,top-22,compact?16:18,failed?coral:ray.won?gold:ivory)
  c.save()
  c.translate(x,y)
  c.scale(unit,unit)
  c.lineJoin=c.lineCap='round'
  chart(c,time)
  beam(c,ray.path,time,ray.won)
  const at=(x,y,draw)=>{
    c.save();c.translate(x,y);draw();c.restore()
  }
  at(0,round.source,()=>{c.translate(0,.1813);c.scale(.74,.74);lamp(c)})
  at(6,round.goal,()=>ferry(c,ray.arrived,time))
  round.buoys.forEach(({x,y},i)=>at(x,y,()=>buoy(c,ray.lit.has(i),time)))
  round.mirrors.forEach(({x,y,slope},i)=>at(x,y,()=>mirror(c,slope,!ray.won&&round.selected===i,time)))
  c.restore()
  const size=compact?14:16
  type(labels.turns,left+18,bottom+20,size,ivory,'left',wide*.22)
  type(labels.progress,cx-wide*.06,bottom+20,size,ice,'center',wide*.33)
  type(labels.log,right-18,bottom+20,size,ivory,'right',wide*.34)
  type(labels.tip,cx,bottom+48,compact?15:17,gold)
  return frame
}
