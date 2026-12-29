import {paint} from './materials.js'

// Centreline samples in a 100-unit writing square. The third number
// is brush width. The three raised characters read right to left.
const men=[
 [12,14,3,16,19,13,17,32,11,16,66,10,14,76,12,15,88,8,17,92,.7],
 [17,20,5,25,19,7,38,12,8,43,15,11,39,28,9,36,43,9,33,49,2],
 [19,33,2,27,29,6,37,27,5],
 [19,49,3,27,46,8,37,40,7,44,37,1],
 [51,14,2,55,18,9,53,32,10,50,40,7,48,45,.8],
 [55,17,4,63,15,7,80,9,9,84,10,12,84,17,13,81,34,11,80,61,10,81,77,14,
  79,85,15,73,87,11,66,81,8,60,72,1],
 [54,32,3,60,29,6,70,24,8,75,24,3],
 [49,43,2,60,44,7,72,38,9,80,39,5]
]
const ning=[
 [45,6,2,50,7,9,53,12,11,50,17,3],
 [23,16,1,22,23,10,15,30,12,14,34,4],
 [23,21,4,44,18,7,68,14,8,79,16,12,84,21,14,78,25,10,68,31,1],
 [32,28,1,29,36,8,24,40,5],
 [38,25,2,41,33,8,49,36,8,61,36,7,69,32,5,66,29,.7],
 [48,22,2,55,25,6,59,30,2],
 [71,26,2,77,30,7,80,36,6],
 [24,45,2,29,48,10,30,59,7,32,64,2],
 [29,48,3,39,45,6,65,42,6,73,43,10,71,48,9,63,60,7,59,62,1],
 [39,47,2,42,51,7,43,62,4],
 [56,45,2,54,53,6,52,61,4],
 [10,72,1,17,73,11,35,67,10,62,61,7,79,60,10,84,64,5,80,64,1],
 [48,65,3,52,70,10,52,84,9,50,91,12,44,91,8,35,84,.6]
]
const yong=[
 [36,14,2,41,13,10,54,7,13,59,8,8,51,15,9,41,19,5],
 [32,34,1,37,33,9,50,27,9,53,31,10,51,49,11,52,75,11,50,84,14,43,87,11,36,82,7,30,72,.8],
 [10,53,3,16,55,10,32,49,9,37,49,9,33,57,7,20,70,9,11,72,7,6,70,1],
 [74,24,2,76,30,11,70,36,11,56,45,8,48,49,3],
 [46,48,3,56,50,7,67,58,9,83,69,13,89,69,10,98,65,1]
]

const frame=paint(0x333645,9,.29),inlay=paint(0x948461,19,.352)
const letter=paint(0xc3b287,10,.816),bevel=paint(0xa49371,10,.644)
const back=paint(0x373e55,8,.338),edge=paint(0x231e21,9,.087)

function inscription(k,p,cx,lines){
 const to=(x,y,z)=>p(cx+(x-50)*.0112,9.246+(50-y)*.0117,z)
 for(const [index,a] of lines.entries()){
  const base=.341+.00092*index
  let previous
  for(let j=0;j<a.length;j+=3){
   const x=a[j],y=a[j+1],r=a[j+2]/2
   const start=Math.max(0,j-3),end=Math.min(j+3,a.length-3)
   const dx=a[end]-a[start],dy=a[end+1]-a[start+1]
   const w=r/Math.hypot(dx,dy)
   const point=(t,z)=>to(x-t*dy*w,y+t*dx*w,z)
   const arc=[point(-1.04,.28),point(-1,base-.013),point(-.67,base),
    point(.67,base+.004),point(1,base-.009),point(1.04,.28)]
   if(previous)for(let i=0;i<5;i++){
    const metal=i===0||i===4?edge:i===2?letter:bevel
    k.face(metal,previous[i],previous[i+1],arc[i+1],arc[i])
   }
   if(j===0||j===a.length-3){
    k.face(edge,arc[0],arc[1],arc[4],arc[5])
    k.face(bevel,arc[1],arc[2],arc[3],arc[4])
   }
   previous=arc
  }
 }
}

export function tablet(k,p){
 const plaque=(u,h,z,w,d,b,mat)=>k.box(mat,...p(u,h,z),w,d,b)
 const y=9.246
 plaque(0,y,.211,5.96,2.01,.146,frame)
 plaque(0,y,.278,5.681,1.779,.046,inlay)
 plaque(0,y,.299,4.973,1.292,.042,back)
 for(const side of [-1,1]){
  plaque(0,y+side*.656,.329,5.017,.027,.023,frame)
  plaque(side*2.496,y,.329,.033,1.34,.023,frame)
  if(k.near){
   plaque(0,y+side*.926,.296,5.933,.074,.08,edge)
   plaque(side*2.889,y,.296,.072,1.817,.08,edge)
   plaque(side*3.847,y,.211,.914,1.973,.119,frame)
   plaque(side*3.847,y,.274,.756,1.794,.023,inlay)
  }
 }
 if(k.level<0)return
 inscription(k,p,-1.65,men)
 inscription(k,p,0,ning)
 inscription(k,p,1.63,yong)
}
