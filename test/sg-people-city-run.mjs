/* global bones */
// Play through the light outfit on actual map pavements. Assets, camera
// and all movement are submitted through the game's normal input.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'

export async function cityRun(page,shot,out,full=false,inspect=false){
 const samples=[]
 const visit=async(x,z,yaw,pitch=-.09)=>page.evaluate(({x,z,yaw,pitch})=>{
    const {g}=qa;qa.clear();qa.hud.hidden=true
    g.arrive({x,z,yaw,pitch,raw:true})
    g.city.graphics.update(true);qa.advance(8)
    window.bones=g.hero.userData.paddles.slice(0,2)
 },{x,z,yaw,pitch})
 const part=async(name,count,keys=[],keep=true)=>{
    const seq=[]
    for(let i=0;i<count;i++){
      const data=await page.evaluate(({keys,i})=>{
        const {g}=qa
        if(!i){qa.clear();for(const key of keys)qa.push(key)}
        qa.step()
        const h=g.hero,p=g.p.clone(),c=g.camera
        h.updateWorldMatrix(true,true)
        const rel=o=>p.set(0,-.319,0).applyMatrix4(o.matrixWorld).toArray()
        const tool=h.userData.anchor('tool-frame',g.p.clone().set(0,0,0))
        const l=rel(bones[0]),r=rel(bones[1])
        const grip=p.fromArray(r).distanceTo(tool)
        const shell=h.getObjectByName('City • shaded walkwear')
        const combat=g.plugins.states.combat,optics=g.plugins.query('combat.optic')
        return {i,t:g.t,p:g.p.toArray(),v:Math.hypot(g.vel.x,g.vel.z),fov:c.fov,aim:optics?.aiming,wear:g.casual,
           stroll:g.strolling,style:shell?.visible,head:h.getObjectByName('Explorer • portrait')?.visible,
           helmet:h.getObjectByName('pilot-helmet')?.visible,roll:combat?.roll,ride:g.mount?g.plugins.states.cycling?.kind:undefined,
           weapon:optics?.active?combat.weapon:null,l,r,grip,air:g.air}
      },{keys,i})
      seq.push(data)
      const save=full||[0,3,6,9,13,count-1].includes(i)
      if(keep&&save){
        if(inspect)await page.evaluate(({name,i})=>{
           const {g}=qa,c=g.camera,h=g.hero
           const P=g.p.clone(),Q=h.getWorldQuaternion(c.quaternion.clone())
           window.previousCamera={q:c.quaternion.clone(),f:c.fov,p:c.position.clone(),n:c.near,h:h.visible}
           const hand=(j)=>P.clone().set(0,-.319,0).applyMatrix4(bones[j].matrixWorld)
           const whole=['slow','sprint','brake','stand','roll','saddle','leave','back'].includes(name)
           const left=['sniper','cover','rod','boxing'].includes(name)
           const v=whole?h.getWorldPosition(P).add(P.clone().set(0,.963,0)):hand(1).lerp(hand(0),.5)
           const close=['pedal','rod','draw','sniper'].includes(name)&&i>8
           const side=(left?-1:1)*(whole?3.52:close?.915:1.62)
           const offset=P.clone().set(side,whole?.19:close?.121:.229,whole?-1.04:close?-.402:-1.12).applyQuaternion(Q)
           c.position.copy(v).add(offset)
           c.near=.069;h.visible=true;c.fov=whole?35:40;c.updateProjectionMatrix()
           c.lookAt(v);c.updateMatrixWorld()
        },{name,i})
        await shot(name+String(i).padStart(3,'0'))
        if(inspect)await page.evaluate(()=>{
           const c=qa.g.camera,{p,q,f,n,h}=window.previousCamera
           c.fov=f;c.near=n;qa.g.hero.visible=h;c.position.copy(p);c.quaternion.copy(q);c.updateProjectionMatrix()
        })
      }
    }
    const last=seq.at(-1);samples.push({name,seq})
    const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
    const gap=(k)=>seq.slice(1).map((r,i)=>[i+1,+distance(r[k],seq[i][k]).toFixed(3)]).sort((a,b)=>b[1]-a[1])[0]
    console.log(name,last.wear,last.style,last.ride,last.weapon,last.v.toFixed(3),'palm Δ',gap('l'),gap('r'),'grip',+last.grip.toFixed(4))
    assert.ok(seq.every(s=>s.head===s.style&&s.style!==s.helmet))
    return last
 }
 await visit(-4193.05,-929.6,2.094)
 let now=await part('slow',46,['KeyT','KeyW'])
 assert.ok(now.wear&&now.stroll&&Math.abs(now.v-1.53)<.021)
 await part('sprint',24,['KeyW','ShiftLeft'])
 await part('brake',18)
 await part('roll',36,['KeyQ','KeyW'])
 await part('stand',18)
 await part('recover',2,['KeyE'])
 await part('draw',23,['Digit1'])
 await part('sniper',20,['Digit2'])
 await part('scope',12,['KeyK'])
 await part('clear',20,['KeyE'])
 await part('rod',24,['Digit5'])
 await part('put',19,['Digit5'])
 await part('boxing',19,['Digit4'])
 await part('cover',23,['KeyK'])
 await part('punch',42,['KeyJ'])
 await part('pack',22,['KeyE'])
 await visit(-3067.841,-1293.289,-2.29)
 now=await part('saddle',54,['KeyE'])
 assert.equal(now.ride,'bike')
 assert.equal(now.style,true)
 await part('pedal',35,['KeyW'])
 await part('stop',28,['Space'],false)
 now=await part('leave',52,['KeyE'])
 assert.equal(now.ride,undefined)
 await part('back',36,['KeyW'])
 writeFileSync(out+'/actions.json',JSON.stringify(samples))
}
