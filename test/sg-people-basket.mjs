/* global checkShot */
// Normal control input and the live court. Only the tracking lens is
// independent. Physics, animator, clothing, sun, crowd, ball and score all
// come from the actual game. Captures contiguous 60 Hz frames when requested.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
export async function basket(page,shot,out,mode){
 const clips=mode.includes('Bank')?['bank']:mode.includes('Scoop')?['scoop']:mode.includes('Arc')?['arc']:mode.includes('Mark')?['mark']:mode.includes('Crowd')?['crowd']:['scoop','bank','arc','mark','crowd']
 const full=mode.includes('Motion')
 const snaps={
    scoop:[0,6,11,16,19,23,27,35,40,44,49,54,58,62,64,67,70,74,79,86,94,102,108,114,119,127],
    bank:[0,12,22,32,42,49,54,58,62,64,67,70,74,79,86,94,102,108,114,119,127],
    arc:[0,18,32,42,49,53,57,60,64,68,70,72,75,78,83,87,93,98,109],
    mark:[0,9,22,34,46,53,63,71,77,82,89,95,102,112,123],
    crowd:[0,22,43,58,66,76,88,92,96,102,106,113,117,123,127,131,137,143,155]
 }
 if(mode.includes('CrowdExtra'))snaps.crowd.push(162,168,176,185,196,201,211,219,231,244)
 const records={}
 for(const clip of clips){
    const state=await page.evaluate(clip=>{
       const {g,hud,push,step,stop}=qa
       const q=g.sg.courts.basketball.find(q=>String(q.osm)==='1025757591')
       qa.clear()
       g.arrive({...q.spawn,raw:true,pitch:-.119})
       g.sg.weather.set({mode:'clear',hour:clip==='arc'?20.867:clip==='mark'?16.636:14.281,rate:0})
       g.city.graphics.update(true)
       qa.advance(46);qa.clear();hud.hidden=true;hud.until=0
       const near=g.near()?.text
       push('KeyE');step();stop('KeyE');step()
       if(clip==='mark'){push('KeyF');step();stop('KeyF');qa.advance(28)}
       const state=g.plugins.states.basketball
       if(!state)return {near}
       const root=g.scene.getObjectByName('Pickup • half court')
       const home=root.getObjectByName('Club • basketball • player')
       const away=root.getObjectByName('Club • basketball • visitor')
       let skin
       home.traverse(part=>{if(part.isSkinnedMesh)skin=part})
       if(!skin)throw Error('Basketball player was not rendered')
       const {bones}=skin.skeleton
       const hips=bones[0].parent,standing=hips.position.y
       // The rendered walkwear skeleton binds the wrists after the pronation joints.
       const wrists=skin.skeleton.bones.slice(16,18)
       const guest=g.city.people.venues.filter(w=>w.seatMotion)
       const nearSeat=w=>guest.some(a=>a!==w&&Math.hypot(a.x-w.x,a.z-w.z)<.62)
       const head=guest.find(w=>w.identity%5!==2&&nearSeat(w))||guest.find(w=>w.identity%5!==2)
       const eye=g.camera
       let stopAt=-1
       window.checkShot=k=>{
          if(clip==='scoop'||clip==='bank'){
             if(k===0){push('KeyW');push('ShiftLeft');push('KeyK')}
             if(k===1)stop('KeyK')
             if(k===29)push('KeyJ')
             if(k===35){stop('KeyW');stop('ShiftLeft')}
          }else if(clip==='mark'){
             if(k===0){push('KeyW');push('ShiftLeft')}
             if(k===23){stop('ShiftLeft');stop('KeyW')}
             if(k===34)push('KeyJ')
          }else if(k===25)push('KeyJ')
          const {releaseIn}=g.plugins.states.basketball
          if(releaseIn!=null&&releaseIn<=.014&&stopAt<0){stop('KeyJ');stopAt=k}
          step()
          const {phase,made,score,spectacle,releaseIn:remaining}=g.plugins.states.basketball
          const p=home.position,o=away.position
          const jump=Math.max(0,hips.position.y-standing)
          const locus=(x,y,z)=>root.localToWorld(g.p.clone().set(x,y,z))
          let cam,target,fov=35
          if(clip==='scoop'){
             cam=locus(-3.09,1.087,Math.min(2.771,p.z)-1.47)
             target=locus(p.x,1.073+jump*.868,p.z-.051)
             fov=40.5
          }else if(clip==='bank'){
             cam=locus(-4.622,1.277,-1.408)
             target=locus(p.x*.534,1.711,Math.max(.777,p.z*.661))
             fov=43.2
          }else if(clip==='arc'){
             cam=locus(2.36,1.438,p.z-1.996)
             target=locus(p.x+.031,1.122+jump*.986,p.z-.14)
             fov=45.9
          }else if(clip==='mark'){
             const x=(p.x+o.x)*.5,z=(p.z+o.z)*.5
             cam=locus(x-4.23,1.261,z-.246)
             target=locus(x,1.092+.468*jump,z)
             fov=34.166
          }else if(head){
             const fx=Math.sin(head.yaw),fz=-Math.cos(head.yaw)
             cam=g.p.clone().set(head.x+fx*2.153-fz*.934,head.y+1.136,head.z+fz*2.153+fx*.934)
             target=g.p.clone().set(head.x,head.y+.765,head.z)
             fov=44.2
          }else{
             cam=locus(-4,1.099,3.725)
             target=locus(0,1.39,2.54)
          }
          eye.fov=fov;eye.position.copy(cam);eye.lookAt(target);eye.near=.046
          eye.updateProjectionMatrix();eye.updateMatrixWorld()
          const {ball,reactionAge}=spectacle
          return {clip,k,jump,releaseIn:remaining,stopAt,yaw:home.rotation.y,time:g.t,phase,made,score:score[0],
            wrists:wrists.map(w=>w.getWorldPosition(g.p.clone()).toArray()),
            ball:[ball.x,ball.y,ball.z],cheer:reactionAge,followers:guest.length,applause:head?.applause,yawBall:head?.yawBall,
            reactions:clip==='crowd'?guest.map(h=>[h.identity,h.style,h.applause,h.clap,h.variation,h.replyMotion,h.cueStart,h.relief,h.supportMotion]):undefined}
       }
       return {near,mode:state.mode,support:guest.length,guests:guest.map(h=>[h.style,h.x,h.y,h.z,h.identity,h.variation]),head:head?.identity}
    },clip)
    console.log(clip,state)
    assert.equal(state.mode,clip==='mark'?1:0)
    for(const seat of state.guests)for(const other of state.guests)if(seat!==other)assert.ok(Math.hypot(seat[1]-other[1],seat[3]-other[3])>.532,'single moulded spectator seats')
    const seq=records[clip]=[]
    const last=snaps[clip].at(-1)
    for(let k=0;k<=last;k++){
       const now=await page.evaluate(k=>checkShot(k),k)
       seq.push(now)
       if(full||snaps[clip].includes(k))await shot(clip+String(k).padStart(3,'0'))
    }
    const sample=seq.find(x=>x.releaseIn!=null)
    console.log('shot',clip,sample?.k,seq.at(-1).score,'clap',Math.max(...seq.map(x=>x.cheer)),'lift',Math.max(...seq.map(x=>x.jump)))
    writeFileSync(out+'/actions.json',JSON.stringify(records))
    if(mode.includes('Strict')){
       if(clip==='scoop'||clip==='bank')assert.ok(sample&&seq.at(-1).score===2)
       if(clip==='crowd')assert.ok(seq.some(x=>x.applause>.8)&&seq.at(-1).score>=2)
       if(clip==='mark')assert.ok(seq.some(x=>x.phase==='flight'))
       assert.ok(seq.some(x=>x.jump>.216))
    }
    const exited=await page.evaluate(()=>{
       qa.clear();qa.push('KeyE');qa.step();qa.stop('KeyE')
       return !qa.g.plugins.id&&!qa.g.plugins.states.basketball
    })
    assert.ok(exited)
 }
}
