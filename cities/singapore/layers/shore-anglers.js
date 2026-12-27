import {Group,Euler,MathUtils,Vector3} from 'three'
import {CityKit,hash,tau} from '../streets/kit.js'
import {pierFrame,pierJoint} from '../streets/jetty.js'
import {deckGuest} from '../people/people.js'

const {abs,atan2,cos,hypot,max,PI,sin}=Math
const {smoothstep}=MathUtils
const black=0x263332,tin=0x97a3a0
const angles=new Euler(),axis=new Vector3()
const shoulder=new Vector3(),elbowPoint=new Vector3(),aim=new Vector3(),rest=new Vector3()

// Hand line, reel and a white bait bucket. Keep the fishing lane open.
// These objects are scenic props. Live player tackle is separate.
function tackle({p,box,rod,k},v,t,side,extra=false){
 const u=v-.644*side
 box(extra?0x268592:0x355b86,u,.179,t,.339,.396,.625)
 box(0xf5f3e7,u,.394,t,.381,.101,.663)
 box(0xdad3c2,u,.447,t,.354,.037,.621)
 for(const a of [-1,1])box(black,u+.192*a,.34,t,.028,.132,.111)
 for(const a of [-1,1])box(black,u,.246,t+.32*a,.236,.064,.028)
 const Y=u-.19*side,T=t+.689
 rod(0xe4e1cf,[Y,.003,T],[Y,.317,T],.141,.179,11)
 rod(0xf1ecde,[Y,.319,T],[Y,.35,T],.189,.187,11)
 rod(0x615542,[Y,.334,T],[Y,.108,T],.166,.142,11)
 for(let i=0;i<11;i++){
   const r=.148,a=tau*i/11,b=tau*(i+1)/11
   k.face(0x586d65,p(Y,.117,T),p(Y+r*cos(a),.117,T+r*sin(a)),p(Y+r*cos(b),.117,T+r*sin(b)))
 }
 rod(black,[Y,.28,T+.177],[Y+.119,.433,T],.007)
 rod(black,[Y,.28,T-.177],[Y+.119,.433,T],.007)
 if(!extra)return
 for(let j=0;j<2;j++){
   const q=t-1.21+j*.559
   const point=a=>[v+side*(a-.77),.023+a*(1.372+j*.2)-.219*max(0,a-1.83)**2,q-a*(.18-j*.31)]
   rod(0x574937,point(0),point(.433),.036,.03)
   rod(0xe17736,point(.433),point(.652),.024,.021)
   rod(black,point(.652),point(1.834),.022,.013)
   rod(0x273d40,point(1.834),point(2.659),.013,.009)
   rod(black,point(2.659),point(3.13),.008,.005)
   const [x,y,z]=point(.369)
   rod(tin,[x,y,z],[x+.115*side,y-.083,z],.019)
   rod(black,[x+.105*side,y-.092,z-.046],[x+.105*side,y-.092,z+.046],.083,.075,7)
 }
}
// A pier angler in a wide-brim hat. The last joint is available for a
// rod and spinning reel because the pack and dry bag are worn on the hip.
function angler({set,loft,box,ell,rod},{bag,trim,white,shade}){
 set(1)
 loft(bag,[[.146,0],[.141,.052,.064],[.128,.084,.089],[.062,.093,.111],
     [.044,.097,.113],[.014,.154,.17], [.009,.154,.17],[.032,.085,.104]],0,0,0,22)
 loft(trim,[[.074,.097,.112],[.054,.099,.115]],0,0,0,22)
 set(0)
 loft(bag,[[.537,.076,.074],[.501,.151,.1],[.462,.18,.121],[.416,.182,.132],[.346,.175,.135],
   [.301,.167,.129],[.212,.16,.119],[.184,.158,.115],[.173,.143,.105]],0,0,0,16,.773)
 loft(shade(bag,.69),[[.222,.16,.12],[.199,.163,.12],[.187,.156,.116]],0,0,0,16,.773)
 for(const s of [-1,1]){
   box(bag,s*.086,.339,-.125,.117,.112,.049,.021*s,s*.193)
   box(shade(bag,.76),s*.086,.37,-.149,.114,.048,.018,.021*s,s*.193)
   box(trim,s*.086,.351,-.159,.024,.028,.007)
   rod(shade(bag,.74),[s*.089,.371,-.116],[s*.107,.495,-.081],.018,.017)
   rod(shade(bag,.74),[s*.106,.48,-.084],[s*.107,.522,.015],.018,.017)
   rod(shade(bag,.74),[s*.107,.52,.015],[s*.109,.441,.111],.018,.017)
 }
 set(12)
 const black=shade(white,1,0x252b2e),iron=shade(white,1,0x7b8081),cork=shade(white,1,0x956b40)
 rod(cork,[0,0,.265],[0,0,-.169],.02,.016)
 rod(black,[0,0,-.143],[0,0,-1.068],.016,.01)
 rod(black,[0,0,-1.068],[0,-.043,-1.899],.01,.007)
 rod(black,[0,-.043,-1.899],[0,-.174,-2.706],.007,.0037,5)
 rod(iron,[0,-.174,-2.706],[0,-4.676,-3.644],.0017,.0013,4)
 for(const z of [.259,.099,-.085,-.147,-.176,-.533,-1.064])rod(iron,[0,0,z],[0,0,z-.017],z>-.18?.021:.015)
 box(black,0,-.047,.028,.019,.104,.031)
 ell(black,0,-.092,.031,.042,.058,.058)
 rod(iron,[0,-.094,.031],[0,-.094,-.067],.034,.047,11)
 rod(black,[0,-.094,-.038],[0,-.094,-.059],.048,.048,10)
 rod(iron,[0,-.097,.04],[-.082,-.097,.04],.011)
 rod(black,[-.081,-.097,.04],[-.101,-.062,.02],.011)
}

// One hand cradles the rod, one rests at the reel handle. The person can
// lift, turn and breathe while the end effectors remain on the tackle.
function reel(i,t,breath,torso,bones,anchor){
  const s=i?1:-1
  const pulse=sin(.73*t)*.046+.126*smoothstep(sin(t*.721),.71,.919)
  const rod=bones[12].makeRotationFromEuler(angles.set(.253+pulse,.086*sin(t*.287),0))
  rod.setPosition(.09,.307+pulse*.16,-.381+.009*breath)
  rest.set(i?0:-.121,i?0:-.071+.017*sin(t*3.3),i?-.053:.027+.019*cos(t*3.3)).applyMatrix4(rod)
  shoulder.set(.179*s,.472,0)
  aim.subVectors(rest,shoulder)
  const len=aim.length()
  aim.normalize()
  axis.set(s*.69,-1,.24)
  axis.addScaledVector(aim,-axis.dot(aim)).normalize()
  elbowPoint.copy(shoulder).addScaledVector(aim,.48*len).addScaledVector(axis,Math.sqrt(max(.003,.292**2-(.48*len)**2)))
  anchor(bones[8+i],shoulder,elbowPoint)
  anchor(bones[10+i],elbowPoint,rest)
  for(const j of [8+i,10+i])bones[j].premultiply(torso)
  if(i)bones[12].premultiply(torso)
}
const wardrobe={grip:true,dress:angler}
function pierGuests(scene,way){
 const [x,z,jx,jz,X,Z]=way.pts
 return [[x,z,jx,jz,-6.38],[jx,jz,X,Z,12.92]].map(([a,b,c,d,offset])=>{
   const length=hypot(c-a,d-b),fx=(c-a)/length,fz=(d-b)/length
   const t=offset<0?length+offset:offset
   const px=a+fx*t+1.941*fz,pz=b+fz*t-1.941*fx
   const seed=(Math.imul(px*73|0,73856093)^Math.imul(pz*73|0,19349663))
   const pose=deckGuest(6,seed,'stander')
   Object.assign(pose,{x:px,y:scene.roadY(way,px,pz),z:pz,yaw:atan2(fx,-fz)-PI*.5,
     phase:0,identity:(Math.imul(px*17|0,73856093)^Math.imul(pz*17|0,19349663))>>>0,
     forwardLean:.092,wardrobe,armPose:reel})
   return {pose,fx,fz}
 })
}

export function layer(scene){
 const ways=new Set(),markers=[]
 for(let x=6400;x<7090;x+=256)for(let z=-3840;z<-3060;z+=256)
   for(const way of scene.tile(x,z).ways)if(way.name==='Bedok Jetty')ways.add(way)
 for(const way of ways){
   const a=way.pts
   if(a.length===6&&abs(a[2]-a[0])>abs(a[3]-a[1]))markers.push(...pierGuests(scene,way))
 }
 return {
   x:6703.375,z:-3347.25,radius:350,markers,cast:pose=>scene.submitGuest(pose),
   fixtures(){
     const root=new Group(),kit=new CityKit()
     for(const way of ways){
       const a=way.pts,w=way.h*.5
       for(let j=2;j<a.length;j+=2){
         const x=a[j-2],z=a[j-1],dx=a[j]-x,dz=a[j+1]-z,L=hypot(dx,dz)
         if(L<5.36)continue
         const end=pierJoint(a[j],a[j+1]),cross=abs(dx)>abs(dz)
         const frame=pierFrame(kit,x,scene.roadY(way,x,z),z,-dz/L,dx/L)
         if(cross)tackle(frame,-w+.086,end?L-3.075:10.014,-1,end)
         else for(const s of [-1,1]){
           const limit=end?L-w+.158:L
           for(let a=s>0?11.2:4.36;a<limit-2.4;a+=18.27)
             if(hash(x+a,z,s)>.78)tackle(frame,s*(w-.086),a-2.08,s)
         }
       }
     }
     kit.put(root,'Shore anglers’ tackle',true)
     return root
   }
 }
}
