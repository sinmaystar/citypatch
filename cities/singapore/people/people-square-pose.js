// Fixed points shared by the phone, fingertips and face. Everything here
// is evaluated in the visitor's metre-scale rig, before height variation.
import * as T from 'three'
import {portraitArm} from './people-greeting.js'
import {portraitGaze} from './people-gaze.js'
const {cos,sin,acos,atan2,min,max}=Math
const {smoothstep,clamp}=T.MathUtils
const hand=new T.Vector3(),phone=new T.Vector3(),local=new T.Matrix4(),euler=new T.Euler()
const wrist=new T.Vector3(),rise=new T.Quaternion(),Q=new T.Quaternion()
const pose=(bone,x,y,z,a=0,b=0,c=0)=>bone.makeRotationFromEuler(euler.set(a,b,c,'YXZ')).setPosition(x,y,z)
export function squarePose(w,t,bones,arm,handPos,lens){
 const {activity,variation,fitted,attention,bias,gesture,raised}=w
 const performing=activity==='rehearsal',cueLevel=w.performance?.active??0,accent=w.performance?.pulse??0
 const show=w.waterfront,camera=activity==='camera',posing=activity==='portrait'||activity==='model'
 const share=activity==='chat',a=t*(1.04+.411*variation)+w.rhythm
 const breath=sin(1.963*a),sway=sin(.896*a),cue=sin(w.anchor+t*.94+.211*sin(t*1.8+w.anchor))*bias
 const speak=smoothstep(cue,.316,.923)
 const signal=posing?smoothstep(sin(a*(fitted?1.173:1.061)+(fitted?.721:1.814)),-.644,.332):0
 const stance=w.stance??0
 const welcome=posing?signal*w.greeting*(1-gesture):0
 const left=variation>.5?1:-1
 const hip=.901+.0038*breath-.016*gesture-(performing?.021*cueLevel*accent:0)
 const weight=stance===2?(fitted?-.015:.033):stance===1?(fitted?.024:-.011):.007
 const shift=posing?.0091*sway+bias*(.005+weight*gesture+.018*welcome):.032*sway+.024*left-.032*gesture*bias
 const gaze=clamp(w.glance??0,-.919,.919)*attention
 const tilt=performing?-.053-.031*accent:camera?-.099+.047*raised:share?-.046-.042*speak:-.018-.035*gesture-.032*welcome
 const yaw=(show?w.follow*.372+w.turnTo*.17*bias+.027*sway:share?.093*bias*speak+.054*sway:camera?.041*sway:gesture*(stance===2?.219:.131)*bias+(posing?.029:.062)*sway)-gaze*.174
 const torso=pose(bones[0],shift,hip,0,tilt,yaw+.098*welcome*bias,.016*breath+(posing?.01:.026)*left+((posing?.018+.724*weight:.067)*gesture+.038*welcome)*bias)
 const look=show?w.follow+w.turnTo*bias*.41+.033*breath:camera?(.099*sway*(1-raised)+.036*breath):share?(.239*bias+.119*sway+.086*breath):
     (.233*sway+.14*sin(.374*t+w.anchor))*(1-gesture)
 const pitch=performing?.089*accent*cueLevel-.043:camera?-.564+raised*(.504+(w.elevation||0)*.59):
    show?w.elevation-.019+breath*.027+smoothstep(w.turnTo,.67,.919)*.027*cos(5.16*t):
    share?.015+.094*sin(6*a)*smoothstep(-cue,.37,.87):.028*breath+.037*gesture+.012*sin(a*4.21)
 const headPitch=pitch-tilt*.7,headYaw=(1-attention)*look+gaze-yaw,roll=-.039*left-(stance===1?.101:stance===2?fitted?.156:.031:.067)*bias*gesture
 if(posing){
   const target=activity==='model'&&w.camera?phone.set(w.camera.x,w.camera.y+1.51,w.camera.z):lens
   portraitGaze(w,target,torso,bones[1],headPitch,headYaw,roll,t)
 }else{
   pose(local,0,.697,-.022,headPitch,headYaw,roll)
   bones[1].multiplyMatrices(torso,local)
 }
 bones[12].identity();bones[13].identity()
 if(camera){
    const turn=smoothstep(raised,.241,.74)
    phone.set(-.044+.063*turn+.019*sway,1.109+.439*raised+.009*breath+.123*raised*(w.elevation||0),-.391-.118*raised+.014*breath)
    pose(bones[12],phone.x,phone.y,phone.z,-.797+raised*(.795+(w.elevation||0)),.034*sway+(show?.239*w.follow:0),1.56*(1-turn)+.024*breath)
 }
 for(let i=0;i<2;i++){
    const s=i?1:-1,out=s===bias
    const step=posing?gesture*(stance===1?(out?.084:.009):stance===2?(out?.029:-.018):(out?.056:0)):.052*gesture
    const d=posing?.091+.038*variation+step:.075+.087*variation+step
    const z=posing?s*(.034+.019*left+gesture*(stance===2?.032:0))*(stance===1?1:-1):s*(.051+.028*left)
    const x=s*d,dx=x-(shift+s*.084),h=hip-.089
    const swing=atan2(-z,h)
    const knee=acos(clamp(Math.hypot(h,z,dx)/.836,-1,1))
    const leg=swing+knee,shin=swing-knee
    const bend=atan2(dx,h),sy=.418*cos(leg)
    pose(bones[2+i],shift+s*.084,hip,0,leg,0,bend)
    pose(bones[4+i],shift+s*.084+.5*dx,hip-sy,-.418*sin(leg),shin,0,bend)
    pose(bones[6+i],x,.089,z,0,-s*(.126+.193*variation))
    if(posing){portraitArm(w,i,bones,t,signal,breath,sway);continue}
    const chat=share?s===left?speak:.36*speak:0
    hand.set(s*(.229+.014*breath)+shift,.833+.012*sway,-.041-.032*sway)
    if(performing){
      if(s>0)hand.set(.144,1.296+.019*breath,-.256)
      else{
        const sweep=cueLevel*smoothstep(sin(t*1.693),-.649,.913)
        hand.set(-.268-.209*sweep+.049*sway,.937+.583*sweep+.076*breath,-.134-.297*sweep)
      }
    }else if(camera){
      if(w.detail){
         hand.set(s*.131,-.051,.06).applyMatrix4(bones[12])
         arm(i,torso,fitted,hand,.229)
         continue
      }
      hand.set(s*.079,-.022,.012).applyMatrix4(bones[12])
    }else if(show){
      const point=w.point*(i?1:0)
      const talk=w.turnTo*(i?.53:.948)*(.52+.48*sin(a*3.716+1.28*i))
      hand.x+=s*(.037*talk+.051*point)
      hand.y+=.362*talk+.732*point
      hand.z-=.213*talk+.436*point
      if(w.applause>0){
        const gap=.021+.104*w.clap
        const up=w.applause,side=shift*.78+s*gap
        hand.x+=up*(side-hand.x)
        hand.y+=up*(1.226+.018*s+.015*w.clap-hand.y)
        hand.z+=up*(-.307-.027*w.clap-.014*breath-hand.z)
      }
    }else if(share){
      hand.x+=s*.054*chat;hand.y+=.314*chat+.055*absorb(sway)*chat;hand.z-=.343*chat
    }else{
      const hold=s===left?smoothstep(sin(a*.715),.361,1):0
      hand.x-=s*.117*hold;hand.z-=.271*hold;hand.y+=.242*hold
    }
    if(w.activity==='show'&&w.detail){
       // Turn the two palms towards one another independently of
       // the forearms. The wrists follow the backs of the palms.
       arm(i,torso,fitted,hand)
       const front=bones[10+i],palm=bones[12+i]
       Q.setFromRotationMatrix(front)
       rise.setFromEuler(euler.set(2.377-.208*s,.037*s,0,'YXZ'))
       Q.slerp(rise,w.applause)
       wrist.set(0,.072,0).applyQuaternion(Q).add(hand)
       arm(i,torso,fitted,wrist,.229)
       palm.makeRotationFromQuaternion(Q)
       hand.set(0,.229,0).applyQuaternion(Q)
       palm.setPosition(hand.add(wrist))
       continue
    }
    if(!i&&w.style===3)hand.set(-.247+shift,.819,-.012)
    arm(i,torso,fitted,hand)
    if(!i&&w.style===3)pose(bones[12],handPos.x,handPos.y,handPos.z)
 }
}
const absorb=x=>x*x
