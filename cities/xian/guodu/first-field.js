import {circuit,main} from './laps.js'
import {fencing} from './sports.js'

const {PI,hypot,abs,max,sin}=Math
const sides=[-1,1]
const x=-7105.65,z=13724

function grass(q){
  const {radius,straight,lanes}=main
  const edge=radius+lanes*1.22+.86
  const s=q.place('pitch',{x,z,angle:0},2*edge,2*edge+straight,{height:q.grade})
  q.plot(s,s.w,s.d,(u,v)=>{
    if(hypot(u-x,max(0,abs(v-z)-straight/2))<=edge)return q.grade(u,v)
  })
  circuit(q,x,z,main,q.grade)
}

function football(q){
  for(const sign of sides){
    const angle=sign>0?0:PI
    const at={x,z:z+sign*52.5,angle}
    const s=q.place('goal',at,7.58,4.74,{height:q.grade,y:q.grade(at.x,at.z)})
    q.block(s,0,0,7.44,.12,2.56,2.44)
    q.block(s,0,1.14,7.44,2.28,2.47,2.22)
    q.block(s,0,2.28,7.44,.077,2.27)
    for(const side of sides){
      q.block(s,side*3.72,0,.12,.12,2.56)
      q.block(s,side*3.72,1.17,.077,2.28,2.42)
      const flag=q.place('corner',{x:x+side*34,z:at.z,angle},.062,.062)
      q.block(flag,0,0,.062,.062,1.62)
    }
  }
  for(const v of [13635.88,13811.91]){
    q.pad({x,z:v,angle:0},65,.79,'trim')
    fencing(q,x,v,65)
  }
}

function spectators(q){
  const y=431.482
  q.flight({x:-7053.86,z,angle:PI/2},28.34,4.96,y,1,6)
  q.deck({x:-7049.37,z,angle:PI/2},29.4,4.02,y,'trim')
  for(const sign of sides){
    for(let i=0;i<4;i++){
      const at={x:-7048.54,z:z+sign*(1.77+i*3.54),angle:PI/2,y}
      const s=q.place('bench',at,2.48,.681)
      q.block(s,0,0,2.48,.695,.911)
    }
  }
  const railing=(x,z,w,angle)=>{
    const s=q.place('bleacherRail',{x,z,y,angle},w,.092)
    q.block(s,0,0,w,.092,1.09)
  }
  railing(-7047.44,z,29.27,PI/2)
  for(const sign of sides)railing(-7049.37,z+sign*14.64,3.99,0)
  const aisle=q.path([-7050.32,z-13.63],[-7050.32,z+13.63],11.32)
  aisle.spectator=true
  q.pad({x:-7058.295,z,angle:0},3.91,60.49)
  q.path([-7057.41,13665],[-7057.41,13780],23.65)
}

function exercise(q,v){
  q.pad({x:-7034.1,z:v,angle:0},15.42,23.81,'track')
  for(const sign of sides){
    for(let i=-1;i<=1;i++){
      const x=-7034.1+sign*4.16,z=v+i*7.43
      const s=q.place('workout',{x,z,angle:0,y:q.grade(x,z)},2.14,3.16,{high:sign===1})
      if(s.high){
        q.block(s,0,0,1.94,.069,2.31,2.24)
        for(const side of sides)q.block(s,side*.97,0,.132,.132,2.4)
      }else{
        for(const side of sides)q.block(s,side*.313,0,.105,3.13,1.35)
      }
    }
  }
  q.path([-7034.1,v-10.77],[-7034.1,v+10.77],11.27)
}

// First Sports Ground, way 287806855. Keep the western infill and
// the northeast buildings clear of the two bends and their runoff.
export function firstField(q){
  q.plot({x:-7041.3,z,angle:0},43.14,123.12)
  grass(q)
  football(q)
  spectators(q)
  for(const sign of sides){
    exercise(q,z+sign*35.25)
    for(const side of sides){
      const at={x:x+sign*46.15,z:z+side*39.43,angle:sign*PI/2}
      const light=q.place('flood',at,.39,.39)
      q.block(light,0,0,.39,.39,10.13)
    }
  }
  for(let i=-5;i<=5;i++){
    const at={x:-7023.24,z:z+i*10.73,angle:0}
    q.hedge(at,2.75,7.82,.79)
    q.plant(at,10.83+1.41*sin(i*5.7),'scholar')
  }
  q.path([-7044.61,13665.91],[-7044.61,13783.42],19.67).social=true
}
