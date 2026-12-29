import {bankGardens} from './bankgardens.js'
import {axis,lampOffset} from './dayan.js'

const {abs,min,max,PI}=Math
// The east and west courts have the same survey centreline. Work in
// west-bank coordinates, keeping the wider rear building and narrow shops
// separate. A covered cross passage opens onto the recessed shopfronts.
function courtyard(t,side,south){
  const x=u=>side<0?u:2*axis-u
  const angle=side*PI/2
  const [a,b,c,d]=south?[4395.625,4374.5,4332.125,4287]:[4131.875,4151.25,4194.125,4239.25]
  const seam=south?4351.625:4174.125
  const ground=(x,z)=>t.data.grade(x,z)+.118
  function wing(from,to,back,front,kind,h,style){
    const w=abs(to-from),d=front-back
    const p=t.add(kind,x((back+front)/2),(from+to)/2,{w,d,angle,h,style})
    t.plot(p,w,d)
    if(kind==='coveredDoor'){
      p.name=side>0?(south?'courtB':'courtA'):(south?'courtD':'courtC')
      t.roof(p,0,0,w,d,h,3.748)
      return
    }
    p.setback=(front<1400?1402.875:axis-lampOffset)-front
    t.block(p,0,0,w,d,h,-.66)
    if(kind!=='courtWing')return
    const tall=style==='tower'
    const eave=tall?18.837:17.522
    const roof={w:tall?22.426:w-3.175,d:tall?21.852:d-3.219,
      v:tall?6.382:0,eave,rise:tall?5.782:5.985}
    p.roof=roof
    t.block(p,0,roof.v,roof.w-3.194,roof.d-3.194,eave,h)
    t.roof(p,0,0,w+2.957,d+3.629,h+.275,h-.524)
    const run=min(roof.w,roof.d)
    for(let j=0;j<5;j++){
      const k=j/5,b=(j+1)/5
      const y=u=>eave+roof.rise*u*(.431+.569*u)
      t.block(p,0,roof.v,roof.w-k*run,roof.d-k*run,y(b),y(k)-.323)
    }
  }
  wing(a,b,1371.375,1409,'courtWing',10.937,'tower')
  wing(b,c,1371.375,1391.25,'courtLink',18.38,'glass')
  wing(c,d,1371.375,1404.875,'courtWing',10.841,'hall')
  // The short aisle has a deeper end bay. At the far end keep the back
  // stair landing on its narrow surveyed strip inside the court.
  const l=seam-3.946,r=seam+3.946
  const corner=south?4342.375:4183.75
  const start=south?c:4193.375
  const lo=south?r:l,hi=south?l:r
  wing(b,lo,1402.875,1406,'courtStall',5.418,'shop')
  wing(l,r,1402.875,1406,'coveredDoor',5.418)
  wing(hi,corner,1402.875,1406,'courtStall',5.418,'shop')
  wing(corner,start,1402.875,1410.125,'courtStall',6.831,'end')
  wing(b,south?4359:4167.25,1391.25,1395,'courtStall',3.783,'side')
  // Service returns on the rear and the two external ends of the block.
  const edge=south?[4330.875,4342.25,1369.25]:[4183.625,4194.875,1369]
  wing(edge[0],edge[1],edge[2],1371.375,'courtStall',9.66,'back')
  wing(d,south?4284.75:4241.375,1374.25,1384,'courtStall',9.62,'back')
  if(!south)wing(4129.75,a,1376.75,1386.5,'courtStall',9.56,'back')

  function apron(u,from,to){
    const w=1416.625-u,d=abs(to-from)
    const lights=[]
    const n=Math.ceil(d/6.14)
    for(let i=0;i<n;i++){
      const z=from+(to-from)*(i+.5)/n
      lights.push({x:x(u+1.17),z,r:6.779,gain:.711})
      if(u<1400)lights.push({x:x(1406.641),z,r:6.216,gain:.639})
    }
    const p=t.add('paving',x(u+w/2),(from+to)/2,{w,d,y:0,height:ground,lights})
    t.plot(p,w,d,ground)
  }
  apron(1409,a,b)
  apron(1391.25,b,c)
  apron(1404.875,c,d)
  t.walk([x(1397.737),min(b,c)+2.414],[x(1398.11),max(b,c)-2.335],ground,4.723)
  t.walk([x(1397.478),seam],[x(1415.177),seam+.117],ground,3.92)
  t.walk([x(1413.841),a],[x(1413.712),d],ground,4.853)
}

export function northCourts(t){
  bankGardens(t)
  for(const side of [-1,1])for(const south of [true,false])courtyard(t,side,south)
}
