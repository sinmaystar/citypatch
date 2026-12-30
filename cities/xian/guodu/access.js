import {offset} from './campus.js'

const {PI,sin}=Math
const pitch=2.7
const length=5.32

function bays(q,x,z,n,angle){
  const w=pitch*n,at={x:x+w/2,z,angle}
  const s=q.place('bays',at,w,length,{n,height:q.grade})
  q.plot(s,w,length,q.grade)
  for(let i=0;i<n;i++){
    const rear=offset(s,pitch*(i+.5-n/2),1.97)
    const h=q.grade(rear.x,rear.z)
    const stop=q.place('stopper',rear,1.69,.168,{y:h})
    q.block(stop,0,0,1.69,.168,.096)
  }
}

function cycleRack(q){
  q.pad({x:-7094.78,z:13508.27,angle:0},9.56,17.34)
  for(const side of [-1,1]){
    const at={x:-7091.65,z:13508.27+side*5.46,angle:0}
    q.hedge(at,1.84,4.92,.61)
    q.plant(at,9.16+side*1.12,'scholar')
    for(let i=0;i<5;i++){
      const x=-7094.82+sin(i*3.14+.87)*.19,z=13508.27+side*(3.06+i*1.11)
      const angle=sin(i*7.2+side*2.4)*.15+(side===1?PI:0)
      const s=q.place('parked',{x,z,angle},1.78,.65,{i,bicycle:i!==2,y:q.grade(x,z)})
      q.block(s,0,0,1.76,.61,1.19)
    }
  }
}

// Survey 1391557219 covers the whole frontage. Keep the striped
// pedestrian approach in the entrance photo between the two groups.
export function parking(q){
  q.plot({x:-7058.31,z:13506.63,angle:0},86,31.17)
  const lane=(x,z,w,d)=>q.pad({x,z,angle:0},w,d,'asphalt')
  lane(-7158.625,13508.23,13.21,6.78)
  bays(q,-7164.36,13514.28,4,0)
  cycleRack(q)
  lane(-7054,13508.27,72,6.7)
  for(const x of [-7089.55,-7018.45]){
    for(const z of [13502.26,13514.28])lane(x,z,.9,length)
  }
  bays(q,-7089.1,13514.28,26,0)
  for(const [start,n] of [[0,9],[12,10],[25,1]]){
    bays(q,-7089.1+start*pitch,13502.26,n,PI)
  }
  for(const x of [-7060.75,-7025.65]){
    lane(x,13498.075,8.1,13.69)
    const post=q.place('parkingSign',{x:x+4.94,z:13498.27,angle:PI},.886,.106)
    q.block(post,0,0,.135,.135,2.31)
    q.block(post,0,0,.89,.107,2.98,1.99)
  }
  for(const x of [-7087.43,-7078.89,-7070.61,-7052.07,-7044.17,-7035.48]){
    const at={x,z:13497.16,angle:0}
    q.hedge(at,5.32,2.88,.51)
    q.plant(at,9.63+sin(x)*1.73,'plane')
  }
  q.pad({x:-7056.6075,z:13520.205,angle:0},77.455,6.53)
  q.pad({x:-7039.79,z:13527.51,angle:0},36.74,8.08)
  q.path([-7098.29,13520.67],[-7015.68,13520.67],13.77)
  q.path([-7097.69,13492.56],[-7097.69,13519.92],8.87)
  q.path([-7118.61,13493.73],[-7001.94,13494.31],18.49).social=true
}
