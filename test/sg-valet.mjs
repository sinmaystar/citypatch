import {gameURL} from './game-url.mjs'
// Follow the real one-way loop behind Raffles Hotel. Only the initial
// standing place is set on the map. Call, enter and exit are normal play.
import {catalogue} from '../src/models/vehicles/fleet/cars-list.js'
import {launch} from './launch.mjs'
import {callFromGarage} from './road/garage.mjs'
import {hotelPoint as P} from '../cities/singapore/places/heritage/raffles-plan.js'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [tag='trial',width=1152,models='altis,e200,alphard']=process.argv.slice(2)
const dir='test/output/sg-valet/'+tag+'/'
mkdirSync(dir,{recursive:true})
const browser=await launch(),page=await browser.newPage({viewport:{width:+width,height:Math.round(width*9/16)}})
const errors=[],runs=[]
page.on('pageerror',e=>errors.push(e.stack?.slice(0,600)))
page.on('console',m=>{if((m.type()==='error'||/GL_INVALID/.test(m.text()))&&!/favicon/.test(m.text()))errors.push(m.text().slice(0,1600))})
const route=[[79.53,-165.555],[72.945,-158.172],[69.549,-154.017],[66.912,-150.643],[65.657,-149.106],[63.438,-148.143],[58.356,-148.619],[43.831,-149.543],[36.639,-149.877],[33.186,-150.288],[30.447,-152.058],[28.471,-155.221],[26.561,-161.775]].map(([u,b])=>P(u,b))
try{
 await page.goto(gameURL())
 await page.waitForSelector('#city:enabled',{timeout:92000})
 await page.evaluate(()=>qa.manual());await page.click('#city')
 for(const spec of (models==='all'?catalogue.map((c,i)=>c.id+['','.seat','.night','.rain'][i%4]):models.split(','))){
  const [id,view]=spec.split('.')
  const [first,next]=route
  await callFromGarage(page,id,{...first,raw:true,y:2.156,yaw:Math.atan2(next.x-first.x,first.z-next.z),pitch:-.199},
     {mode:view==='rain'?'squall':'clear',hour:view==='night'?20.97:14.221})
  const {images,...r}=await page.evaluate(({route,spec})=>{
   const {g,input,push,stop,render,advance,step}=qa
   const [id,view]=spec.split('.'),images={},trail=[],issues=[]
   const capture=s=>{render();images[s]=g.renderer.domElement.toDataURL('image/jpeg',.945).split(',')[1]}
   const tap=k=>{push(k);step();stop(k);step()}
   const driving=()=>g.plugins.states.driving
   const track=()=>[g.p.x,g.p.y,g.p.z,driving().yaw??g.yaw,driving().speed??0].map(n=>+n.toFixed(3))
   const {atan2,hypot,max,min,cos,sin,abs}=Math
   const delta=a=>atan2(sin(a),cos(a))
   const yaw=(p,q)=>atan2(q.x-p.x,p.z-q.z)
   const len=(p,q)=>hypot(q.x-p.x,q.z-p.z)
   const a=[0]
   for(let i=1;i<route.length;i++)a.push(a[i-1]+len(route[i],route[i-1]))
   const L=a.at(-1)
   const at=s=>{
      let i=1;while(i<a.length-1&&s>a[i])i++
      const q=route[i],p=route[i-1],d=(s-a[i-1])/(a[i]-a[i-1])
      return {x:p.x+d*(q.x-p.x),z:p.z+d*(q.z-p.z)}
   }
   capture('call')
   const delivery=g.vehicles.find(body=>body.id==='delivery')
   const traffic=radius=>g.plugins.bodies(undefined,g.p.x,g.p.z,radius)
   const fleet=()=>traffic(18).map(v=>[v.kind,v.position.x,v.position.y,v.position.z,v.yaw,v.speed,v.length,v.width])
   const pickup={direction:g.yaw,pos:track(),others:fleet(),call:delivery.p.toArray(),yaw:delivery.yaw}
   if(len(g.p,delivery.p)>5.24){
      pickup.waited=0
      for(let i=0;i<2700&&len(g.p,delivery.p)>3.85;i++){
         // Look for a gap to cross to the hotel side. Walking straight
         // into a braking bus creates a stand-off with a yielding driver.
         g.yaw=yaw(g.p,delivery.p)
         const a=sin(g.yaw),b=-cos(g.yaw),d=len(g.p,delivery.p)
         const crossing=traffic(d+19).some(t=>{
           const fx=sin(t.yaw),fz=-cos(t.yaw),rx=-fz,rz=fx
           if(len(g.p,t.position)>d+19||Math.abs(t.position.y-g.p.y)>2.26)return false
           const x=g.p.x-t.position.x,z=g.p.z-t.position.z
           const u=x*rx+z*rz,v=x*fx+z*fz
           const du=a*rx+b*rz,dv=a*fx+b*fz
           for(let k=.45;k<d-4.01;k+=.57){
              if(abs(u+du*k)>t.width*.5+.504)continue
              const travel=t.speed*min(1.416,.238+k/4.883)
              if(v+dv*k+t.length*.5+.419>0&&v+dv*k-t.length*.5-.413<travel)return true
           }
           return false
         })
         if(crossing){stop('KeyW');pickup.waited++}else push('KeyW')
         step()
         if(g.near()?.text?.startsWith('驾驶')&&len(g.p,delivery.p)<4.11)break
      }
      stop('KeyW')
   }
   pickup.approach=track()
   const offer=g.near()?.text
   if(!offer?.startsWith('驾驶'))return {spec,pickup,issues:['pickup',offer],images}
   tap('KeyE');advance(127);capture('enter')
   if(!driving().active)return {spec,pickup,issues:['no car',offer,qa.hud.note],images}
   if(view==='seat'||view==='rain'){tap('KeyF');advance(60)}
   let s=0,far=0,peak=0,cam=0,last=0,stuck=0,mark=0,held=0,nearest=9,waits=0,wasStopped=false
   const initial=track()
   let collision=null
   for(let i=0;i<5890;i++){
      const car=g.plugins.current.body,p=car.position
      for(let d=0;d<190&&s<L&&len(p,at(s+.04))<=len(p,at(s));d++)s+=.04
      const gap=len(at(s),p),ahead=at(s+3.119)
      const steer=delta(yaw(p,ahead)-car.yaw)
      const end=L-s,speed=car.speed
      // Respond to a queue or an approaching vehicle at a give-way line.
      // Steer, stop and depart using normal inputs. Don't shorten the route.
      const radar=g.plugins.current.roadSound().radar
      const forward=radar&&!radar.reverse?radar:null
      const room=forward?min(forward.conflict,forward.gap+.17):7
      if(forward)nearest=min(nearest,forward.gap)
      const gapSpeed=Math.sqrt(max(0,room-.552)*11.61)
      const goal=min(s<17||s>39?3.5:4.824,Math.sqrt(max(0,end-.031)*15),gapSpeed)
      const yielding=room<.774&&end>.17
      if(yielding&&!wasStopped)waits++
      wasStopped=yielding
      if(yielding)held++
      input.mx=max(-1,min(1,steer*3.429))
      if(speed<goal-.06&&end>.115)push('KeyW');else stop('KeyW')
      if(speed>goal+.181||end<.095||yielding)push('Space');else stop('Space')
      const from=g.camera.position.clone()
      step()
      if(i%5===0)trail.push([s,gap,...track()])
      if((driving().impacts||driving().trafficHits)&&!collision){
        const X=g.p.x,Z=g.p.z,parked=g.vehicles.filter(v=>v!==delivery&&len(v.p,g.p)<10).map(v=>[v.kind,v.p.x,v.p.z,v.yaw])
        const scan=[]
        for(let u=-1;u<=1.01;u+=.181)for(let b=-2.621;b<2.621;b+=.201){
          const x=X+cos(car.yaw)*u-sin(car.yaw)*b,z=Z+sin(car.yaw)*u+cos(car.yaw)*b
          if(g.sg.push({x,z},g.p.y,.174,delivery.spec.height,.303))scan.push([u,b,x,z])
        }
        collision={track:track(),s,parked,actors:fleet(),scan,trees:g.sg.streetTrees?.filter(v=>len(g.p,v)<7)}
        capture('contact')
      }
      const pull=from.distanceTo(g.camera.position)
      far=max(far,gap);peak=max(peak,speed);cam=max(cam,pull)
      if(i%19===0)render()
      if(s>=mark){capture('m'+mark);mark+=7}
      if(end<.175&&abs(car.speed)<.054)break
      if(yielding||s-last>.032)stuck=0;else stuck++
      if(stuck>80||held>4410)break
      last=s
   }
   qa.clear();advance(41);capture('arrive')
   const end=track(),missed=L-s,result=driving()
   tap('KeyE');advance(41);capture('leave')
   if(result.impacts!==0)issues.push('impacts '+result.impacts)
   if(result.trafficHits!==0)issues.push('traffic contacts '+result.trafficHits)
   if(missed>.35)issues.push('short '+missed.toFixed(2))
   if(g.plugins.id==='driving')issues.push('exit')
   if(result.active!==id)issues.push('wrong vehicle')
   if(cam>.63)issues.push('camera '+cam.toFixed(2))
   if(g.renderer.getContext().getError())issues.push('GL')
   return {spec,pickup,collision,initial,end,foot:track(),missed,far,cam,peak,held,waits,nearest,issues,images,trail}
  },{spec,route})
  const {trail,pickup,collision,...log}=r
  console.log(JSON.stringify(log));runs.push(r)
  for(const [n,img] of Object.entries(images))writeFileSync(dir+spec+'-'+n+'.jpg',Buffer.from(img,'base64'))
 }
}finally{await browser.close();writeFileSync(dir+'report.json',JSON.stringify({runs,errors},null,2))}
assert.deepEqual(errors,[])
for(const r of runs)assert.deepEqual(r.issues,[])
