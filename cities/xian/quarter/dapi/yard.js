import {face,position} from '../../heritage/layout.js'

const {PI,abs,max,cos,sin}=Math
// The red roofs and the mature tree canopy are visible from above.
// The three smaller buildings match the survey within a quarter metre.
const terraces=[
  [-568.625,-550.625,-551.183,-546.491,17.361,3.899,-.011,2,10],
  [-569.625,-537.25,-566.317,-531.583,5.482,2.974,-PI/2+.043,1,3],
  [-559.625,-518.875,-550.899,-515.217,8.583,3.544,PI+.024,1,5]
]

export function yardLot(f){
  return f.left>=-570&&f.right<=-533&&f.top>=-551&&f.bottom<=-510&&
    terraces.some(([west,north])=>f.left===west&&f.top===north)
}

function terrace(q,s){
  const {w,d,levels,n}=s
  const eave=s.eave=levels*3.032+.16,rise=s.rise=d*.286
  const slab=q.block(s,0,0,w,d,eave+rise)
  slab.roofY=(x,z)=>{
    const v=(z-s.z)*cos(s.angle)-(x-s.x)*sin(s.angle)
    return s.y+eave+rise*max(0,1-abs(v)/d)
  }
  s.bays=[]
  for(const i of [0,2]){
    const f=face(s,i)
    for(let j=0;j<n;j++){
      const [x,z]=position(f,w*((j+.5)*2/n-1),d)
      const entrance=j%5===2
      const bay={x,z,y:s.y,angle:s.angle+(i?PI:0),w:w/n,seed:17+j*7+i*4,entrance}
      s.bays.push(bay)
      if(entrance)q.block(bay,0,.192,.936,.243,2.569)
    }
  }
}

export function residentialYard(data,q){
  function place(kind,x,z,w,d,angle=0){
    const s={kind,x,z,y:q.grade(x,z),w,d,angle}
    q.add('estate',s)
    return s
  }
  for(const [,,x,z,w,d,angle,levels,n] of terraces){
    const s=place('terrace',x,z,w,d,angle)
    Object.assign(s,{levels,n})
    terrace(q,s)
  }
  // Number 38 is set back behind the shops. Its gate stands on service
  // way 490769091. Keep the opening clear across the full 4.5 m drive.
  const gate=place('entrance',-527.166,-554.944,3.29,.419,PI)
  for(const side of [-1,1])q.block(gate,side*gate.w,0,.306,.381,4.754)
  q.block(gate,0,0,gate.w+.417,.611,4.817,3.977)
  for(const [x1,x2] of [[-571.044,-530.39],[-523.879,-484.917]]){
    const s=place('railing',(x1+x2)/2,-554.867,(x2-x1)/2,.145,PI)
    q.block(s,0,0,s.w,.193,2.227)
  }
  const porter=place('porter',-531.937,-552.728,1.582,1.656,-PI/2)
  q.block(porter,0,0,porter.w,porter.d,3.066)
  for(const [x,z,h] of [
    [-511.2,-549.473,12.739],[-497.383,-550.23,10.243],[-488.437,-538.609,11.047],
    [-566.441,-522.014,8.519],[-557.446,-522.917,12.19],[-538.993,-521.572,14.837],
    [-530.345,-536.894,13.559],[-519.971,-538.484,10.354],[-510.363,-533.638,12.394],
    [-505.174,-522.817,11.774],[-529.574,-515.788,14.423],[-516.23,-516.58,13.843]
  ])q.trees.push({x,z,y:q.grade(x,z),h,kind:h>12?'scholar':'plane'})
  for(const [x,z,w] of [[-543.67,-536.864,10.519],[-513.136,-521.603,6.434]]){
    const s=place('bed',x,z,w,1.007)
    q.block(s,0,0,w,s.d,.354)
    for(let j=-w+1;j<w;j+=1.224){
      q.trees.push({x:x+j,z:z+.243,y:s.y+.127,h:.693+.178*cos(2*j),kind:'shrub'})
    }
    for(const side of [-1,1]){
      const b=place('bench',x+w*side*.61,z+1.598,1.257,.32)
      q.block(b,0,0,b.w,b.d,.842)
    }
  }
  const stand=place('shed',-505.232,-552.907,5.399,1.429)
  q.block(stand,0,0,stand.w,stand.d,2.675,2.235)
  for(const u of [-5.224,-.434,5.223])q.block(stand,u,-1.094,.064,.064,2.381)
  const height=(x,z)=>data.surface(x,z,data.land(x,z)+.442)
  for(const [from,to] of [
    [[-551.721,-534.108],[-533.598,-534.071]],
    [[-517.811,-552.968],[-522.542,-549.021]],
    [[-511.118,-518.493],[-501.812,-518.582]]
  ])q.paths.push({from,to,height,open:7.33,close:21.036,kind:'court',spacing:13.565})
}
