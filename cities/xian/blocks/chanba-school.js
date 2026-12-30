import {BAY} from './atlas.js'
import {PAINT} from './glass.js'
import {portal} from './fronts.js'

const {abs,min,max,round}=Math
const ivory=0xf4ecde,lintel=0xe6d9bd
const classroom={roof:0xabad7d,cap:classroomRoof}
const southEast={roof:0xc1bfbd,cap:classroomRoof}
const assembly={roof:0xc5c5c7}
const rotunda={roof:0xbbbcc1}

// Match the two curved halls and the six west and three east classroom
// blocks visible in the 2020 aerial. Nearby infill can share the land use.
export function chanbaSchool(f,m){
  const {x,z,bot,pts}=f
  if(bot||f.innerRings||m.use!=='campus'||x<5680||x>5875||z< -7160||z> -6950)return
  if(pts.length===30&&abs(x-5834)<2&&abs(z+6990)<2)return assembly
  if(pts.length===62&&abs(x-5777)<2&&abs(z+7133)<2)return rotunda
  if(pts.length!==8||abs(m.length-58.3)>1||abs(m.width-11.1)>.5)return
  const row=round((-z-6966)/36.6)
  if(abs(z+6966+36.6*row)>2)return
  if(abs(x-5720)<2&&row>=0&&row<=5)return classroom
  if(abs(x-5837)<2&&row>=2&&row<=4)return row===2?southEast:classroom
}

function classroomRoof(shell,f,m,y){
  const rim=[],inside=[]
  for(let i=0;i<8;i+=2){
    const x=f.pts[i],z=f.pts[i+1]
    rim.push([x,y,z])
    inside.push([x+.04*(f.x-x),y,z+.12*(f.z-z)])
  }
  for(let i=0,j=3;i<4;j=i++){
    shell.face(rim[j],rim[i],inside[i],inside[j],PAINT,ivory,1,1,m.reverse)
  }
  const kind=m.school===classroom?BAY.earth:BAY.roof
  shell.face(...inside,kind,m.school.roof,3,14,m.reverse)
}

function classroomWall(shell,e,levels,detail){
  const {bottom,base,top,count,first}=levels
  const {w,c}=e,h=(top-base)/count
  const end=abs(c)<.5
  const front=e.z> -6981&&!end
  const n=max(1,round(w/(front?3.84:5.84)))
  const pitch=w/n
  const start=(bottom-base)/h
  if(end&&e.s>0){
    shell.panel(e,0,w,bottom,top,0,BAY.brick,0xb57661,w*.35,count,0,start)
  }else{
    shell.panel(e,0,w,bottom,top,0,BAY.ribbon,0xf4f3ed,n,count,0,start)
    for(let j=0;j<=count;j++){
      const y=base+j*h,lo=j?y-.39:bottom
      shell.panel(e,0,w,lo,min(top,y+1.26),.043,PAINT,ivory)
      if(j&&detail.level>=1)shell.panel(e,0,w,lo-.075,lo,.049,PAINT,0x8e8274)
    }
    for(let i=0;i<=n;i++){
      const a=max(0,pitch*i-.44),b=min(w,pitch*i+.44)
      if(detail.close&&!detail.compact)shell.band(e,a,b,base,top-.21,.014,.188,ivory,true)
      else shell.panel(e,a,b,base,top-.21,.097,PAINT,ivory)
    }
    if(!end&&c<0&&detail.level>=1)portal(shell,e,base,first,detail,'campus',0xdbd3bc)
  }
  shell.panel(e,0,w,top-.25,top,.2,PAINT,lintel)
}

export function schoolWall(shell,e,levels,detail,wing){
  if(wing.cap)return classroomWall(shell,e,levels,detail)
  const {bottom,base,top}=levels
  const big=wing===assembly
  const {w}=e
  const upper=top-(big?1.65:3.52)
  const bays=max(1,round(w/(big?3.54:2.64)))
  const glass=big?0xf1f1e6:0xc9e1eb
  shell.panel(e,0,w,bottom,upper,0,big?BAY.metal:BAY.office,glass,bays,3,0,(bottom-base)*3/(upper-base))
  shell.panel(e,0,w,upper,top,.058,BAY.plaster,0xf4f0df,w/4)
  shell.panel(e,0,w,base-.49,base+.73,.071,PAINT,big?0xc9b694:0x6f7070)
  if(big&&detail.close&&!detail.compact){
    const pitch=w/bays
    for(let i=0;i<bays;i++){
      const x=(i+.5)*pitch
      shell.band(e,x-.117,x+.117,base+.73,upper,.011,.213,ivory,true)
    }
  }
  if(detail.level>=1)shell.panel(e,0,w,upper-.137,upper+.027,.124,PAINT,lintel)
}
