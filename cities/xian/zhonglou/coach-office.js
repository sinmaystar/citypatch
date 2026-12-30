import {P,paint} from './material.js'
import {position} from '../heritage/layout.js'
import {casement,airUnit,leader} from './service-windows.js'
import {eachWall,turn,tablet,shell} from './architecture.js'
import {cases} from './guest-room.js'

const {PI,round}=Math
const blue=paint(0x14569b,.544,0,.182)
const band=paint(0x67b3cd,1.332,0,.117)
const inox=paint(0xb7b4a9,.237,0,.681)
const chair=paint(0x28527b,.367,0,.315)
const rubber=paint(0x292928,.116)
const screen=paint(0x185076,1.364,0,.36,2)
const strip=paint(0xe5f4ff,3.85,0,.04,2)
const fluorescent=paint(0x2e9365,1.36,0,.18,2)
const formica=paint(0xbdb9a5,.713,0,.19,3)
const backing=paint(0x5d6568,.349,1,.26,3)
const vinyl=paint(0x9b9587,.216,1,.18)
const accent=paint(0xd19229,.391,0,.148)
const terrazzo=paint(0xc5baaa,.56,6,.177,3)
const trim=paint(0xa59176,.218,0,.317)

function platform(m,{width:w,back:b,front:f,lip:v}){
  m.floor(-w,b,w,0,0,terrazzo)
  m.floor(-w,0,w,f,0,P.paving)
  const y=-.111
  m.quad(vinyl,[-w,y,v],[w,y,v],[w,0,f],[-w,0,f])
  m.wall(-w,-.55,w,y,v,P.granite)
  for(const s of [-w,w]){
    m.quad(P.granite,[s,-.55,b],[s,-.55,f],[s,0,f],[s,0,b])
    m.quad(P.granite,[s,-.55,f],[s,-.55,v],[s,y,v],[s,0,f])
  }
  if(m.level<1)return
  for(const k of [1,3,5,7,9]){
    const a=f+k*(v-f)/11,b=f+(k+.36)*(v-f)/11
    const h=y*k/11+.004
    m.quad(P.grout,[-w,h+y*.36/11,b],[w,h+y*.36/11,b],[w,h,a],[-w,h,a])
  }
  m.floor(-w,f-.164,w,f-.084,.003,accent)
  m.floor(-1.362,-.962,1.362,-.082,.007,rubber)
  if(m.level>1)for(let i=-12;i<13;i++){
    m.floor(.107*i-.012,-.952,.107*i+.012,-.104,.01,P.steel)
  }
}

function waitingRoom(m,g,{half,back,head,opening:q,width}){
  const w=half-.224,b=back+.11
  m.box(0,0,back,w*2+.18,head,.224,formica)
  m.floor(-width,.036,width,back,head-.018,formica)
  m.wall(-w,.01,w,.923,b+.019,backing)
  m.wall(-w,.91,w,.972,b+.033,trim)
  for(const s of [-1,1]){
    m.box((w+.111)*s,0,back*.5,.222,head,-back,formica)
    const p=turn(m,w*s,back/2,s*PI*.5)
    p.wall(-2.55,0,2.55,.902,.029,backing)
    p.wall(-2.55,.903,2.55,.97,.043,trim)
    const c=(w+q)*s*.5
    m.box(c,0,.015,w-q,.355,.266,P.granite)
    m.box(c,.329,.024,w-q+.036,.088,.316,trim)
    if(g)g.wall(s*q,.416,s*w,head,.032,P.fixture)
    for(let i=0;i<4;i++){
      const u=s*(q+(w-q)*i/3)
      m.box(u,.416,.029,.068,head-.416,.119,inox)
    }
    m.box(c,1.047,.036,w-q,.079,.077,blue)
    m.box(c,2.431,.045,w-q,.097,.089,inox)
    m.box(q*s,0,.028,.104,2.52,.201,P.steel)
    m.box(q*s,.061,.706,.06,2.413,.054,inox)
    if(g)turn(g,q*s,.371,PI/2).wall(-.329,.17,.329,2.44,0,P.fixture)
    for(const h of [.016,1.039,2.401])m.box(q*s,h,.371,.073,h<.03?.16:.062,.694,h===1.039?blue:inox)
    if(m.level>1)for(const u of [q-.073,q+.073]){
      m.rod([s*u,.768,.566],[s*u,1.431,.566],.018,inox,7)
      for(const y of [.828,1.36])m.rod([s*q,y,.566],[s*u,y,.566],.014,inox,5)
    }
  }
  m.box(0,2.471,.02,2*q,.151,.219,P.steel)
  if(g)g.wall(-q,2.61,q,head,.014,P.fixture)
  const exit=turn(m,0,-.148,PI)
  exit.box(0,2.585,0,1.192,.334,.069,fluorescent)
  tablet(exit,'coachExit',0,2.661,.044,1.111,.191,0xf5ffda,1.86)
  for(const x of [-3,0,3])for(const v of [-1.463,-3.943]){
    m.box(x,head-.085,v,1.283,.055,.397,P.aluminum)
    m.floor(x-.613,v+.17,x+.613,v-.17,head-.089,strip)
  }
  if(m.level<1)return
  for(let i=-7;i<=7;i++)m.floor(i*.618-.009,b+.023,i*.618+.009,-.038,head-.022,trim)
  for(let i=1;i<=8;i++)m.floor(-w,-i*.618-.009,w,-i*.618+.009,head-.023,trim)
}

function seating(m,{w,top}){
  const n=round(w/.61),step=w/n,a=step*.5-.018
  m.box(0,.274,.019,w-.24,.083,.091,P.steel)
  for(const x of [-w*.319,w*.319]){
    m.box(x,.02,-.014,.138,.06,.577,inox)
    m.box(x,.061,0,.094,.221,.101,P.steel)
    for(const z of [-.21,.21])m.box(x,0,z,.114,.032,.106,rubber)
  }
  for(let i=0;i<n;i++){
    const x=(i-.5*(n-1))*step
    m.box(x,.36,.063,2*a,.062,.464,chair)
    const left=x-a,right=x+a
    m.quad(chair,[left,.402,-.17],[right,.402,-.17],[right,top,-.296],[left,top,-.296])
    if(m.level<1)continue
    m.box(x,.33,.039,.143,.114,.41,P.steel)
    for(const k of [left,right]){
      m.rod([k,.379,.27],[k,.369,-.147],.017,inox,5)
      m.rod([k,.369,-.147],[k,top-.011,-.282],.017,inox,5)
    }
    m.rod([left,top,-.286],[right,top,-.286],.017,inox,6)
    if(m.level>1)for(let j=1;j<6;j++){
      const y=.412+(top-.412)*j/6,v=-.164-.126*j/6
      m.wall(left+.068,y,right-.068,y+.015,v,rubber)
    }
  }
  if(m.level>=1)for(const x of [-w*.5,w*.5]){
    m.rod([x,.31,.142],[x,.597,.18],.022,inox,7)
    m.rod([x,.592,.18],[x,.597,-.224],.023,inox,7)
    m.rod([x,.592,.14],[x,.593,-.127],.031,rubber,7)
  }
}

function historicRoute(m){
  m.box(0,1.343,0,3.543,1.238,.107,blue)
  m.wall(-1.724,1.39,1.724,2.191,.061,formica)
  tablet(m,'coachHistory',0,2.262,.063,3.107,.241)
  m.wall(-1.273,1.943,1.273,1.98,.073,blue)
  tablet(m,'coachVia',0,1.528,.076,3.326,.224,0x223554,.481)
  for(const x of [-1.298,0,1.298]){
    m.rod([x,1.96,.074],[x,1.96,.102],.097,blue,12)
    m.rod([x,1.96,.102],[x,1.96,.11],.046,strip,9)
  }
}

function desk(m,g,{w,depth,top}){
  m.box(0,0,0,w-.047,top-.071,depth-.064,backing)
  m.box(0,top-.086,0,w,.086,depth,P.counter)
  m.wall(-w*.5+.083,.144,w*.5-.083,.817,depth*.5,blue)
  m.wall(-w*.5+.083,.819,w*.5-.083,.872,depth*.5,band)
  tablet(m,'coachEn',0,.342,depth*.5+.01,w-.41,.223,0xd9edf9,.981)
  m.box(0,2.145,0,w,.517,.163,blue)
  tablet(m,'coachDesk',0,2.217,.092,3.247,.359,0xfffddf,1.792)
  for(const x of [-w*.5,0,w*.5]){
    m.box(x,top,0,.056,2.177-top,.096,inox)
    m.box(x,2.635,0,.047,.542,.052,P.steel)
  }
  if(g)g.wall(-w*.5,top+.296,w*.5,2.154,0,P.fixture)
  if(m.level<1)return
  m.box(0,top+.281,0,w,.034,.055,inox)
  for(const x of [-w*.25,w*.25]){
    m.box(x,top,.108,.435,.006,.256,P.steel)
    m.box(x,top+.006,.124,.392,.004,.187,inox)
    m.box(x-.518,top,.127,.169,.274,.094,P.steel)
    m.wall(x-.586,top+.058,x-.451,top+.244,.18,strip)
    for(let i=0;i<3;i++)m.wall(x-.579,top+.082+i*.051,x-.461,top+.103+i*.051,.184,blue)
    m.box(x+.481,top,-.162,.27,.048,.181,P.steel)
    m.box(x+.481,top+.036,-.177,.052,.17,.049,rubber)
    m.box(x+.481,top+.152,-.18,.456,.251,.049,P.steel)
    m.wall(x+.69,top+.17,x+.27,top+.389,-.21,screen)
  }
}

function canopy(m,{w,depth,top,bottom}){
  m.box(0,bottom,0,w,top-bottom,depth,P.aluminum)
  m.floor(-w*.5+.04,depth*.5-.038,w*.5-.04,-depth*.5+.038,bottom-.013,P.ivory)
  m.box(0,top-.087,depth*.5,w,.863,.138,blue)
  m.box(0,top-.081,depth*.5+.073,w,.051,.012,band)
  tablet(m,'coach',0,top+.195,depth*.5+.083,w-.13,.51,0xfffdf7,2.316)
  tablet(m,'coachEn',0,top+.029,depth*.5+.084,w-.136,.144,0xe1efff,1.852)
  if(m.level<1)return
  for(const u of [-3.437,0,3.437]){
    m.floor(u-.647,.152,u+.647,-.138,bottom-.021,strip)
    const [x,z]=position(m.frame,u,.49)
    m.batch.lights?.push({x,z,y:m.frame.site.y,k:1,r:4.639,gain:.415})
  }
  for(const x of [-4.41,-1.733,1.733,4.41]){
    m.rod([x,top+.015,.771],[x,top+.973,-1.081],.027,inox,6)
    m.box(x,top+.881,-1.082,.124,.184,.093,P.steel)
  }
}

function stopBoard(m,{top}){
  m.rod([0,0,0],[0,.189,0],.139,P.granite,9,.116)
  m.rod([0,.14,0],[0,top-.031,0],.064,P.aluminum,8)
  m.box(0,2.033,0,1.161,top-2.033,.149,inox)
  for(const side of [m,turn(m,0,0,PI)]){
    side.wall(-.553,2.064,.553,top-.031,.084,blue)
    side.wall(-.548,2.114,.548,2.803,.094,P.ivory)
    tablet(side,'coachStation',0,2.429,.102,1.04,.263,0x1a3259,.317)
    tablet(side,'coachHistory',0,2.191,.102,1.02,.151,0x1f3764,.287)
    if(m.level>0){
      side.wall(-.052,2.868,.052,3.376,.096,strip)
      side.wall(-.382,3.096,.382,3.185,.094,strip)
      side.wall(-.165,2.899,.165,2.955,.094,strip)
      side.rod([0,3.367,.097],[0,3.409,.097],.053,strip,6,.014)
    }
  }
}

function furnishings(m,g,room){
  for(const q of room.fixtures){
    const {kind,u,v,w,top,depth}=q
    const p=turn(m,u,v)
    if(kind==='visor')canopy(p,q)
    if(kind==='stop')stopBoard(p,q)
    if(kind==='desk')desk(p,g&&turn(g,u,v),q)
    if(kind==='chairs')seating(p,q)
    if(kind==='bags')cases(p,0,top,w,depth)
    if(kind==='queue'){
      p.rod([0,0,0],[0,.049,0],.127,P.steel,9)
      p.rod([0,.041,0],[0,top,0],.04,inox,7)
      p.box(0,top-.173,0,.08,.147,.085,blue)
    }
    if(kind==='bin'){
      p.box(0,.041,0,w-.038,top-.041,depth-.044,backing)
      p.box(0,.743,0,w,.192,depth,inox)
      p.wall(-.186,.766,.186,.876,depth*.5+.01,P.shadow)
      p.box(0,0,0,w,.087,depth,P.steel)
    }
  }
  historicRoute(turn(m,-2.139,room.back+.197))
  const row=turn(m,-3.121,-.093,PI)
  row.box(0,2.507,0,1.441,.509,.073,blue)
  tablet(row,'coachWait',0,2.593,.051,1.334,.319)
}

export function coachOffice(batch,glass,site){
  shell(batch,site,P.ash)
  if(batch.level< -1)return
  const room=site.coach
  const m=batch.facade(room.frame.site),g=glass?.facade(room.frame.site)
  for(let i=0;i<4;i++)casement(m,(i-1.5)*2.371,4.314,1.72,1.684,i,3)
  m.wall(-5.1,6.432,5.1,6.612,.077,trim)
  if(batch.level<0)return
  leader(m,-4.944,.184,7.163)
  airUnit(m,-3.47,3.592)
  platform(m,room)
  waitingRoom(m,g,room)
  furnishings(m,g,room)
}

export function coachStore(batch,site){
  shell(batch,site,P.granite)
  if(batch.level< -1)return
  eachWall(batch,site,(m,w,i)=>{
    if(i!==2)return
    m.box(0,3.169,.085,w,.269,.329,trim)
    for(const x of [-4.677,-1.123]){
      m.wall(x-1.594,-.52,x+1.594,2.871,.051,P.steel)
      m.wall(x-1.482,-.25,x+1.482,2.692,.073,vinyl)
      if(m.level<0)continue
      m.box(x,2.688,.165,3.247,.336,.296,backing)
      if(m.level>0){
        for(let j=0;j<22;j++){
          const y=.113*j+.096
          m.wall(x-1.472,y,x+1.472,y+.018,.086,P.grout)
        }
        m.box(x,.223,.132,.382,.068,.116,P.steel)
      }
    }
    casement(m,2.423,1.03,2.417,1.633,2,2)
    m.box(5.112,-.463,.083,1.48,3.22,.122,P.steel)
    m.wall(4.433,-.211,5.791,2.683,.164,P.enamel)
    m.wall(4.524,1.422,5.702,2.534,.177,P.glass)
    if(m.level<0)return
    m.box(5.113,2.783,.156,1.713,.471,.25,blue)
    tablet(m,'coachService',5.113,2.858,.302,1.592,.302,0xeeede6,.476)
    m.box(4.582,.792,.243,.046,.431,.116,inox)
    leader(m,6.281,.148,4.143)
    airUnit(m,2.824,.251,-1)
    if(m.level>0)for(let j=0;j<10;j++)m.box(1.342+j*.239,.976,.288,.028,1.725,.035,inox)
  })
}
