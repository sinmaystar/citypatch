import {turn,tablet} from './architecture.js'
import {paint,P} from './material.js'
import {photograph} from './artwork.js'
import {liftDoor} from './viewing-deck.js'
import {balcony} from './roof-balcony.js'
import {furnish} from './guest-room.js'

const {PI,sin,cos}=Math
const pine=paint(0x28423c,.46,0,.24,3)
const inlay=paint(0x866334,.54,0,.66,3)
const mahogany=paint(0x603626,.47,0,.166,4)
const birch=paint(0xb77543,.49,0,.172,4)
const plaster=paint(0xf3ecde,.46,0,.047,16)
const floorStone=paint(0xe1cdb2,.55,0,.337,14)
const border=paint(0x5d5347,.42,0,.276,14)
const baffle=paint(0x3d2a24,.39,0,.082,4)
const canvas=paint(0xe7dcba,.62,0,.056,3)
const paper=paint(0xfff7cd,1.846,0,.137,2)
const felt=paint(0x782629,.56,0,.015,15)

function portrait(m,id,w,h,y){
  m.box(0,y-.058,.044,w+.129,h+.116,.084,mahogany)
  m.wall(-w/2,y,w/2,y+h,.092,inlay)
  m.wall(.028-w/2,y+.028,w/2-.028,y+h-.028,.098,canvas)
  m.wall(.118-w/2,y+.097,w/2-.118,y+h-.097,.106,photograph(id))
  if(m.level<2)return
  m.box(0,y+h+.204,.194,w*.667,.054,.362,inlay)
  m.box(0,y+h+.173,.314,w*.655,.019,.07,P.white)
  m.wall(w/2-.291,y-.247,w/2-.01,y-.108,.064,canvas)
  for(const t of [.147,.169,.191])m.wall(w/2-.272,y-t,w/2-.114,y+.009-t,.072,inlay)
}

function desk(m,{w,d,top:h,base:y,kind}){
  const coffee=kind==='concierge',front=d*.5
  m.box(0,y,0,w-.163,.191,d-.054,baffle)
  m.box(0,y+.131,0,w,h-.194,d,mahogany)
  m.box(0,y+h-.076,0,w+.055,.083,d+.084,P.marble)
  const field=w*.478
  m.wall(-field,y+.198,field,y+h-.146,front+.01,pine)
  m.box(0,y+.122,front-.018,w-.146,.033,.061,P.strip)
  m.wall(-field,y+h-.163,field,y+h-.141,front+.022,inlay)
  if(m.level<1)return
  const n=coffee?2:4
  for(let i=-n;i<=n;i++){
    const x=i*field/n
    m.box(x,y+.17,front+.018,.036,h-.339,.038,inlay)
    if(i===n||m.level<2)continue
    const mid=x+field/(n*2)
    const p=turn(m,mid,front+.033)
    for(let j=0;j<4;j++){
      const t=PI*(2*j+1)/4
      const edge=k=>[.263*cos(t+k*PI/2),y+.551+.263*sin(t+k*PI/2),0]
      p.rod(edge(0),edge(1),.011,inlay,4,.011,false)
    }
  }
  for(const x of coffee?[-.211]:[-2.697,-.031,1.46,3.216]){
    m.box(x,y+h+.008,-.189,.268,.039,.209,P.steel)
    m.box(x,y+h+.033,-.189,.083,.241,.067,P.steel)
    m.box(x,y+h+.117,-.183,.476,.314,.069,P.steel)
    m.wall(x+.221,y+h+.133,x-.221,y+h+.409,-.222,paper)
  }
  const x=coffee?.936:-1.12
  m.box(x,y+h+.012,.387,1.227,.219,.112,inlay)
  tablet(m,coffee?'hotelTea':'hotelDesk',x,y+h+.061,.449,1.123,.108,0xffe8ca,1.24)
  if(coffee){
    for(const a of [-1.38,-1.132,-.877]){
      m.rod([a,y+h+.008,.112],[a,y+h+.176,.112],.061,plaster,10,.081)
      m.rod([a,y+h+.172,.112],[a,y+h+.188,.112],.088,baffle,10)
    }
  }
}

function rear(m,{back,floor:y,half,ceiling}){
  const p=turn(m,0,back)
  p.wall(-half,0,half,ceiling,0,P.marble)
  p.box(0,y+.091,.036,10.53,ceiling-y-.134,.07,mahogany)
  p.wall(-4.418,y+.227,4.418,ceiling-.211,.076,birch)
  p.box(0,y+.402,.128,8.41,3.224,.094,pine)
  for(const dir of [-1,1]){
    p.wall(-4.271,y+2+dir*1.561,4.271,y+2.029+dir*1.561,.188,inlay)
    p.box(dir*4.136,y+.415,.18,.047,3.171,.026,inlay)
    const x=dir*7.926
    p.box(x,y+.03,.078,4.97,ceiling-y-.05,.156,baffle)
    if(m.level>0)for(let i=-8;i<=8;i++){
      p.box(x+i*.288,y+.061,.169,.219,ceiling-y-.09,.091,mahogany)
    }
    p.box(x,y+2.235,.281,4.06,.82,.19,dir>0?mahogany:pine)
    tablet(p,dir>0?'hotelTicket':'hotelCafe',x,y+2.351,.396,3.677,.536,0xffda8c,1.867)
    if(m.level<1)continue
    p.box(x,y+1.148,.245,4.38,.081,.402,birch)
    p.box(x,y+1.226,.344,4.32,.033,.113,P.strip)
    for(let i=-4;i<=4;i++){
      const u=x+i*.466
      const h=.493+.114*sin(i*37)
      if(dir<0){
        p.rod([u,y+1.236,.324],[u,y+1.287+h,.324],.119,i%2?P.enamel:clayJar,9)
        p.rod([u,y+1.284+h,.324],[u,y+1.319+h,.324],.122,inlay,9)
      }else{
        p.box(u,y+1.235,.302,.294,h,.103,canvas)
        p.wall(u-.139,y+1.311,u+.139,y+1.201+h,.361,photograph((i+4)%8))
      }
    }
  }
  tablet(p,'hotelLobby',0,y+2.212,.213,6.182,.859,0xf3c681,1.747)
  tablet(p,'hotelByline',0,y+1.788,.211,4.612,.333,0xffedbd,1.192)
  for(const v of [-1,1])p.box(v*3.392,y+1.963,.227,1.062,.026,.041,P.brass)
}

const clayJar=paint(0xb06b39,.312,0,.321)
function lamp(m,v){
  const top=4.31
  for(const [r,y] of [[1.21,top-.397],[.892,top-.767],[.487,top-1.074]]){
    const n=m.level<2?8:16
    m.rod([0,y,v],[0,y+.07,v],r,inlay,n)
    m.rod([0,y+.063,v],[0,y+.239,v],r-.038,paper,n)
    m.rod([0,y+.239,v],[0,y+.279,v],r,inlay,n)
    if(m.level<2)continue
    for(let i=0;i<n;i++){
      const a=i*2*PI/n,x=cos(a)*r,z=v+sin(a)*r
      m.rod([x,y,z],[x,y+.241,z],.019,inlay,4,.019,false)
      if(i%4===0)m.rod([x,y+.268,z],[x,top,z],.015,baffle,4,.015,false)
    }
  }
}

function ceilingCoves(m,q){
  const {ceiling:h,back,half,upper,lower,passage}=q
  m.floor(-half,-.46,half,back,h,plaster)
  m.floor(half,upper,passage,lower,h,plaster)
  if(m.level<1)return
  for(const dir of [-1,1]){
    for(const x of [2.888,7.193,10.214]){
      m.box(x*dir,h-.211,-9.318,.253,.209,17.586,mahogany)
      m.box(x*dir,h-.197,-9.318,.346,.062,17.586,P.strip)
    }
    const length=passage-half
    const u=(passage+half)/2,v=dir*1.185+(upper+lower)/2
    m.box(u,h-.141,v,length,.134,.33,baffle)
    m.box(u,h-.154,v,length,.036,.095,P.lamp)
  }
  for(const v of [-1.004,-8.373,-16.986]){
    m.box(0,h-.209,v,21.4,.209,.23,mahogany)
    m.box(0,h-.116,v,21.399,.092,.294,P.strip)
  }
  for(const v of [-4.527,-12.321])lamp(m,v)
}

function lobby(m,{half:w,ramp,threshold,floor:h,back,ceiling,lower,upper,passage}){
  m.floor(-w,back,w,-ramp,h,floorStone)
  const rise=(l,r,offset,p)=>m.quad(p,[l,threshold+offset,0],[r,threshold+offset,0],[r,h+offset,-ramp],[l,h+offset,-ramp])
  rise(-w,w,0,floorStone)
  rise(-2.127,2.127,.005,felt)
  m.floor(-2.127,-8.449,2.127,-ramp,h+.005,felt)
  for(const dir of [-1,1]){
    for(const x of [1.86,2.016]){
      rise((x-.026)*dir,(x+.026)*dir,.011,inlay)
      m.floor((x-.026)*dir,-8.441,(x+.026)*dir,-ramp,h+.011,inlay)
    }
    for(const x of [4.42,9.83]){
      rise((x-.049)*dir,(x+.049)*dir,.004,border)
      m.floor((x-.049)*dir,back,(x+.049)*dir,-ramp,h+.004,border)
    }
    const s=turn(m,dir*w,0,PI/2*dir)
    const side=(a,b)=>{
      s.wall(a,0,b,ceiling,0,plaster)
      s.box((a+b)/2,0,.037,b-a,1.392,.074,mahogany)
      s.box((a+b)/2,1.361,.073,b-a,.058,.058,inlay)
    }
    if(dir>0){
      side(back,lower)
      side(upper,-.51)
    }else side(.51,-back)
    portrait(turn(s,-dir*5.376,0),dir<0?2:0,3.62,1.882,1.754)
    const front=turn(m,0,-.532,PI)
    const a=dir*1.018,b=dir*w
    front.wall(a,0,b,ceiling,0,mahogany)
    front.wall(a,1.074,b,3.911,.013,P.lattice)
    for(let k=1;k<6;k++){
      const x=dir*(.984+k*1.616)
      front.box(x,.015,.046,.17,4.178,.093,birch)
    }
  }
  turn(m,0,-.539,PI).wall(-1.026,3.204,1.026,ceiling,0,mahogany)
  m.floor(w,lower,passage,upper,h,floorStone)
  for(const v of [lower+.519,upper-.519])m.floor(w,v,passage,v+.117,h+.006,border)
  const run=passage-w
  const p=turn(m,w,lower),b=turn(m,passage,upper,PI)
  for(const s of [p,b]){
    s.wall(0,h,run,ceiling,0,plaster)
    s.box(run/2,h,.032,run,.182,.064,mahogany)
    s.box(run/2,ceiling-.356,.038,run,.296,.076,birch)
    s.box(run/2,ceiling-.392,.068,run,.061,.093,inlay)
    if(m.level<1)continue
    for(let i=1;i<10;i++)s.box(i*run/10,h,.014,.047,ceiling-h,.039,birch)
    for(const [j,id] of (s===p?[0,6,2,7,5]:[1,3,4,0,2]).entries()){
      portrait(turn(s,(j*2+1.5)*run/10,0),id,1.99,1.587,h+.996)
    }
  }
  const end=turn(m,passage,(lower+upper)/2,PI/2)
  end.wall((lower-upper)/2,h,(upper-lower)/2,ceiling,0,baffle)
  liftDoor(turn(m,passage-.062,-11.41,PI/2),h,'hotelUp',0)
  const guide=turn(m,6.627,-11.363,0)
  guide.box(0,3.423,0,3.716,.674,.14,pine)
  tablet(guide,'hotelWest',0,3.554,.078,3.376,.416)
  for(const dir of [-1,1])guide.box(dir*1.467,4.091,0,.042,.227,.042,inlay)
  for(const u of [11.12,28.1]){
    const p=turn(m,u,-11.44,PI/2)
    p.box(0,3.324,0,3.021,.56,.147,pine)
    tablet(p,u===11.12?'hotelGallery':'hotelUp',0,3.413,.083,2.78,.359)
    tablet(turn(p,0,0,PI),'hotelReturn',0,3.413,.083,2.78,.359)
    for(const dir of [-1,1])p.box(dir*1.29,3.811,0,.04,.49,.04,inlay)
  }
}

export function drawFoyer(m,g,q){
  lobby(m,q)
  rear(m,q)
  ceilingCoves(m,q)
  balcony(m,g,q)
  for(const item of q.fixtures){
    if(item.kind==='reception'||item.kind==='concierge')desk(turn(m,item.u,item.v),item)
    else furnish(m,g,item)
  }
}
