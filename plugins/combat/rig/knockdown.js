import {MathUtils,Quaternion,Vector3} from 'three'
import {lowest} from '../../../src/models/actors/actors-model.js'

const {abs,cos,max,min,sin,sqrt,PI}=Math
const {clamp,smoothstep}=MathUtils
const downAxis=new Vector3(0,-1,0)

export function knockdown({headMesh,torsoMesh,soleMesh,shoulderDepth}){
  const axis=new Vector3(), floorNormal=new Vector3(), tangent=new Vector3()
  const boneDirection=new Vector3(), handTarget=new Vector3()
  const pivot=new Quaternion(), knee=new Quaternion(), ankle=new Quaternion()
  const floorToBody=new Quaternion()
  let hipHeight

  function groundBone(rotation,normal,vertical,length){
    boneDirection.copy(downAxis).applyQuaternion(rotation)
    const slope=clamp(vertical/length,-.9998,.9998)
    tangent.copy(boneDirection).addScaledVector(normal,-normal.dot(boneDirection)).normalize()
    tangent.multiplyScalar(sqrt(1-slope*slope)).addScaledVector(normal,slope)
    rotation.premultiply(pivot.setFromUnitVectors(boneDirection,tangent))
    return slope*length
  }

  function groundLeg(thigh,shin,boot,upper){
    const hip=hipHeight+floorNormal.dot(thigh.position)
    knee.multiplyQuaternions(thigh.quaternion,shin.quaternion)
    ankle.multiplyQuaternions(knee,boot.quaternion)
    const toe=-lowest(soleMesh,floorNormal,ankle)+.012+upper*.075
    const upperLength=-shin.position.y,lowerLength=-boot.position.y
    const thighY=upperLength*floorNormal.dot(boneDirection.copy(downAxis).applyQuaternion(thigh.quaternion))
    const desired=clamp(hip+thighY,.123+upper*.116,toe+lowerLength-.004)
    const kneeHeight=hip+groundBone(thigh.quaternion,floorNormal,desired-hip,upperLength)
    groundBone(knee,floorNormal,toe-kneeHeight,lowerLength)
    shin.quaternion.copy(thigh.quaternion).invert().multiply(knee)
    boot.quaternion.copy(knee).invert().multiply(ankle)
  }

  return (collapse=0,impact=0,flinch=0,weapon)=>{
    const buckle=smoothstep(collapse,0,.29)*(1-smoothstep(collapse,.44,.82))
    const down=smoothstep(collapse,.123,.697)
    const x=sin(impact),z=cos(impact)

    return {
      torso({pelvis,body,head,shoulders}){
        // Flex around the pelvis first, then catch the shell on its flank.
        const settle=sin(PI*smoothstep(collapse,.664,.89))
        const swing=(1.505+.016*abs(z))*down-.068*settle
        pelvis.quaternion.setFromAxisAngle(axis.set(z,0,x),swing)
        pelvis.position.y=(.902-.21*buckle)*cos(swing)+(.206+.123*abs(x)+.027*settle)*down
        body.rotation.x=flinch*.27*z-.243*buckle+.016*down
        body.rotation.y=.283*buckle+.126*down
        body.rotation.z=flinch*.248*x+.092*buckle
        head.rotation.set(-.23*buckle,down*.41,-.146*down)
        floorToBody.multiplyQuaternions(pelvis.quaternion,body.quaternion).invert()
        floorNormal.set(0,1,0).applyQuaternion(floorToBody)
        const floor=min(lowest(headMesh,floorNormal,head.quaternion)+floorNormal.dot(head.position),
          lowest(torsoMesh,floorNormal,torsoMesh.quaternion),
          floorNormal.dot(shoulders[0].position)-shoulderDepth,
          floorNormal.dot(shoulders[1].position)-shoulderDepth)
        hipHeight=pelvis.position.y=max(pelvis.position.y,.006-floor)
        floorNormal.set(0,1,0).applyQuaternion(pivot.copy(pelvis.quaternion).invert())
      },
      leg({thigh,shin,boot,side}){
        // Fold the top thigh across the lower one and keep both soles down.
        const upper=side*x
        const flex=.615*buckle+down*(.12+.475*max(0,upper)+.154*z)
        const splay=side*.066-down*x*(.291+.162*upper)
        thigh.rotation.set(flex,0,splay)
        shin.rotation.set(-1.231*buckle-down*(.176+.544*max(0,upper)),0,0)
        boot.rotation.set(.514*buckle-.559*down,-.216*side*down,0)
        groundLeg(thigh,shin,boot,max(0,upper)*down)
      },
      hands({tool,gripL,gripR}){
        const drop=smoothstep(collapse,.014,.54)
        gripL.lerp(handTarget.set(-.58,.118+.127*buckle,-.094),drop)
        gripR.lerp(handTarget.set(.555,.06,-.167),drop)
        floorNormal.set(0,1,0).applyQuaternion(floorToBody)
        for(const [grip,side] of [[gripL,-1],[gripR,1]]){
          const upper=max(0,side*x)
          grip.z-=.165*down*upper
          const gap=hipHeight+floorNormal.dot(grip)
          grip.addScaledVector(floorNormal,max(-.593*down*upper,.161-gap))
        }
        weapon({tool,gripR,floorToBody})
        return {direction:floorNormal,weight:1.163*down}
      }
    }
  }
}
