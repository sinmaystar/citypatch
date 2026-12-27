// The same 35 reusable steps, two 5.2 m rises and crown curves drive
// the room geometry, the floor query and forward displacement of boots.
// No teleport or cut to a second view is needed at the comb plates.
import * as T from 'three'
const {cos,tan,PI,abs,floor}=Math

export function movingSteps(site){
 const E=site.escalators
 const {slabs}=site
 const angle=E.angle*PI/180
 const D=E.step*E.count
 const rise=slabs[1].y-slabs[0].y
 const slope=tan(angle),run=rise/slope
 const offset=(D-run)*.5,a=E.transition*.5
 const horizontal=E.speed*cos(angle)
 const positive=t=>t<=-a?0:t>=a?t:(t+a)**2/(4*a)
 const curve=u=>slope*(positive(u-offset)-positive(u-offset-run))
 const banks=E.banks.map(({x,level,dir})=>({
    x,bottom:slabs[level].y,dir,base:dir>0?E.lowerEnd:E.upperEnd
 }))
 const phase=(t,dir)=>dir*((t*horizontal)%E.step)
 function centre(h,t,s){
   // The same centre line is selected even as the chain travels past
   // a complete step. The small epsilon only absorbs metre-grid error.
   const k=phase(t,s)
   return (floor((h-k)/E.step+.000001)+.5)*E.step+k
 }
 const at=(bank,h,t,s)=>bank.bottom+curve(centre(h,t,s))
 let time=0,powered=false
 function shelf(x,z){
   if(x<4.62||x>11.86||z<E.lowerEnd-.015||z>E.upperEnd+.015)return
   for(const bank of banks){
      const across=x-bank.x
      if(abs(across)>E.breadth+.012)continue
      const u=(z-bank.base)*bank.dir
      return at(bank,u,time,across*bank.dir>0?1:-1)
   }
 }
 function install(root,original){
    // At each landing one tread crosses the plate while another one
    // comes out of the slot. Their flat final state hides the wrap seam.
    const steps=new T.InstancedMesh(original.geometry,original.material,banks.length*2*(E.count+1))
    steps.name='Jewel / running escalator steps'
    steps.receiveShadow=true
    steps.instanceMatrix.setUsage(T.DynamicDrawUsage)
    const x=.5*(banks[0].x+banks[1].x)
    const y=banks[0].bottom,z=(E.lowerEnd+E.upperEnd)*.5
    steps.boundingSphere=new T.Sphere(new T.Vector3(x,y,z),10.334)
    root.add(steps)
    original.visible=false
    const m=new T.Matrix4()
    return (p,t)=>{
       time=t=powered?t:0
       steps.visible=p.y<19.55&&(p.x-x)**2+(p.z-z)**2<83.492**2
       if(!steps.visible)return
       let i=0
       for(const bank of banks){
          m.makeRotationY(bank.dir>0?0:PI)
          for(const s of [-1,1]){
             const v=phase(t,s)
             const dx=bank.x+E.lane*s*bank.dir
             const initial=v-E.step*floor(v/E.step)-E.step*.5
             for(let j=0;j<=E.count;j++){
                const u=j*E.step+initial
                const z=bank.base+bank.dir*u
                steps.setMatrixAt(i++,m.setPosition(dx,bank.bottom+curve(u),z))
             }
          }
       }
       steps.instanceMatrix.needsUpdate=true
    }
 }
 return {shelf,install,
   profile:{banks,at,centre,D,horizontal},
   power(on){powered=on;if(!on)time=0},
   advance(t){if(powered)time=t},
   get powered(){return powered}
 }
}

export const treadFinish=`
   // Comb teeth are flush into the deep anti-slip channels. Smoothly
   // average the flutes once their width drops below a screen pixel.
   vec3 steel=outgoingLight*.42+raw*(.453+.271*sgDay);
   if(cladding==36.){
      float teeth=p.x*106.31;
      float soft=1.-smoothstep(.04,.56,fwidth(teeth));
      float ridge=pow(.5+.5*sin(teeth*6.283185),1.78);
      float dark=.173+.711*abs(n.y);
      steel*=dark*(.968+.851*(ridge-.384)*soft);
      steel+=vec3(.086,.073,.054)*ridge*soft;
   }
   outgoingLight=steel;
`

