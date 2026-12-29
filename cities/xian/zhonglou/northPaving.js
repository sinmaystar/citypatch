import {P,paint} from './material.js'
import {frame,tablet} from './architecture.js'

const slabs=paint(0xa6a29c,.104,4),band=paint(0x726f6c,.104,4)
const tactile=paint(0xc4a665,.123,4),rib=paint(0xd5bb83,.122,4)
const green=paint(0x166956,.72,0,.24),iron=paint(0x49423a,.16,0,.6)
const oak=paint(0xae7141,.13,0,.23,4),loam=paint(0x4c412f,.04,7)

function path(m,plan){
  const {first,last,level}=plan
  const at=(x,z,lift=0)=>[x,level(x,z)+lift,z]
  const rows=[[-105,slabs],[-101.9,band],[-101.57,slabs],[-96.1,band],[-95.96,slabs],
    [-90.48,tactile],[-90.12,slabs],[-87.62,band],[-87.4,slabs],[-82.71,band],[-82]]
  for(let a=first;a<last;a+=3){
    const b=a+3
    for(let i=1;i<rows.length;i++){
      const [x,paint]=rows[i-1],[u]=rows[i]
      m.quad(paint,at(x,b),at(u,b),at(u,a),at(x,a))
    }
    if(m.level===2)for(let i=0;i<4;i++){
      const x=-90.437+.083*i
      m.quad(rib,at(x,b,.009),at(x+.043,b,.009),at(x+.043,a,.009),at(x,a,.009))
    }
    for(const x of [-82,-105]){
      m.quad(band,at(x,a,-.17),at(x,b,-.17),at(x,b),at(x,a))
    }
  }
  for(const z of [first,last])for(let x=-105;x< -82;x++){
    m.quad(band,at(x,z,-.17),at(x+1,z,-.17),at(x+1,z),at(x,z))
  }
}

function treeWell(g,raised){
  if(raised){
    g.box(0,-.18,0,2.22,.51,4.91,P.granite)
    g.box(0,.33,0,2.21,.04,4.91,P.dark)
    g.box(0,.37,0,2.27,.085,4.94,P.ash)
    g.floor(-.93,-2.24,.93,2.24,.46,loam)
    if(g.level===2)for(const side of [-1,1])for(let j=-2;j<=2;j++){
      g.box(1.113*side,.02,j*.89,.012,.312,.019,band)
    }
  }else{
    g.box(0,-.059,0,1.79,.102,1.79,P.dark)
    g.floor(-.747,-.747,.747,.747,.046,loam)
    if(g.level===2)for(const dir of [-1,1])for(let i=0;i<10;i++){
      const x=.27+i*.055
      g.floor(x*dir,-.74,(x+.027)*dir,.74,.058,iron)
    }
  }
}

function seat(m){
  for(const x of [-.88,.88]){
    m.box(x,-.07,0,.095,.511,.464,iron)
    m.box(x,.39,.223,.091,.426,.051,iron)
  }
  for(let i=0;i<4;i++)m.box(0,.406,i*.124-.202,2.32,.045,.11,oak)
  for(let i=0;i<3;i++)m.box(0,.506+i*.113,.174,2.32,.089,.048,oak)
}

function streetName(batch,{x,y,z}){
  for(const angle of [0,Math.PI]){
    const g=frame(batch,x,y,z,angle)
    if(!angle){
      g.rod([0,-.12,0],[0,3.12,0],.077,P.steel,8,.058)
      g.rod([0,-.12,0],[0,.27,0],.141,iron,8,.119)
      g.box(0,2.79,0,2.27,.944,.206,P.aluminum)
      g.box(0,3.72,0,2.31,.069,.294,iron)
    }
    g.wall(-1.112,2.813,1.112,3.717,.108,green)
    g.wall(-1.073,2.854,1.073,3.674,.113,P.ivory)
    g.wall(-1.047,2.879,1.047,3.647,.119,green)
    tablet(g,'northRoad',0,3.118,.133,1.58,.483,0xe8e9e2,1.15)
    tablet(g,'northLatin',0,2.91,.133,1.46,.176,0xe4e6e5,1.05)
  }
}

export function paveNorth(batch,plan){
  if(batch.level<0)return
  path(frame(batch,0,0,0),plan)
  if(batch.level<1)return
  for(const {x,y,z,planter} of plan.plots)treeWell(frame(batch,x,y,z),planter)
  for(const {x,y,z} of plan.benches)seat(frame(batch,x,y,z,-Math.PI/2))
  for(const p of plan.signs)streetName(batch,p)
}
