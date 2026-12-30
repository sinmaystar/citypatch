import {yunfan} from './grade.js'
import {offset} from './campus.js'

const {PI,min}=Math
const {y}=yunfan
const gallery=2.97
const side=29.2
const signs=[-1,1]

function envelope(q,s,curve){
  const {edge,back,h}=s
  const span=edge/8
  for(let i=-8;i<8;i++){
    const low=min(curve(s.x+i*span),curve(s.x+(i+1)*span))-s.y
    const roof=q.block(s,(i+.5)*span,0,span,2*back,h,low-2.45)
    roof.roofY=curve
    q.shelter(roof)
  }
  for(const sign of signs){
    const wall=q.block(s,sign*(edge+1.59)/2,back-.06,edge-1.59,.76,h,-1)
    wall.roofY=curve
    q.block(s,sign*(edge-.18),0,.59,2*back,h*.5,-1)
    const width=edge-.31-side
    q.solid(s,sign*(side+width/2),.48,0,width,8.91,2*back-.97,'sand')
  }
  q.block(s,0,-back+.18,edge*2,.64,h,-1).roofY=curve
  q.block(s,0,back-.06,3.18,.76,h,3.46)
}

function bleachers(q,hall,sign){
  const angle=sign*PI/2
  const centre=offset(hall,sign*23.32,0,angle)
  q.flight(centre,1.97,6.82,y+gallery,1,18,0,()=>y)
  const top=q.deck(offset(hall,sign*27.965,0,angle),46.82,2.47,y+gallery,'trim')
  for(const end of signs){
    const at=offset(hall,sign*23.32,end*12.47,angle)
    const seats=q.place('bleachers',at,21.88,6.82,{y,rise:gallery,end:sign*end})
    for(let i=0;i<9;i++){
      const z=seats.d*(.5-(i+.5)/9)
      q.block(seats,0,z,seats.w,seats.d/9,(i+1)*gallery/9+.749)
    }
    q.block(top,end*23.36,0,.1,2.46,1.07)
  }
  const aisle=q.path(q.point(top,-22.43,0),q.point(top,22.43,0),13.91,true)
  aisle.spectator=true
}

function equipment(q,hall,sign){
  const angle=sign*PI/2
  for(const v of [-7.25,7.25]){
    const at=offset(hall,sign*10.23,v,angle)
    const s=q.place('teamBench',at,3.49,.72,{y,bag:v*sign>0})
    q.block(s,0,0,3.49,.72,.797)
  }
  for(const end of signs){
    const u=sign*25.64,v=end*32.12
    const s=q.place('kitRoom',offset(hall,u,v,angle),12.78,7.12,{y,end})
    q.solid(s,0,-.21,0,12.78,5.29,7.12,'cream')
    q.solid(s,0,4.22,3.75,12.98,.86,.67,'jade')
  }
}

export function sportsHall(q,s,curve){
  envelope(q,s,curve)
  const hall=q.place('arena',offset(s,0,0),side*2,s.back*2,{y,arch:s})
  q.plot(hall,hall.w,hall.d,()=>y)
  q.block(hall,0,0,hall.w,hall.d,0,-2).platform=true
  for(const sign of signs){
    bleachers(q,hall,sign)
    equipment(q,hall,sign)
    const aisle=sign*15.97
    q.path(q.point(hall,aisle,34.14),q.point(hall,aisle,-33.63),21.73,true)
    const v=sign*28.87
    q.path(q.point(hall,-12.12,v),q.point(hall,11.92,v),16.74,true)
  }
}
