import {MathUtils,Vector3} from 'three'

const {clamp,damp,smoothstep:smooth}=MathUtils
const {sin,cos}=Math

export function flightPose(read,{pack,fire,burn},outfit){
  let pitch=0,force=damp(0,.75,12,.016),bank=0,extension=0,lastYaw=0
  const target=new Vector3()
  return {
    motion(){
      const {thrust,launched}=read(),inFlight=!!(thrust||launched)
      return {suppressCasual:inFlight,suppressCrossing:inFlight,keepAirborne:inFlight}
    },
    frame({time,dt,speed,verticalSpeed,yaw,airborne,swimming,seat,rolling,relaxed,equipment,crossing}){
      const {thrust,gliding,launched}=read()
      const inFlight=(thrust||launched&&airborne)&&!seat&&!swimming&&!rolling
      const wings=inFlight&&gliding
      const surge=clamp(speed/14.5,0,1)
      const fall=inFlight&&!thrust?smooth(-verticalSpeed,0,5.9):0
      const dive=clamp((-verticalSpeed-1.9)/9.25,0,1)
      extension=damp(extension,wings?1:0,wings?13:17,dt)
      const desired=wings?1.194+.407*dive:inFlight?thrust?.12+surge*.526:.19+surge*.72-.264*fall:0
      pitch=damp(pitch,desired,thrust?7:11,dt)
      force=damp(force,thrust?.87+.36*surge+clamp((8.3-verticalSpeed)*.07,0,.3):.75,12,dt)
      const turn=sin(yaw-lastYaw)/Math.max(dt,.001)
      lastYaw=yaw
      bank=damp(bank,inFlight?clamp(turn*.139,-.35,.35)*surge:0,9,dt)

      const crossingSeat=crossing!=null
      const retained=!seat||equipment?.backClearance
      const stow=crossingSeat&&!retained?smooth(crossing,.501,.738):0
      pack.visible=!relaxed&&(retained||crossingSeat&&stow<1)&&!swimming
      pack.scale.z=.915-.887*stow
      pack.position.z=.189-.103*stow
      // The short pulse belongs to the backpack and follows the cockpit entry pose.
      const transferBurn=crossingSeat&&equipment?.boostOnCrossing?
        smooth(crossing,.087,.189)*(1-smooth(crossing,.327,.509)):null
      fire.visible=!!(thrust||transferBurn)
      burn.uniforms.clock.value=time
      fire.scale.y=(transferBurn??1)*force*(1.018+.053*sin(time*18)+.035*cos(time*15))
      return {
        outfit:inFlight||rolling&&!relaxed?outfit:undefined,
        hideHeld:wings,
        pitchOffset:-pitch,
        rollOffset:thrust?sin(time*4)*.04:0,
        neckTilt:.172*extension,
        torso(rotation){
          if(!inFlight)return
          rotation.y=bank*(.464+.661*extension)
          rotation.z+=bank*(1-.673*extension)
        },
        leg(side){
          if(!inFlight)return
          const flutter=sin(time*4.1+side)*.114
          const rise=smooth(verticalSpeed,0,8.25)
          let lift=-pitch*.82+.12+side*(.08+rise*.19+fall*.36)+fall*.44+flutter+bank*side*.56
          let knee=-.266-(1-surge)*.36-rise*(.18+side*.091)-fall*(.493+side*.32)-flutter*.85
          lift+=extension*(-1.29-.316*dive+side*(.065+.254*bank)+.034*sin(time*3.4+side)-lift)
          knee+=extension*(-.201+.127*dive-.124*side*bank-knee)
          return {lift,knee,splay:.028+.156*extension,ankle:-.354+.563*fall-extension*(.777+.563*fall)}
        },
        hands(left,right){
          if(extension<=.003)return
          const reach=.81-.084*dive
          left.lerp(target.set(-reach,.337-.145*dive,-.052+.149*bank),extension)
          right.lerp(target.set(reach,.337-.145*dive,-.052-.149*bank),extension)
        }
      }
    }
  }
}
