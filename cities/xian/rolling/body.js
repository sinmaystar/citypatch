import {HEAD,TAIL,SIDE} from './finish.js'

const {min,max,hypot}=Math
const zinc=0xa4a7a7,graphite=0x42474a

// Each row sets height in the painted panel, half-width as a fraction
// of the loading gauge, and windscreen setback in metres.
const metro=[
  [0,.58,.63],[6,.754,.572],[16,.863,.524],[33,.945,.457],[56,.986,.383],
  [90,1,.307],[185,1,.15],[289,1,.038],[365,1,.004],[442,.99,.02],
  [488,.958,.095],[512,.882,.187]
]
const shuttle=[
  [0,.49,.736],[7,.693,.585],[20,.822,.481],[43,.917,.391],[76,.962,.309],
  [122,.989,.223],[220,1,.083],[321,.994,.015],[389,.973,0],[442,.928,.037],
  [484,.856,.132],[505,.747,.25],[512,.621,.346]
]

// Screen distance from the centre, lateral fraction, longitudinal setback.
// The last part of the drawing folds round the corner onto the cab side.
const wrap=[
  [0,0,0],[65,.317,.014],[121,.592,.064],[162,.785,.13],[190,.89,.209],
  [212,.957,.31],[231,.992,.425],[248,1,.543],[324,1,.898],[508,1,1.39]
]

function tangent(a,b){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
  const d=hypot(x,y,z)
  return [x/d,y/d,z/d]
}

function wiper(m,x,rake,small){
  const rubber=0x121619
  if(small){
    const hinge=[x-.392,2.921,-.639],elbow=[x-.277,2.64,-.499]
    m.beam(hinge,elbow,.024,rubber)
    m.beam(elbow,[x-.091,1.984,-.469],.018,rubber)
    m.beam([x-.201,2.366,-.5],[x-.268,2.278,-.848],.016,rubber)
    m.slab(x-.403,-.638,.086,.068,2.892,2.959,graphite)
    return
  }
  const foot=[x-.013*rake,1.995,.314]
  const pin=[x-.138*rake,2.791,-.16]
  m.beam(foot,pin,.029,rubber)
  m.beam([foot[0],1.986,.346],[pin[0],2.818,-.132],.018,rubber)
  m.beam([x-.079*rake,2.549,-.035],[x-.162*rake,2.876,-.199],.038,rubber)
  m.beam([x-.162*rake,2.876,-.199],[x-.259*rake,3.21,-.39],.038,rubber)
  m.slab(x-.024,.326,.074,.102,1.962,2.013,graphite)
}

function nose(m,car,side,rows,width,y,start){
  const edge=m.close?wrap:m.detail?[0,2,4,6,7,9].map(i=>wrap[i]):[wrap[0],wrap[3],wrap[7],wrap[9]]
  const small=car.line===0,tip=car.length/2-(small?.093:.43)
  const rake=car.line===3?1.16:car.line===10?.77:1
  if(side>0&&m.close)wiper(m,tip,rake,small)
  if(!small&&m.close){
    for(let i=0;i<6;i++){
      const v=418+i*6
      const x=tip-(.014+.00038*(v-418))*rake
      m.beam([x-.007,y(v),side*.627],[x-.083,y(v),side*1.037],.023,graphite)
    }
  }
  const grid=rows.map(([v,w,sweep])=>edge.map(([u,z,drop])=>{
    const x=tip-(small?.83:1)*drop-sweep*rake*min(1,(508-u)/338)
    return [u===508?start:x,y(v),side*width*w*z]
  }))
  const kind=car.tail?TAIL:HEAD
  const at=m.pos.length/3
  for(let r=0;r<rows.length;r++){
    const strip=grid[r]
    for(let c=0;c<edge.length;c++){
      const [a,b,d]=tangent(strip[max(c-1,0)],strip[min(c+1,strip.length-1)])
      const [e,f,g]=tangent(grid[max(r-1,0)][c],grid[min(r+1,rows.length-1)][c])
      const nx=b*g-d*f,ny=d*e-a*g,nz=c?a*f-b*e:0,k=side/hypot(nx,ny,nz)
      m.vertex(...strip[c],nx*k,ny*k,nz*k,kind,0xffffff,512-side*edge[c][0],4+rows[r][0]*504/512)
      if(!c||!r)continue
      const j=at+r*edge.length+c,i=j-edge.length
      if(side>0)m.indices.push(i-1,i,j,i-1,j,j-1)
      else m.indices.push(i-1,j,i,i-1,j-1,j)
    }
  }
  for(const r of [0,rows.length-1]){
    const strip=grid[r],v=strip[0][1]
    for(let i=1;i<strip.length;i++){
      m.face([start,v,0],strip[i-1],strip[i],null,0,r?graphite:zinc,1,1,(side>0)===(r===0))
    }
  }
  if(!small){
    const b=grid.at(-1).at(-1),a=grid[rows.findIndex(([v])=>v===442)].at(-1)
    m.face([start,b[1],0],b,a,[start,a[1],0],0,graphite,1,1,side<0)
  }
}

const pane=[4,444],door=[452,710],driver=[718,892],panel=[900,920],end=[928,1018]

function panels(car,right){
  if(!car.line){
    const mid=car.doors[0]
    return [[mid-.84,pane],[mid+.84,door],[right,pane]]
  }
  const out=[]
  for(const [i,x] of car.doors.entries()){
    out.push([x-.758,i?pane:end],[x+.758,door])
  }
  out.push([right,car.cab?(car.line===10?panel:driver):end])
  return out
}

export function body(m,car){
  const r=car.length/2,small=!car.line
  const left=-r+(small?.18:.254)
  const right=car.cab?r-(small?1.34:1.82):-left
  const width=small?1.075:1.397
  const y=v=>small?3.28-v*3.09/512:3.92-v*3.3/512
  const profile=small?shuttle:metro
  const rows=profile.filter(([v],i)=>m.close||[0,442,512].includes(v)||i===2||i===5||m.detail&&(i===4||i===8))
  const wall=rows.filter(([v])=>small||v<=442)
  const bottom=y(wall.at(-1)[0]),top=y(0)
  const bays=panels(car,right)
  for(const side of [-1,1]){
    if(car.cab)nose(m,car,side,rows,width,y,right)
    let previous
    for(let j=0;j<wall.length;j++){
      const [v,w]=wall[j]
      const [u,t]=wall[max(0,j-1)],[f,b]=wall[min(wall.length-1,j+1)]
      const dy=y(u)-y(f),dz=width*(b-t),l=hypot(dy,dz)
      const add=(x,p)=>m.vertex(x,y(v),width*side*w,0,dz/l,side*dy/l,SIDE,0xffffff,p,516+v*504/512)
      const row=m.pos.length/3
      let start=left
      for(const [x,[a,c]] of bays){
        const i=m.pos.length/3
        add(start,side>0?a:c)
        add(x,side>0?c:a)
        if(j){
          const k=previous+i-row
          if(side>0)m.indices.push(k,i,i+1,k,i+1,k+1)
          else m.indices.push(k,i+1,i,k,k+1,i+1)
        }
        start=x
      }
      previous=row
      if(!j)continue
      for(const x of car.cab?[left]:[left,right]){
        const a=[x,y(u),0],p=[x,y(u),width*side*t],q=[x,y(v),width*side*w],d=[x,y(v),0]
        m.face(a,p,q,d,0,graphite,1,1,(x===left)===(side>0))
      }
    }
  }
  m.flat((left+right)/2,0,right-left,width*wall[0][1]*2,top,zinc)
  const w=width*wall.at(-1)[1]
  m.face([left,bottom,-w],[right,bottom,-w],[right,bottom,w],[left,bottom,w],0,graphite)
}
