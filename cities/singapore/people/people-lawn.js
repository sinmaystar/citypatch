// Points refer to the picnic mat under the actor.
import {Euler,Vector3,Matrix4,MathUtils} from 'three'
const {cos,sin,max,sqrt}=Math,{smoothstep:S}=MathUtils
const angles=new Euler(),head=new Matrix4()
const hip=new Vector3(),foot=new Vector3(),normal=new Vector3(),pole=new Vector3()
const knee=new Vector3(),palm=new Vector3(),target=new Vector3(),carpus=new Vector3()
export function lawnGuest(w,t,b,arm,anchor){
 const a=t*(.587+.233*w.variation)+w.rhythm
 const pause=S(sin(a*1.081),.248,.943)
 const breath=.5+.5*sin(t*2.097+w.rhythm)
 const fitted=w.fitted||w.style===16
 const mat=(w.seatHeight??.023)/w.height
 const h=mat+.116
 const side=w.lookSide||1
 const turn=-.051+.091*sin(a)+side*pause*.144
 const sway=.026*cos(.777*a)
 const pitch=.022-.111*pause+.044*sin(a*.681)+.012*breath
 const body=b[0].makeRotationFromEuler(angles.set(pitch,turn,sway,'YXZ')).setPosition(0,h,0)
 const look=.088+.127*cos(a*.729)-.204*pause
 const nod=.064*pause*sin(a*7.6)
 const scan=.231*sin(.623*a)+side*(.459*pause+.117)
 head.makeRotationFromEuler(angles.set(look+nod-pitch,scan-turn,-sway+.024*sin(a),'YXZ'))
 b[1].multiplyMatrices(body,head.setPosition(0,.697,-.022))
 b[12].identity();b[13].identity()
 for(let i=0;i<2;i++){
    const s=i?1:-1
    // One knee can turn outwards while the opposite foot remains
    // planted. Resting the other leg forward changes only its ankle
    // position. The two 418 mm segments retain their actual length.
    const folded=s===side&&w.variation>.317
    const long=s===side&&!folded
    const azimuth=folded?s*1.091:long?-s*.29:-s*.156
    const reach=folded?-.368:long?-.731:-.528-.076*w.variation
    const lateral=folded?-.011:long?.153:.182
    hip.set(s*.084,h,0)
    foot.set(s*lateral,mat+.089,reach)
    normal.subVectors(foot,hip)
    const d=normal.length()
    normal.normalize()
    pole.set(s*(folded?1:long?.531:.266),folded?.383:1,0)
    pole.addScaledVector(normal,-normal.dot(pole)).normalize()
    knee.copy(hip).lerp(foot,.5).addScaledVector(pole,sqrt(max(.00001,.418**2-d*d*.25)))
    anchor(b[2+i],hip,knee);anchor(b[4+i],knee,foot)
    b[6+i].makeRotationFromEuler(angles.set(0,azimuth,0,'YXZ')).setPosition(foot)
    const gesture=s===side?pause*S(cos(a*3.477),-.661,.623):.072*pause
    palm.copy(knee)
    palm.x+=s*(.015-.062*gesture)
    palm.y+=.068+.004*breath+.193*gesture
    palm.z+=.008-.064*gesture
    if(long){
       palm.z+=.111
       palm.y+=.034
    }
    if(w.detail){
       // Lay the palm over the thigh. A speaker turns it towards their companion.
       const turn=1.418-1.987*gesture
       normal.set(cos(turn),s*sin(turn),0)
       target.set(s*.192,.163-.982*gesture,1).normalize()
       normal.addScaledVector(target,-normal.dot(target)).normalize()
       pole.crossVectors(normal,target)
       palm.y+=.022
       carpus.copy(palm).addScaledVector(target,.072)
       arm(i,body,fitted,carpus,.229)
       b[12+i].makeBasis(normal,target,pole).setPosition(carpus.addScaledVector(target,.229))
    }else arm(i,body,fitted,palm)
 }
}
