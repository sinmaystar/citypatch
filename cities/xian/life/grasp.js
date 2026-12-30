import {Euler,MathUtils,Matrix4,Vector3} from 'three'
import {palm,citizenHand,railHand} from '../../../src/models/people/hands.js'
import {tau} from '../../../src/engine/sampling.js'

const {smoothstep:S,lerp:L}=MathUtils
const {sin,cos,abs,sign,max}=Math
const device=new Matrix4().makeRotationFromEuler(new Euler(.128,.035,.27)).setPosition(-.0009,-.305,-.014)
const inverse=device.clone().invert()
const upright=device.clone()
  .multiply(new Matrix4().makeTranslation(0,-.035,.009))
  .multiply(new Matrix4().makeRotationX(-Math.PI*.5))
export const screenFrame=fitted=>fitted?upright:device
const curves=new Map()

// Keep the thumb on the display and wrap the remaining fingers behind
// the case. Coordinates here are in the plane of the glass.
function phoneHand(mesh,fitted){
  const point=new Vector3(),source=palm().points
  let i=0
  citizenHand({...mesh,dye(slot,position,shade){
    const [x,,z]=source[i++],a=-z
    const thumb=S(x-.31*a,.025,.038)*S(a,.022,.071)
    point.fromArray(position).applyMatrix4(inverse)
    const reach=1-S(point.y,.032,.064)
    const back=Math.min(-.0067,-.0084+.266*point.x)
    const finger=max(.0053,.0094+.657*point.x)
    point.x=L(point.x,L(back,finger,thumb),reach)
    point.y+=.009*S(a,.127,.201)*(1-thumb)
    point.y=L(point.y,max(point.y,.041),4*thumb*(1-thumb))
    mesh.dye(slot,point.applyMatrix4(device).toArray(),shade,0,thumb*S(a,.05,.111))
  }},-1,'phone',fitted)
}

function handset({surface,middle,set},fitted){
  const device=screenFrame(fitted),edge=fitted?1:-1
  set(12)
  const point=new Vector3(),n=middle?10:20
  const bezel=[22,1,0x29282b],glass=[22,1,0x15202b]
  const round=v=>sign(v)*abs(v)**.307
  function lens(rings,y=0,z=0){
    surface(bezel,middle?6:10,rings.length,(u,t,i,j)=>{
      const [x,r,slot]=rings[j]
      point.set(x,y+r*cos(u*tau),z-r*sin(u*tau)).multiplyScalar(.001).applyMatrix4(device)
      return [point.x,point.y,point.z,1,slot]
    })
  }
  const rim=[[-5,0,0],[-5,34,70],[-4,36,73],[4,36,73],[5,34,70],[5,0,0]]
  surface(bezel,n,rim.length,(u,t,i,j)=>{
    const [x,w,h]=rim[j]
    point.set(x,w*round(cos(u*tau)),-h*round(sin(u*tau))).multiplyScalar(.001).applyMatrix4(device)
    return [point.x,point.y,point.z,j===3?1.818:1]
  })
  surface(25,n,2,(u,t)=>{
    const a=(1-t)*round(cos(u*tau)),b=(1-t)*round(sin(u*tau))
    point.set(.0053,.033*a,-.069*b).applyMatrix4(device)
    return [point.x,point.y,point.z,1,undefined,a,b]
  })
  if(middle)lens([[-8,0,glass],[-8,9,glass],[-4,10,bezel]],21*edge,-54)
  else{
    for(const z of [-56,-37]){
      const ring=[22,1,0x65676c]
      lens([[-9,0,glass],[-9,6,glass],[-8,7.8,ring],[-4,8,bezel]],21*edge,z)
    }
    lens([[-6,0,[22,1,0xd6ccae]],[-6,3,[22,1,0xc4b990]],[-4,3.2,bezel]],7*edge,-54)
  }
}

// Sample each finger along the shared CC0 hand in its original rest
// pose. The samples follow the same knuckles after the pose is applied.
function landmarks(kind,side,fitted){
  const key=kind+side+fitted
  if(curves.has(key))return curves.get(key)
  const points=palm().points
  const pos=[],skin={idx:[],pos,colors:[],dye(slot,p,c){pos.push(...p);this.colors.push(c,c,c)}}
  if(kind==='rail')railHand(skin,fitted)
  else if(kind==='phone')phoneHand(skin,fitted)
  else citizenHand(skin,side,kind==='rider'?'grip':kind,fitted)
  const sample=(finger,h)=>{
    const centre=new Vector3(),point=new Vector3()
    let count=0
    for(let i=0;i<points.length;i++){
      const [x,,z]=points[i],a=-z
      if(abs(a-h*.001)>.012)continue
      const digit=x-.31*a>.031&&a>.035?4:x<-.027?0:x<.001?1:x<.028?2:3
      if(finger<0?digit===4:digit!==finger)continue
      centre.add(point.fromArray(pos,3*i))
      count++
    }
    centre.multiplyScalar(1/count)
    if(kind==='rider')centre.y+=.303
    return centre
  }
  const wrist=kind==='rail'?new Vector3(.018,-.016,.078):new Vector3(0,kind==='rider'?.092:-.211,0)
  const palmLine=[wrist,sample(-1,19),sample(-1,60),sample(-1,91),sample(-1,108)]
  const digits=[]
  for(let finger=0;finger<5;finger++){
    const root=[78,86,88,87,47][finger],tip=[161,190,201,187,108][finger]
    const joints=[0,.381,.691,.909,1].map(t=>sample(finger,L(root,tip,t)))
    if(finger===4)joints[0].lerp(palmLine[2],.472)
    joints[4].addScaledVector(new Vector3().subVectors(joints[4],joints[2]).normalize(),.003)
    digits.push(joints)
  }
  const result={digits,palmLine}
  curves.set(key,result)
  return result
}

function smallPalm({surface},kind,side,fitted){
  const {palmLine,digits}=landmarks(kind,side,fitted)
  const rail=kind==='rail'
  const lane=rail?new Vector3(0,1,0):new Vector3(0,0,1)
  const tangent=new Vector3(),along=new Vector3(),across=new Vector3(),point=new Vector3()
  const size=fitted?.944:1
  function profile(stations,radii,depths,n){
    const last=stations.length-1
    surface(1,n,last+1,(u,t,i,j)=>{
      if(!i){
        tangent.subVectors(stations[Math.min(last,j+1)],stations[max(0,j-1)]).normalize()
        along.crossVectors(lane,tangent).normalize()
        across.crossVectors(along,tangent)
      }
      const a=u*tau+.53
      const r=radii[j]*size*.001,d=depths[j]*size*.001
      point.copy(stations[j]).addScaledVector(along,r*cos(a)).addScaledVector(across,d*sin(a))
      return [point.x,point.y,point.z,.932+.053*cos(a)]
    })
  }
  profile(palmLine,[17,22,19,14,0],[22,30,42,39,0],6)
  for(const [finger,joints] of digits.entries()){
    const r=finger===4?9.6:finger===0?7.3:8.4
    if(finger===4){
      const rings=[r,r*.971,r*.872,r*.643,0]
      profile(joints,rings,rings,rail?3:4)
    }else{
      const rings=[1.13*r,1.104*r,.986*r,.758*r,0]
      profile(joints,rings,rings,3)
    }
  }
}

export function replacesHand(style,side){
  return side<0&&(style===1||style===4)||side>0&&(style===11||style===12)
}

export function grasp(b,style,fitted){
  for(const side of [-1,1]){
    const joint=side<0?10:11
    b.set(joint)
    if(replacesHand(style,side)){
      const kind=side<0?'phone':'walk'
      if(kind==='phone')b.set(12)
      if(b.middle)smallPalm(b,kind,side,fitted)
      else if(kind==='phone')phoneHand(b,fitted)
      else citizenHand(b,side,kind,fitted)
      if(kind==='phone')handset(b,fitted)
    }else if(b.middle&&style===23){
      b.set(joint+2)
      smallPalm(b,'rider',side,fitted)
    }else if(b.middle){
      const holding=style===7||style===8||side<0&&(style===3||style===11||style===12)
      const kind=holding?'grip':style===2||style===22?'fist':'relax'
      smallPalm(b,kind,side,fitted)
    }
  }
  if(b.middle&&style!==7&&style!==8&&style!==23){
    b.set(13)
    smallPalm(b,'rail',1,fitted)
  }
}
