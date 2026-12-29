import {face,position} from '../heritage/layout.js'

export const teaLot=f=>f.left===-399.75&&f.top===-189&&f.right===-384.5

// Open one of the surveyed street units at ground level. The upper
// two floors retain its original silhouette and closed envelope.
export function teahouse(q){
  const x=-384.69,z=-181.44,w=6.63,d=14.88
  const s={x,z,angle:-1.54276,w,d,y:q.grade(x,z)+.058,tables:[]}
  const frame=face(s,0)
  q.add('tea',s)
  q.floor(s,0,-d/2,w,d/2,0)
  q.block(s,0,-d/2,w,d/2,10.04,3.531)
  q.block(s,0,-d+.112,w,.112,3.63)
  for(const side of [-1,1]){
    q.block(s,side*(w-.097),-d/2,.097,d/2,3.63)
    q.block(s,side*4.08,-.058,2.546,.198,3.63)
    for(let i=0;i<3;i++){
      const u=side*(i===2?4.958:3.633),v=-2.566-i*3.251
      s.tables.push({x:u,z:v,side})
      q.block(s,u,v,.856,.517,.76)
      for(const dz of [-.914,.914])q.block(s,u,v+dz,.667,.162,.456)
    }
  }
  q.block(s,0,.644,w,.893,4.028,2.98)
  q.block(s,0,-10.804,3.58,.532,1.02)
  q.block(s,0,-14.192,5.143,.447,1.331)
  for(const side of [-1,1])q.block(s,3.555*side,-12.487,.08,1.245,.919)
  for(const u of [-1.352,2.334]){
    const [x,z]=position(frame,u,-11.782)
    const seed=u>0?8651:447
    q.staff.push({x,y:s.y,z,yaw:s.angle+Math.PI,role:'vendor',seed,style:u>0?7:8})
  }
  q.paths.push({from:position(frame,-.511,-1.45),to:position(frame,-.511,-9.387),y:s.y,
    kind:'market',open:8,close:22.6,spacing:4.85,indoor:true})
}
