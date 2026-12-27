// Reception and lounge, Crowne Plaza Changi. The coordinates of the
// counter and sofas are the same survey used by the T3 building.
import * as T from 'three'
import {site} from '../art/sg-resort/jewel.js'
const {sin,cos,PI}=Math,{smoothstep:S}=T.MathUtils
const c=cos(site.yaw),s=sin(site.yaw)
export const innFacing=site.yaw+PI+.02322
export function innPoint(u,v){
 const x=-121.654768-.9997304*u+.023218*v,z=274.688482-.023218*u-.9997304*v
 return [site.X+c*x-s*z,site.Z+s*x+c*z]
}
export const innKeys={floor:4.18,level:5.265-4.18,screen:12.714,keyboard:13.319,feet:13.835,spacing:2.635}
const point=new T.Vector3(),base=new T.Vector3(),rot=new T.Euler()
export function deskPose(w,t,b,reach){
 const phase=t+w.rhythm
 // The sixth palette alpha is free on both short-haired desk uniforms.
 w.palette[27]=(t*14.86+w.rhythm)%(PI*2)
 const talk=S(sin(phase*.827),w.aside?.21:-.127,.817)
 const nod=sin(phase*3.524)*talk
 const visitor=w.attention*.731
 const headUp=Math.max(talk,visitor)
 const body=b[0],head=b[1],scale=(w.width+w.height)*.5
 head.makeRotationFromEuler(rot.set(
     -.291*(1-headUp)-.039+.047*nod-.058*sin(phase*1.463),
     -.022-.168*sin(phase*.82)*(1-visitor)+w.glance*visitor,
     .022*sin(phase*2.231),'YXZ'
 )).setPosition(0,.697,-.022).premultiply(body)
 for(let i=0;i<2;i++){
    const sign=i?1:-1
    const move=S(sin(phase*.738+.41),.37,.872)
    const mouse=i?move*(1-headUp):0
    const key=(1-headUp)*(.5+.5*cos(t*(i?13.13:17.6)+i*2.713+.51*sin(phase*3.9)))
    const wave=i?talk*S(cos(phase*.991),-.237,.536):0
    const tx=sign*(.108+.033*sin(phase*2.752+i*2.317))+.201*mouse
    const ty=innKeys.level+.0008+(w.fitted?.05496:.05803)*w.height+
      .0051*key+.0124*mouse+.019*Math.sin(Math.PI*move)*i+.102*wave
    const tz=innKeys.keyboard-innKeys.feet+.136*scale+.021*sin(phase*2.131+i)+.084*wave
    point.set(tx/w.width,ty/w.height,tz/scale)
    reach(i,body,w.fitted,point,.229)
    const wrist=b[12+i].makeRotationFromEuler(rot.set(PI*.5+.035+.218*wave,sign*PI*.5-.164*wave,.032*wave,'XYZ'))
    anchorHand(i,wrist,b)
 }
}
export function lobbyVisitors(airport,citizen,generator,ferryGuest){
 const random=generator(271262),visitors=[]
 function add(w,x,z,theta){
    const p=innPoint(x,z)
    Object.assign(w,{x:p[0],y:innKeys.floor,z:p[1],yaw:innFacing+theta,occupancy:1,frontDesk:true,speak:0})
    airport.actors.push(w);visitors.push(w);return w
 }
 for(const side of [-1,1]){
    const fitted=side<0
    const w=add(citizen(fitted?28:29,random),side*innKeys.spacing,innKeys.feet,0)
    const dye=new T.Color()
    for(const [i,colour] of [[1,fitted?0xba825e:0x976444],[2,fitted?0x211b18:0x241e1c],
       [3,fitted?0x8f2537:0x333239],[4,0x26262b],[5,0x191819],[6,0x382d28]])
       dye.setHex(colour).toArray(w.palette,i*4)
    Object.assign(w,{role:'desk',aside:!fitted,fitted,height:fitted?.984:1.025,width:fitted?.943:1.061})
 }
 const visitor=add(citizen(0,random),-2.614,11.175,PI-.066)
 visitor.height=.982;visitor.width=1.041
 visitor.bag={shade:0,x:.346,y:.925,z:.167}
 for(const [z,style] of [[3.469,1],[12.359,0]]){
    const w=add(ferryGuest(style,Math.floor(1e7*random())), -7.677,z,PI*.5)
    w.seatHeight=.528;w.highSeat=true
 }
 // Below the Vortex. These are counter staff in closed booths, not
 // roaming visitors. Their floor is inside the booth's collision hull.
 for(const [u,v,side,style] of [[3.805,-27.735,1,7],[16.312,-27.94,-1,8]]){
    const w=citizen(style,random)
    Object.assign(w,{x:site.X+c*u-s*v,y:-6.22,z:site.Z+s*u+c*v,
      yaw:site.yaw+side*PI*.5,occupancy:1,frontDesk:true,speak:0,
      role:'vendor',fitted:style===8,sorting:style===7,variation:random(),kitchen:true})
    const dye=new T.Color()
    for(const [i,hue] of [[3,style===7?0xf5f2e3:0xd7b996],[6,0x322829],[7,style===7?0x293934:0x862c21]])
      dye.setHex(hue).toArray(w.palette,i*4)
    airport.actors.push(w)
 }
 return visitors
}

function anchorHand(i,hand,b){
   base.set(0,-.229,0).applyMatrix4(b[10+i])
   hand.setPosition(base.sub(point.set(0,-.229,0).applyMatrix4(hand)))
}
export function kitchenPose(w,t,b,reach){
 const phase=t*(w.fitted?1.793:1.649)+w.rhythm
 const toSide=S(cos(phase),-.783,.681)
 const lift=Math.max(0,sin(phase)**2-.086)
 const food=w.fitted?.048:.064
 const turn=.208*sin(phase+.44)
 const scale=.5*(w.width+w.height)
 // One hand steadies the edge of the serving plate. The other repeatedly
 // lifts from the mise-en-place saucer on the right to the plate centre.
 const body=b[0],head=b[1]
 head.makeRotationFromEuler(rot.set(-.463*(1-.871*w.attention)-.041*sin(phase*2),
    (-.417*toSide+.092)*(1-w.attention)+w.glance*w.attention,.073*sin(phase+.342),'YXZ'))
    .setPosition(0,.697,-.022).premultiply(body)
 for(let i=0;i<2;i++){
    const target=w.fitted?.044:.016
    const u=i?target+.287*toSide+.014*sin(phase*.69):-.165-.0045*sin(phase*.628)
    const v=i?-.469+(w.fitted?.031:0)+.033*lift+.018*cos(phase*1.27):-.458+.021*cos(phase*.828)
    const top=i?1.136+food+.106*lift-.009*toSide:1.145
    const hand=b[12+i].makeRotationFromEuler(rot.set(PI*.5+(i?.222:.035),
        (i?1:-1)*PI*.5+(i?turn:.087),i?.164*toSide-.216:-.082,'XYZ'))
    const rise=i?(w.fitted?.0787:.0832):(w.fitted?.05496:.05803)
    point.set((u+(i?.006:.016))/w.width,top/w.height+rise,v/scale+(i?.119:.137))
    reach(i,body,w.fitted,point,.229)
    anchorHand(i,hand,b)
 }
}
