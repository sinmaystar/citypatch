import {Group,MathUtils,Vector3} from 'three'
import {sides,half,pi} from '../../../src/models/actors/actors-model.js'
import {garment} from '../../../src/models/actors/gear-tailor.js'
import {alloy,leather,canvas,enamel,flightMaterial} from '../../../src/models/actors/rig-surfaces.js'

const matte=leather(0x262925),coal=leather(0x171a18),dark=0x0b0e0e
const iron=alloy(0x313531),nickel=alloy(0x595e5c)

function anglingRod(parent,mat){
 const brass=alloy(0xa17744),spool=alloy(0x929a92),cork=canvas(0x917145)
 const rod=garment(parent,'fishing-rod',mat,({tube,bar,ring,box})=>{
    const collar=(z,r,w,tint=iron,r2=r)=>tube(tint,0,0,z,r,w,half,0,r2,12)
    collar(.04,.021,.312,matte,.019)
    collar(.177,.025,.033,coal,.023)
    collar(.153,.021,.009,brass)
    collar(.089,.022,.093,cork)
    collar(.033,.022,.017,iron)
    collar(-.089,.021,.126,coal)
    collar(-.164,.021,.019,brass)
    collar(-.215,.021,.089,cork,.017)
    collar(-.261,.017,.015,matte,.014)
    collar(-.266,.016,.004,brass)
    bar(iron,[0,0,-.266],[0,0,-.978],.0077,10,.014)
    bar(enamel(0x2c453d),[0,0,-.978],[0,0,-1.662],.0049,10,.0077)
    bar(enamel(0xa75430),[0,0,-1.662],[0,0,-2.04],.0033,9,.0049)
    let last=[0,-.057,-.219]
    for(const [j,z] of [-.39,-.815,-1.179,-1.472,-1.736,-1.914,-2.039].entries()){
      const r=.0118-.00154*j,d=.0116-.00126*j,h=d+r+.004
      collar(z,r+.0017,.021,matte)
      collar(z+.012,r+.0019,.003,brass)
      ring(nickel,0,-h,z,d,.0019,0,0,10)
      for(const s of sides)bar(iron,[0,-r,z+.025],[d*.86*s,-h+.003,z],.0016,5)
      const here=[0,-h,z]
      bar(0xaaa997,last,here,.00067,5)
      last=here
    }
    bar(iron,[0,-.004,-.088],[0,-.046,-.112],.009)
    box(iron,0,-.047,-.104,.04,.048,.063,.013,-.453)
    tube(coal,0,-.047,-.099,.025,.05,0,half,.025,16)
    for(const s of sides){
       tube(brass,s*.025,-.047,-.099,.017,.005,0,half,.017,14)
       tube(nickel,s*.029,-.047,-.099,.008,.008,0,half,.008,10)
    }
    const drum=(tint,z,r,w)=>tube(tint,0,-.058,z,r,w,half,0,r,16)
    drum(iron,-.136,.024,.038)
    drum(coal,-.155,.032,.029)
    drum(brass,-.164,.033,.009)
    drum(spool,-.184,.024,.037)
    for(let i=0;i<7;i++)drum(canvas(0xb3915a),-.169-.004*i,.026,.0038)
    drum(iron,-.197,.029,.008)
    drum(brass,-.201,.03,.004)
    drum(dark,-.211,.014,.017)
 })
 const crank=garment(rod,'fishing-reel-crank',mat,({bar,tube})=>{
    bar(brass,[-.028,0,0],[-.043,0,-.015],.0064)
    bar(nickel,[-.043,0,-.015],[-.052,0,-.054],.005)
    tube(iron,-.055,0,-.054,.009,.015,0,half)
    tube(coal,-.079,0,-.054,.014,.045,0,half,.012,12)
    tube(brass,-.104,0,-.054,.007,.004,0,half)
 })
 crank.position.set(0,-.047,-.099)
 const bail=garment(rod,'fishing-reel-bail',mat,({bar})=>{
   for(const s of sides)bar(iron,[s*.025,0,-.143],[s*.037,0,-.187],.0047,7,.008)
   let prev=[.037,0,-.187]
   for(let j=1;j<=11;j++){
     const a=j*pi/11,next=[.037*Math.cos(a),-.034*Math.sin(a),-.187-.04*Math.sin(a)]
     bar(nickel,prev,next,.0022,6);prev=next
   }
 })
 bail.position.set(0,-.058,0)
 rod.userData.reel=phase=>{crank.rotation.x=phase;bail.rotation.z=phase*3.6}
 return rod
}

function flexibleRod(mesh,tip) {
  const geometry=mesh.geometry=mesh.geometry.clone()
  const rest=geometry.attributes.position, flex=rest.clone()
  for(let i=0;i<rest.count;i++){
    const u=Math.max(0,(-rest.getZ(i)-.28)/1.76)
    flex.setY(i,rest.getY(i)-.52*u*u)
    flex.setZ(i,rest.getZ(i)+.11*u*u*u)
  }
  geometry.morphAttributes.position=[flex]
  mesh.updateMorphTargets()
  return bend=>{
    mesh.morphTargetInfluences[0]=bend
    tip.set(0,-.52*bend,-2.04+.11*bend)
  }
}

export function createRodGesture(){
 const object=new Group(),material=flightMaterial(),rod=anglingRod(object,material)
 const position=new Vector3(),grip=new Vector3(),tip=new Vector3(),lean=new Vector3()
 const rotation={x:0,y:0,z:0,order:'YXZ'}
 const gesture={object,position,rotation,grip,tip,lean,dip:0,brace:0,relaxed:false}
 const bend=flexibleRod(rod,tip)
 const {sin,cos,abs}=Math,{clamp,smoothstep,damp}=MathUtils
 let load=0
 return {
   pose(t,dt,seated,cast,landing){
     const stage=cast?.stage,phase=cast?.phase??0
     const reel=stage===2?cast.tension:0
     const hook=stage===2?sin(pi*clamp(phase/.45,0,1)):0
     const haul=landing?smoothstep(landing.phase,0,.19)*(1-smoothstep(landing.phase,.55,1)):0
     load=damp(load,reel,16,dt)
     const pull=load*.53+hook*.44+haul*.88
     const nod=stage===1?.107*sin(phase*19):0
     const crank=stage===2?phase*12:0
     const swing=stage===0?sin(pi*clamp(phase/.46,0,1)):0
     position.set(.202+.073*pull,(seated?.52:.289)+.249*pull,-.432+.153*pull-.089*swing)
     rotation.x=(seated?.71:.476)+sin(t*2.2)*.047+pull*.529+nod-.243*swing
     rotation.y=-.151-.139*pull+reel*.117*sin(crank*.3)+haul*.64
     rotation.z=-.02
     grip.set(-.079,-.047+.054*sin(crank),-.099-.054*cos(crank))
     lean.set(pull*.243,-pull*.293,-pull*.107)
     gesture.dip=.068*pull
     gesture.brace=.55*pull
     gesture.relaxed=!!landing
     bend(.046+.78*load+.214*hook+.377*haul+abs(nod))
     rod.userData.reel(crank)
     return gesture
   },
   reset(){load=0},
   dispose(){object.removeFromParent();rod.geometry.dispose();material.dispose()}
 }
}
