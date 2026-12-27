// Exercise the first submitted frame after a map change. No advance() or
// step() call is allowed until the camera has been tested with its new FOV.
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export async function instantPeople(page,shot,out){
 const places=[
   ['ng6',-3378.38,-1659.87,-1.055,.397],
   ['ng7',-3331.71,-1711.2,-1.055,.303],
   ['pagoda',-4193,-930,2.08,.082],
   ['merlion',-3081,-1303,1.61,.043],
   ['orchard',-5889,-3207,1.97,.04],
   ['water',-3060,-1315,1.76,-.036],
   ['ng7back',-3331.71,-1711.2,-1.055,.303]
 ]
 const log=[]
 let close=0
 await page.keyboard.press('h')
 for(const [name,...point] of places){
   const {samples,...frame}=await page.evaluate(([x,z,yaw,pitch])=>{
     const {g}=qa,time=g.t
     qa.clear()
     if(!qa.go(x,undefined,z,yaw,pitch))throw Error('Could not arrive at the crowd site')
     qa.render()
     const e=g.camera.position
     const samples=g.city.people.crowd.filter(p=>p.visible).map(p=>({
       id:p.identity,style:p.style,high:p.high,detail:p.detail,foot:[p.x,p.y,p.z],
       d:Math.hypot(p.x-e.x,p.y+.84-e.y,p.z-e.z),yaw:p.yaw,eye:p.y+1.59*p.height
     })).sort((a,b)=>a.d-b.d)
     const gl=g.renderer.getContext()
     return {samples,position:g.p.toArray(),camera:e.toArray(),fov:g.camera.fov,time,renderTime:g.t,gl:gl.getError(),lost:gl.isContextLost()}
   },point)
   assert.equal(frame.renderTime,frame.time)
   assert.equal(frame.gl,0)
   assert.ok(!frame.lost&&Number.isFinite(frame.fov))
   assert.deepEqual([frame.position[0],frame.position[2]],point.slice(0,2))
   console.log(name,'nearest',JSON.stringify(samples.slice(0,1)))
   await shot(name)
   for(const p of samples){
      if(p.d<.81||p.d>7.3)continue
      close++
      assert.ok(p.detail,name+' stale LOD '+p.id)
   }
   const row={name,...frame,samples,closeups:[]}
   log.push(row)
   if(name==='ng7'||name==='orchard'||name==='merlion'){
     const p=samples[0]
     assert.ok(p,name+' has no visible crowd member')
     for(const [key,d,a] of [['face',.829,.087],['waist',1.936,.69],['first',3.27,-.33]]){
        const result=await page.evaluate(({p,d,a})=>{
          const {g}=qa,c=g.camera
          const [x,y,z]=p.foot,h=p.eye-d*.05
          c.position.set(x+d*Math.sin(p.yaw+a),h+.036,z-d*Math.cos(p.yaw+a))
          c.lookAt(x,p.eye-d*.169,z)
          c.fov=37;c.near=.05;c.updateProjectionMatrix();c.updateMatrixWorld(true)
          g.hero.visible=false;g.updateLight();qa.render()
          return {time:g.t,fov:c.fov,detail:g.city.people.crowd.find(person=>person.identity===p.id)?.detail}
        },{p,d,a})
        await shot(name+'-'+key)
        row.closeups.push({key,...result})
        assert.equal(result.time,frame.time)
        assert.equal(result.fov,37)
        assert.ok(result.detail,name+' stale close-up LOD')
        close++
     }
   }
 }
 assert.ok(close>=3)
 writeFileSync(out+'/swaps.json',JSON.stringify(log,null,2))
}
