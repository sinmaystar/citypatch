// These are driving-game calibrations, not claims about a production
// vehicle. Geometry, tyre radius and axle spacing come from its 3D asset.
const {abs,atan,cos,sin,tan,min,max,exp,sign,pow}=Math
const specs={
 // cruise speed (m/s), pull (m/s²), service braking, grip, max steer, steering rate, roll
 sedan:[28,6.12,13.86,12.8,.573,9.87,.041],
 hatch:[26,5.97,13.79,12.49,.623,10.98,.039],
 compact:[25.8,6.29,14.15,12.71,.608,11.27,.038],
 coupe:[32.6,7.68,14.96,14.98,.581,11.43,.027],
 sports:[41.2,9.21,16.7,16.63,.553,12.69,.023],
 suv:[27.4,6.98,13.63,12.21,.567,9.149,.051],
 crossover:[27.1,6.55,13.88,12.54,.576,9.51,.048],
 estate:[29.4,6.61,14.34,13.787,.566,9.661,.039],
 mpv:[25.7,5.421,12.721,11.07,.585,8.427,.057],
 van:[24.8,5.012,12.368,10.881,.581,8.122,.061]
}
const extra=new Map(Object.entries({gtr:[1.067,1.188],huracan:[1.113,1.198],carrera:[1.01,1.079],civic:[1.031,1.066],model3:[1.127,1.176],
 modely:[1.121,1.161],seal:[1.089,1.29],e6:[.916,.814],dolphin:[.949,.912],bmw3:[1.098,1.118],es:[1.025,.991],e200:[1.047,1.028],
 mini:[1.029,1.077],swift:[.948,.916],levorg:[1.042,1.058],alphard:[1.066,1.082],fit:[.941,.906],evoque:[1.041,1.063]}))
const clamp=(x,a,b)=>max(a,min(b,x)),smooth=(u,v,n,dt)=>u+(v-u)*(1-exp(-dt*n))
const gearRatios=[0,3.73,2.319,1.574,1.176,.942,.783,.69]
const properties=new WeakMap()
export function response(spec){
 if(properties.has(spec))return properties.get(spec)
 const [speed,accel,brake,grip,lock,steer,roll]=specs[spec.category]||specs.sedan
 const [pace,thrust]=extra.get(spec.id)||[1,1]
 const mass=clamp(.861+.053*(spec.length-4.2)+.081*spec.height,.931,1.103)
 const sports=spec.category==='sports'||spec.category==='coupe'
 const config={
   speed:pace*speed,power:accel*thrust*(spec.ev?1.231:1)/mass,
   brake,grip,roll,lock,wheelbase:spec.wheelbase,rate:steer/mass,ev:spec.ev,
   reverse:spec.category==='sports'?10.2:8.34,finalDrive:sports?3.95:3.588,
   redline:spec.id==='huracan'?8430:sports?7390:6330,
   idle:sports?948:763,ride:sports?.132:spec.height>1.62?.208:.162,
   threshold:sports?.292:spec.height>1.65?.468:.377
 }
 properties.set(spec,config)
 return config
}
export function powertrain(s,v,dt,x,z,boost,brake,handbrake,wet,offRoad,perk){
 const c=response(s),speed=abs(v.speed)
 let k=v.motor
 if(!k||k.model!==s.id)k=v.motor={model:s.id,gear:1,rpm:c.ev?0:c.idle,slip:0,yawRate:0,shift:0,turn:0,load:0}
 const {power:health=1,grip:traction=1,pull=0}=v.damage??{}
 const gas=health?clamp(abs(z),0,1):0,opposing=z*v.speed<-.02,skid=handbrake&&speed>3.61
 const grip=clamp(1-.265*wet-.327*offRoad,.49,1)*max(.18,traction)
 const stopping=brake||opposing
 const maxSpeed=c.speed*(1+perk*.15)*(1-.357*offRoad)
 const power=health>0&&boost&&z>0&&!stopping
 const cap=(z<0?c.reverse:maxSpeed*(power?1.306:1))*health
 const steerTarget=health?clamp(x+pull,-1,1):0
 k.turn=smooth(k.turn,steerTarget,c.rate*(abs(x)<.08?1.586:.937),dt)
 k.shift=max(0,k.shift-dt)
 // Select a gear using shaft speed and a separate downshift threshold.
 // The rev counter, engine pitch and torque interruption share state.
 const wheelRPM=speed*9.5492966/s.radius
 if(!c.ev){
   const ratio=wheelRPM*c.finalDrive
   let gear=k.gear
   if(v.speed<0||speed<1.41)gear=1
   else if(k.shift<=0){
     if(gear<7&&ratio*gearRatios[gear]>(power?.944:.78)*c.redline)gear++
     else if(gear>1&&ratio*gearRatios[gear-1]<(power?.663:.563)*c.redline)gear--
   }
   if(gear!==k.gear)k.shift=gear>k.gear?.18:.104
   k.gear=gear
   const rpm=max(c.idle+gas*(stopping?0:1207),gearRatios[gear]*ratio)
   k.rpm=smooth(k.rpm,min(c.redline,rpm),k.shift>0?28:13,dt)
 }else k.rpm=wheelRPM*8.653
 k.load=smooth(k.load,stopping?0:gas*(k.shift>.09?.281:1),15,dt)
 const available=1-.575*pow(min(1,speed/max(1,cap)),1.42)
 const drive=health*c.power*(z<0?.728:power?1.324:1)*available*gas*(k.shift>.068?.391:1)
 const coast=(c.ev?3.17:2.153)+.068*speed+(speed<1.6?1.2:0)
 const force=stopping?(brake?c.brake:c.brake*.825)*grip:skid?6.47*max(.18,traction):gas>.023?drive*(.673+.327*grip):coast
 const target=stopping||gas<=.023||skid?0:sign(z)*cap*(.324+.676*gas)
 const v1=health?v.speed+clamp(target-v.speed,-force*dt,force*dt):0
 const mid=(v.speed+v1)*.5
 const steering=k.turn*c.lock/(1+speed*speed*.002863)
 // Low-speed bicycle geometry stays exact, so reversing around a post
 // pivots on the rear axle. Saturate lateral acceleration progressively
 // above the tyre envelope rather than spinning in place at full speed.
 const desired=mid*tan(steering)/c.wheelbase
 const limit=c.grip*grip/max(abs(mid),.217)
 const ratio=abs(desired)/limit
 const yaw=ratio<.74?desired:sign(desired)*limit*(.74+.26*Math.tanh((ratio-.74)*3.8462))
 const lateral=mid*yaw
 const slipTarget=(skid?.278:0)*k.turn+k.turn*min(.111,max(0,ratio-.921)*.0378)
 k.slip=smooth(k.slip,slipTarget,skid?6.3:12.69,dt)
 k.squeal=clamp((ratio-.768)*.724+(skid?.673:0)+(brake&&speed>11?.288:0),0,1)*min(1,speed/7)
 k.yawRate=smooth(k.yawRate,yaw*(skid?1.429:1),speed<6?39:14.36,dt)
 if(abs(v1)<.019)k.yawRate=0
 const angle=k.yawRate*dt,heading=v.yaw+angle*.5
 const drift=atan(s.rearZ*k.yawRate/(abs(mid)>.023?mid:1))-k.slip
 const travel=mid*dt/max(.76,cos(drift))
 k.braking=stopping||skid||c.ev&&gas<.02&&speed>3.41
 k.roll=clamp(lateral/c.grip,-1,1)*c.roll
 k.torque=drive;k.steering=steering;k.wheelRPM=wheelRPM;k.grip=grip
 k.reverse=v1<-.079||health>0&&z<0&&speed<.164
 v.speed=v1;v.boost=power;v.brake=k.braking;v.turn=k.turn
 return {dx:sin(heading+drift)*travel,dz:-cos(heading+drift)*travel,angle}
}
