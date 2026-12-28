/* global streetFleetPreview */
import {writeFileSync as write,mkdirSync} from 'node:fs'
import {build} from 'esbuild'
import {captureURL} from './support/capture.mjs'
import assert from 'node:assert/strict'
import {ridgeViews} from './sg-street-henderson.mjs'
import {launch} from './launch.mjs'
import {marketTrial} from './sg-street-market.mjs'
const [tag='sample',w='1152',...args]=process.argv.slice(2)
let count=0,mode=''
if(args[0]?.includes('=')){
 const spec=args.shift().split('=')
 mode=spec[0];count=Number(spec[1])
}
assert(/^[a-zA-Z0-9_-]+$/.test(tag),'Expected an output tag')
const dir='test/output/sg-street/'+tag+'/'
mkdirSync(dir,{recursive:true})
assert(Number.isFinite(count)&&count>=0&&Number.isInteger(count),'Expected a nonnegative frame count')
const url=await captureURL()
const browser=await launch(),p=await browser.newPage(mode==='kitePhone'||mode==='housePhone'||mode==='houseWalkPhone'?{viewport:{width:+w,height:+w>=700?392:852},isMobile:true,hasTouch:true,deviceScaleFactor:1.5}:{viewport:{width:+w,height:Math.round(+w*9/16)}})
const errors=[]
p.on('requestfailed',q=>errors.push('Request failed '+q.url().slice(0,128)))
p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(m.type()!=='warning'||!m.text().includes('stall'))console.log(m.type(),m.text().slice(0,2350))})
const sites={
  launchpier:[-3048.53,-1265.76,2.03,-.111],redpier:[-3130.72,-848.14,1.622,-.127],bayfront:[-2844.3,-697.86,-1,-.146],esppier:[-2964.33,-1529.71,-3.12,-.079],marinasouth:[-2001.22,501.32,.93,-.021],kusu:[-2585.50,5691.55,-2.25,-.05],
  bumboat:[-3047,-1263,2.03,-.126],ferry:[-2005,501,.91,-.065],launch:[6391,-3041,2,-.052],ship:[5718,-1978,2.21,-.019],tanker:[6720,-2352,2.24,-.061],buoy:[6277,-3117,2.31,-.129],port:[-12708,1306,-.631,-.23,234],tuas:[-26318,1820,-1.52,-.14,87],harbour:[-3040,1671,-1.09,-.15,155],baydock:[-3067,-1276,2.219,-.086],

  branch:[-3074,-1295,2.04,.016],spawn:[-3074,-1295,1.84,.04],merlion:[-3081,-1303,1.61,.043],kiosk:[-3064,-1289,2.92,.026],walk:[-3092,-1299,2.1,-.098],pier:[6703,-3349,2.41,-.04],bedok:[6670,-3437,2.781,-.018],jetty:[-3064,-1292,1.58,-.21],
  marker:[-11751,-8807.57,-1.435,-.105],junction:[-5737,-3409.914,2.12,.078],stand:[-5974,-3543,2.08,.028],esplanade:[-3092,-1348,-2.87,.024],cav:[-3283,-1249,-.55,.151],jub:[-3073,-1340,-.14,.045],west:[-5880,-3488,-1.07,.061],hut:[-11743,-8809,-2.17,-.116],steps:[-11664.75,-8702.5,-.631,.037],dairy:[-11792.125,-9023.375,.128,.096],jungle:[-11960.625,-8872.375,1.54,-.062],
  cbd:[-2315,-1339,-1.98,-.19,281],bedokstart:[6703.3,-3347.3,2.81,-.126],joo:[1895,-4325,1.65,-.126],
  sands:[-2524,-816,.58,-.126],chinast:[-4220,-941,-.59,-.126],bay:[-2035,-770,1.68,.21],clarke:[-3943,-1526,2.11,-.126],
  botanic:[-7288.17,-3912.121,-1.565,.096],park:[5413,-3471,1.28,-.126],reservoir:[-5618,-7339,-.47,-.126],
  trail:[-11967,-8759,.27,.056],orchard:[-5506,-3050,-.84,.012],orchardroad:[-5881,-3482,2.07,.041],marina:[-3048,-607,2.14,.011],city:[-4468,-800,-2.47,.018],
  east:[-1303,-485,-1.21,-.3,413],high:[-1004,-2453,-2.04,-.61,965],canopy:[-11460,-8545,-.93,-.44,485],aerial:[-3414,-1865,.91,-.41,358],summit:[-11818.7,-8840.3,-2.302,.044],
}
Object.assign(sites, ridgeViews)
try{
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
 await p.waitForSelector('#city:enabled',{timeout:55000})
 await p.evaluate(()=>qa.manual())
 await p.click('#city')
 if(['coach','fleet'].includes(mode)){
   const bundle=await build({entryPoints:['test/streets/fleet-preview.js'],bundle:true,
     format:'iife',globalName:'streetFleetPreview',write:false,target:'es2022'})
   await p.addScriptTag({content:bundle.outputFiles[0].text})
 }
 const results=[]
 if(mode==='featured'&&!args.length)args.push(...await p.evaluate(()=>qa.featured.map(q=>q.id)))
 for(const spec of args.length?args:['spawn','trail','pier','orchardroad','high']){
   const [name,...params]=spec.split(',')
   assert(/^[a-zA-Z0-9_-][a-zA-Z0-9_.+-]*$/.test(name),'Invalid capture name: '+name)
   if(mode.startsWith('house')){results.push(await marketTrial(p,dir,mode,name,count));continue}
   if(mode==='valet'){
     const [id]=name.split('.')
     await p.keyboard.press('Shift+8')
     await p.locator('#motFind').fill(id)
     await p.locator('#motItems [data-id="'+id+'"]').click()
     await p.locator('#motSave').click()
   }
   if(mode==='kitePhone'){
     const log=[]
     const inspect=async(label,n)=>{
       const result=await p.evaluate(n=>{
         qa.advance(n)
         const {g}=qa,v=g.plugins.states.kite
         return {touch:g.touch,gamepad:{x:qa.input.mx,z:qa.input.mz},playing:g.plugins.id==='kite',
            v:v.flying?v:null,camera:g.camera.position.toArray(),prompt:g.near()?.text,gl:g.renderer.getContext().getError()}
       },n)
       await p.screenshot({path:dir+name+'-'+label+'.png'})
       log.push({label,...result});console.log(label,result)
       return result
     }
     const press=key=>p.tap('[data-bind="'+key+'"]',{timeout:4400})
     await p.evaluate(()=>{
       const g=qa.g;qa.clear()
       g.arrive({x:-1233.085,y:11.265,z:-643.46,yaw:-1.4627,pitch:.137,raw:true})
       qa.hud.hidden=false
     })
     await inspect('arrive',17)
     await press('KeyE')
     const t=await inspect('air',34)
     if(!t.touch||!t.v)throw Error('Could not take kite using action button')
     await press('Space')
     const r=await p.locator('#stick').boundingBox()
     assert(r,'The kite steering control is visible')
     const session=await p.context().newCDPSession(p)
     const point=(x,y)=>[{x:r.x+r.width/2+x,y:r.y+r.height/2+y}]
     const send=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
     let hold
     try{
       await send('touchStart',point(0,0))
       await send('touchMove',point(5,-39))
       hold=await inspect('hold',136)
     }finally{
       await send('touchEnd',[])
       await session.detach()
     }
     const free=await inspect('free',66)
     await press('KeyE')
     const exit=await inspect('exit',12)
     const moved=Math.hypot(...free.camera.map((v,i)=>v-t.camera[i]))
     if(!hold.v||hold.v.length<t.v.length+6||!free.v||free.v.follow!==1||moved<6||free.gamepad.z!==0||exit.playing||exit.v)
       throw Error('Could not control or release kite on touchscreen')
     results.push({name,log,gl:exit.gl})
     continue
   }
   const spot=sites[name]??sites[name.split('_')[0]]
   const defaults={
     kite:[-1233.085,-643.46,-1.4627,.137,11.265],
     busstop:[-5967.641827,-3537.517027,-2.694073,-.12,26.158],
     crossing:[-3318.393516,-2059.883459,-1.12681,-.11,2],
     crosswalk:[-4599.166879,-149.139969,.992753,-.11,2],
     airportTrip:[11986.86-12*Math.cos(.40362)-850*Math.sin(.40362),-9412.2-12*Math.sin(.40362)+850*Math.cos(.40362),.4,-.082,4.119]
   }
   const data=await p.evaluate(async({s,capture,mode,count,name})=>{
     const [x,z,a,b,h]=s,{g}=qa
     const featured=mode==='featured'
       ? /^spot[0-9]+$/.test(name)?qa.featured[Number(name.slice(4))]
         : [...qa.featured,...g.plugins.destinations].find(q=>q.id===name)
       : undefined
     if(mode==='featured'&&!featured)throw Error('Unknown featured destination '+name+' · names come from the current atlas')
     const now=performance.now()
     if(mode!=='valet'){
       qa.clear()
       if(!g.arrive(featured??{x,z,y:h,yaw:a,pitch:b,raw:mode!=='entryLens'}))throw Error('Cannot arrive at '+name)
       if(name.startsWith('night')||name.startsWith('dusk')){
         g.sg.weather.set({hour:name.startsWith('night')?20.4:18.915,rate:0,mode:'clear'})
       }else if(g.sg.weather.hour>18.25){
         g.sg.weather.set({hour:16.16,rate:6,mode:'clear'})
       }
       g.sg.weather.update(g.t,g.p)
       g.city.graphics.update(true)
       qa.hud.hidden=!capture
       if(mode==='featured'||mode==='landing'){
         g.save.firstPerson=false
         for(let i=0;i<17;i++)qa.step()
         g.city.graphics.update(true)
       }else g.save.firstPerson=Number.isFinite(h)
       qa.step()
     }
     const test={}
     const traffic=()=>g.plugins.states.traffic
     const owner=()=>g.plugins.id
     const tap=key=>{qa.input.taps.add(key);qa.step()}
     const advance=n=>{for(let i=0;i<n;i++)qa.step()}
     const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)
     const axes=yaw=>({fx:Math.sin(yaw),fz:-Math.cos(yaw),rx:Math.cos(yaw),rz:Math.sin(yaw)})
     const pose=(vehicle,u,t,h)=>{
       const {position:p,yaw}=vehicle,{fx,fz,rx,rz}=axes(yaw)
       return [p.x+rx*u+fx*t,p.y+h,p.z+rz*u+fz*t]
     }
     let trackCamera,artFixture
     const staged=[]
     const stageFrame=label=>{
       qa.render()
       staged.push({label,img:g.renderer.domElement.toDataURL('image/png').split(',')[1]})
     }
     const frameCamera=(from,target,fov,near)=>{
       g.hero.visible=false
       g.camera.position.set(...from);g.camera.lookAt(...target)
       g.camera.fov=fov;g.camera.near=near
       g.camera.updateProjectionMatrix();g.camera.updateMatrixWorld(true)
       g.updateLight()
     }
     if(mode==='featured'||mode==='landing'){
       const spot=featured??{x,y:h,z,en:name}
       test.place=spot.en??spot.name;test.target=[spot.x,spot.y??null,spot.z]
       test.at=g.p.toArray();test.position=g.camera.position.toArray();test.swim=g.swim
       test.near=g.near()?.text
       test.nearPlane=g.camera.near;test.distance=Number(Math.hypot(g.p.x-spot.x,g.p.z-spot.z).toFixed(3))
     }
     if(mode==='trafficLens'||mode==='lensOrder'||mode==='entryLens'){
        test.samples=[]
        function trace(i){
          const p=g.p,cam=g.camera.position
          const near=traffic().vehicles.filter(v=>distance(v.position,p)<12)
            .sort((a,b)=>distance(a.position,p)-distance(b.position,p)).map(v=>({
              id:v.id,car:v.model,...v.position,yaw:v.yaw,...axes(v.yaw),
              w:v.width,h:v.height,l:v.length,speed:v.speed,kind:v.kind,pitch:v.pitch,bank:v.roll
            }))
          test.samples.push({i,range:g.camDist,x:cam.x,y:cam.y,z:cam.z,p:p.toArray(),near})
        }
        trace(0)
        if(mode==='trafficLens')for(let i=1;i<=231;i++){qa.step();trace(i)}
     }
     if(mode==='kite'){
       const next=key=>{if(key)qa.input.taps.add(key);qa.step()}
       const flight=()=>g.plugins.states.kite
       const check=(ok,text)=>{if(!ok)throw Error(text)}
       g.save.firstPerson=false
       for(let j=0;j<13;j++)next()
       test.before=g.near()?.text
       check(test.before?.includes('风筝'),'No kite interaction '+JSON.stringify([test.before,g.p]))
       const home=g.p.clone()
       next('KeyE')
       check(flight().flying&&owner()==='kite','Unable to collect reel')
       let live=flight()
       test.maxStep=0
       const history=[g.camera.position.clone()]
       let i=0
       for(;i<3200;i++){
         const delta=[43,29,57][live.stage]-live.height
         const pad=qa.input
         const steer=i<27?1:i<45?-1:0
         const pull=delta>1.84?1:delta< -1.84?-1:0
         pad.keys.clear()
         if(name.includes('analog')){pad.mx=steer*.92;pad.mz=pull*.826}
         else{
           if(pull)pad.keys.add(pull>0?'KeyW':'KeyS')
           if(steer)pad.keys.add(steer>0?'KeyD':'KeyA')
         }
         next(i===149||i===487?'Space':null)
         live=flight()
         check(live.flying&&Number.isFinite(live.height),'Flight stopped')
         test.maxStep=Math.max(test.maxStep,g.camera.position.distanceTo(history[0]))
         history[0].copy(g.camera.position)
         if(name.startsWith('ground')&&i===61||name.startsWith('switch')&&i===202||name.startsWith('follow')&&i===361||name.startsWith('night')&&i===322||live.stage===3)break
       }
       qa.clear()
       test.complete=live.stage;test.frames=i;test.height=live.height;test.after=g.near()?.text
       if(name.startsWith('check')||name.startsWith('analog'))check(live.stage===3,'Could not finish')
       if(name.startsWith('check')){
         next('KeyE')
         check(!owner()&&!flight().flying&&g.p.distanceTo(home)<.16,'Release failed')
         next('KeyE');check(flight().flying,'Second launch failed')
         g.arrive({x:-3074,z:-1295,raw:true})
         check(!owner()&&!flight().flying,'Left kite in transit')
         test.teleport='released'
       }
     }
     if(mode==='airportTrip'){
       const c=Math.cos(.40362),s=Math.sin(.40362)
       const uv=p=>[(p.x-11986.86)*c+(p.z+9412.2)*s,(p.z+9412.2)*c-(p.x-11986.86)*s]
       const seq=[],note=[]
       const shot=k=>{
         g.city.graphics.update(true);qa.render()
         const frame=seq.length
         seq.push({frame,jpg:g.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]})
         note.push([k,...uv(g.p).map(v=>+v.toFixed(3)),+g.p.y.toFixed(3)])
       }
       const goal={x:11975.957,z:-9386.671,name:'星耀樟宜'}
       g.waypoint=goal
       g.save.firstPerson=false
       let hailed
       for(let j=0;j<660&&!hailed;j++){
         const vehicles=traffic().vehicles
         const list=vehicles.filter(v=>v.kind==='taxi'&&axes(v.yaw).fz<-.64&&['T1 Boulevard','Airport Boulevard'].includes(v.road)&&uv(v.position)[1]>804)
         if(j%240===0)console.log('Candidate',j,JSON.stringify(vehicles.filter(v=>v.kind==='taxi').map(v=>[v.road,Math.round(uv(v.position)[1]),axes(v.yaw).fz.toFixed(2),v.speed.toFixed(1)])))
         for(const v of list){
           const [x,y,z]=pose(v,-2.14,18,0)
           // Keep the naturally dispatched taxi while staging the curb approach.
           g.place({x,y:g.sg.surface(x,z,y+1.3),z,yaw:v.yaw+3,pitch:-.082})
           g.waypoint=goal
           if(!g.near()?.text?.includes('招手'))continue
           console.log('Taxi',g.near()?.text);shot('Hail');tap('KeyE')
           for(let i=0;i<660&&!hailed;i++){
              qa.step()
              if(g.near()?.text?.includes('搭乘出租')){
                 shot('Boarding');tap('KeyE')
                 hailed=traffic().passenger
              }
           }
           if(hailed)break
           console.log('Waited',g.near()?.text,g.message)
         }
         if(!hailed)qa.step()
       }
       if(!hailed?.goal)throw Error('No oncoming T1 taxi routed '+g.near()?.text)
       test.model=hailed.model
       const stops=[782,728,707,698.22,697.99,697.78,692,679,660,648,642,615,527,412,202,136,86,15,-78,-101,-116,-118.58]
       const start=g.t
       let maxStep=0,maxDrop=0,low=99
       const prev=g.p.clone()
       for(let j=0;j<17400&&owner();j++){
          qa.step()
          if(j%30===0)g.city.graphics.update(false)
          if(stops.length&&uv(g.p)[1]<stops[0])shot('v'+stops.shift())
          if(!owner())break
          maxStep=Math.max(maxStep,prev.distanceTo(g.p))
          maxDrop=Math.max(maxDrop,Math.abs(g.p.y-prev.y))
          low=Math.min(low,g.p.y)
          prev.copy(g.p)
       }
       Object.assign(test,{maxStep,maxDrop,low,duration:g.t-start,arrive:g.p.toArray(),local:uv(g.p),note})
       if(owner()||low>-.9||Math.abs(test.local[0]+56.61)>1.18||Math.abs(g.p.y-10.213)>.025)throw Error('T1 trip '+JSON.stringify(test))
       shot('Out');g.yaw=1.53;g.pitch=-.185;qa.step();shot('Turn')
       return {img:g.renderer.domElement.toDataURL('image/png').split(',')[1],populations:[],timing:[],sequence:seq,test,at:g.p.toArray(),gl:g.renderer.getContext().getError(),ms:performance.now()-now}
     }
     if(mode==='valet'){
       const {sin,cos,min,max,abs,atan2,hypot}=Math
       const course=[[79.53,-165.555],[72.945,-158.172],[69.549,-154.017],[66.912,-150.643],[65.657,-149.106],[63.438,-148.143],[58.356,-148.619],[43.831,-149.543],[36.639,-149.877],[33.186,-150.288],[30.447,-152.058],[28.471,-155.221],[26.561,-161.775]]
         .map(([u,b])=>({x:-3040.499417965+u*cos(.976)+b*sin(.976),z:-2174.80863243-u*sin(.976)+b*cos(.976)}))
       const length=(a,b)=>hypot(a.x-b.x,a.z-b.z)
       const cumulative=[0]
       for(let i=1;i<course.length;i++)cumulative.push(cumulative[i-1]+length(course[i],course[i-1]))
       const total=cumulative.at(-1)
       const at=d=>{
         let i=1
         while(i<course.length-1&&d>cumulative[i])i++
         const t=(d-cumulative[i-1])/(cumulative[i]-cumulative[i-1])
         const a=course[i-1],b=course[i]
         return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}
       }
       const aim=(a,b)=>atan2(b.x-a.x,a.z-b.z)
       const [id,delay,view]=name.split('.')
       qa.clear();g.arrive({...course[0],raw:true,casual:true,yaw:aim(course[0],course[1]),y:2.156,pitch:-.199})
       if(g.plugins.states.driving.selected!==id)throw Error('Garage did not select '+id)
       g.city.graphics.update(true)
       g.sg.weather.set({mode:view==='rain'?'squall':'clear',hour:view==='night'?20.97:14.221,rate:0})
       const sequence=[]
       const shot=frame=>{if(count&&![1,2,91,121].includes(frame))return;qa.render();sequence.push({frame,jpg:g.renderer.domElement.toDataURL('image/jpeg',.948).split(',')[1]})}
       let gap=100,ped=100,coach=100,actors=0,frame=0
       const worst={}
       const delivery=()=>g.vehicles.find(v=>v.kind==='car'&&v.id==='delivery')
       const tick=()=>{
         qa.step();frame++
         const car=delivery()
         if(!car)return
         const {spec:t,p}=car,c=cos(car.yaw),s=sin(car.yaw)
         for(const v of traffic().vehicles){
           const q=v.position,{fx,fz,rx,rz}=axes(v.yaw)
           if(abs(q.y-p.y)>1.69||length(p,q)>22)continue
           actors++
           const ux=abs(c*rx+s*rz),uz=abs(c*fx+s*fz)
           const x=q.x-p.x,z=q.z-p.z
           const d=max(abs(x*c+z*s)-.5*(t.width+v.width*ux+v.length*uz),
             abs(x*s-z*c)-.5*(t.length+v.length*ux+v.width*uz),
             abs(x*rx+z*rz)-.5*(v.width+t.width*ux+t.length*uz),
             abs(x*fx+z*fz)-.5*(v.length+t.length*ux+t.width*uz))
           if(d<gap){gap=d;worst.frame=frame;worst.other=v.kind;worst.at=q}
           if(v.kind==='bus')coach=min(coach,d)
           if(owner()!=='driving'){
             const a=g.p.x-q.x,b=g.p.z-q.z
             ped=min(ped,max(abs(a*rx+b*rz)-.5*v.width,abs(a*fx+b*fz)-.5*v.length)-.32)
           }
         }
       }
       const advance=n=>{while(n-- >0)tick()}
       const tap=k=>{qa.push(k);tick();qa.stop(k);tick()}
       advance(22+Number(delay||0));tap('Digit8');shot(1)
       const target=delivery()
       if(target&&length(g.p,target.p)>5.24){
         qa.push('KeyW')
         for(let i=0;i<216&&length(g.p,target.p)>3.85;i++){g.yaw=aim(g.p,target.p);tick()}
         qa.stop('KeyW')
       }
       tap('KeyE');advance(127);shot(2)
       const car=delivery()
       if(!car||g.plugins.states.driving.active!==id)throw Error('Cannot enter '+name+' · '+g.near()?.text)
       if(view==='seat'||view==='rain'){tap('KeyF');advance(60)}
       let progress=0,mark=0,idle=0,last=0
       for(let i=0;i<1550;i++){
         for(let j=0;j<190&&progress<total&&length(car.p,at(progress+.04))<=length(car.p,at(progress));j++)progress+=.04
         const dir=aim(car.p,at(progress+3.119))-car.yaw
         const remaining=total-progress,goal=min(progress<17||progress>39?3.5:4.824,Math.sqrt(max(0,remaining-.031)*15))
         qa.input.mx=max(-1,min(1,atan2(sin(dir),cos(dir))*3.429))
         if(car.speed<goal-.06&&remaining>.115)qa.push('KeyW');else qa.stop('KeyW')
         if(car.speed>goal+.181||remaining<.095)qa.push('Space');else qa.stop('Space')
         tick();if(i%19===0)qa.render()
         if(progress>=mark){shot(10+mark);mark+=10}
         if(remaining<.175&&abs(car.speed)<.054)break
         if(progress-last>.032)idle=0;else idle++
         if(idle>80)break
         last=progress
       }
       qa.clear();advance(41);shot(91)
       const {impacts,trafficHits,mileage}=g.plugins.states.driving
       tap('KeyE')
       for(let i=0;i<(count?41:427);i++){tick();if([4,21,41,85,157,267,390].includes(i))shot(i+100)}
       Object.assign(test,{id,progress,total,missed:total-progress,frame,actors,ped,gap,coach,worst,impacts,trafficHits,mileage,aboard:owner()==='driving'})
       if(test.aboard||!g.hero.visible||mileage<1)throw Error('Could not drive and alight '+JSON.stringify(test))
       qa.render()
       return {img:g.renderer.domElement.toDataURL('image/png').split(',')[1],populations:[],timing:[],sequence,test,at:g.p.toArray(),gl:g.renderer.getContext().getError(),ms:performance.now()-now}
     }
     if(mode==='duxton'||mode==='barrage'||mode==='punggol'){
        const q=g.sg.pinnacle,stops=q.towers,roof=name.includes('roof')
        const tap=key=>{qa.input.taps.add(key);qa.step()}
        const step=n=>{while(n-- >0)qa.step()}
        const land=(s,yaw=s.yaw)=>{
          g.arrive({...s,yaw,pitch:-.112,raw:true})
          g.save.firstPerson=false;g.city.graphics.update(true)
          step(7)
        }
        test.hops=[];test.walked=0;test.frames=0;test.climb=0
        function take(l){
           const to=stops.find(r=>Math.hypot(r.landings[0].x-g.p.x,r.landings[0].z-g.p.z)<2.43)
           const target=to?.landings.find(p=>p.level===l)
           let i=0
           for(;i<3&&!g.near()?.text?.includes('→  '+l+' 层');i++)tap('KeyR')
           const prompt=g.near()?.text
           if(i===3||!target)throw Error('Lift unavailable '+prompt+' '+JSON.stringify(g.p))
           tap('KeyE');step(157)
           test.hops.push([to.name,l,g.p.y,prompt])
           if(Math.abs(target.y-g.p.y)>.22)throw Error('Wrong floor '+JSON.stringify(test.hops))
           if(test.hops.length===1&&l>=26)stageFrame('floor-'+l)
        }
        function march(x,z,y,run=true){
          let n=0,travel=0,gap=Infinity,stuck=0
          const begin=g.p.clone()
          qa.input.keys.add('KeyW')
          if(run)qa.input.keys.add('ShiftLeft')
          while(n++<1210){
            const dx=x-g.p.x,dz=z-g.p.z,r=Math.hypot(dx,dz)
            if(r<(run?.315:.18))break
            if(r>gap-.006)stuck++;else stuck=0
            if(stuck>95)throw Error('Footway obstruction '+JSON.stringify({x,z,y,r,here:g.p,air:g.air,current:g.near()?.text,at:n,test}))
            gap=r;g.yaw=Math.atan2(dx,-dz)
            const last=g.p.clone()
            qa.step()
            travel+=last.distanceTo(g.p)
            test.climb=Math.max(test.climb,Math.abs(last.y-g.p.y))
          }
          qa.input.keys.delete('KeyW');qa.input.keys.delete('ShiftLeft')
          if(n>=1210||Math.abs(g.p.y-y)>.272)throw Error('Walking altitude '+JSON.stringify({begin,p:g.p,x,z,y,n}))
          test.walked+=travel;test.frames+=n
        }
        if(mode==='punggol'){
           const a=Math.atan2(7.875,49.25),c=Math.cos(a),s=Math.sin(a)
           const P=(u,v,y=4.241)=>({x:2467.625+c*u-s*v,z:-15141.875+s*u+c*v,y})
           const path=[P(34.14,-4.1),P(34.18,1.73),P(22.81,1.688),P(22.78,-1.392),P(11.84,-1.55),P(11.72,-3.58),P(.07,-3.86),P(0,0),P(0,18.989,3.557),P(0,49.953),P(4.314,50.462),P(6.431,47.153),P(6.736,44.223),P(7.026,33.904,1.08),P(-16.617,34.053,1.083)]
           if(name.includes('reverse'))path.reverse()
           land(path[0],Math.atan2(path[1].x-path[0].x,path[0].z-path[1].z))
           for(const {x,z,y} of path.slice(1))march(x,z,y,name.includes('run'))
           step(3)
           test.arrival=g.p.toArray();test.underwater=g.swim
        }else if(mode==='barrage'){
           const {turf,lane}=g.sg.barrage
           const P=(u,v,y)=>({x:-1274+Math.cos(.6343525971255375)*u+Math.sin(.6343525971255375)*v,z:-612-Math.sin(.6343525971255375)*u+Math.cos(.6343525971255375)*v,y})
           const path=[P(-78.7,24,2.091)]
           for(const a of turf.rows){
              const t=1.952/a.transverse
              path.push(P(a[0]+(a[2]-a[0])*t,a[1]+(a[3]-a[1])*t,a[4]))
           }
           path.push(P(11.5,34.4,2.091),P(29.611,33.7,2.091),P(29.785,53.286,2.091),P(44,56.219,2.091))
           for(const u of lane)path.push(P(u,56.219,2.065+3.65*Math.max(0,Math.min(1,(u-63)/75,(408-u)/71))))
           path.push(P(415.7,56.219,2.065))
           if(name.includes('reverse'))path.reverse()
           land(path[0],Math.atan2(path[1].x-path[0].x,path[0].z-path[1].z))
           for(const {x,z,y} of path.slice(1))march(x,z,y)
           step(6)
           test.arrival=g.p.toArray();test.underwater=g.swim
        }else if(name.includes('stair')){
           const r=q.stairs[name.includes('north')?2:name.includes('west')?1:0]
           const [x,z,u,v,d]=r
           land({x:x-u*.746,z:z-v*.746,y:2.072,yaw:Math.atan2(u,-v)})
           march(x+u*(d+1.35),z+v*(d+1.35),8.44,false)
           step(21);test.top=g.p.toArray()
           march(x-u*.93,z-v*.93,2.074,false)
        }else if(name.includes('bridge')){
           const [east,west]=q.stairs
           land({x:west[0]-west[2]*.76,z:west[1]-west[3]*.76,y:2.065,yaw:Math.atan2(west[2],-west[3])})
           for(const r of [west,east]){
              const [x,z,u,v,d]=r
              march(x+u*(d+1.32),z+v*(d+1.32),8.44,false)
              step(11)
           }
           march(-4534.9,-44.45,8.44,false)
        }else if(name.includes('lifts')){
           for(const tower of stops){
             land(tower.landings[0])
             for(const l of [50,26,3,1])take(l)
           }
        }else if(name.includes('road')){
           land({x:-4551.24,y:2.069,z:-34.11,yaw:1.21})
           for(const [x,z] of [[-4542.66,-41.573],[-4540.47,-49.247],[-4535.161,-55.362],[-4530.82,-55.934],[-4530.069,-62.229]])march(x,z,2.09,false)
           step(17);take(50)
        }else{
           const l=roof?50:26
           const reverse=name.includes('reverse')
           land(stops[reverse?0:6].landings[0])
           take(l)
           const y=g.p.y,finish=stops[reverse?6:0]
           for(const [x,z] of reverse?[...q.route]:[...q.route].reverse())march(x,z,y)
           march(finish.x,finish.z,y,false)
           step(21);take(1)
        }
        step(26);g.city.graphics.update(true)
     }
     if(mode==='crossing'||mode==='crosswalk'){
       g.save.firstPerson=false
       const samples=[]
       let target
       const steps=n=>{while(n-- >0){qa.step();if(target&&n%7===0)traceCrossing()}}
       function traceCrossing(){
         const q=target
         for(const v of traffic().vehicles){
           const {position:p}=v,{fx,fz}=axes(v.yaw)
           const d=p.x-q.x,e=p.z-q.z
           if(Math.abs(d)>41||Math.abs(e)>41)continue
           const along=d*q.uz-e*q.ux,side=d*q.ux+e*q.uz
           const c=fx*q.uz-fz*q.ux,s=fx*q.ux+fz*q.uz
           const half=(Math.abs(c)*v.length+Math.abs(s)*v.width)*.5
           if(along>31||along< -37)continue
           samples.push({time:g.t,id:v.id,kind:v.kind,way:v.wayKey,along,side,heading:c,half,speed:v.speed,
             control:v.control,obstacle:v.obstacle,stopBar:v.stopBar,committed:v.committed,wait:v.waiting,
             reverse:v.reverse,gridlock:v.gridlock})
         }
       }
       steps(3)
       test.near=g.near()?.text
       let elapsed=0
       while(!g.near()?.text.includes('按过街按钮')&&elapsed++<2040)qa.step()
       test.before=g.near()?.text
       tap('KeyE')
       const w=traffic().crossing
       if(!w)throw Error('No crossing request at '+name+' '+JSON.stringify({prompt:test.before,at:g.p.toArray()}))
       const {site,signal:q}=w
       test.curb=[site.x,site.y,site.z]
       if(name.includes('probe'))target=q
       test.delay=w.start-g.t
       test.ack=g.near()?.text
       tap('KeyE');test.off=traffic().crossing?.sound
       tap('KeyE');test.on=traffic().crossing?.sound
       if(test.off!==false||test.on!==true)throw Error('Crossing sound did not toggle '+JSON.stringify(test))
       const green=mode==='crosswalk'||name.includes('green')||name.includes('blink')||name.includes('red')
       if(green){
         steps(Math.ceil((w.start-g.t)*60)+(name.includes('blink')?681:name.includes('red')?881:63))
         test.after=g.near()?.text;test.deactivated=!traffic().crossing
         if(!test.deactivated)throw Error('Crossing request survived its green phase')
       }
       test.phase=(g.t+q.phase)%32
       if(mode==='crosswalk'){
         stageFrame('green')
         const {abs,hypot,min,max,atan2}=Math
         const start=g.t
         let last=g.p.clone(),progress=-Infinity,n=0,air=0,travel=0,h=0,sat=50,worst
         qa.input.keys.add('KeyW')
         const end=q.width+1.229
         for(;n<540;n++){
           const d=-(q.ux*(g.p.x-q.x)+q.uz*(g.p.z-q.z))*site.side
           progress=max(progress,d)
           if(d>=end)break
           const f=min(end,d+2.16)
           const tx=q.x-q.ux*site.side*f,tz=q.z-q.uz*site.side*f
           g.yaw=atan2(tx-g.p.x,g.p.z-tz);g.pitch=-.18
           qa.step()
           if(target&&n%7===0)traceCrossing()
           if(g.air)air++
           travel+=g.p.distanceTo(last);h=max(h,abs(last.y-g.p.y));last.copy(g.p)
           for(const v of traffic().vehicles){
             const {position:p}=v,{fx,fz,rx,rz}=axes(v.yaw)
             const x=g.p.x-p.x,z=g.p.z-p.z
             if(abs(g.p.y-p.y)>2.2||hypot(x,z)>22)continue
             const gap=max(abs(fx*x+fz*z)-v.length*.5,abs(rx*x+rz*z)-v.width*.5)
             if(gap<sat){sat=gap;worst=[v.id,v.kind,v.road,v.speed,p.x,p.z,g.t,v.stopBar]}
           }
         }
         qa.input.keys.delete('KeyW')
         steps(13)
         Object.assign(test,{n,pass:n<540,distance:travel,h,sat,air,progress,end,worst,seconds:g.t-start,arrival:(g.t+q.phase)%32})
         if(!test.pass||g.swim)throw Error('Could not walk across the green crossing '+JSON.stringify(test))
         if(target)test.samples=samples
       }else if(!name.includes('hud')){
         const from=green?[site.x-site.side*q.ux*3.13,site.y+1.782,site.z-site.side*q.uz*3.13]:[x,site.y+1.318,z]
         const to=[site.x,site.y+(green?2.154:1.219),site.z]
         test.camera=from
         test.cars=traffic().vehicles.filter(v=>Math.hypot(from[0]-v.position.x,from[2]-v.position.z)<8)
         trackCamera=()=>frameCamera(from,to,green?34:36,.046)
         trackCamera()
       }
     }
     if(mode==='sports'){
       const active=g.sg.courts.basketball.find(q=>q.osm===1025757591)
       const bird=g.sg.courts.badminton.find(q=>q.osm===1158746022)
       test.net=bird.net.top(0)
       test.goals=active.hoops.length
     }
     if(mode==='busstop'){
       g.save.firstPerson=false;qa.step()
       const hint=g.near()?.text
       test.hint=hint
       if(!hint?.includes('等候')&&!hint?.includes('搭乘'))throw Error('No service at '+name+' '+hint)
       tap('KeyE')
       const first=traffic()
       const id=first.waiting?.coach??first.passenger?.id
       if(id==null)throw Error('Unavailable '+name)
       const coach=()=>traffic().vehicles.find(v=>v.id===id)
       test.arrival=0
       const target=name.includes('approach')?19:name.includes('inbound')?55:0
       for(let i=0;i<6640&&traffic().waiting&&!traffic().waiting.ready;i++){
          qa.step();test.arrival++
          if(coach()&&distance(coach().position,g.p)<target)break
       }
       const arrived=coach()
       if(!arrived)throw Error('Bus left before capture '+name)
       test.status=g.near()?.text
       test.actual=[...Object.values(arrived.position),arrived.speed]
       test.service=arrived.service
       test.road=arrived.road
       if(name.includes('ride')||name.includes('ring')||name.includes('next')){
          if(!traffic().passenger)tap('KeyE')
          if(traffic().passenger?.kind!=='bus')throw Error('Did not board '+JSON.stringify(test))
          const nextStop=traffic().passenger.nextStop
          if(name.includes('ring')||name.includes('next')){
             tap('KeyF')
             if(!traffic().passenger.ring)throw Error('Bus did not register the stop request')
          }
          test.ring=traffic().passenger.ring
          for(let i=0;i<(name.includes('next')?16400:211)&&traffic().passenger;i++)qa.step()
          test.alighted=coach()?.stop
          test.passenger=!!traffic().passenger
          test.wait=coach()?.waiting
          if(name.includes('next')&&(test.passenger||test.alighted!==nextStop||!g.hero.visible))
             throw Error('Bus did not restore the rider at '+nextStop+' '+JSON.stringify(test))
       }else if(first.waiting){
          g.yaw=a+(target?1.12:-.676);g.pitch=name.includes('hud')?.224:.067
          qa.step()
       }
     }
     if(mode==='perch'){
       g.save.firstPerson=false
       const tap=key=>{qa.input.taps.add(key);qa.step()}
       const steps=n=>{for(let i=0;i<n;i++)qa.step()}
       steps(4)
       test.hint=g.near()?.text
       if(!test.hint?.includes('坐下看风景'))throw Error('Seat out of reach '+JSON.stringify([name,test.hint,g.p.toArray()]))
       tap('KeyE');steps(74)
       test.seat=g.plugins.states.overlook
       if(!test.seat.seated||owner()!=='overlook'||g.hero.visible)throw Error('Not seated')
       test.eye=[g.yaw,g.pitch,...g.camera.position.toArray()]
       test.prompt=g.near()?.text
       for(let k=0;k<(Number(name.split('_')[1])||0);k++){
         const last=g.yaw
         tap('Space');steps(79)
         if(Math.abs(last-g.yaw)<.786)throw Error('Space did not shift '+JSON.stringify([name,last,g.yaw]))
       }
       test.afterTurn=[g.yaw,g.pitch]
     }
     if(mode==='ridgeway'){
       const H=g.sg.henderson
       const route=name.split('_')[1],rev=name.endsWith('_reverse')
       const axis=[],push=p=>{for(let i=0;i<p.length;i+=2)axis.push({x:p[i],z:p[i+1]})}
       if(route==='across'){
         push(H.bridge.civicWalk)
         push(H.paths.find(f=>f.civic==='Plaza'&&f.pts[0]===-7307.375).pts.slice(2))
       }else if(route==='stairs'){
         const A=H.approach.find(f=>f.id==='Henderson Steps')
         for(let u=.38;u<A.end;u+=.82)axis.push(A.point(u))
       }else if(route==='faber'){
         const A=H.approach.find(f=>f.id==='Faber')
         for(let u=.38;u<A.end;u+=.82)axis.push(A.point(u))
       }else if(route==='hill'){
         const A=H.approach.find(f=>f.id==='Hill link')
         for(let u=.38;u<A.end;u+=.53)axis.push(A.point(u))
       }
       if(rev)axis.reverse()
       const start=axis[0]
       g.arrive({x:start.x,z:start.z,y:g.sg.surface(start.x,start.z),raw:true,yaw:0})
       g.save.firstPerson=false;g.pitch=-.13
       g.city.graphics.update(true);qa.step()
       qa.input.keys.add('KeyW');qa.input.keys.add('ShiftLeft')
       let i=1,j=0,k=0,maxLift=0,maxDrop=0,maxGround=0
       const errors=[]
       for(;i<axis.length&&k<5000;k++){
         const t=axis[i],p=g.p,dy=p.y
         const d=Math.hypot(t.x-p.x,t.z-p.z)
         g.yaw=Math.atan2(t.x-p.x,p.z-t.z)
         if(d<.523){i++;j=k;continue}
         qa.step()
         maxLift=Math.max(maxLift,p.y-dy);maxDrop=Math.max(maxDrop,dy-p.y)
         maxGround=Math.max(maxGround,p.y-g.sg.surface(p.x,p.z,p.y+.57))
         if(k-j>188||Math.abs(p.y-dy)>2){errors.push({d,i,k,t,at:p.toArray(),ground:g.sg.surface(p.x,p.z)});break}
       }
       Object.assign(test,{maxLift,maxDrop,maxGround,i,size:axis.length,k,errors})
       qa.clear()
       if(i!==axis.length||errors.length)throw Error('Could not walk the ridge route '+JSON.stringify(test))
     }
     if(mode==='counter'){
       g.save.firstPerson=false;g.pitch=-.092
       qa.step()
       const initial=g.save.coins,hp=g.hp
       test.prompt=g.near()?.text
       if(!test.prompt?.includes('推荐菜'))throw Error('Missing counter '+name+' '+test.prompt)
       qa.input.taps.add('KeyE');qa.step()
       test.chair=g.near()?.text
       if(!test.chair?.includes('空位'))throw Error('Missing chair guidance '+test.chair)
       qa.input.taps.add('KeyE');qa.step()
       if(g.save.coins!==initial||g.hp!==hp||owner())throw Error('Unwanted purchase')
     }
     if(mode==='diner'){
       const tap=(key='KeyE')=>{qa.input.taps.add(key);qa.step()}
       const step=n=>{for(let j=0;j<n;j++)qa.step()}
       const tables=g.sg.riverMarket.tables
       const [side,ticket,offset,dish]=name.split('_')
       const check=(message,ok)=>{if(!ok)throw Error(message+' '+JSON.stringify(test))}
       const live=()=>g.plugins.states.dining
       const q=tables.filter(t=>t.type===(side==='clarke'?1:0)&&!t.busy).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0]
       const ux=Math.cos(q.yaw),uz=Math.sin(q.yaw)
       let xx=q.x-uz*1.062+ux*.69,zz=q.z+ux*1.062+uz*.69
       for(const d of [-1,1])for(const u of [1,-1]){
          const px=q.x+uz*1.058*d+ux*.664*u,pz=q.z-ux*1.058*d+uz*.664*u
          if(g.sg.push({x:px,z:pz},q.y,.391,1.68,.25)||g.sg.surface(px,pz)<1.8)continue
          xx=px;zz=pz
       }
       g.save.firstPerson=false;qa.go(xx,g.sg.surface(xx,zz),zz,q.yaw,-.12);step(2)
       g.save.coins=ticket==='poor'?2:80;g.hp=ticket==='full'?g.maxHp:30;g.safe=0
       test.before=g.near()?.text
       const before=g.p.clone(),coins=g.save.coins
       check('No available seat',test.before?.includes('入座'))
       tap();step(16)
       check('Seating failed',live().phase==='menu'&&owner()==='dining')
       test.menu=g.near()?.text;test.at=g.p.toArray()
       check('Seat reserved twice',!g.sg.visitors.some(w=>w.table===g.sg.riverMarket.hiddenFurnishing)&&!!g.sg.riverMarket.hiddenFurnishing)
       if(ticket==='swap'){tap('Space');step(4);check('No change of seat',g.p.distanceTo(before)>.63)}
       if(['full','chicken','poor','exit','cancel','crab','laksa','taste','serving','finished','repeat','moved','error','double','click'].includes(ticket)){
          if(ticket==='laksa'||dish==='laksa')tap('KeyD')
          if(ticket==='crab'||dish==='crab')tap('KeyA')
          tap(ticket==='click'?'Mouse0':'KeyJ');step(10)
          if(ticket==='double')tap('KeyJ')
          if(ticket==='error')g.save.coins=1
          const balanceBeforeSettlement=ticket==='error'?1:coins
          if(ticket==='moved')g.arrive({x:-4071,z:-1687,yaw:.19,raw:true})
          if(ticket==='cancel')tap()
          step(ticket==='serving'?7:129)
          test.phase=live()?.phase;test.meal=live()?.index;test.hp=g.hp;test.cost=balanceBeforeSettlement-g.save.coins
          if(ticket==='cancel')check('Cancelled order charged',!live().seated&&test.cost===0&&g.p.distanceTo(before)<.1)
          else if(ticket==='moved')check('Seat persisted on teleport',!live().seated&&test.cost===0&&!owner()&&!g.sg.riverMarket.hiddenFurnishing)
          else if(ticket==='error')check('Insufficient balance at settlement',live()?.phase==='menu'&&g.save.coins===1&&g.hp===30)
          else if(ticket==='poor')check('Unaffordable order passed',live()?.phase==='menu'&&test.cost===0)
          else if(ticket!=='serving'){
             check('Wrong price or wrong dish',live()?.phase==='served'&&test.cost===[6,8,16][test.meal])
             check('Unexpected HP',test.hp===(ticket==='full'?g.maxHp:Math.min(g.maxHp,30+[24,32,64][test.meal])))
             if(ticket==='taste'||ticket==='finished'||ticket==='repeat'){
               tap('KeyJ');step(ticket==='taste'?+(offset||14):219)
               if(ticket==='repeat'){tap('KeyD');step(6);tap('KeyJ');step(130);check('Second order failed',coins-g.save.coins===14)}
             }
          }
       }
       if(ticket==='exit'){
         tap();step(6)
         test.exit={pos:g.p.toArray(),hero:g.hero.visible,seat:owner()}
         check('Not restored after eating',!owner()&&!g.sg.riverMarket.hiddenFurnishing&&g.hero.visible&&g.p.distanceTo(before)<.17)
       }
     }
     if(mode==='rail'){
       const [code,type='site',param]=name.split('_'),q=g.sg.rail.codes.get(code)
       if(!q)throw Error('No station '+code)
       const ride=()=>g.plugins.states.rail
       const e=q.entrance
       const point=(x,y,z)=>[q.x+q.rx*x+q.fx*z,q.y+y,q.z+q.rz*x+q.fz*z]
       g.arrive({...e,pitch:-.046,raw:true})
       for(let j=0;j<60&&owner()!=='rail'&&!g.near()?.text?.includes('进站');j++)qa.step()
       test.before=g.near()?.text
       const exterior=['street','drone','side','end','face','gate','stairs','walk']
       if(exterior.includes(type)){
         if(type==='walk'){
           g.yaw=q.yaw;g.pitch=.17;qa.input.keys.add('KeyW');qa.input.keys.add('ShiftLeft')
         }else{
           const from=type==='street'?point(-24,-8.12,45):type==='drone'?point(-93,39,99):
             type==='end'?point(-3.16,1.52,79):type==='face'?point(-q.w+3.68,1.469,74.293):
             type==='gate'?[e.x-Math.sin(e.yaw)*6,e.y+1.51,e.z+Math.cos(e.yaw)*6]:
             type==='stairs'?point(q.stairX,-q.stair.height+1.55,-30.6):point(-28,6.55,113)
           const target=type==='gate'?[e.x,e.y+2.172,e.z]:type==='face'?point(-q.w,1.21,69):
             type==='stairs'?point(q.stairX,1,0):point(0,0,type==='end'?43:0)
           trackCamera=()=>frameCamera(from,target,type==='face'?42:58,.057)
           trackCamera()
           g.city.people.redraw()
         }
       }else{
         if(owner()!=='rail')tap('KeyE')
         advance(15)
         if(owner()!=='rail'||!ride())throw Error('Cannot enter '+code+' '+JSON.stringify(test)+' '+g.near()?.text)
         test.join=g.near()?.text
         if(['platform','site','screen','wait'].includes(type)){
           if(type!=='wait')advance(392)
           if(type==='platform'){g.yaw=q.yaw+.113;g.pitch=-.025}
           if(type==='screen'){g.yaw=q.yaw-1.541;g.pitch=.024}
           if(type==='site'){g.yaw=q.yaw-.324;g.pitch=.034}
           qa.step()
         }else{
           if(type==='tunnel'){
             const tunnelMetres=dir=>{
               const next=q.route.stations[q.index+dir]
               if(!next)return 0
               const lo=Math.min(q.d,next.d),hi=Math.max(q.d,next.d)
               return q.route.tunnels.reduce((sum,[a,b])=>sum+Math.max(0,Math.min(b,hi)-Math.max(a,lo)),0)
             }
             const direction=ride().dir
             if(tunnelMetres(-direction)>tunnelMetres(direction)){
               tap('KeyV')
               if(ride().dir===direction)throw Error('Could not select tunnel direction at '+code)
             }
             test.tunnelService=g.near()?.text
           }
           tap('KeyE')
           for(let j=0;j<820&&ride()?.phase!=='aboard';j++)qa.step()
           const v=ride()
           test.phase=v?.phase;test.train=v?.trainId;test.car=v?.car
           if(v?.phase!=='aboard')throw Error('Cannot board '+name+' '+JSON.stringify(test)+' '+g.near()?.text)
           if(type==='doors')advance(143)
           else{
             for(let j=0;j<1080&&(ride()?.docked||ride()?.speed<1);j++)qa.step()
             if(ride()?.docked||ride()?.speed<1)throw Error('Train did not depart '+name)
             const delay=Number(param??(type==='tunnel'?24:1))
             advance(Math.round(delay*60))
             const {yaw,nextStation}=ride()
             const look=(angle,pitch)=>{g.yaw=yaw+angle;g.pitch=pitch}
             if(type==='interior')look(.04,-.08)
             if(type==='reverse')look(Math.PI+.143,-.047)
             if(type==='window'||type==='tunnel')look(-1.452,-.074)
             if(type==='tunnel'){
               test.belowGrade=g.sg.land(g.p.x,g.p.z)-g.p.y
               if(test.belowGrade<3)throw Error('Train is above the tunnel at '+name+' '+JSON.stringify(test))
             }
             if(type==='through'){
               look(0,-.049)
               qa.input.keys.add('KeyW');qa.input.keys.add('ShiftLeft')
             }
             if(type==='whole'){
               look(-.295,-.078)
               for(let j=0;j<10442&&(!ride()?.docked||ride().station===code);j++)qa.step()
               test.arrived=ride()?.station
               stageFrame('next-platform')
               if(!ride()?.docked||test.arrived!==nextStation)throw Error('Train did not reach '+nextStation+' '+JSON.stringify(test))
               tap('KeyE');advance(31)
               if(ride()?.phase!=='platform')throw Error('Train did not let rider alight at '+nextStation)
               tap('Space')
               test.exit=!owner()&&g.hero.visible
               if(!test.exit||g.plugins.records.rail.lastStation!==nextStation)throw Error('Station exit or saved ride missing')
             }
             if(type==='seat'){tap('Space');look(1.23,-.04)}
             if(type==='alight'){advance(27);tap('KeyE');advance(37)}
           }
           qa.step();test.speed=ride()?.speed;test.last=g.near()?.text;test.at=g.p.toArray()
         }
       }
     }

     if(mode==='ferry'){
       const transit=()=>g.plugins.states.transit
       test.before=g.near()?.text;tap('KeyE')
       for(let i=0;i<620&&transit().phase==='waiting';i++)qa.step()
       const aboard=transit()
       if(aboard.phase!=='aboard'||owner()!=='transit')throw Error('Boarding failed '+name+' '+JSON.stringify({before:test.before,aboard,prompt:g.near()?.text}))
       test.board=aboard.kind
       advance(270)
       const moving=transit()
       test.destination=moving.destination;test.velocity=moving.speed
       test.status=g.plugins.current.status()
       test.priorCrossings=g.plugins.records.transit.total
       if(!test.destination||test.velocity<=0)throw Error('Ferry did not leave '+name+' '+JSON.stringify(test))
     }
     if(mode==='boat'){
       const [kind,type]=name.split('_')
       const vessels=()=>g.plugins.states.transit.vessels
       const list=vessels().filter(v=>v.kind===kind).sort((a,b)=>distance(a.position,g.p)-distance(b.position,g.p))
       const v=type==='moving'?list.find(v=>v.speed>3):list[0]
       if(!v)throw Error('Missing '+kind+' vessel near '+g.p.toArray())
       const d=Math.max(v.length,3.15)
       trackCamera=()=>{
         const live=vessels().find(row=>row.id===v.id)
         if(!live)throw Error('Vessel left the capture area '+v.id)
         const from=pose(live,type==='side'?-.98*d:-.786*d,(type==='side'?0:type==='aft'?-.962:.82)*d,live.height*.844)
         frameCamera(from,pose(live,0,0,live.height*.326),kind==='buoy'?57:41,.037)
       }
       trackCamera()
       test.vessel=v.id;test.speed=v.speed;test.where=Object.values(v.position)
     }
     if(mode==='coach'||mode==='fleet'){
       const tokens=name.split('_')
       const kind=mode==='fleet'?tokens[0].replace(/^(night|dusk)/,''):undefined
       const subject=mode==='coach'?tokens[1]:tokens[1]&&!['side','rear','reverse','brake'].includes(tokens[1])?tokens[1]:null
       const angle=mode==='coach'?tokens[2]??'front':name.endsWith('_side')?'side':/rear|reverse/.test(name)?'rear':'front'
       const vehicles=traffic().vehicles
       const options=vehicles.filter(v=>kind?v.kind===kind:v.kind==='bus').sort((a,b)=>distance(a.position,g.p)-distance(b.position,g.p))
       const sample=options.find(v=>v.road==='Orchard Road')??options[0]??vehicles[0]
       if(!sample)throw Error('No vehicle pose near '+g.p.toArray())
       const id=(subject??sample.model).replace(/^taxi(?=.)/,'')
       const modelKind=kind??(subject?.startsWith('taxi')?'taxi':undefined)
       const reversing=name.includes('reverse')
       const doors=angle.startsWith('door')
       artFixture=await streetFleetPreview.mount(g,sample,{
         id,kind:modelKind,doors:doors?1:0,brake:mode==='coach'||name.includes('brake')||reversing,reverse:reversing
       })
       const m=artFixture.model
       const {length,width,height}=m
       test.model=m.id;test.kind=modelKind??m.kind;test.route=sample.service;test.road=sample.road
       test.p=Object.values(sample.position);test.pitch=sample.pitch;test.roll=sample.roll;test.yaw=sample.yaw
       const side=angle==='side',rear=angle==='rear',close=angle==='frontlit',over=angle==='over'
       const doorAt=doors?-(m.doors?.[angle==='door2'?1:0]??0):0
       const d=mode==='coach'?length*1.12:Math.max(width*2,length*.95)
       const from=pose(sample,doors?-3.291:close?-2.469:side?-d*.81:over?d*.614:-d*.538,
         close?length*.5+3.16:doors?doorAt-.664:(side?.046:rear?-1:.9)*d*.816,
         over?height*2.074:doors?1.504:close?1.081:height*.711)
       const to=pose(sample,0,close?length*.46:doors?doorAt+.311:0,doors?.931:height*.476)
       trackCamera=()=>{
         frameCamera(from,to,side?44:close?43:41,.044)
         Object.assign(test,artFixture.draw(from))
       }
       trackCamera()
       test.maxAttrs=g.renderer.capabilities.maxAttributes
       if(test.attributes>test.maxAttrs)throw Error('Fleet draw exceeds WebGL attribute budget')
       if(reversing&&(!(test.drive>1.09)||!(test.reverseVertices>0)))throw Error('Reversing light failed '+JSON.stringify(test))
     }
     if(mode==='hail'||mode==='inside'){
       const [label,subject]=name.split('_'),kind=label.replace(/^(night|dusk)/,'')
       const exact=subject&&!['upper','driver','window'].includes(subject)?subject:null
       const options=traffic().vehicles.filter(v=>v.kind===kind&&v.wayType!==16&&(!exact||v.model===exact))
       options.sort((a,b)=>distance(a.position,g.p)-distance(b.position,g.p))
       const v=options.find(v=>v.road==='Orchard Road')??options[0]
       if(!v)throw Error('Missing live '+kind+(exact?' '+exact:'')+' near '+g.p.toArray())
       const [x,y,z]=pose(v,-v.width*.5-1.29,v.speed<.3?1:14,0)
       // Set up at the kerb without resetting the already visible coach.
       g.place({x,y:g.sg.surface(x,z,y+.6),z,yaw:v.yaw+2.91,pitch:-.097})
       if(kind==='taxi')g.waypoint={x:-5615,z:-3335,name:'Orchard Road'}
       test.before=g.near()?.text;test.speed=v.speed;test.subject=v.id
       if(!/招手|搭乘|等候/.test(test.before))throw Error('Missing boarding offer '+JSON.stringify(test))
       tap('KeyE')
       for(let i=0;i<1800&&!traffic().passenger;i++){
         qa.step()
         const message=g.near()?.text
         if(message?.includes('搭乘')){
           test.took=i;test.interim=message
           tap('KeyE')
         }
       }
       const aboard=traffic().passenger
       test.board=aboard?.id;test.passenger=owner();test.boardKind=aboard?.kind
       if(aboard?.kind!==kind||exact&&aboard.model!==exact)throw Error('Wrong boarded vehicle '+JSON.stringify(test)+' · '+g.near()?.text)
       advance(168)
       if(name.includes('upper')){
         tap('Space')
         if(!traffic().passenger?.upper)throw Error('No upper deck on '+aboard.model)
       }
       g.yaw=traffic().passenger.yaw+(name.includes('driver')?1.017:.21);g.pitch=name.includes('driver')?-.201:-.129
       qa.step()
       const rider=traffic().passenger
       test.upper=rider.upper;test.cabin=rider.model;test.speedInside=rider.speed
       test.position=g.p.toArray();test.road=rider.road;test.kind=kind
     }
     if(mode==='budget'){
       const draw={},shadow={},restore=[]
       for(const [table,hook] of [[draw,'onBeforeRender'],[shadow,'onBeforeShadow']]){
         g.scene.traverse(o=>{
           if(!o.isMesh&&!o.isPoints)return
           const scope=o.name||o.parent?.name||o.material?.name||'unnamed'
           const fn=o[hook]
           o[hook]=function(...args){
             const b=table[scope]??={draws:0,tri:0}
             b.draws++;b.tri+=(o.count??1)*(o.geometry.index?.count||o.geometry.attributes.position?.count||0)/3
             return fn?.apply(this,args)
           }
           restore.push(()=>{o[hook]=fn})
         })
       }
       qa.render()
       for(const f of restore)f()
       for(const [name,t] of Object.entries({draw,shadow})){
         const a=Object.entries(t)
         test[name+'ByTriangle']=a.sort((a,b)=>b[1].tri-a[1].tri).slice(0,18)
         test[name+'ByCall']=a.sort((a,b)=>b[1].draws-a[1].draws).slice(0,10)
       }
     }else qa.render()
     const c=document.createElement('canvas'),src=g.renderer.domElement
     c.width=src.width;c.height=src.height
     const context=c.getContext('2d')
     context.drawImage(src,0,0)
     if(capture)context.drawImage(document.getElementById('hud'),0,0,c.width,c.height)
     const img=c.toDataURL('image/png').split(',')[1]
     const timing=[],sequence=[],populations=[]
     if(mode==='trees')test.grove=[]
     for(const o of g.scene.children)if(o.name.startsWith('Singapore • ')&&o.isInstancedMesh&&o.visible){
       if(test.grove){
         const A=o.instanceMatrix.array
         for(let i=0;i<o.count;i++){
           const k=i*16,u=A[k+12],v=A[k+13],w=A[k+14]
           if((u-x)**2+(w-z)**2>15**2)continue
           test.grove.push([o.name.slice(12),u,v,w,A[k+5],Math.atan2(A[k+8],A[k])])
         }
       }
       populations.push([o.name.split(' • ').slice(1).join(' '),o.count,o.count*(o.geometry.index?.count||o.geometry.attributes.position.count)/3])
     }
     if(count){
       const thumbnail=document.createElement('canvas'),small=thumbnail.getContext('2d',{willReadFrequently:true})
       thumbnail.width=384;thumbnail.height=216
       const gl=g.renderer.getContext(),probe=new Uint8Array(4)
       let prev,prev2
       if(mode==='cycle'||mode==='moto')tap(mode==='cycle'?'Digit7':'Digit6')
       if(mode==='ride'||mode==='cycle'||mode==='moto'){
         tap('KeyE')
         if(!['cycling','driving'].includes(owner()))throw Error('No active ride at '+name+' '+g.near()?.text)
       }
       if(mode==='ride'||mode==='walk'||mode==='cycle'||mode==='moto'){
         qa.input.keys.add('KeyW')
         qa.input.keys.add('ShiftLeft')
       }
       const serial=new Set([0,1,2,3,Math.floor(count*.25),Math.floor(count*.5)-1,Math.floor(count*.5),count-2,count-1])
       for(let frame=0;frame<count;frame++){
         const start=performance.now()
         if(mode==='sweep')g.yaw=a+frame*.0041
         qa.step()
         trackCamera?.()
         const sim=performance.now()
         qa.render()
         const gpu=performance.now()
         gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,probe)
         const waited=performance.now()
         small.drawImage(src,0,0,384,216)
         const cur=small.getImageData(0,0,384,216).data
         let sum=0,pulse=0,edge=0
         if(prev)for(let i=1;i<cur.length;i+=4){
           const d=Math.abs(cur[i]-prev[i])
           sum+=d
           if(d>44)edge++
           if(prev2&&d>36&&Math.abs(cur[i]-prev2[i])<9&&Math.abs(prev[i]-prev2[i])>36)pulse++
         }
         const size=cur.length/4
         timing.push({frame,sim:sim-start,submit:gpu-sim,stall:waited-gpu,total:waited-start,
           mean:sum/size,sharp:edge/size,pulse:pulse/size,draws:g.renderer.info.render.calls,tris:g.renderer.info.render.triangles,
           player:g.p.toArray(),cameraY:g.camera.position.y,ride:g.plugins.current?.body?.kind??'walk',visible:g.sg.streetTrees?.length||0})
         if(serial.has(frame)){
           context.drawImage(src,0,0)
           sequence.push({frame,jpg:c.toDataURL('image/jpeg',.936).split(',')[1]})
         }
         prev2=prev;prev=cur
       }
       qa.clear()
     }
     if(owner()==='rail'){
       const {phase,station}=g.plugins.states.rail
       test.after={phase,station,interaction:g.near()?.text,at:g.p.toArray()}
     }else if(owner()){
       qa.input.taps.add('KeyE')
       for(let i=0;i<480;i++){
         qa.step()
         if(!owner()){test.exit=i;break}
       }
       test.after={aboard:!!owner(),hero:g.hero.visible,at:g.p.toArray(),camera:g.camera.fov}
       if(mode==='ferry'){
         const record=g.plugins.records.transit
         if(test.after.aboard||!test.after.hero||record.to!==test.destination||record.total!==(test.priorCrossings??0)+1)
           throw Error('Ferry did not restore and record '+test.destination+' '+JSON.stringify({after:test.after,record}))
         test.record=record
       }
       qa.render()
     }
     artFixture?.dispose()
     return {img,populations,timing,sequence,staged,test,at:g.p.toArray(),calls:g.renderer.info.render.calls,tri:g.renderer.info.render.triangles,gl:g.renderer.getContext().getError(),ms:performance.now()-now}
   },{s:params.length?params.map(Number):spot??defaults[mode]??sites.orchardroad,capture:(name==='spawn'||name.includes('hud'))&&!count,mode,count,name})
   const {img,populations,timing,sequence,staged=[],...meta}=data
   for(const {frame,jpg} of sequence)write(dir+name+String(frame).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
   if(timing.length){
     const settled=timing.length>3?timing.slice(3):timing
     const series={}
     for(const k of ['sim','submit','stall','total','mean','sharp','pulse','draws','tris']){
       const xs=settled.map(t=>t[k]).sort((a,b)=>a-b)
       series[k]=[.5,.95,1].map(q=>+xs[Math.min(xs.length-1,Math.floor(xs.length*q))].toFixed(4))
     }
     console.log(name,mode,JSON.stringify(series))
   }
   for(const {label,img} of staged)write(dir+name+'-'+label+'.png',Buffer.from(img,'base64'))
   write(dir+name+'-detail.json',JSON.stringify({populations,timing},null,2))
   if(meta.test?.samples){write(dir+name+'-probe.json',JSON.stringify(meta.test.samples));delete meta.test.samples}
   write(dir+name+'.png',Buffer.from(img,'base64'));results.push({name,...meta})
   console.log(name,JSON.stringify(mode==='trees'?{...meta,test:meta.test.grove.length}:meta))
 }
 write(dir+'metrics.json',JSON.stringify({errors,results},null,2))
 if(errors.length||results.some(result=>result.gl!==0))process.exitCode=1
}catch(error){
 await p.evaluate(()=>window.qa?.render()).catch(()=>{})
 await p.screenshot({path:dir+'failure.png',timeout:5000}).catch(()=>{})
 write(dir+'failure.json',JSON.stringify({mode,args,errors,error:error.message},null,2))
 throw error
}finally{await browser.close()}
