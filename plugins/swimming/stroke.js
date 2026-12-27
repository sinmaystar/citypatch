import {Vector3,MathUtils,Matrix4} from 'three'
const {sin,cos,PI,max,min,sqrt}=Math
const {lerp,damp,smoothstep}=MathUtils
// Right hand relative to the shoulder. The four parts of the catch last
// longer than recovery. The second hand is offset by half a revolution.
// Columns are outward, forward, up, elbow abduction and elbow elevation.
const beat=[
 [.099,.548,.016,.881,.763], [.077,.619,-.068,.869,.553],
 [.054,.582,-.188,.789,.363], [.086,.477,-.315,.913,.378],
 [.074,.317,-.424,.761,.492], [-.018,.123,-.519,.663,.528],
 [-.042,-.107,-.485,.899,.564], [.04,-.372,-.362,1,.529],
 [.111,-.563,-.166,1,.571], [.172,-.547,-.007,.881,.944],
 [.221,-.349,.071,.674,1.231], [.247,-.104,.148,.681,1.037],
 [.23,.137,.126,.841,.943], [.196,.364,.092,.983,.969]
]
function sample(p,k){
 const n=beat.length,i=Math.floor(p),t=p-i
 const a=beat[(i+n-1)%n][k],b=beat[i%n][k],c=beat[(i+1)%n][k],d=beat[(i+2)%n][k]
 return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
}
const pole=new Vector3(),path=new Vector3(),delta=new Vector3()
const x=new Vector3(),y=new Vector3(),z=new Vector3(),basis=new Matrix4()
// The inward axes of the upper arm and forearm are different. Give each
// its own tangent frame so the shoulder doesn't snap at full extension.
function orient(node,side,from,to){
 y.subVectors(from,to).normalize()
 x.set(side,0,.163)
 x.addScaledVector(y,-x.dot(y)).normalize().multiplyScalar(side)
 z.crossVectors(x,y).normalize()
 basis.makeBasis(x,y,z)
 node.quaternion.setFromRotationMatrix(basis)
}
function swimArm({shoulder,elbow,side:s},cycle,effort){
 const p=((cycle/(2*PI)+(s<0?.5:0))%1)*beat.length
 const a=cycle*2.056+s*.418
 path.set(s*lerp(.22+.123*cos(a),sample(p,0),effort),
       lerp(-.346+.065*cos(a+.711),sample(p,1),effort),
       lerp(-.328+.118*sin(a),sample(p,2),effort))
 pole.set(s*lerp(.968,sample(p,3),effort),lerp(-.264,.069,effort),lerp(.35,sample(p,4),effort))
 const d=min(.625,max(.136,path.length()))
 delta.copy(path).normalize()
 pole.addScaledVector(delta,-pole.dot(delta)).normalize()
 const mid=(.308**2-.319**2+d*d)/(2*d)
 const start=shoulder.position
 elbow.position.copy(start).addScaledVector(delta,mid).addScaledVector(pole,sqrt(max(0,.308**2-mid*mid)))
 path.copy(start).addScaledVector(delta,d)
 shoulder.scale.y=elbow.scale.y=1
 orient(shoulder,s,start,elbow.position)
 orient(elbow,s,elbow.position,path)
}
function swimMotion({pelvis,body,head,hips,legs},cycle,effort){
 const roll=sin(cycle+.229)*.511*effort
 const air=smoothstep(cos(cycle-4.061),.36,.969)*effort
 // Scull in place with feet underneath. Reach a near-horizontal trim
 // while moving and take a breath in the lee of the leading arm.
 pelvis.position.set(.023*roll,lerp(.262,.681,effort)+.024*sin(cycle*2-.34)+.027*air,0)
 body.rotation.set(lerp(-.212,-1.423,effort)+.036*sin(cycle*2-.832),roll,-.069*effort*cos(cycle))
 head.rotation.set(lerp(.186,.323,effort)+.347*air,-roll*.721-air*1.049,.104*air)
 hips.rotation.set(lerp(-.483,-1.465,effort),roll*.547,.017*roll)
 for(const {thigh,shin,boot,side:s} of legs){
    const beat=cycle*3+s*.043
    const scull=cycle*2+s*1.57
    thigh.rotation.set(lerp(.824+.281*sin(scull),.092+s*.174*sin(beat),effort),0,s*lerp(.316+.129*cos(scull),.024,effort))
    shin.rotation.set(lerp(-1.35-.282*sin(scull+.619),-.233-s*.165*sin(beat+.962),effort),0,0)
    boot.rotation.set(lerp(-.561,-1.224-.118*s*cos(beat),effort),.183*s*effort,.069*s)
 }
 return effort
}

export function stroke(){
 let cycle=0,effort=0
 return {
   reset(){cycle=effort=0},
   frame(skeleton,{dt,speed}){
     cycle=(cycle+min(dt,.068)*2*PI*(.406+.542*smoothstep(speed,.06,2.34)))%(2*PI)
     effort=damp(effort,smoothstep(speed,.086,1.44),speed>.61?6.4:5.71,dt)
     swimMotion(skeleton,cycle,effort)
     for(const arm of skeleton.arms)swimArm(arm,cycle,effort)
   }
 }
}
