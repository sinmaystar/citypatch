import {offset} from './campus.js'
import {hip} from './hip.js'

const {hypot,atan2}=Math

// Retain the surveyed lower storeys and both irregular rear courtyards.
// The chamfer between the north and side wings carries the roof pavilion.
function wing(q,x,z,inscription,corner){
  const f=q.data.inside(x,z)
  if(!f)return
  const y=q.data.base(f),height=f.h
  for(const edge of [corner-1,corner,corner+1]){
    const a=edge*2
    const [x,z,u,v]=f.pts.slice(a,a+4)
    const w=hypot(u-x,v-z),tower=edge===corner
    const at={x:(x+u)/2,z:(z+v)/2,angle:atan2(v-z,u-x)}
    const s=q.place('academicFace',at,w,2,{y,w,height,tower,inscription,hips:[]})
    const d=tower?20.24:12.81
    const h=tower?24.93:18.43
    q.solid(s,0,height-.04,-d/2,w,h-height+.04,d,'sand')
    q.solid(s,0,h-.7,-d/2,w+.9,.76,d+1.16,'cream')
    if(tower){
      hip(q,s,0,-d/2,w+5.51,d+4.43,h+.65,5.34,10.24)
    }else{
      q.solid(s,0,h,-d/2,w+.46,.47,d+.67,'tile')
    }
    s.bays=tower?5:Math.round(w/4.56)
    for(let i=0;i<=s.bays;i++){
      const u=w*(i/s.bays-.5)
      q.solid(s,u,-.42,.083,.95,h-.34,.56,'cream')
    }
    if(!tower)continue
    q.plot(offset(s,0,-d/2),w,d)
    if(inscription==='wenlan'){
      q.roof(s,0,2.68,11.29,5.68,4.36,4.08)
      q.pad(offset(s,0,9.92),18.27,19.94)
      for(const sign of [-1,1]){
        q.solid(s,sign*4.58,-.39,4.41,.474,4.47,.474,'cream')
        q.lamp(offset(s,sign*7.68,6.71))
      }
      q.path(q.point(s,-7.36,8.49),q.point(s,7.34,8.49),9.85)
    }
  }
}

export function academicWings(q){
  wing(q,-4788,11614,'wenhui',6)
  wing(q,-5120,11604,'wenlan',12)
}
