import {frame} from '../zhonglou/architecture.js'
import {paint} from '../heritage/finishes.js'
import {write,directory} from './art.js'
import {concourse} from './concourse.js'
import {west} from './layout.js'
import {M,room,light} from './material.js'
import words from './inscriptions.json' with {type:'json'}

const {abs,PI,ceil,round,sin,cos}=Math
const enamel=room(0xecebea,.07)
const rubber=room(0x1d1720,.13)
const go=light(0x57ed87,2.15)

export function balustrade(batch,clear,f){
 const {x,z,y,span,angle}=f
 const m=frame(batch,x,y,z,angle),g=frame(clear,x,y,z,angle)
 const l=span/2
 m.box(0,-.025,0,span,.137,.133,M.steel)
 m.box(0,1.123,0,span,.054,.091,M.steel)
 const n=ceil(span/2.17)
 g.wall(-l,.073,l,1.133,0,M.glass,[0,0,n,1])
 for(let j=0;j<=n;j++){
  const u=span*(j/n-.5)
  m.wall(u-.017,.033,u+.017,1.134,.016,M.steel)
  if(j<n)for(const h of [.17,.893])m.wall(u-.045,h,u+.045,h+.075,.028,M.champagne)
 }
}

function newel(m,g,x,y,z,dir,enter){
 const point=t=>[x+dir*.242*sin(t),y+.662+.456*cos(t),z]
 const centre=[x,y+.662,z]
 for(let j=0;j<6;j++){
  const a=point(j*PI/6),b=point((j+1)*PI/6)
  g.quad(M.glass,centre,a,b,centre)
  m.rod(a,b,.049,rubber,5,.049,false)
 }
 const front=x+dir*.106
 m.box(x+dir*.073,y+.056,z,.062,.142,.143,M.dark)
 const pointAt=(u,v)=>[front+dir*.003,y+.127+v,z+u]
 if(enter){
  for(const s of [-1,1]){
   m.quad(go,pointAt(.046*s,-.034),pointAt(0,.012),pointAt(0,.049),pointAt(.046*s,.003))
  }
 }else{
  m.rod([x+dir*.098,y+.127,z],[front,y+.127,z],.055,M.rose,8)
  m.quad(M.white,pointAt(-.04,-.009),pointAt(.04,-.009),pointAt(.04,.009),pointAt(-.04,.009))
 }
}

// Only the slope carries riders. The fixed deck reaches the comb plate
// on each end, with the same rail line and clearance as the walkway.
function landing(m,g,l,r,y,z,w){
 const length=r-l
 if(length<.01)return
 m.floor(l,z-w/2,r,z+w/2,y,M.floor)
 m.floor(l,z-w/2,r,z+w/2,y-.56,M.ceiling)
 for(const sign of [-1,1]){
  const v=z+sign*(w/2-.072)
  m.wall(l,y-.56,r,y,z+sign*w/2,M.fascia)
  m.beam(l,y,r,y,v,.096,.127,M.steel)
  m.beam(l,y+1.112,r,y+1.112,v,.049,.083,M.champagne)
  const count=ceil(length/1.74)
  g.wall(l,y+.072,r,y+1.116,v,M.glass,[0,0,count,1])
  for(let j=0;j<=count;j++){
   const u=l+length*j/count
   m.wall(u-.018,y+.088,u+.018,y+1.116,v,M.steel)
  }
 }
}

export function escalator(m,g,f,tread=M.base){
 const {a,b,l,r,z,w,start,end,stairs}=f
 const moving=!stairs,run=end-start,rise=b-a
 const n=f.count??ceil(abs(rise)/(moving?.181:.155))
 const dx=run/n,dy=rise/n,k=w/2
 const front=z+k-.133,back=z-k+.133
 const speed=f.speed??0
 const direction=Math.sign(speed)
 // For moving treads the three finish bytes encode displacement per
 // step and signed-belt timing. All treads of a flight share a phase.
 const mark=color=>({...paint(color,0,19,0,round(100*abs(speed)/dx)),
  light:128+round(dx*direction*360),gloss:128+round(dy*direction*610)})
 const plate=moving?mark(0x48484a):tread
 const toe=moving?mark(0xdcb349):M.champagne
 const bounds=[start,end,start,end]
 // One extra tread slides past each comb. The vertex shader advances
 // the tread and its riser together, clipping at the two flat landings.
 for(let i=moving?-1:0;i<n+(moving?1:0);i++){
  const x=start+dx*i,y=a+(i+.5)*dy
  m.floor(x,back,x+dx,front,y,plate,bounds)
  const previous=!moving&&i===0?a:y-dy
  m.quad(plate,[x,previous,back],[x,previous,front],[x,y,front],[x,y,back],bounds)
  const edge=rise>0?x:x+dx-.028
  m.floor(edge,back,edge+.028,front,y+.004,toe,bounds)
 }
 if(stairs){
  const last=b-dy/2
  m.quad(plate,[end,last,back],[end,last,front],[end,b,front],[end,b,back])
 }
 const fascia=stairs?M.column:enamel
 const sill=stairs?.22:.384
 const left=moving?Math.max(l,start-1.46):l
 const right=moving?Math.min(r,end+1.46):r
 landing(m,g,l,left,a,z,w)
 landing(m,g,right,r,b,z,w)
 for(const [x,u,y,v] of [[left,start,a,a],[start,end,a,b],[end,right,b,b]]){
  const low=y-.56,high=v-.56
  m.beam(x,low,u,high,z,.35,w-.22,stairs?M.steel:M.mirror)
  if(y===v){
   if(stairs)m.floor(x,back,u,front,y+.009,tread)
   else m.beam(x,y-.226,u,v-.226,z,.226,w-.239,M.tread)
  }
  for(const s of [-1,1]){
   const offset=z+s*(k-.072)
   m.beam(x,low,u,high,offset,.56+sill,.155,fascia)
   m.beam(x,y+sill-.032,u,v+sill-.032,offset,.042,.171,M.champagne)
   if(moving){
    m.beam(x,y+.138,u,v+.138,offset-s*.089,.019,.023,M.cove)
   }
   g.quad(M.glass,[x,y+sill,offset],[u,v+sill,offset],[u,v+1.1,offset],[x,y+1.1,offset])
   m.beam(x,y+1.093,u,v+1.093,offset,.058,.105,rubber)
   for(const h of [.854,.982])m.beam(x,y+h,u,v+h,offset,.026,.076,M.champagne)
   const count=ceil((u-x)/1.385)
   for(let i=0;i<count;i++){
    const t=i/count,c=x+(u-x)*t,h=y+(v-y)*t
    m.wall(c-.011,h+sill,c+.011,h+1.09,offset,M.steel)
    // Each seam is perpendicular to its steel panel, including the incline.
    const slope=(v-y)/(u-x)
    const dx=i?slope*(sill+.467)/(1+slope*slope):0
    const joint=offset+s*.083
    const point=(a,b)=>[c+a,h+b,joint]
    m.quad(M.steel,point(-.014,-.521),point(.014,-.521),
     point(.014-dx,sill-.054-slope*dx),point(-.014-dx,sill-.054-slope*dx))
   }
  }
 }
 for(const [x,y,dir] of [[left,a,-1],[right,b,1]]){
  for(const s of [-1,1]){
   const offset=z+s*(k-.072)
   m.box(x,y+.01,offset,.146,1.092,.15,M.steel)
   if(stairs)continue
   newel(m,g,x,y,offset,dir,dir*direction<0)
   m.wall(x,y+.423,x-dir*.416,y+.635,offset+s*.021,M.frost)
   for(let j=0;j<3;j++){
    const c=x-dir*(.076+.128*j)
    m.wall(c-.035,y+.5,c+.035,y+.563,offset+s*.024,j===1?M.lacquer:M.dark)
   }
  }
  m.box(x-dir*.136,y+.005,z,.27,.013,w-.28,M.brass)
 }
}

function bracket(m,x,z,y,h,w,id,reverse=id){
 m.box(x,y,z,w,h,.128,M.board)
 for(const s of [-1,1])m.box(x+s*w*.385,y+h,z,.041,.694,.041,M.steel)
 write(m,id,x,y+h*.221,z+.074,w*.85,h*.56)
 write(m,reverse,x,y+h*.221,z-.074,-w*.85,h*.56)
}

function columns(m,site){
 for(const {x,z,y,top} of site.columns){
  m.box(x,y,z,.87,top-y,.87,M.column)
  for(const s of [-1,1]){
   m.wall(x+s*.33-.021,y,x+s*.33+.021,top,z+.439,M.brass)
   m.wall(x+s*.33-.021,y,x+s*.33+.021,top,z-.439,M.brass)
  }
  for(const f of site.floors.slice(0,-1)){
   if(f.y<y)continue
   if(f.i<9)m.floor(x-.74,z-.74,x+.74,z+.74,f.y+.008,M.contact)
   m.box(x,f.y,z,.91,.156,.91,M.edge)
   m.box(x,f.ceiling-.118,z,.985,.113,.985,M.brass)
   m.box(x,f.ceiling-.212,z,.935,.07,.936,M.cove)
  }
 }
}

function entry(batch,lift,f){
 const m=frame(batch,lift.door,f.y,lift.z,-PI/2)
 const h=f.ceiling-f.y
 m.box(0,0,-.151,lift.d,h,.308,M.column)
 m.wall(-2.68,.011,2.68,.153,.011,M.steel)
 for(const s of [-1,1]){
  const u=s*1.32
  m.box(u,0,.012,1.978,2.73,.101,M.steel)
  m.wall(u-.876,.036,u+.876,2.641,.069,M.dark)
  for(const t of [-1,1]){
   m.wall(u+.014*t,.083,u+.81*t,2.557,.077,M.champagne)
   m.wall(u+.029*t,.114,u+.038*t,2.53,.083,M.steel)
   m.wall(u+.563*t,.083,u+.643*t,2.557,.084,M.steel)
   m.wall(u+.599*t,.083,u+.611*t,2.557,.089,M.amber)
  }
  m.box(u,.005,.116,1.85,.039,.238,M.steel)
  m.wall(u-.871,2.586,u+.871,2.633,.08,M.cove)
  for(const d of [-1,1]){
   const x=u+d*.886
   m.wall(x-.029,.02,x+.029,2.664,.096,M.champagne)
   m.floor(u-.842,.129+d*.036,u+.842,.137+d*.036,.046,M.edge)
  }
  m.wall(u-.453,2.853,u+.453,3.316,.039,M.board)
  write(m,words.floor[f.i],u,2.939,.047,.474,.294,0xffb043,3.71)
  m.box(s*2.516,.012,.045,.093,h-.023,.103,M.champagne)
 }
 m.box(0,.768,.061,.466,1.632,.121,M.steel)
 m.wall(-.188,.832,.188,2.316,.13,M.board)
 write(m,'atriumLift',0,2.092,.142,.344,.116)
 write(m,words.floor[f.i],0,1.726,.142,.226,.176)
 for(const s of [-1,1]){
  const y=1.274+.14*s
  m.wall(-.107,y-.104,.107,y+.106,.146,M.steel)
  m.wall(-.091,y-.091,.091,y+.089,.154,M.dark)
  for(let i=-1;i<=1;i++)m.wall(.039*i-.008,y-.077,.039*i+.008,y-.061,.161,M.champagne)
  const lamp=f.i===0&&s<0||f.i===8&&s>0?M.base:M.amber
  for(const t of [-1,1])m.beam(t*.063,y-.033*s,0,y+.035*s,.168,.017,.014,lamp)
 }
 m.box(0,h-.384,.058,lift.d,.312,.185,M.edge)
 m.wall(-2.679,h-.241,2.679,h-.19,.167,M.cove)
}

function platform(m,g,site){
 const y=site.floors[8].y
 m.box(62,y-.183,3983,4,.18,26,M.steel)
 m.floor(60,3970,64,3996,y+.004,M.floor)
 for(const x of [60.11,63.89]){
  m.box(x,y-.23,3983,.224,.21,26,M.ivory)
  m.box(x,y-.79,3983,.183,.13,26,enamel)
  for(let j=0;j<13;j++){
   const z=3970+j*2
   m.box(x,y-.73,z,.087,.582,.097,enamel)
   for(const s of [-1,1]){
    m.rod([x,y-.732,z+1],[x,y-.205,z+s+1],.052,M.ivory,5,.052,false)
    m.rod([x,y+.162,z+1+s*.91],[x,y+1.032,z+1-s*.91],.025,M.champagne,4,.025,false)
   }
   if(x<62){
    const arm=j%2?1.84:-1.84
    m.rod([62-arm,y-.713,z+.049],[62+arm,y-.713,z+1.951],.058,enamel,5,.058,false)
    m.box(62,y-.766,z,3.84,.098,.142,M.ivory)
    m.box(62,y-.217,z+1,3.69,.041,.061,M.white)
   }
  }
 }
 const lift=site.plant.find(p=>p.kind==='lift')
 const {x,z,w,d,h}=lift
 for(const f of site.floors.slice(0,9))entry(m.batch,lift,f)
 for(let side=0;side<4;side++){
  const span=side%2?d:w
  const face=frame(m.batch,x,0,z,side*PI/2),pane=frame(g.batch,x,0,z,side*PI/2)
  const v=(side%2?w:d)/2
  pane.wall(-span/2,lift.y,span/2,h,v,M.glass)
  for(let j=-1;j<=1;j++){
   face.box(j*span*.473,lift.y,v,.139,h-lift.y,.17,M.ivory)
   face.box(j*span*.433,lift.y,v-.218,.09,h-lift.y,.09,M.champagne)
   face.box(j*span*.473,lift.y,v-.138,.21,h-lift.y,.04,M.steel)
  }
  for(const f of site.floors){
   face.box(0,f.y-.32,v,span,.21,.18,M.ivory)
   face.box(0,f.y-.389,v-.13,span,.072,.139,M.steel)
   for(const s of [-1,1]){
    const u=span*.473*s
    face.box(u,f.y-.357,v,.205,.273,.241,enamel)
    if(f.i<10&&side!==3){
     face.box(u*.53,f.y,v-.079,.045,f.ceiling+.31-f.y,.061,M.steel)
    }
   }
   if(!side&&f.i===2){
    face.box(0,f.y+2.527,v,span,.614,.218,M.edge)
    write(face,'atriumLift',0,f.y+2.68,v+.122,1.41,.298)
   }
  }
 }
 for(const s of [-1,1]){
  const u=z+s*1.32
  const panel=c=>({...c,layer:39,light:s>0?31:0})
  for(const t of [-1,1]){
   m.box(x+t*1.266,lift.y,u,.136,h-lift.y,.196,M.steel)
   m.box(x+t*1.296,lift.y,u+.189,.061,h-lift.y,.064,M.edge)
   for(const v of [-.26,-.046,.074])m.box(x+t*1.442,lift.y,u+v,.027,h-lift.y,.029,M.edge)
  }
  for(const offset of [0,2.86])m.box(x,lift.y+offset,u,2.515,.238,2.22,panel(M.champagne))
  m.box(x,lift.y+.22,u,2.428,.813,2.13,panel(M.frost))
  m.box(x,lift.y+2.755,u,2.413,.106,2.135,panel(M.white))
  for(const t of [-1,1]){
   m.box(x+t*1.156,lift.y+.933,u,.128,1.868,.34,panel(M.edge))
   g.wall(x-1.159,lift.y+1.018,x+1.159,lift.y+2.769,u+t*.99,panel(M.glass))
  }
 }

}

function security(batch,x,z,y,angle){
 const m=frame(batch,x,y,z,angle)
 m.box(0,-.374,.034,.134,.184,.101,M.steel)
 m.box(0,-.302,.239,.064,.067,.42,M.ivory)
 m.rod([0,-.312,.41],[0,-.403,.41],.049,M.ivory,6,.137,false)
 m.rod([0,-.403,.41],[0,-.517,.41],.137,enamel,8,.135,false)
 m.rod([0,-.517,.41],[0,-.613,.41],.121,M.dark,8,.052)
 m.wall(-.035,-.495,.033,-.463,.549,M.dark)
}

function wayfinding(batch,m,site){
 for(const f of site.floors.slice(0,-1)){
  const {y,i,ceiling}=f
  if(i>0&&i<9&&i%2===0){
   security(batch,12,3987.2,y,-PI/2)
   security(batch,30,3975.4,y,PI/2)
   security(batch,38,3982.8,y,-PI/2)
   security(batch,67.98,3989.1,y,PI/2)
  }
  if(i<9){
   const z=i<2?3964.37:3962
   for(const x of [8,34,72,119]){
    const up=frame(batch,x,ceiling,z)
    up.box(0,-1.04,0,4.55,.73,.14,M.board)
    for(const s of [-1,1])up.box(s*1.62,-.35,0,.041,.37,.041,M.steel)
    directory(up,i,0,-.963,.087,4.4,.553)
   }
   for(const x of [37.2,68.8]){
    const p=frame(batch,x,y,3995.3)
    p.box(0,1.82,.394,.93,.84,.27,M.board)
    write(p,words.floor[i],0,2.016,.534,.603,.44)
   }
  }
  if(i>1){
   bracket(m,148,3998.42,ceiling-1.19,.56,3.9,'stair')
   if(i<9)bracket(m,53,4014,ceiling-1.26,.59,5.57,'atrium','back')
  }
 }
 bracket(m,21,3995.71,site.floors[2].ceiling-1.26,.57,4.84,'metroWay')
 bracket(m,21,3995.71,site.floors[1].ceiling-1.26,.57,4.84,'metroWay')
 bracket(m,22,3994.91,site.floors[0].ceiling-1.26,.57,6.46,'toMetro','toMetroReverse')
 for(const [x,i,a,id] of [[74,2,PI/2,'express'],[127,7,-PI/2,'return']]){
  const s=frame(batch,x,site.floors[i].ceiling,3986.33,a)
  bracket(s,0,0,-1.27,.639,5.32,id,i===2?'atrium':'upperWay')
 }
 for(const i of [2,3]){
  const s=frame(batch,-12,site.floors[i].ceiling,4017,.762)
  bracket(s,0,0,-1.27,.632,5.65,'junction',i===3?'bridge':'back')
 }
}

export function gallery(batch,clear,site){
 const m=frame(batch,0,0,0),g=frame(clear,0,0,0)
 for(const f of site.runs)if(f.r<=west[2])escalator(m,g,f)
 const afterFlights=batch.used
 for(const f of site.runs)if(f.r>west[2])escalator(m,g,f)
 for(const f of site.rails)balustrade(batch,clear,f)
 columns(m,site)
 platform(m,g,site)
 wayfinding(batch,m,site)
 concourse(batch,clear,site.floors[0].y)
 return afterFlights
}
