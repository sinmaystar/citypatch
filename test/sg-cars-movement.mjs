/* global reviewedCar */
// Capture a complete dispatch, board, drive and exit through the real game.
// node test/sg-cars-play.mjs handoff 1280 altis entry 5
import {gameURL} from './game-url.mjs'
import {launch} from './launch.mjs'
import {callFromGarage} from './road/garage.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [tag,W,which,motion='entry',step='5']=process.argv.slice(2)
assert(/^[a-zA-Z0-9_-]+$/.test(tag)&&which.split(',').every(id=>/^[a-zA-Z0-9_-]+$/.test(id)))
assert(Number.isInteger(+step)&&+step>0,'Expected a positive frame step')
const out='test/output/sg-cars/'+tag+'/'
mkdirSync(out,{recursive:true})
const b=await launch()
const tab=await b.newPage({viewport:{width:+W,height:Math.round(W*9/16)}})
const errors=[]
tab.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack.slice(0,450))})
tab.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,1368));console.log(errors.at(-1))}})
try {
 await tab.goto(gameURL())
 await tab.waitForSelector('#city:enabled',{timeout:80000})
 await tab.evaluate(()=>qa.manual());await tab.click('#city')
 for(const model of which.split(',')){
    const [si,co]=[Math.sin(1.013),Math.cos(1.013)]
    const [x,z]=motion.includes('road')&&!motion.includes('pillar')?[-3862+co*12.05+si*42.162,-333-si*12.05+co*42.162]:[-3814.2,-313.116]
    const point=motion.includes('outside')?{x:-3862-co*1.324+si*10.714,z:-333+si*1.324+co*10.714,yaw:Math.PI-1.013,pitch:-.178}:
       {x,z,y:2.13,yaw:-1.013,pitch:-.15}
    await callFromGarage(tab,model,{...point,raw:true},{
       hour:motion.includes('night')?21.428:14.2,mode:motion.includes('rain')?'squall':'clear'
    },14)
    const info=await tab.evaluate(motion=>{
       const {g}=qa
       const delivery=g.vehicles.find(body=>body.id==='delivery')
       const from=g.p.distanceTo(delivery.p)
       if(motion.includes('side')||from>4.54){
          const side=motion.includes('left')?-1:1
          const {yaw,p}=delivery
          const right=side*1.624,back=.451
          qa.go(p.x+right*Math.cos(yaw)-back*Math.sin(yaw),p.y+.003,
             p.z+right*Math.sin(yaw)+back*Math.cos(yaw),yaw-side*1.317,g.pitch)
          qa.advance(2)
       }
       const foot=g.p.clone()
       qa.push('KeyE');qa.step();qa.stop('KeyE');qa.step()
       const active=g.plugins.states.driving.active
       const root=g.mount?.seat.parent.parent
       if(!active||root?.userData.carSpec?.id!==active)return {error:g.near()?.text??'boarding failed',active,from}
       window.reviewedCar=root
       return {model:active,from,p:root.position.toArray(),actor:root.worldToLocal(foot).toArray(),yaw:g.plugins.current.body.yaw}
    },motion)
    console.log(info);assert.ok(!info.error,info.error);assert.equal(info.model,model)
    const metrics=[]
    const hops=Number(step),frames=motion.includes('early')?241:motion.includes('isolate')?13:motion.includes('grip')?8:motion.includes('detail')?12:motion.includes('turn')?138:motion.includes('wipe')?64:motion.includes('road')?304:motion.includes('side')?157:186
    for(let i=0;i<frames;i+=hops){
       const {img,...read}=await tab.evaluate(({i,hops,motion,frames})=>{
          const {g}=qa,m=reviewedCar,s=m.userData.carSpec,c=g.camera,origin=g.p.clone(),gl=g.renderer.getContext()
          if(i===0&&motion.includes('exit')){qa.advance(148);qa.push('KeyE');qa.step();qa.stop('KeyE')}
          if(motion.includes('turn')){
             if(i===0){qa.advance(159);qa.push('KeyF');qa.step();qa.stop('KeyF');qa.advance(27)}
             if(i<39)qa.push('KeyA')
             else qa.stop('KeyA')
             if(i>=39&&i<103)qa.push('KeyD')
             else qa.stop('KeyD')
          }
          if(motion.includes('early')){
             if(i<180)qa.push('KeyS');else qa.stop('KeyS')
             if(i>=180)qa.push('Space');else qa.stop('Space')
          }else if(motion.includes('road')){
             if(i===0)qa.advance(154)
             if(i<108)qa.push('KeyW')
             else qa.stop('KeyW')
             if(motion.includes('swerve')&&i>56&&i<96)qa.push('KeyD')
             else qa.stop('KeyD')
             if(i>114&&i<245)qa.push('Space')
             else qa.stop('Space')
          }
          const probe=motion.includes('isolate')
          if(probe){
             const mesh=g.hero.getObjectByName('City • shaded walkwear')
             const mat=mesh.material
             if(!mat.userData.proof){
                const old=mat.onBeforeCompile
                mat.userData.proof={value:0}
                mat.customProgramCacheKey=()=>'wrist proof'
                mat.onBeforeCompile=shader=>{
                   old(shader)
                   shader.uniforms.proof=mat.userData.proof
                   shader.fragmentShader='uniform int proof;\n'+shader.fragmentShader
                     .replace('float bump=', 'float bump=proof==2?0.:')
                     .replace('      if(skin>.5){','      if(skin>.5 && proof!=3){')
                     .replace('diffuseColor.rgb*=1.+blanch','if(proof!=4)diffuseColor.rgb*=1.+blanch')
                     .replace('#include <opaque_fragment>',`
                        if(skin>.5){
                           if(proof==1)outgoingLight=vec3(.32,.159,.086);
                           if(proof==5)outgoingLight=diffuseColor.rgb;
                           if(proof==6)outgoingLight=vec3(nail+max(0.,objectN.x),objectN.z,objectN.y);
                           if(proof==7)outgoingLight=.5*normal+.5;
                           if(proof==9)outgoingLight=reflectedLight.directDiffuse;
                           if(proof==10)outgoingLight=reflectedLight.indirectDiffuse;
                           if(proof==11)outgoingLight=vec3(.29,.125,.066)+reflectedLight.directSpecular;
                           if(proof==12)outgoingLight=diffuseColor.rgb+.11*fresnel;
                        }
                        #include <opaque_fragment>
                     `)
                }
                mat.needsUpdate=true
             }
             mesh.receiveShadow=i!==8
             mat.userData.proof.value=i
          }
          if(i>0&&!probe)for(let j=0;j<hops;j++)qa.step()
          const P=(x,y,z)=>m.localToWorld(origin.set(x,y,z))
          const side=motion.includes('side')
          if(motion.includes('turn')){
             if(motion.includes('noshadow'))g.hero.getObjectByName('City • shaded walkwear').receiveShadow=false
             if(!motion.includes('player')){
                const [x,y,z]=s.eye
                c.position.copy(P(x,y+.015,z-.004))
                c.lookAt(P(s.wheel[0]-.036,s.wheel[1]+.111,s.wheel[2]))
                c.fov=39;c.near=.026;c.updateProjectionMatrix();c.updateMatrixWorld(true)
             }
          }else if(motion.includes('pull')||motion.includes('grab')){
             const k=motion.includes('left')?-1:1
             const outer=motion.includes('grab')
             const [x,y,z]=outer?s.handle:s.pull
             const [a,,b]=s.hinge,r=Math.abs(m.userData.state.hinge.value.w)
             const toWorld=(u,v,d)=>P(k*(a+(x-a+u)*Math.cos(r)+(z-b+d)*Math.sin(r)),y+v,b+(z-b+d)*Math.cos(r)-(x-a+u)*Math.sin(r))
             const [dx,dy,dz]=outer?[.429,.182,-.138]:motion.includes('back')?[-.182,.096,.441]:[-.047,.162,-.392]
             c.position.copy(toWorld(dx,dy,dz))
             c.lookAt(toWorld(outer?.048:-.043,.013,0))
             c.fov=42;c.near=.012;c.updateProjectionMatrix();c.updateMatrixWorld(true)
          }else if(motion.includes('detail')){
             if(i===0){qa.advance(159);qa.push('KeyF');qa.step();qa.stop('KeyF');qa.advance(22)}
             const [x,y,z]=s.eye,[gx,gy,gz]=s.pull,[wx,wy,wz]=s.wheel
             const poses=[
                [x,y,z,wx,wy+.056,wz,57],
                [x,y-.031,z,gx,gy,gz,54],
                [x-.1,y-.01,z,gx+.017,gy-.073,gz-.17,27],
                [gx-.048,gy+.175,gz-.016,gx+.043,gy-.073,gz-.176,46],
                [.081,wy+.239,wz+.23,wx,wy,wz-.032,51],
                [x,y,z,wx-.135,wy+.083,wz-.356,57],
                [x,y,z,wx+.161,wy+.018,wz,32],
                [x,y,z,wx-.164,wy+.024,wz,32],
                [x-.2,y+.016,z-.024,gx+.023,gy+.038,gz-.237,31],
                [x+.013,y+.006,z,gx+.056,gy,gz+.173,54],
                [x-.011,y+.046,z,wx+.014,wy+.103,wz-.114,52],
                [x,y,z,x-.113,y-.126,z-.991,60]
             ]
             const [u,v,d,a,o,r,f]=poses[i]
             c.position.copy(P(u,v,d));c.lookAt(P(a,o,r))
             c.fov=f;c.near=.012;c.updateProjectionMatrix();c.updateMatrixWorld(true)
          }else if(motion.includes('grip')){
             if(i===0){qa.advance(159);qa.push('KeyF');qa.step();qa.stop('KeyF');qa.advance(22)}
             const [x,y,z]=s.wheel
             const side=motion.includes('left')?-1:1
             const [a,b,d]=[[.029,.067,.239],[.146,.194,.124],[.214,.061,.062],[.135,.133,-.157],
               [.115,-.058,-.136],[-.179,.091,.064],[-.106,.09,.278],[-.029,-.155,.261]][probe?2:i]
             const w=x+side*s.wheelRadius*.982
             c.position.copy(P(w+side*a,y+.036+b,z-.009+d))
             c.lookAt(P(w,y+.036,z+.014))
             c.fov=39;c.near=.021;c.updateProjectionMatrix();c.updateMatrixWorld(true)
          }else if(motion.includes('wipe')){
             if(i===0){qa.advance(159);qa.push('KeyF');qa.step();qa.stop('KeyF');qa.advance(22)}
             m.userData.state.wiperTravel.value=(1-Math.cos(i*Math.PI/32))*.5
             if(!motion.includes('player')){
                c.position.copy(P(.348,s.eye[1]+.23,-s.length*.5-1.38))
                c.lookAt(P(0,s.eye[1]-.043,s.eye[2]-.409))
                c.fov=28;c.near=.04;c.updateProjectionMatrix();c.updateMatrixWorld(true)
             }
          }else if(motion.includes('bridge')){
             const [x,y,z]=s.driverSeat
             const forward=motion.includes('back')?-1:1
             c.position.copy(P(.027,y+.532,z-.815*forward))
             c.lookAt(P(0,y+.293,z-.096));c.fov=78;c.near=.036
             c.updateProjectionMatrix();c.updateMatrixWorld(true)
          }else if(!motion.includes('player')){
             const rear=motion.includes('rear'),ride=motion.includes('road')
             const r=ride?4.61:side?3.911:5.653
             const u=ride?i/frames*6.28:0,k=motion.includes('left')?-1:1
             c.position.copy(P(k*r*Math.cos(u),ride?1.153:1.664,ride?r*Math.sin(u):rear?2.404:.781))
             c.lookAt(P(ride?.122:k*.567,ride?.683:.912,side||ride?-.1:.654))
             c.fov=ride?42:side?46:44;c.near=.04;c.updateProjectionMatrix();c.updateMatrixWorld(true)
          }
          const beforeRender=performance.now()
          if(motion.includes('raw'))g.renderer.render(g.scene,c)
          else qa.render()
          const renderMs=performance.now()-beforeRender
          const head=g.hero.userData.headJoint
          const headPos=m.worldToLocal(head.getWorldPosition(origin)).toArray()
          const hip=m.worldToLocal(head.parent.parent.getWorldPosition(origin)).toArray()
          const idx=i
          const gauges=m.userData.state,wheels=gauges.drive.value
          return {img:g.renderer.domElement.toDataURL('image/jpeg',.968).split(',')[1],idx,headPos,hip,
             phase:m.userData.crossing?.u,crossing:m.userData.crossing?.r,door:gauges.hinge.value.w,
             speed:g.plugins.states.driving.speed??0,turn:gauges.wheelTurn.value,steering:wheels.y,wheelSpin:wheels.x,brakeLamp:wheels.z,
             vehicle:m.position.toArray(),wiper:gauges.wiperTravel?.value,renderMs,draws:g.renderer.info.render.calls,
             triangles:g.renderer.info.render.triangles,gl:gl.getError()}
       },{i,hops,motion,frames})
       metrics.push(read);assert.equal(read.gl,0)
       writeFileSync(out+model+'-'+String(i).padStart(3,'0')+'.jpg',Buffer.from(img,'base64'))
    }
    console.log('frames',metrics.length,'door',Math.max(...metrics.map(q=>Math.abs(q.door))),metrics.at(-1))
    writeFileSync(out+model+'.json',JSON.stringify(metrics,null,2))
    if(motion.includes('early')){
       const boarding=metrics.filter(q=>q.crossing!==undefined)
       const firstMove=metrics.find(q=>Math.abs(q.speed)>.01)
       const moved=boarding.find(q=>q.vehicle.some((x,i)=>Math.abs(x-metrics[0].vehicle[i])>.01))
       console.log('boarding',boarding.length,'first motion',firstMove?.idx,'last boarding',boarding.at(-1)?.idx,'moved while boarding',moved?.idx??false)
       assert.ok(boarding.length&&firstMove&&metrics.at(-1).speed===0)
       if(motion.includes('assert'))assert.ok(!moved&&firstMove.idx>boarding.at(-1).idx,'Car moved before the driver was seated')
    }
    await tab.evaluate(()=>{if(qa.g.plugins.id==='driving'){qa.push('KeyE');qa.step();qa.stop('KeyE');qa.advance(136)}})
 }
 console.log('Renderer errors',errors)
 assert.deepEqual(errors,[])
}finally{await b.close()}
