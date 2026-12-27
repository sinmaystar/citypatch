import {Color,Euler,MathUtils,Vector3} from 'three'

const {clamp,damp,smoothstep}=MathUtils
const {sin,cos,atan2,abs}=Math
const depthScale=w=>(w.height+w.width)*.5
const pivot=new Vector3(),wrist=new Vector3(),rotation=new Euler(0,0,0,'YXZ')

export const produceStall=Object.freeze({u:37.006,v:-3.06,workerU:37.032,workerV:-3.977})

export function produceClothes(w){
  const color=new Color()
  for(const [slot,tint] of [[1,0xbe866c],[2,0x302824],[3,0xe1b28e],[4,0x3f4443],[5,0x423933],[7,0x2e5250]]){
    color.setHex(tint).toArray(w.palette,slot*4)
  }
  w.age=.55
  w.merchantPose=producePose
}

export function produceLook(w,yaw,onCustomerSide,dist,y,t,dt,night){
  const delta=atan2(sin(yaw-w.heading),cos(yaw-w.heading))
  const customer=onCustomerSide&&dist<4.35&&abs(y-w.y)<1.2&&abs(delta)<.95
  const elapsed=t-(w.replyStarted??-Infinity)
  const replying=customer&&t<w.replyBy
  w.attention=damp(w.attention,+customer,5.9,dt)
  w.yaw=damp(w.yaw,w.heading+(customer?clamp(delta*.81,-.74,.74):0),3.9,dt)
  const gaze=atan2(sin(w.yaw-yaw),cos(w.yaw-yaw))
  w.glance=damp(w.glance,customer?clamp(gaze,-.61,.61):0,8.2,dt)
  w.motion=damp(w.motion??0,replying?1:0,9,dt)
  w.chat=replying?smoothstep(sin(elapsed*5.6),-.95,-.21):0
  w.smile=.10+w.attention*.2+w.motion*.18
  w.ember=.39+night*.24
}

function producePose(w,t,bones,arm,hand){
  const elapsed=t-(w.replyStarted??t)
  const ease=(a,b,c,d)=>smoothstep(elapsed,a,b)*(1-smoothstep(elapsed,c,d))
  const attention=w.attention,hello=ease(.06,.35,.62,1.13)*w.motion
  const offer=ease(.21,.75,1.82,2.78)*w.motion
  const breath=sin(t*2.04+w.rhythm)
  const torso=bones[0]
  pivot.setFromMatrixPosition(torso)
  torso.makeRotationFromEuler(rotation.set(-.105+.067*attention-.024*offer,.086*(1-attention),-.026*offer)).setPosition(pivot)
  bones[1].makeRotationFromEuler(rotation.set(-.23*(1-attention)-.107*hello+.012*breath,w.glance*attention-.062,hello*-.039))
    .setPosition(0,.697,-.022).premultiply(torso)

  const depth=depthScale(w)
  // The receipt hand stays over the flat worktop. The free hand first
  // lifts clear of the fruit, offers the display, then settles gently.
  wrist.set(-.194/w.width,(1.012+.009*breath)/w.height,-.299/depth)
  arm(0,torso,true,wrist)
  bones[12].makeRotationFromEuler(rotation.set(-.39,.15,.18)).setPosition(hand)
  const sorting=(1-attention)*smoothstep(sin(t*.98+w.rhythm),.17,.91)
  wrist.set((.176+.124*offer-.065*sorting)/w.width,(1.038+.266*offer+.08*sorting+.008*breath)/w.height,
    (-.267-.112*offer-.059*sorting)/depth)
  arm(1,torso,true,wrist)
}

export function produceCrate(kit,u,y,v,w,d,tint){
  kit.box(tint,u,y,v,w,.042,d)
  for(const side of [-1,1]){
    const edge=v+side*(d*.5-.012)
    kit.box(tint,u,y+.109,edge,w,.028,.032)
    kit.box(tint,u+side*(w*.5-.014),y+.109,v,.029,.028,d)
    kit.box(tint,u+side*(w*.5-.034),y+.053,v,.056,.095,d)
    for(let j=-3;j<=3;j++){
      kit.box(tint,u+j*w*.136,y+.052,edge,w*.065,.099,.018)
    }
  }
}

export function produceFittings(kit,sign){
  const {u,v}=produceStall
  const dark=0x334245,steel=0x9aaba5,brass=0xbe9b56
  // Worktop inset, scale pan and soft bag roll. Keep the centre and the
  // way through to the back clear so the vendor has a usable work bay.
  kit.box(dark,u-.06,.939,v-.29,.787,.026,.596)
  kit.box(0xb6a587,u-.07,.955,v-.31,.754,.009,.536)
  kit.box(dark,u+.295,1.002,v-.368,.276,.137,.32)
  kit.box(steel,u+.295,1.078,v-.385,.276,.032,.3)
  kit.box(0x1b302e,u+.295,1.01,v-.202,.142,.05,.012)
  for(let j=0;j<5;j++)kit.box(j%2?0xa6c586:0x637354,u+.253+j*.02,1.013,v-.194,.012,.015,.003)
  kit.rod(0xe8d9b6,[u-.552,1.007,v-.54],[u-.552,1.007,v-.276],.053,.054,12)
  kit.rod(0x977b54,[u-.552,1.007,v-.552],[u-.552,1.007,v-.539],.021,.021,9)
  for(const [i,off] of [-1.84,-.92,1.79].entries()){
    const z=v+.57
    kit.box(dark,u+off,1.067,z,.014,.246,.016)
    kit.box(0x263f3b,u+off,1.178,z+.013,.186,.134,.023)
    kit.box(brass,u+off,1.109,z+.026,.184,.008,.009)
    sign(28+i,u+off,1.175,z+.027,.169,.116)
  }
  const x=u-1.49,z=v-.254,y=2.086
  kit.rod(0x82685a,[x,2.69,z],[x,y+.082,z],.006,.006,5)
  kit.rod(0x647444,[x,y-.016,z],[x+.015,y+.122,z],.027,.017,8)
  // Two staggered hands of bananas hang from the same cut stem. The
  // ends curve forwards, leaving a gap between the fruit and the seller.
  for(const row of [0,1])for(let j=-2;j<=2;j++){
    const span=.192+(.012*(2-abs(j)))+row*.04
    let previous
    for(let k=0;k<=8;k++){
      const t=k/8,r=.006+.027*sin(Math.PI*t)**.71
      const u=x+j*(.009+.045*t)+row*.018
      const h=y-.046*row-span*sin(t*1.82)
      const d=z+row*.054+.138*t*t-.023*t
      const ring=Array.from({length:8},(_,i)=>{
        const a=i*Math.PI/4
        return [u+cos(a)*r,h+sin(a)*r*(.25+.66*t),d-sin(a)*r*(1-.39*t)]
      })
      if(previous)for(let i=0;i<8;i++){
        const next=(i+1)%8
        const shade=.934+.103*cos(i*1.83+j*.43)
        kit.face(k===1?0x8c9240:k===8?0x9c763d:row?0xe6c55c:0xe7ba49,previous[i],previous[next],ring[next],ring[i],shade)
      }
      previous=ring
    }
  }
}
