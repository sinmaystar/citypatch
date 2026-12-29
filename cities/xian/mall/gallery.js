import {frame} from '../zhonglou/architecture.js'
import {paint} from '../heritage/finishes.js'
import {write,directory} from './art.js'
import {concourse} from './concourse.js'
import {M} from './material.js'
import words from './inscriptions.json' with {type:'json'}

const {abs,PI,ceil,round}=Math

function balustrade(batch,clear,f){
 const {x,z,y,span,angle}=f
 const m=frame(batch,x,y,z,angle),g=frame(clear,x,y,z,angle)
 const l=span/2
 m.box(0,-.025,0,span,.105,.133,M.steel)
 m.box(0,1.123,0,span,.064,.091,M.champagne)
 g.wall(-l,.058,l,1.133,0,M.glass)
 const n=ceil(span/2.17)
 for(let j=0;j<=n;j++){
  const u=span*(j/n-.5)
  m.wall(u-.017,.033,u+.017,1.134,.016,M.steel)
  if(j<n)for(const h of [.17,.893])m.wall(u-.045,h,u+.045,h+.075,.028,M.champagne)
 }
}

function escalator(m,g,f){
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
 const plate=moving?mark(0x48484a):M.base
 const toe=moving?mark(0xdcb349):M.champagne
 const bounds=[start,end,start,end]
 // One extra tread slides past each comb. The vertex shader advances
 // the tread and its riser together, clipping at the two flat landings.
 for(let i=moving?-1:0;i<n+(moving?1:0);i++){
  const x=start+dx*i,y=a+(i+.5)*dy
  m.floor(x,back,x+dx,front,y,plate,bounds)
  m.quad(plate,[x,y-dy,back],[x,y-dy,front],[x,y,front],[x,y,back],bounds)
  const edge=rise>0?x:x+dx-.028
  m.floor(edge,back,edge+.028,front,y+.004,toe,bounds)
 }
 const fascia=stairs?M.column:M.ivory
 for(const [x,u,y,v] of [[l,start,a,a],[start,end,a,b],[end,r,b,b]]){
  const low=y-.56,high=v-.56
  m.beam(x,low,u,high,z,.35,w-.22,M.steel)
  if(y===v)m.beam(x,y-.226,u,v-.226,z,.226,w-.239,M.tread)
  for(const s of [-1,1]){
   const offset=z+s*(k-.072)
   m.beam(x,low,u,high,offset,.776,.155,fascia)
   m.beam(x,y+.16,u,v+.16,offset,.051,.181,M.champagne)
   if(!stairs)m.beam(x,y+.226,u,v+.226,offset,.026,.132,M.cool)
   g.quad(M.glass,[x,y+.22,offset],[u,v+.22,offset],[u,v+1.1,offset],[x,y+1.1,offset])
   m.beam(x,y+1.093,u,v+1.093,offset,.058,.105,M.edge)
   m.beam(x,y+.982,u,v+.982,offset,.038,.082,M.champagne)
   if(!stairs){
    for(const d of [.46,.83])m.beam(x,low-.013,u,high-.013,z+k*d*s,.027,.041,M.white)
   }
   const n=ceil((u-x)/1.72)
   for(let i=0;i<n;i++){
    const t=i/n,c=x+(u-x)*t,h=y+(v-y)*t
    m.wall(c-.016,h+.22,c+.015,h+1.09,offset,M.steel)
    m.wall(c-.018,h-.53,c+.018,h+.161,offset+.081*s,M.champagne)
   }
  }
 }
 for(const [x,y,dir] of [[l,a,-1],[r,b,1]]){
  for(const s of [-1,1]){
   const offset=z+s*(k-.072)
   m.box(x,y+.01,offset,.146,1.092,.15,M.steel)
   if(stairs)continue
   m.box(x+dir*.073,y+.13,offset,.039,.13,.101,s*dir>0?M.rose:M.cool)
   m.rod([x,y+1.12,offset],[x+dir*.24,y+.86,offset],.061,M.dark)
   m.rod([x+dir*.24,y+.86,offset],[x+dir*.24,y+.37,offset],.061,M.dark)
   m.rod([x+dir*.24,y+.37,offset],[x,y+.18,offset],.061,M.dark)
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
  const lamp=f.i===0&&s<0||f.i===8&&s>0?M.base:M.amber
  for(const t of [-1,1])m.beam(t*.063,y-.033*s,0,y+.035*s,.168,.017,.014,lamp)
 }
 m.box(0,h-.384,.058,lift.d,.312,.185,M.edge)
 m.wall(-2.679,h-.241,2.679,h-.19,.167,M.cove)
}

function platform(m,g,site){
 const y=site.floors[8].y
 m.box(62,y-.79,3983,4,.79,26,M.ivory)
 m.floor(60,3970,64,3996,y+.004,M.floor)
 for(const x of [60.11,63.89]){
  m.box(x,y-.77,3983,.224,.45,26,M.steel)
  m.box(x,y-.79,3983,.239,.071,26,M.cove)
  for(let j=0;j<13;j++){
   const z=3970+j*2
   for(const s of [-1,1])m.rod([x,y-.76,z+1],[x,y-.061,z+s+1],.057,M.ivory,5,.057,false)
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
  }
  for(const f of site.floors){
   face.box(0,f.y-.32,v,span,.21,.18,M.ivory)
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

function wayfinding(batch,m,site){
 for(const f of site.floors.slice(0,-1)){
  const {y,i,ceiling}=f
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
 for(const f of site.rails)balustrade(batch,clear,f)
 for(const f of site.runs)escalator(m,g,f)
 columns(m,site)
 platform(m,g,site)
 wayfinding(batch,m,site)
 concourse(batch,clear,site.floors[0].y)
}
