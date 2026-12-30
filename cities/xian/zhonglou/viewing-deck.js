import {turn,tablet} from './architecture.js'
import {photograph} from './artwork.js'
import {P,paint} from './material.js'

const {PI,sin,cos}=Math
const stone=paint(0xb9afa1,.12,4)
const maple=paint(0x926044,.29,0,.17,4)
const steel=paint(0x948a75,.97,0,.684,3)
const trim=paint(0x463d37,.334,0,.495,3)
const letter=paint(0x1b3935,.56,0,.151,3)
const privet=[0x506134,0x617444,0x647749,0x78834b,0x556445].map(c=>paint(c,.172,0,.069))
const soil=paint(0x4d4239,.117,1)
const rim=paint(0x615b51,.26,1,.15)
const bevel=paint(0xd1b581,1.18,0,.68,3)

export function liftDoor(m,y,label,back=-36.947){
  m.box(0,y+.014,back,3.74,3.564,.196,trim)
  m.box(0,y+.024,back+.123,2.76,2.846,.152,steel)
  m.box(0,y+.041,back+.174,2.158,2.65,.137,P.shadow)
  for(const dir of [-1,1]){
    m.box(.529*dir,y+.052,back+.233,1.036,2.603,.083,steel)
    for(const x of [.047,.997])m.wall(dir*x,y+.052,dir*(x+.012),y+2.637,back+.278,bevel)
    for(const j of [.188,.214,.241,.267]){
      m.wall(dir*j,y+.119,dir*(j+.012),y+2.576,back+.278,P.brass)
    }
    m.box(1.788*dir,y,back+.124,.07,3.64,.163,steel)
    m.box(1.681*dir,y+.121,back+.124,.042,3.376,.072,P.strip)
  }
  m.box(0,y+2.681,back+.241,1.86,.142,.076,P.void)
  m.box(0,y+2.681,back+.281,1.792,.042,.054,P.white)
  m.box(0,y+2.866,back+.127,3.533,.66,.174,letter)
  tablet(m,label,0,y+2.961,back+.221,3.3,.47)
  m.box(1.533,y+.89,back+.118,.208,.573,.096,P.steel)
  for(const v of [1.025,1.243])m.rod([1.533,y+v,back+.168],[1.533,y+v,back+.196],.052,P.strip,10)
  m.floor(-1.21,back-.062,1.21,back+.458,y+.052,steel)
}

function lobby(m){
  const y=1.506
  liftDoor(m,y,'platformLift')
  if(m.level<1)return
  m.box(0,5.09,-35.85,7.87,.124,2.314,P.grout)
  m.box(0,5.071,-35.85,7.74,.033,2.16,P.inside)
  for(const z of [-35.032,-36.668])m.box(0,5.042,z,7.44,.039,.071,P.white)
  for(const dir of [-1,1]){
    const u=dir*2.887
    m.box(u,y+.885,-36.948,1.682,1.469,.16,P.wood)
    m.wall(u-.819,y+.907,u+.819,y+2.332,-36.863,bevel)
    m.wall(u-.789,y+.94,u+.789,y+2.299,-36.853,P.void)
    m.wall(u-.74,y+1.027,u+.74,y+2.211,-36.85,photograph(dir<0?0:7))
    m.box(u,y+2.44,-36.831,1.774,.074,.343,P.steel)
    m.box(u,y+2.417,-36.729,1.686,.025,.071,P.white)
    for(const side of [-.673,.673])m.rod([u+side,y+.66,-37.04],[u+side,y+.66,-36.767],.035,P.steel,8)
    m.rod([u-.805,y+.66,-36.767],[u+.805,y+.66,-36.767],.036,bevel,12)
  }
}

export function flowerBed(m,{u,d,w,base,rotated}){
  const p=turn(m,u,-d,rotated?PI/2:0)
  p.box(0,base,0,w,.59,.86,rim)
  p.box(0,base+.568,0,w+.068,.049,.87,stone)
  p.floor(.04-w/2,-.328,w/2-.04,.328,base+.628,soil)
  if(m.level<1)return
  p.box(0,base+.126,0,w+.008,.053,.879,P.strip)
  const n=Math.ceil(w/.27)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5),h=.243+.085*cos(u*7.21+i*.746)
    for(let k=0;k<2;k++){
      const z=(k-.5)*.346+.044*sin(i*2.59)
      const a=base+.598
      p.rod([x,a,z],[x+.044,a+h,z],.214,privet[(i+3*k)%5],5,.137)
      if(m.level<2)continue
      for(let j=0;j<5;j++){
        const dx=.165*sin(j*1.87+i),dz=.175*cos(j*1.54-i)
        const y=a+h*.747
        const axis=[x+dx*.42,y,z+dz*.42]
        p.quad(privet[(j+i)%5],axis,[x+dx,y+.124,z+dz],
          [x+dx+.044,y+.147,z+dz+.04],[x+.052,y+.026,z+.071])
      }
    }
  }
}

function chaise(m,{u,d,base}){
  const s=turn(m,u,-d)
  s.box(0,base+.256,0,2.45,.084,.55,P.steel)
  for(const i of [-.961,.961])s.box(i,base,0,.093,.324,.58,P.steel)
  for(let j=-2;j<=2;j++)s.box(0,base+.34,j*.126,2.61,.091,.116,maple)
}

function path(m,u,d,w,len,y,angle=0){
  const s=turn(m,u,-d,angle)
  s.floor(-w/2,-len/2,w/2,len/2,y+.029,stone)
  for(const j of [-1,1]){
    const x=j*(w/2-.159)
    s.floor(x-.065,-len/2,x+.065,len/2,y+.044,P.grout)
    s.floor(x-.023,-len/2,x+.023,len/2,y+.053,P.brass)
  }
}

export function viewingDeck(m,site){
  const {h}=site
  lobby(m)
  m.box(0,h,-38.01,3.82,3.84,2.02,P.ash)
  m.box(0,h+3.72,-37.826,4.033,.162,2.52,P.granite)
  liftDoor(m,h,'groundLift')
  path(m,0,30.83,3.41,11.97,h)
  path(m,22.13,23.295,3.103,47.67,h,PI/2)
  path(m,21.74,26.617,2.86,3.53,h)
  path(m,44.21,15.015,3.411,13.55,h)
  const {lanterns,beds,seats}=site.lookout
  for(const bed of beds)flowerBed(m,bed)
  for(const bench of seats)chaise(m,bench)
  for(const {u:x,d,sign} of lanterns){
    m.box(x,h,-d,.266,.639,.266,P.steel)
    m.box(x,h+.634,-d,.227,.249,.227,P.white)
    m.box(x,h+.841,-d,.316,.111,.316,P.steel)
    if(m.level>0)for(const i of [-1,1])m.box(x,h+.736+i*.05,-d,.238,.016,.238,P.aluminum)
    if(sign){
      m.box(x,h+.949,-d,.143,1.182,.147,P.steel)
      m.box(x,h+2.13,-d,2.81,.54,.143,letter)
      tablet(turn(m,x,-d,PI),'lookout',0,h+2.207,.085,2.56,.374)
    }
  }
  const back=turn(m,53.01,-7.747,PI)
  back.box(0,h+.498,0,4.19,.821,.217,P.steel)
  tablet(back,'streetPhoto',0,h+.64,.121,3.58,.517)
}
