import {BAY} from '../blocks/atlas.js'
import {PAINT,PAINTWORK,WINDSCREEN} from '../blocks/glass.js'
import {point} from '../blocks/mesh.js'

const enamel=[0xe6e6e4,0x30363e,0x868e99,0xe0dcd6,0x8a2d26,0x262732,0x40617c,0x999fa2,0xfafaf5]
const pick=(a,q)=>a[Math.floor(a.length*q)]
const ink=0x222325,glass=0x212b33

function wheel(shell,e,u,y,d,r,side,n){
  const start=shell.pos.length/3
  for(let i=0;i<n;i++){
    const t=i*Math.PI*2/n,x=Math.cos(t),v=Math.sin(t)
    const [a,b,c]=point(e,u+r*x,y+r*v,d)
    shell.vertex(a,b,c,-e.s*side,0,e.c*side,BAY.wheel,0xf9f9ff,.5+.49*x,.5+.49*v)
    if(i<2)continue
    if(side>0)shell.indices.push(start,start+i-1,start+i)
    else shell.indices.push(start,start+i,start+i-1)
  }
}

function tread(shell,e,u,y,r,d,width,n){
  const at=point.bind(null,e)
  for(let i=0;i<n;i++){
    const t=i*Math.PI*2/n,v=t+Math.PI*2/n
    const a=u+r*Math.cos(t),b=y+r*Math.sin(t)
    const x=u+r*Math.cos(v),h=y+r*Math.sin(v)
    shell.face(at(a,b,d),at(x,h,d),at(x,h,d+width),at(a,b,d+width),PAINT,ink)
  }
}

// Sections run from boot to bonnet. The window belt and running boards
// taper faster than the metal shoulder at each end of the parking bay.
export function sedan(shell,e){
  const {y,q}=e
  const paint=pick(enamel,q)
  const at=point.bind(null,e)
  const sections=[
    [-2.21,.618,.688,.77],[-2.072,.813,.802,.846],[-1.527,.87,.869,.936],
    [-.777,.898,.89,1.406],[-.426,.898,.893,1.47],[.368,.898,.887,1.441],
    [.619,.897,.882,1.371],[1.246,.891,.837,.886],[1.798,.873,.759,.818],
    [2.117,.776,.648,.701],[2.21,.623,.581,.619]
  ]
  let prev
  for(let i=0;i<sections.length;i++){
    const [x,w,belt,h]=sections[i]
    const shoulder=w-.061-(h-belt)*.287
    const a=at(x,y+.169,w*.879),b=at(x,y+.412,w),c=at(x,y+belt,w-.039)
    const d=at(x,y+h,shoulder),p=at(x,y+h,-shoulder),r=at(x,y+belt,-w+.039)
    const s=at(x,y+.412,-w),t=at(x,y+.169,-w*.879)
    if(prev){
      const [A,B,C,D,P,R,S,T]=prev
      const screen=i===3||i===7
      const pane=i>=3&&i<=7
      const kind=pane?WINDSCREEN:PAINTWORK
      const trim=pane?glass:paint
      shell.face(A,a,b,B,PAINTWORK,paint)
      shell.face(B,b,c,C,PAINTWORK,paint)
      shell.face(C,c,d,D,kind,trim)
      shell.face(D,d,p,P,screen?WINDSCREEN:PAINTWORK,screen?glass:paint)
      shell.face(P,p,r,R,kind,trim)
      shell.face(R,r,s,S,PAINTWORK,paint)
      shell.face(S,s,t,T,PAINTWORK,paint)
      shell.face(T,t,a,A,PAINT,ink)
      if(i===sections.length-1){
        shell.face(a,t,s,b,PAINTWORK,paint)
        shell.face(b,s,r,c,PAINTWORK,paint)
        shell.face(c,r,p,d,PAINTWORK,paint)
      }
    }else{
      shell.face(t,a,b,s,PAINTWORK,paint)
      shell.face(s,b,c,r,PAINTWORK,paint)
      shell.face(r,c,d,p,PAINTWORK,paint)
    }
    prev=[a,b,c,d,p,r,s,t]
  }
  for(const side of [-1,1]){
    for(const x of [-1.363,1.372])wheel(shell,e,x,y+.325,.905*side,.327,side,16)
    const [x,,z]=at(side*2.215,y,0)
    const face={x,z,c:e.s*side,s:-e.c*side}
    const lamp=side>0?0xd7d6cf:0x9c1c19
    const h=y+(side>0?.589:.692)
    for(const a of [-.423,.423]){
      shell.panel(face,a-.157,a+.157,h-.132,h,.003,PAINT,ink)
      shell.panel(face,a-.149,a+.149,h-.101,h-.009,.009,PAINTWORK,lamp)
    }
    shell.panel(face,-.474,.474,y+.215,y+.414,.007,BAY.vent,ink)
    shell.panel(face,-.216,.216,y+.28,y+.422,.014,PAINT,q<.54?0x416a9f:0x95c4ab)
  }
}

export function trimCar(shell,e){
  const {y,q}=e
  const paint=pick(enamel,q)
  const at=point.bind(null,e)
  for(const side of [-1,1]){
    const face={x:e.x,z:e.z,c:e.c*side,s:e.s*side}
    const x=.828*side
    shell.band(face,x-.099,x+.099,y+.89,y+.963,.765,1.019,ink,true)
    shell.band(face,x-.088,x+.103,y+.941,y+1.017,.848,1.051,paint,true,PAINTWORK)
    for(const u of [-.98,.17]){
      const p=u*side
      shell.band(face,p-.088,p+.088,y+.724,y+.762,.856,.911,0xb7b9b7,true)
    }
    shell.band(face,-.909,.909,y+.178,y+.228,.787,.847,ink,true)
    const P=(x,h,w)=>at(x,y+h,w*side)
    const strip=(a,b,c,d,col)=>shell.face(a,b,c,d,PAINTWORK,col,1,1,side<0)
    strip(P(-.17,.882,.867),P(-.038,.882,.867),P(-.058,1.46,.685),P(-.183,1.46,.685),ink)
    strip(P(-1.54,.862,.842),P(-1.264,.872,.869),P(-.667,1.43,.679),P(-.784,1.426,.697),paint)
    strip(P(1.078,.847,.872),P(1.248,.833,.868),P(.611,1.394,.699),P(.494,1.412,.676),paint)
    strip(P(-1.453,.854,.864),P(1.243,.831,.88),P(1.243,.866,.88),P(-1.453,.884,.864),ink)
    strip(P(-.149,.254,.841),P(-.135,.254,.841),P(-.13,.412,.907),P(-.144,.412,.907),ink)
    strip(P(-.144,.412,.907),P(-.13,.412,.907),P(-.111,.875,.881),P(-.128,.875,.881),ink)
    for(const x of [-1.363,1.372]){
      tread(shell,e,x,y+.325,.327,side>0?.691:-.905,.214,16)
    }
  }
}

function fairing(shell,f,y,sections,paint){
  let prev
  const at=point.bind(null,f)
  for(const [h,rear,nose,r,w] of sections){
    const a=at(rear,y+h,r),b=at(nose,y+h,w)
    const c=at(nose,y+h,-w),d=at(rear,y+h,-r)
    if(prev){
      const [A,B,C,D]=prev
      shell.face(A,B,b,a,PAINTWORK,paint)
      shell.face(B,C,c,b,PAINTWORK,paint)
      shell.face(C,D,d,c,PAINTWORK,paint)
      shell.face(D,A,a,d,PAINTWORK,paint)
    }else shell.face(d,c,b,a,PAINT,ink)
    prev=[a,b,c,d]
  }
  shell.face(...prev,PAINTWORK,paint)
}

const tail=[
  [.291,-.611,-.071,.093,.128],[.539,-.798,-.085,.15,.182],[.617,-.759,-.153,.146,.161]
]
const cushion=[
  [.615,-.764,-.134,.174,.163],[.713,-.746,-.101,.161,.123],[.771,-.688,-.384,.145,.157]
]
const legshield=[
  [.227,.232,.4,.134,.116],[.49,.333,.546,.172,.111],[.681,.348,.594,.211,.173],[.867,.29,.463,.184,.138]
]
const caseBody=[
  [.741,-.784,-.503,.093,.123],[.938,-.906,-.487,.191,.185],[1.053,-.847,-.534,.164,.157]
]

export function scooter(shell,e,u,q,trim){
  const x=e.x+e.c*u,z=e.z+e.s*u
  const t=(q-.51)*.443,cos=Math.cos(t),sin=Math.sin(t)
  const f={x,z,c:-e.s*cos-e.c*sin,s:e.c*cos-e.s*sin}
  const body=pick(enamel,q),y=e.y+.065
  if(!trim){
    fairing(shell,f,y,tail,body)
    fairing(shell,f,y,cushion,ink)
    fairing(shell,f,y,legshield,body)
    shell.box(f,-.193,.407,y+.211,y+.28,-.159,.159,ink)
    for(const x of [-.547,.565]){
      for(const s of [-1,1])wheel(shell,f,x,y+.208,.061*s,.207,s,10)
    }
    return
  }
  for(const x of [-.547,.565])tread(shell,f,x,y+.208,.207,-.061,.122,10)
  shell.box(f,.503,.561,y+.199,y+.517,-.084,.084,0x525453)
  shell.box(f,.349,.427,y+.825,y+1.009,-.041,.041,0x5d6362)
  shell.box(f,.343,.402,y+.959,y+1.009,-.302,.302,ink)
  fairing(shell,f,y,[[.885,.363,.498,.066,.081],[.994,.294,.513,.114,.136],[1.047,.30,.472,.061,.072]],body)
  const face={x,z,c:f.s,s:-f.c}
  shell.panel(face,-.097,.097,y+.928,y+.993,.526,PAINTWORK,0xe4e4d7)
  shell.panel(face,-.107,.107,y+.593,y+.635,.596,PAINT,0xb2a487)
  shell.box(f,-.811,-.745,y+.515,y+.588,-.102,.102,0xc3403a)
  if(q<.48){
    fairing(shell,f,y,caseBody,0x353938)
    shell.band(f,-.91,-.503,y+.919,y+.964,-.198,.198,body,true)
  }
  if(q>.36){
    for(const sign of [-1,1]){
      const p=.19*sign
      shell.box(face,p-.009,p+.009,y+.981,y+1.165,.366,.384,0x696762)
      shell.box(face,p-.057,p+.057,y+1.118,y+1.205,.331,.397,ink)
    }
  }
}
