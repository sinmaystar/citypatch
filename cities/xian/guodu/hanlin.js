import {offset} from './campus.js'

const {sin,cos,PI}=Math
const gate={x:-7187.77,z:13495.22,angle:PI/2}

function parked(q,x,z,i,bicycle=false){
  const facing=sin(i*1.1)<-.63?PI:0
  const angle=facing+(i<11?.31:.69)*sin(5.14*i+.41)
  const at={x,z,angle}
  const s=q.place('parked',at,1.79,.61,{i,bicycle,canopy:!bicycle&&i%4===1,y:q.grade(x,z)})
  q.block(s,0,0,1.72,.57,s.canopy?1.72:1.14)
}

function parking(q){
  for(let i=0;i<11;i++){
    parked(q,-7190.38+.19*sin(i*1.41),13491.59+.979*i,i)
  }
  for(let i=0;i<7;i++){
    parked(q,-7194.48+.34*cos(i*4.32),13491.83+i*1.32,12+i,i===1||i===5)
  }
  for(let i=0;i<4;i++){
    const at=offset(gate,-3.56+i*3.18,8.12)
    const s=q.place('kerbPost',at,.52,.52)
    q.block(s,0,0,.46,.46,.51)
  }
}

function gateWall(q){
  const s=q.place('westGate',gate,7.8,.74)
  q.solid(s,0,-.2,0,7.8,4.16,.74,'buff')
  q.solid(s,0,1.44,.439,6.62,1.94,.198,'facing')
  q.solid(s,-4.44,-.12,0,1.08,1.46,.57,'steel')
  for(const side of [-1,1]){
    const z=side<0?-16.83:14.04
    const w=side<0?9.71:20.37
    const p=q.place('campusWall',offset(gate,z,side<0?5.74:-.2),w,.39)
    q.solid(p,0,-.19,0,w,2.35,.39,'ivory')
  }
  const lamp=q.place('streetLight',offset(gate,5.28,-1.16),.22,.22)
  q.block(lamp,0,0,.22,.22,6.12)
}

function trees(q){
  for(let i=0;i<5;i++){
    const x=-7177.38+8.42*i+(i===1?4.61:0)
    q.plant({x,z:13498.76},9.12+1.93*cos(i),'scholar')
    q.plant({x:x+4.58,z:13504.13},8.67+1.71*sin(i),'plane')
  }
  for(const z of [13497.44,13501.87,13506.13]){
    q.plant({x:-7183.23,z},8.54+.91*sin(z),'scholar',undefined,[1.29,.38,.78])
  }
  for(const x of [-7160.16,-7151.02,-7141.55,-7133.72]){
    q.plant({x,z:13480.71},9.28+sin(x),'scholar')
  }
  q.plant({x:-7163.87,z:13480.68},11.71,'plane')
  for(const z of [13469.41,13478.42])q.plant({x:-7191.23,z},8.58,'plane')
}

export function hanlin(q){
  q.plot(gate,49.82,33.71)
  q.plot({x:-7142.6,z:13489.42,angle:0},78.33,22.5)
  q.pad(offset(gate,5.88,4.9),20.98,10.37)
  q.pad(offset(gate,-17.11,4.76),7.76,10.81)
  q.plot({x:-7218.59,z:13480.02,angle:0},10.51,109.8)
  q.pad({x:-7218.74,z:13459.31,angle:0},7.81,60.62)
  q.pad({x:-7216.64,z:13506.54,angle:0},4.61,32.05)
  gateWall(q)
  parking(q)
  trees(q)
  q.path([-7190.09,13482.32],[-7125.13,13482.92],10.67).social=true
  q.path([-7185.55,13492.8],[-7119.22,13493.77],12.5)
  q.path([-7218.93,13430.17],[-7218.93,13486.84],9.78)
}
