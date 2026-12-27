import {Group} from 'three'
import {P} from './barrage-plan.js'
import {Terrace} from './barrage-finish.js'
import {kiteHandler} from './kite-pose.js'

const {sin,cos,abs,PI}=Math
export const lawnHeight=11.265
export const anchors=[
  [49.491,1.175,33.864,.241,[0xee481b,0xffb723,0xffe39b,0x30252a]],
  [63.947,-16.622,48.736,1.891,[0x259e9e,0xe9e6b4,0x2b71b9,0x233147]],
  [48.413,-53.052,28.943,4.115,[0xc5323c,0xf08618,0xffe88b,0x262324]],
  [56.912,-78.157,58.251,3.12,[0x3b4a66,0x9ab6c8,0xf9e9b5,0xd76929]],
  [64.168,26.911,58.213,4.748,[0xef517e,0xe0cee3,0x6770db,0x3a3563]]
]
function kiteBases(k){
 for(const a of anchors){
    const x=a[0],z=a[1]
    const p=(u,h,v)=>P(u+x,lawnHeight+h,v+z)
    k.rod(0x4f584f,p(0,1.301,0),p(0,1.44,0),.0165,.0165)
    k.rod(0x989c91,p(0,1.436,0),p(0,1.498,0),.014,.011)
    k.rod(a[4][1],p(-.073,1.498,0),p(.073,1.498,0),.043,.043,9)
    k.rod(0xe6dcc4,p(-.08,1.498,0),p(-.055,1.498,0),.052,.052,10)
    k.rod(0xe6dcc4,p(.055,1.498,0),p(.08,1.498,0),.052,.052,10)
    for(const sign of [-1,1]){
       k.rod(0xe6dcc4,p(sign*.08,1.498,0),p(sign*.081,1.498,0),.052,.0001,12)
       k.rod(0x4b534f,p(sign*.081,1.498,0),p(sign*.088,1.498,0),.018,.012,8)
       k.rod(0xa4b5b4,p(sign*.088,1.498,0),p(sign*.089,1.498,0),.012,.0001,8)
       for(const h of [.018,.037]){
         k.rod(0xf4e9cc,p(sign*h,1.498,0),p(sign*(h+.004),1.498,0),.044,.044,11)
       }
    }
 }
}

export function mountKites(scene,stage){
 const reels=new Group()
 const k=new Terrace(scene)
 kiteBases(k)
 k.put(reels,'Marina Barrage • kite reels',true)
 stage.add(reels)
 const yaw=P.angle+PI*.5-2.434
 const handlers=anchors.map(([u,v],i)=>{
   const [x,y,z]=P(u,lawnHeight,v)
   const guest=kiteHandler([1,4,3,0,2][i],86274+359*i)
   // The reel and tether meet at the animated hand.
   return Object.assign(guest,{x:x-.37*cos(yaw)-.35*sin(yaw),y,z:z-.37*sin(yaw)+.35*cos(yaw),yaw})
 })
 return player=>{
   reels.visible=abs(player.x-P.x)<280&&abs(player.z-P.z)<280&&player.y<196
   if(!reels.visible)return
   for(const guest of handlers){
     if((player.x-guest.x)**2+(player.z-guest.z)**2<149**2)scene.submitGuest(guest)
   }
 }
}
