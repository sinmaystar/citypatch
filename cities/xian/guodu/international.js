import {offset} from './campus.js'

const {sin,cos,asin,PI,sqrt}=Math
const library={x:-6487.6,z:13561.6,angle:-PI/2}

function cafe(q,s,y){
  const room=q.place('cafe',offset(s,0,0),34.2,44.8,{y,seats:[]})
  q.solid(s,0,11.07,6.72,34.2,24.17,31.36,'curtain',true)
  q.solid(room,0,0,-8.8,34.22,5.75,.42,'ivory')
  q.solid(room,-1.21,0,-4.26,7.71,1.01,1.03,'walnut')
  q.solid(room,-1.21,1.01,-4.26,7.88,.087,1.1,'ivory')
  q.solid(room,-1.21,0,-7.79,8.4,1.05,.88,'steel')
  q.attendant(room,1.39,-5.19,7.5,21,8)
  q.attendant(room,-2.13,-5.2,8,18.5)
  q.solid(room,-12.5,0,-6.21,7.71,2.91,4.76,'oak')
  for(const sign of [-1,1]){
    q.solid(room,sign*10.21,0,22.19,13.78,5.72,.34,'glass')
    q.solid(room,sign*5.56,0,16.57,4.58,1.03,1.03,'steel')
    for(const x of [6.18,13.35]){
      q.solid(room,x*sign,0,11.57,.89,5.72,.89,'cream')
      q.solid(room,x*sign,0,1.73,.89,5.72,.89,'cream')
    }
    for(const x of [8.89,12.94])for(const z of [5.23,8.16]){
      room.seats.push({x:sign*x,z})
      q.block(room,sign*x,z,1.23,.82,.782)
      for(const j of [-1,1])q.block(room,sign*x+j*.84,z,.47,.44,.83)
    }
    const line=q.path(q.point(room,sign*6.88,13.57),q.point(room,sign*15.93,13.57),9.5,true)
    line.browse=[s.angle,s.angle+PI]
    line.spectator=true
    q.path(q.point(room,sign*10.93,11.84),q.point(room,sign*10.93,1.48),8.87,true)
  }
  q.solid(room,0,3.56,22.19,6.64,2.16,.34,'curtain')
  q.path(q.point(room,-14,.06),q.point(room,14,.06),11,true).social=true
  const order=q.path(q.point(room,-4.59,-2.74),q.point(room,2.28,-2.74),6.18,true)
  order.browse=[s.angle,s.angle]
  order.spectator=true
  q.path(q.point(room,-1.91,41.92),q.point(room,-1.91,13.61),8.21)
}

function stairs(q,s,y){
  q.pad(offset(s,0,71.4),83.2,43.61)
  q.deck(offset(s,-1.72,19.34),51.44,56.92,y)
  for(const [u,w] of [[-20.36,12.89],[-2.46,18.28],[15.59,12.57]]){
    q.flight(offset(s,u,55.14),w,14.68,y,2,17,1.73)
    const x=u>0?13.03:u
    q.path(q.point(s,x,45.74),q.point(s,x,80.21),11.9)
  }
  for(const x of [-12.76,23.14]){
    const at=offset(s,x,55.14)
    const rise=q.grade(...q.point(s,x,62.48))-y
    const bed=q.place('stairBorder',at,1.25,14.68,{y,rise})
    q.block(bed,0,0,1.25,14.68,.76,-8).roofY=(a,b)=>y+.76+rise*(.5+(a-bed.x)/bed.d)
  }
  q.path(q.point(s,-24.51,40.48),q.point(s,21.96,40.48),10.92)
  q.block(s,-4.16,32.76,25.89,20.22,9.34,9.24)
  for(const x of [-16.67,5.79])q.block(s,x,42.19,.294,.294,9.34)
  for(const [x,z,w,d] of [[-22.27,33.91,10.34,2.36],[20.55,33.91,6.9,2.36]]){
    q.solid(s,x,-1,z,w,11.6,d,'recess')
  }
  q.solid(s,-21.7,7.56,45.18,10.79,11.02,20.76,'glass')
  q.solid(s,12.09,10.51,38.84,11.64,12.17,32.73,'sand')
  q.solid(s,11.5,22.68,30.97,10.46,10.21,18.84,'sand')
  for(const [u,v] of [[10.06,46.9],[16.41,46.9],[10.06,53.34],[16.41,53.34]]){
    q.block(s,u,v,1.27,1.27,10.51)
  }
  for(const [u,v] of [[-25.8,46],[-17.43,46]]){
    q.solid(s,u,5.35,v,1.13,2.22,1.92,'cream')
  }
}

function court(q,s){
  q.plot(offset(s,0,108),95.4,43.72)
  const mast=q.place('flagCourt',offset(s,-1.58,90.55),8.46,7.77)
  q.block(mast,0,0,8.46,7.77,1.73)
  q.block(mast,0,0,.29,.29,21.4)
  for(const sign of [-1,1]){
    q.hedge(offset(s,sign*26.79-1,85.21),21.32,2.92,.92)
    for(const u of [19.8,28.16,36.9]){
      q.plant(offset(s,u*sign-1,74),4.73+cos(u),'shrub')
      q.plant(offset(s,u*sign-1,69),4.41+sin(u),'shrub')
    }
    q.path(q.point(s,9.88*sign,97.76),q.point(s,9.88*sign,64.12),11.2)
  }
  q.path(q.point(s,-38,79.2),q.point(s,39,79.2),12.81).social=true
}

function drum(q){
  const radius=53.9,half=34.42,alpha=asin(half/radius),bays=32
  const end=sqrt(radius*radius-half*half)
  const ring=Array.from({length:bays+1},(_,i)=>{
    const a=alpha+i*(2*PI-2*alpha)/bays
    return [sin(a),cos(a)]
  })
  const outline=ring.map(([x,z])=>[x*radius,z*radius])
  outline.push([-27.44,end],[-27.44,33.91],[-17.1,33.91],[-17.1,-8.9],
    [17.1,-8.9],[17.1,33.91],[24,end-7.71],[24,end])
  const east=offset(library,0,radius)
  const s=q.place('drum',library,114,114,
    {y:q.grade(east.x,east.z),radius,ring,end,half})
  q.data.obstacle(outline.flatMap(([x,z])=>q.point(s,x,z)),s.y,33.7,-1.36)
  q.solid(s,43.54,-1,-1,14.74,22.13,75.41,'sand')
  q.solid(s,42.49,4.37,28.28,15.58,14.89,22.38,'glass')
  // The lower openings extend beyond the upper portal on both sides.
  s.front=[]
  const front=x=>sqrt(radius*radius-x*x)
  for(const [a,b,y] of [[-half,-27.44,-1],[-27.44,-17,10.6],[-17,15.84,31.13],
    [15.84,24,10.6],[24,half,-1]]){
    const back=y>30?47.67:22.36
    const pts=[[a,back],[b,back]]
    for(let i=0;i<=6;i++){
      const u=b+(a-b)*i/6
      pts.push([u,front(u)])
    }
    s.front.push({pts,y})
    q.data.obstacle(pts.flatMap(([x,z])=>q.point(s,x,z)),s.y,37.68,y)
  }
  return s
}

export function international(q){
  const s=drum(q)
  const y=s.y+5.35
  stairs(q,s,y)
  court(q,s)
  cafe(q,s,y)
}
