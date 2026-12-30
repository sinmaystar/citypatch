import {offset} from './campus.js'

const sides=[-1,1]
const subjects=['history','archive','archaeology','science','arts','periodicals']

export function readingPlan(q,s){
  const room=q.place('reading',offset(s,0,-9.4),51.6,27.44,
    {y:s.y,ceiling:5.5,shelves:[],tables:[]})
  const {w,d}=room
  for(const sign of sides){
    q.solid(room,sign*(w+7)/4,0,d/2-.1,(w-7)/2,5.5,.2,'glass')
    q.solid(room,sign*11.8,0,9.14,5.64,1.05,1.12,'walnut')
    q.solid(room,sign*5.1,0,8.42,1.22,1.15,.86,'oak')
    for(const u of [1.58,3.28])q.solid(room,sign*u,0,10.98,.12,.99,1.1,'steel')
    for(const u of [6.22,12.64,19.06]){
      const t={x:u*sign,z:2.42,w:4.85,d:1.4}
      room.tables.push(t)
      q.block(room,t.x,t.z,t.w,t.d,.76)
      for(const side of sides)for(let k=0;k<4;k++){
        q.block(room,t.x+(k-1.5)*1.18,t.z+side*.95,.49,.49,.87)
      }
    }
    for(const u of [8.54,17.97])for(const v of [-3.52,-6.94,-10.36]){
      const shelf={x:u*sign,z:v,w:6.44,d:.71,subject:subjects[room.shelves.length%subjects.length]}
      room.shelves.push(shelf)
      q.block(room,shelf.x,shelf.z,shelf.w,shelf.d,2.36)
    }
    for(const [u,v,w] of [[7.25,-5.22,11.6],[6.21,-8.65,4.28],[15.36,-8.65,4.88]]){
      const lane=q.path(q.point(room,sign*u,v),q.point(room,sign*(u+w),v),9,true)
      lane.browse=[s.angle+Math.PI,s.angle]
      lane.spectator=true
    }
    const counter=q.path(q.point(room,sign*10.12,7.21),q.point(room,sign*13.8,7.21),7,true)
    counter.browse=[s.angle+Math.PI,s.angle+Math.PI]
    counter.spectator=true
    for(let i=0;i<3;i++){
      const x=sign*(4.92+i*8.54)
      q.solid(room,x,0,-.17,.73,5.5,.73,'sand')
      q.solid(room,x,0,-8.67,.73,5.5,.73,'sand')
    }
  }
  q.solid(room,0,3.43,d/2-.1,7,2.07,.2,'glass')
  q.solid(room,0,0,-5.48,3.08,.97,3.08,'beech')
  q.solid(room,0,.97,-5.48,3.16,.062,3.16,'brass')
  q.path(q.point(room,-21.65,5.21),q.point(room,21.65,5.21),10,true)
  q.path(q.point(room,2.65,-11.64),q.point(room,2.65,2.61),7.7,true)
}

export function classPlan(q,at,w,d,h){
  const y=q.grade(at.x,at.z)+.037
  const s=q.place('classroom',at,w,d,{y,tables:[]})
  q.deck(at,w,d,y,'marble')
  q.solid(s,0,0,-d/2+.16,w,h,.32,'ivory')
  q.solid(s,0,0,d/2-.1,w-4.25,h,.2,'sand')
  for(const sign of sides){
    q.solid(s,sign*(w/2-.22),0,d/2-.1,.44,h,.2,'sand')
    q.solid(s,sign*(w/2-1.29),2.65,d/2-.1,1.71,h-2.65,.2,'cream')
  }
  q.solid(s,0,0,-3.24,1.67,.99,.82,'beech')
  for(const x of [-4.03,0,4.03])for(let i=0;i<4;i++){
    const t={x,z:-1.27+i*1.45,w:3.03,d:.59}
    s.tables.push(t)
    q.block(s,x,t.z,t.w,t.d,.76)
    for(const u of [-1,0,1])q.block(s,x+u,t.z+.52,.5,.46,.79)
  }
  q.path(q.point(s,-6.93,-2.81),q.point(s,-6.93,4.85),6.4,true)
  const front=q.path(q.point(s,-4.83,-2.24),q.point(s,4.83,-2.24),9.2,true)
  front.browse=[s.angle+.84,s.angle-.84]
  front.spectator=true
}
