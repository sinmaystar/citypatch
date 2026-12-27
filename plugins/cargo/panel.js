import {marks} from './yard.js'

const ink='#102238',paper='#fff6d9',gold='#ffcc4e',mint='#80f2ce'
const paint={C:'#ff7957',T:'#45d9bc',D:'#9baaff'}

export function layout(w,h,touch){
  const side=touch&&w>h*1.15
  const width=w-(side?Math.min(242,w*.38):0)
  const height=h-(touch&&!side?Math.min(260,h*.39):0)
  const unit=Math.min(176,(width-46)/4,Math.max(36,(height-180)/2.46))
  const wide=Math.max(Math.min(422,width-18),unit*4+28)
  return {w,h,unit,wide,x:width/2-2*unit,y:height/2-1.23*unit}
}

export function hitBay(frame,{x,y,width,height}){
  const col=Math.floor((x*frame.w/width-frame.x)/frame.unit)
  const row=(y*frame.h/height-frame.y)/frame.unit
  return col>=0&&col<4&&row>=0&&row<=2.46?col:null
}

function rect(c,x,y,w,h,color,r=0){
  c.fillStyle=color
  if(!r)return c.fillRect(x,y,w,h)
  c.beginPath()
  c.roundRect(x,y,w,h,r)
  c.fill()
}
function disk(c,x,y,r,color){
  c.beginPath()
  c.arc(x,y,r,0,Math.PI*2)
  c.fillStyle=color
  c.fill()
}
function line(c,x,y,a,b,color,size){
  c.beginPath()
  c.moveTo(x,y)
  c.lineTo(a,b)
  c.strokeStyle=color
  c.lineWidth=size
  c.stroke()
}
function symbol(c,mark,x,y,r,color){
  if(mark==='C')return disk(c,x,y,r*.88,color)
  const corners=mark==='D'?4:3
  c.beginPath()
  for(let i=0;i<corners;i++){
    const a=i*2*Math.PI/corners
    c.lineTo(x+r*Math.sin(a),y-r*Math.cos(a)+(corners===3?r*.15:0))
  }
  c.closePath()
  c.fillStyle=color
  c.fill()
}
function container(c,x,y,mark){
  rect(c,x-.437,y-.202,.874,.414,ink,.035)
  rect(c,x-.413,y-.183,.826,.357,paint[mark],.022)
  rect(c,x-.4,y-.17,.8,.02,'#ffffff77')
  rect(c,x-.403,y+.13,.806,.04,'#12244255')
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const rib=x+side*(.194+i*.056)
      rect(c,rib-.012,y-.133,.024,.244,'#10223844')
      rect(c,rib+.01,y-.133,.012,.244,'#ffffff55')
    }
    for(const dy of [-.137,.136])disk(c,x+side*.38,y+dy,.012,ink)
  }
  rect(c,x-.153,y-.141,.306,.275,ink,.042)
  symbol(c,mark,x,y,.106,paper)
}

function harbour(c,dusk,time){
  const sky=c.createLinearGradient(0,0,0,1.9)
  sky.addColorStop(0,dusk?'#504276':'#419fc1')
  sky.addColorStop(.64,dusk?'#ff9173':'#fdcf99')
  sky.addColorStop(1,'#ffe4a1')
  rect(c,0,0,4,2.02,sky)
  const sun=dusk?3.28:.76
  disk(c,sun,.92,.385,'#ffefbc44')
  disk(c,sun,.92,.294,'#fff4c1')
  for(let i=0;i<16;i++){
    const x=(i*.765+time*.014)%4.6-.45
    rect(c,x,.27+(i*19%31)*.024,.19+(i%5)*.062,.019,'#fff3df66',.01)
  }
  // Two rows of waterfront towers behind the pier.
  for(let i=0;i<34;i++){
    const x=i*.126-.1,h=.16+.47*Math.abs(Math.sin(18*i))
    rect(c,x,1.56-h,.116,h,dusk?'#95637b':'#769ca9')
    if(i%3===0)line(c,x+.037,1.56-h,x+.037,1.44-h,ink,.009)
  }
  for(let i=0;i<19;i++){
    const x=i*.237-.08,h=.18+.29*Math.sin(i*7)**2
    rect(c,x,1.57-h,.187,h,'#345671')
    for(let j=0;j<3;j++)rect(c,x+.032+j*.047,1.615-h,.019,.036,'#ffdc90')
  }
  rect(c,0,1.56,4,.48,'#24627d')
  for(let i=0;i<46;i++){
    const x=(.582*i)%4+Math.sin(time+i)*.036
    rect(c,x,1.58+(i*11%47)*.009,.13,.014,Math.abs(x-sun)<.3?'#ffdb99':'#72aec3')
  }
}

function gantry(c,x,bottom){
  rect(c,0,0,4,.11,ink)
  for(let i=0;i<30;i++)line(c,i*.14,.09,i*.14+.08,.02,gold,.026)
  for(const side of [-1,1])line(c,x+side*.155,.1,x+side*.155,bottom-.06,ink,.018)
  rect(c,x-.26,0,.52,.156,ink,.038)
  rect(c,x-.23,.02,.46,.101,gold,.025)
  for(const dx of [-.173,.173])disk(c,x+dx,.069,.028,ink)
  rect(c,x-.311,bottom-.083,.622,.081,ink,.016)
  rect(c,x-.285,bottom-.069,.57,.047,gold)
  for(const dx of [-.292,.25])rect(c,x+dx,bottom-.06,.042,.085,ink)
}

export function drawYard(c,w,h,touch,shift,yard,labels,failed,travel,time){
  const frame=layout(w,h,touch)
  const {unit,x,y,wide}=frame
  const cx=x+unit*2,left=cx-wide/2,right=left+wide,bottom=y+2.46*unit
  rect(c,0,0,w,h,'#06192c99')
  rect(c,left-2,y-82,wide+4,bottom-y+164,'#67869d',20)
  rect(c,left,y-80,wide,bottom-y+160,ink,18)
  c.textBaseline='middle'
  function text(s,a,b,size,color,align='center',limit=wide-34){
    c.font='bold '+size+'px system-ui, sans-serif'
    c.textAlign=align
    c.fillStyle=color
    c.fillText(s,a,b,limit)
  }
  const compact=wide<500
  text(labels.title,left+18,y-53,compact?22:28,paper,'left',wide*.49)
  text(labels.round,right-18,y-53,compact?16:19,gold,'right',wide*.41)
  text(labels.message,cx,y-21,compact?16:18,failed||yard.notice==='full'?'#ff9b82':yard.won?mint:paper)
  c.save()
  c.translate(x,y)
  c.scale(unit,unit)
  c.beginPath()
  c.rect(0,0,4,2.46)
  c.clip()
  harbour(c,shift==='dusk',time)
  rect(c,0,2,4,.46,'#213e54')
  const centre=yard.selected+.5
  if(!yard.won){
    rect(c,centre-.47,.13,.94,1.89,'#fff6aa44')
    for(const dx of [-.47,.47])rect(c,centre+dx-.009,.13,.018,1.89,gold)
  }
  for(const [i,stack] of yard.bays.entries()){
    const active=i===yard.selected&&!yard.won
    const correct=i<3&&stack.length>0&&stack.every(m=>m===marks[i])
    rect(c,i+.035,2,.93,.046,active?gold:correct?mint:'#658299')
    rect(c,i+.068,2.099,.864,.304,ink,.045)
    if(i<3)symbol(c,marks[i],i+.5,2.248,.116,paint[marks[i]])
    for(const [level,mark] of stack.entries()){
      if(i===yard.selected&&travel&&!travel.up&&level===travel.level)continue
      container(c,i+.5,1.79-level*.42,mark)
    }
  }
  let hook=.38
  if(travel||yard.load){
    const p=travel?Math.min(1,travel.elapsed/.2):1
    const lift=travel&&!travel.up?1-p*p:1-(1-p)**2
    const py=.513+(1.79-(travel?.level??0)*.42-.513)*(1-lift)
    container(c,centre,py,yard.load?.mark??yard.bays[yard.selected].at(-1))
    hook=py-.2
  }
  gantry(c,centre,hook)
  c.restore()
  text(labels.buffer,x+unit*3.5,y+unit*2.25,Math.min(20,unit*.18),paper,'center',unit*.78)
  const size=compact?15:18
  text(labels.moves,left+18,bottom+24,size,paper,'left',wide*.22)
  text(labels.par,left+wide*.395,bottom+24,size,mint,'center',wide*.265)
  text(labels.log,right-18,bottom+24,size,paper,'right',wide*.405)
  text(labels.controls,cx,bottom+54,compact?15:17,gold)
  return frame
}
