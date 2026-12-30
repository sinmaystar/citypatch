import {lowerFloor as y} from './grade.js'

const {PI}=Math
const at=(x,z,angle=0,floor=y)=>({x,z,angle,y:floor})

export function counter(q,x,z,side,w,d,business,trim,start,end,floor=y){
  const s=q.place('campusKiosk',at(x,z,side*PI/2,floor),w,d,{business,trim,depth:d})
  q.solid(s,0,0,0,w-.25,.948,.907,trim)
  q.solid(s,0,.943,0,w-.17,.077,1.021,'ivory')
  q.solid(s,0,0,-d+.134,w,4.28,.261,'cream')
  for(const sign of [-1,1]){
    q.solid(s,sign*(w/2-.069),0,-d/2+.21,.138,4.28,d+.42,'ivory')
  }
  q.solid(s,0,3.07,.147,w,.812,.477,trim)
  q.solid(s,0,3.866,-d/2+.26,w,.429,d+.53,'cream')
  q.attendant(s,-.94,-.99,start,end,7)
  q.attendant(s,1.43,-.97,start,end,8)
  const a=q.point(s,-w*.27,1.426),b=q.point(s,w*.27,1.426)
  const route=q.path(a,b,5.31,true)
  route.height=()=>floor
  route.browse=[s.angle,s.angle]
  Object.assign(route,{open:start,close:end})
}

function services(q){
  const s=q.place('outlet',at(-6934.58,13637.25,PI),13.12,.48)
  q.solid(s,0,1.07,.122,13.12,3.02,.244,'slate')
  const back=q.place('lockers',at(-6969.78,13704.33,-PI/2),10.42,2.48)
  q.solid(back,0,0,-.61,10.42,2.12,1.22,'indigo')
  q.solid(back,0,2.12,-.58,10.42,.48,1.26,'indigo')
  const c=q.place('lounge',at(-6949.295,13685.715),46.37,49.77)
  for(const x of [-6960.36,-6949.24]){
    for(const z of [13665.13,13679.16,13691.98,13704.19]){
      q.solid(c,x-c.x,0,z-c.z,.811,4.29,.811,'facing')
    }
  }
  for(const z of [13666.38,13681.62,13692.79,13703.53]){
    const s=q.place('islandSeat',at(-6952.62,z),3.11,5.15)
    q.solid(s,0,0,0,1.21,.76,4.67,'oak')
    for(const sign of [-1,1])q.block(s,sign*1.11,0,.46,4.62,.47)
  }
  for(const [x,z,angle,w,word] of [[-6957.2,13655.27,PI,5.76,'streetLevel'],
    [-6950.58,13685.11,PI,5.86,'postRoute'],[-6922.31,13675.78,PI/2,4.47,'eastExit']]){
    const s=q.place('direction',at(x,z,angle),w,.132,{word})
    q.solid(s,0,2.876,0,w,.711,.146,'ink')
  }
}

function commons(q){
  const s=q.place('noticeCase',at(-6948.15,13710.39,PI),14.23,.481)
  q.solid(s,0,.61,0,14.23,2.68,.32,'walnut')
  for(const [x,z] of [[-6960.36,13663.76],[-6949.24,13663.76],[-6960.36,13680.45],
    [-6949.24,13680.45],[-6960.36,13693.27],[-6949.24,13693.27],[-6967,13708.74],
    [-6937.34,13663.96],[-6932.16,13683.22],[-6943.86,13709.36]]){
    const site=q.place('pot',at(x,z),.69,.69)
    q.block(site,0,0,.69,.69,1.39)
  }
  for(let i=0;i<3;i++){
    const m=q.place('drinksMachine',at(-6968.32,13664.48+i*1.44,-PI/2),1.26,1,{red:i===1})
    q.solid(m,0,.012,0,1.26,2.149,1,i===1?'red':'indigo')
  }
}

export function shops(q){
  commons(q)
  counter(q,-6967.59,13679.98,-1,11.57,4.89,'luckin','indigo',8,21.5)
  counter(q,-6967.77,13692.12,-1,11.93,4.71,'bubble','jade',9,21.5)
  counter(q,-6933.13,13692.09,1,10.88,7.02,'post','jade',9,18)
  counter(q,-6939.66,13702.71,1,9.98,5.31,'ice','red',9,22)
  const rear=q.place('support',at(-6930.23,13702.71),8.24,9.98)
  q.solid(rear,0,0,0,8.24,4.29,9.98,'cream')
  services(q)
}
