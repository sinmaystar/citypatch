import {gameURL} from './game-url.mjs'
// Find a real surface lot using map search, walk to a car, take it,
// clear the bay, look back, return, leave it and board it again.
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [tag='take',width='1200',refs='B19,B44,Singapore Expo 停车场']=process.argv.slice(2)
const root='test/output/sg-parking/'+tag+'/'
mkdirSync(root,{recursive:true})
const errors=[],samples=[]
const b=await launch()
try{
 const p=await b.newPage({viewport:{width:+width,height:Math.round(+width*9/16)}})
 p.on('console',e=>{if(e.type()==='error'&&!/favicon/i.test(e.text()))errors.push(e.text().slice(0,430))})
 p.on('pageerror',e=>errors.push(e.stack?.slice(0,610)||e.message))
 await p.goto(gameURL(),{timeout:90000})
 await p.waitForSelector('#city:enabled',{timeout:90000})
 await p.evaluate(()=>qa.manual());await p.click('#city')
 for(const ref of refs.split(',')){
   const id=ref.split(' ')[0]
   await p.keyboard.press('m');await p.fill('#streetQuery',ref)
   await p.click('.browse button:first-child')
   await p.screenshot({path:root+id+'-map.jpg',quality:91})
   await p.click('#travel')
   const {frames,s}=await p.evaluate(ref=>{
      const {g,hud}=qa
      const layer=g.scene.getObjectByName('plugin/driving')
      const cars=()=>g.vehicles.filter(body=>body.kind==='car'&&/^\d+:\d+$/.test(body.id))
      const driving=()=>g.plugins.states.driving
      qa.clear();g.sg.weather.set({mode:'clear',hour:ref==='B44'?20.6:15.5,rate:0})
      qa.advance(63)
      const s={ref,lot:g.zone,x:g.p.x,z:g.p.z,visible:layer.children.filter(node=>node.name.endsWith(' / parked')).reduce((n,node)=>n+node.count,0),physical:cars().length,
        places:g.sg.parking.count,lots:g.sg.parking.lots.length,context:g.audio.ctx?.state},frames=[]
      const tap=k=>{qa.push(k);qa.step();qa.stop(k);qa.step()}
      const snap=name=>{
        qa.render()
        const scene=g.renderer.domElement,c=document.createElement('canvas')
        c.width=scene.width;c.height=scene.height
        const ctx=c.getContext('2d')
        ctx.drawImage(scene,0,0);ctx.drawImage(hud.canvas,0,0,c.width,c.height)
        frames.push([name,c.toDataURL('image/jpeg',.932).split(',')[1]])
      }
      snap('gate')
      const start=g.p.clone()
      // Find a free approach from the pedestrian gate by walking in the
      // collision world. No movement corrections in the measured drive.
      const leg=(p,to)=>{
        const pass=p.clone(),x=to.x-pass.x,z=to.z-pass.z,n=Math.ceil(Math.hypot(x,z)/.233)
        for(let i=0;i<n;i++){
          g.space.move(pass,x/n,z/n,.397,1.84,.44)
          pass.y=g.space.ground(pass.x,pass.z,pass.y+.5)
        }
        return pass.distanceTo(to)<.41
      }
      const bays=new Map(g.sg.parking.near(start.x,start.z,22,false).map(bay=>[bay.lot.osm+':'+bay.id,bay]))
      let choice
      for(const car of cars()){
        if(car.p.distanceTo(start)>22)continue
        const bay=bays.get(car.id),p=car.p
        if(!bay||Math.cos(car.yaw-bay.yaw)<0)continue
        const a=car.yaw
        const t=p.clone();t.x+=Math.sin(a)*2.968;t.z-=Math.cos(a)*2.968
        if(!leg(start,t))continue
        choice={car,bay,t};break
      }
      if(!choice){s.error='No accessible car';return {frames,s}}
      const {car,t,bay}=choice
      s.car=car.spec.id;s.index=bay.id;s.bay=bay.lot.name
      const d=()=>Math.hypot(t.x-g.p.x,t.z-g.p.z)
      qa.push('KeyW')
      for(let j=0;j<410&&d()>.17;j++){
        g.yaw=Math.atan2(t.x-g.p.x,g.p.z-t.z);g.lastLook=g.t
        qa.input.mz=d()<1.8?-.64:0
        qa.step()
      }
      qa.clear();qa.advance(12);s.walk=d();s.near=g.near()?.text
      g.yaw=Math.atan2(car.p.x-g.p.x,g.p.z-car.p.z);g.lastLook=g.t;qa.advance(16)
      snap('offer')
      tap('KeyE')
      const v=g.vehicles.find(body=>body.id?.startsWith('borrowed-')&&body.p.distanceTo(car.p)<.01)
      if(!v||!driving().active){s.error='No driver';return {frames,s}}
      s.actual=driving().active;s.same=v.p.distanceTo(car.p)<.01;s.proximity=cars().includes(car)
      qa.advance(146)
      snap('wheel');tap('KeyF');qa.advance(10)
      qa.push('KeyJ');qa.advance(8);s.horn=g.plugins.current.roadSound().horn;qa.stop('KeyJ')
      qa.push('KeyW')
      for(let j=0;j<170;j++){
        if(v.p.distanceTo(car.p)>3.239||driving().impacts>0||driving().trafficHits>0)break
        qa.step()
      }
      qa.clear();qa.push('Space');qa.advance(43);qa.clear()
      s.out=v.p.distanceTo(car.p);s.struck=driving().impacts+driving().trafficHits
      snap('out')
      qa.push('KeyK');qa.advance(7);s.rear=g.plugins.current.status().includes('后视');s.view=driving().view;s.gaze=g.camera.getWorldDirection(start).dot(start.clone().set(Math.sin(v.yaw),0,-Math.cos(v.yaw)));snap('aft')
      qa.clear()
      for(let i=0;i<250;i++){
         const diff=v.p.distanceTo(car.p)
         const target=Math.min(2.84,Math.sqrt(Math.max(0,diff-.024)*22))
         if(diff<.22&&Math.abs(v.speed)<.15)break
         if(diff>.061&&-v.speed<target-.1)qa.push('KeyS')
         else qa.stop('KeyS')
         if(diff<.061||-v.speed>target+.16)qa.push('Space')
         else qa.stop('Space')
         qa.step();if(i===60)snap('backing')
      }
      qa.clear();qa.advance(70);snap('in')
      s.return=v.p.distanceTo(car.p);s.coins=g.save.coins
      s.score=g.plugins.records.driving.bays[car.id]
      const dx=v.p.x-bay.x,dz=v.p.z-bay.z,angle=v.yaw-bay.yaw
      const along=dx*Math.sin(bay.yaw)-dz*Math.cos(bay.yaw)
      const side=dx*Math.cos(bay.yaw)+dz*Math.sin(bay.yaw)
      const legroom=(bay.length-v.spec.length*Math.abs(Math.cos(angle))-v.spec.width*Math.abs(Math.sin(angle)))/2
      const sideRoom=(bay.width-v.spec.width*Math.abs(Math.cos(angle))-v.spec.length*Math.abs(Math.sin(angle)))/2
      s.fit=Math.abs(along)<=legroom+.067&&Math.abs(side)<=sideRoom+.018
      s.stopped=Math.abs(driving().speed)<.118&&s.score>0
      tap('KeyE');qa.advance(70);snap('leave')
      s.left=g.plugins.id!=='driving';s.foot=g.p.distanceTo(v.p)
      tap('KeyE');qa.advance(10)
      s.again=g.plugins.id==='driving'&&g.plugins.current.body.position.distanceTo(v.p)<.01;s.gl=g.renderer.getContext().getError()
      return {frames,s}
   },ref)
   for(const [name,jpg] of frames)writeFileSync(root+id+'-'+name+'.jpg',Buffer.from(jpg,'base64'))
   console.log(JSON.stringify(s));samples.push(s)
 }
 assert.deepEqual(errors,[])
 for(const s of samples){
   assert(!s.error,s.ref+' '+s.error)
   assert(s.actual===s.car&&s.same&&!s.proximity&&s.horn&&s.rear&&s.gaze<-.61)
   assert(s.out>3.6&&s.return<.23&&!s.struck&&s.score>=78&&s.fit&&s.stopped)
   assert(s.left&&s.again&&!s.gl&&s.context==='running')
 }
}finally{
 writeFileSync(root+'result.json',JSON.stringify({samples,errors},null,2))
 if(errors.length)console.error(errors.slice(0,3))
 await b.close()
}
