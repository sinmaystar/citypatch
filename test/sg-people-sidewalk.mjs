// Continuous visual check with a fixed, low inspection camera. No pose
// overrides. Movement, mount and transfer are driven by game keys.
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export async function streetReel(page,shot,out,mode){
 const movie=mode.endsWith('Motion'),full=mode.startsWith('sidewalkDefault'),reverse=mode.includes('Turn')
 const motion=movie||mode==='sidewalkMotion'||mode==='sidewalkFollowMovie'
 const chase=full||mode.startsWith('sidewalkFollow'),wide=mode==='sidewalkWide'
 const u=wide?14.11:29.313,v=wide?.538:2.791
 const c=Math.cos(.52328),s=Math.sin(.52328)
 const trace={}
 for(const ride of (full?[false]:[false,true])){
   const visits=ride?[-3067.841,-1293.289,-2.29]:chase?[-4193.05,-929.6,2.094]:[-4218+u*c-v*s,-945+v*c+u*s,2.094]
   await page.evaluate(([x,z,yaw])=>{
     const {g}=qa
     qa.clear();qa.hud.hidden=true
     g.arrive({x,z,yaw,pitch:-.078,raw:true})
     g.sg.weather.set({mode:'clear',hour:15.608,rate:0})
     g.city.graphics.update(true)
     qa.advance(8)
     window.follow={base:g.p.clone(),view:g.hero.getWorldQuaternion(g.camera.quaternion.clone()),
        hands:g.hero.userData.paddles.slice(0,2)}
   },visits)
   const tag=ride?'pedal':'stroll'
   const frames=trace[tag]=[]
   for(let i=0;i<(ride?208:full?reverse?405:386:144);i++){
     const data=await page.evaluate(({ride,i,chase,wide,full,reverse})=>{
        const {g}=qa
        const keys=full?{0:['KeyT','KeyW'],2:['KeyW'],97:['KeyW','ShiftLeft'],155:[],197:['ArrowRight'],273:[],289:['KeyW'],311:['KeyW','KeyT'],313:['KeyW'],362:[]}:ride?{0:['KeyE'],2:[],55:['KeyW'],117:['Space'],145:[],148:['KeyE'],151:[]}
           :{0:['KeyT','KeyW'],2:['KeyW'],80:['KeyW','ShiftLeft'],116:[]}
        const action=reverse&&i>197?i>216?keys[i-19]:null:keys[i]
        if(action){qa.clear();action.forEach(k=>qa.push(k))}
        qa.step()
        const camera=g.camera,hero=g.hero
        hero.updateWorldMatrix(true,true)
        const p=hero.getWorldPosition(g.p.clone())
        const q=hero.getWorldQuaternion(camera.quaternion.clone())
        const forward=g.p.clone().set(0,0,-1).applyQuaternion(q)
        if(ride&&i===56)window.follow.view.copy(q)
        const v=window.follow
        let offset
        if(ride){
           // The initial pose faces the stand, then the bicycle follows
           // the lane. Interpolate the camera's orbit during the mount.
           const t=Math.max(0,Math.min(1,(i-15)/99))
           offset=p.clone().set(3.941,.318,-1.19+1.487*t)
           if(!v.bikeVector)v.bikeVector=p.clone().set(0,0,1)
           if(i<18&&g.plugins.id==='cycling'){
               const u=g.plugins.current.body?.yaw
               if(Number.isFinite(u))v.bikeVector.set(-Math.sin(u),0,Math.cos(u))
           }
           const {x,z}=v.bikeVector,a=offset.x,b=offset.z
           offset.x=a*z+b*x;offset.z=-a*x+b*z
        }else{
           offset=p.clone().set(wide?3.291:2.319,.248,-1.117+1.53*i/144).applyQuaternion(v.view)
        }
        const c=window.sideView={q:camera.quaternion.clone(),p:camera.position.clone(),f:camera.fov,n:camera.near}
        const center=p.clone()
        center.y=(ride?2.074:2.106)+(ride?1.008:.969)
        if(ride){
          if(!v.aim)v.aim=center.clone()
          v.aim.lerp(center,.318)
          center.copy(v.aim)
        }
        if(!chase){
          camera.position.copy(center).add(offset)
          camera.fov=ride?34.2:wide?37.84:49.58
          camera.near=.089
          camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld()
        }
        // Measure lateral clearance from the lens-to-chest line for
        // each visible person between the camera and the subject.
        const qC=camera.position,dx=center.x-qC.x,dz=center.z-qC.z
        let gap=99,owner,opacity=1,solid=99
        const people=g.city.people
        for(const set of [people.crowd,people.market,people.venues])for(const w of set){
          if(!w.visible||w.cast===false||w.occupancy<.05||Math.abs(w.y-p.y)>1.43)continue
          const x=w.x-qC.x,z=w.z-qC.z,k=(x*dx+z*dz)/(dx*dx+dz*dz)
          if(k<=.014||k>=1.02||k*Math.hypot(dx,dz)<camera.near)continue
          const distance=Math.hypot(x-dx*k,z-dz*k)
          // Use the full 3-D sightline. A bystander beneath the lens
          // may align in plan but leave the player's chest unobstructed.
          const level=qC.y+(center.y-qC.y)*k
          const crown=w.y+(w.seatHeight!=null?w.seatHeight+.87:1.79)*(w.height||1)
          if(level<crown+.042&&level>w.y-.05&&(w.occlusion??1)>.55)
             solid=Math.min(solid,distance)
          if(distance<gap){gap=distance;opacity=w.occlusion??1;owner=[w.activity??w.role??w.style,w.x,w.z,k,w.path?.f?.h,w.direction,w.offset,w.avoid,w.yaw,w.speed,w.arc,w.rest]}
        }
        const shell=full&&hero.getObjectByName('City • shaded walkwear')
        if(full)shell.updateMatrixWorld(true)
        const shoes=full?hero.userData.paddles.slice(2).map(foot=>{
           // Bind-space Z separates toe and heel even when the foot rolls.
           const joint=shell.skeleton.bones.indexOf(foot)
           const {position,skinIndex}=shell.geometry.attributes
           const vertex=p.clone(),support=p.clone()
           let tip=Infinity,heel=Infinity,min=Infinity
           for(let j=0;j<position.count;j++){
              if(skinIndex.getX(j)!==joint)continue
              const z=position.getZ(j)
              const {y}=shell.getVertexPosition(j,vertex).applyMatrix4(shell.matrixWorld)
              if(y<min){min=y;support.copy(vertex)}
              if(z<-.115)tip=Math.min(y,tip)
              if(z>-.041)heel=Math.min(y,heel)
           }
           const floor=g.space.ground(support.x,support.z,p.y+.35)
           return {level:floor,gap:min-floor,toe:tip-floor,heel:heel-floor,xyz:support.toArray(),
             ankle:foot.getWorldPosition(p.clone()).toArray()}
        }):undefined
        return {i,p:p.toArray(),visible:hero.visible,ride:g.mount?g.plugins.states.cycling?.kind:undefined,forward:forward.toArray(),
           camera:camera.position.distanceTo(p),shoes,strike:hero.userData.footfall,
           cam:camera.position.toArray(),wrists:v.hands.map(o=>p.clone().set(0,-.319,0).applyMatrix4(o.matrixWorld).toArray()),
           gap,solid,owner,opacity,force:g.footwork?.force||0,speed:Math.hypot(g.vel.x,g.vel.z),face:g.face,yaw:g.yaw,strolling:!!g.strolling,t:g.t}
     },{ride,i,chase,wide,full,reverse})
     frames.push(data)
     if(motion||!(i%11))await shot(tag+String(i).padStart(3,'0'))
     await page.evaluate(()=>{
        const c=qa.g.camera,u=window.sideView
        c.position.copy(u.p);c.quaternion.copy(u.q);c.near=u.n;c.fov=u.f
        c.updateProjectionMatrix();c.updateMatrixWorld()
     })
   }
   const max=(sample)=>Math.max(...frames.slice(1).map((f,j)=>sample(f,frames[j])))
   const step=a=>max((f,p)=>Math.hypot(...f[a].map((x,i)=>x-p[a][i])))
   console.log(tag,frames.length,step('p'),step('cam'),frames[0].p,frames.at(-1).p)
   const close=frames.reduce((a,b)=>a.gap<b.gap?a:b)
   console.log('nearest co-star',tag,close.i,close.gap,close.owner,'frames under 29cm',frames.filter(f=>f.gap<.29).length)
   assert(frames.every(f=>f.visible))
   assert(!frames.at(-1).ride)
   if(ride)assert.equal(frames[106].ride,'bike')
   if(full){
      console.log('street speeds',...[50,96,120,154,174,204,271,301,334,381].map(i=>[i,+frames[i].speed.toFixed(3),+frames[i].yaw.toFixed(2)]))
      console.log('frames through foreground',frames.filter(f=>f.opacity<.929).length,'minimum visible axis offset',Math.min(...frames.map(f=>f.solid)))
      writeFileSync(out+'/actions.json',JSON.stringify(trace))
      assert.ok(Math.min(...frames.map(f=>f.solid))>.269)
      assert.ok(Math.abs(frames[70].speed-1.53)<.11&&frames[146].speed>8.93)
      assert.ok(frames[195].speed<.02&&Math.abs(frames[281].yaw-frames[176].yaw)>1.86)
   }
   assert(step('p')<.205)
 }
 writeFileSync(out+'/actions.json',JSON.stringify(trace))
}
