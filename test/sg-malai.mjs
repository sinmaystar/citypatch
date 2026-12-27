/* global info */
import {gameURL} from './game-url.mjs'
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Quaternion,Vector3} from 'three'
import settings from '../cities/singapore/plugins/garlands.json' with {type:'json'}
const [tag='test',width='1344',devices='desk',motion]=process.argv.slice(2)
const root='test/output/sg-malai/'+tag+'/'
mkdirSync(root,{recursive:true})
const browser=await launch(),errors=[],report=[]
try{
 for(const device of devices.split(',')){
    const touch=device==='phone'||device==='port'
    const viewport=touch?device==='port'?{width:390,height:844}:{width:844,height:390}:{width:+width,height:Math.round(+width*9/16)}
    const p=await browser.newPage({viewport,hasTouch:touch})
    p.on('pageerror',e=>errors.push(e.stack?.slice(0,600)))
    p.on('console',e=>{if((e.type()==='error'||/GL_INVALID/.test(e.text()))&&!/favicon/i.test(e.text()))errors.push(e.text().slice(0,880))})
    await p.goto(gameURL())
    await p.waitForSelector('#city:enabled',{timeout:94000})
    await p.evaluate(()=>qa.manual())
    await p.click('#city')
    const q=await p.evaluate(({entry,hour})=>{
       const {g}=qa
       g.arrive({...entry,casual:true})
       g.sg.weather.set({hour,mode:'clear',rate:0})
       g.city.graphics.update(true);qa.advance(36);qa.clear()
       window.info=()=>{
         const {working,done,won,correct,index,row,goal}=g.plugins.states.garlands
         return {pos:g.p.toArray(),hp:g.hp,coins:g.save.coins,book:g.plugins.records.garlands,
            active:working,done,wins:won,correct,index,row:row?.join(''),goal:goal?.join(''),
            near:g.near()?.text,gl:g.renderer.getContext().getError()}
       }
       return info()
    },{entry:settings.sites[0],hour:device==='night'?20.39:14.617})
    if(errors.length)throw Error(errors.join(' '))
    const visit={device,q,attempts:[]};report.push(visit);console.log(device,q)
    const snap=async (name,n=0)=>{
        if(n)await p.evaluate(n=>qa.advance(n),n)
        await p.screenshot({path:root+device+'-'+name+'.jpg',quality:96})
    }
    const tap=async (key,title,n=1)=>{
       if(touch){
         await p.locator('#touch button:visible').filter({hasText:title}).first().tap({timeout:3603})
         await p.evaluate(n=>qa.advance(n),n+1)
       }else{await p.keyboard.press(key);await p.evaluate(n=>qa.advance(n),n)}
    }
    await snap('lane')
    assert.match(q.near??'',/花环/)
    await tap('KeyE','互动',47)
    await snap('enter')
    await tap('KeyJ','串入',17)
    await snap('lift')
    await snap('carry',8)
    await snap('turn',10)
    await snap('home',19)
    await tap('Space','拆回',6)
    assert.equal((await p.evaluate(()=>info())).row,'')
    for(let j=0;j<(touch||device==='night'?1:4);j++){
      if(j)await tap('KeyR','花样',4)
      const goal=(await p.evaluate(()=>info())).goal
      for(let k=0;k<goal.length;k++){
        const v=+goal[k],id=v===3?k%3:v
        let i=(await p.evaluate(()=>info())).index
        for(;i!==id;i=(i+1)%3)await tap('KeyF','选花',2)
        if(motion&&device==='desk'&&j===0&&(k===4||k===5)){
           await p.keyboard.press('KeyJ')
           const frames=await p.evaluate(()=>{
               const {g}=qa
               return Array.from({length:53},()=>{
                  qa.step();qa.render()
                  return {row:info().row,time:g.t,grip:g.plugins.states.garlands.grip,gl:g.renderer.getContext().getError(),
                    pic:g.renderer.domElement.toDataURL('image/jpeg',.957).split(',')[1]}
               })
           })
           const vector=point=>new Vector3().fromArray(point)
           const metrics=frames.map(({pic,grip,...f})=>{
              const {position,rotation,joints,stem,worktop,visible}=grip
              const {wrist,elbow,shoulder,axis}=Object.fromEntries(Object.entries(joints).map(([key,point])=>[key,vector(point)]))
              const fore=elbow.clone().sub(wrist),bend=axis.angleTo(fore)*180/Math.PI
              const inside=shoulder.clone().sub(elbow).angleTo(fore.negate())*180/Math.PI
              const tip=new Vector3(-.0071,-.0012,0).applyQuaternion(new Quaternion().fromArray(rotation)).add(vector(position))
              return {...f,visible,bend,inside,clearance:position[1]+elbow.y-worktop,
                gap:stem?vector(stem).distanceTo(tip):null}
           })
           visit['track'+k]=metrics
           const active=metrics.filter(f=>f.visible&&f.gap!==null&&f.gap<.002)
           assert.ok(active.length>=14,'Stem slipped through the grip')
           for(const f of active)assert.ok(f.bend<26&&f.inside>66&&f.clearance>.091,JSON.stringify(f))
           assert.ok(metrics.every(f=>f.gl===0))
           assert.equal(metrics[0].row.length,k)
           assert.equal(metrics.at(-1).row.length,k+1)
           for(let i=0;i<frames.length;i++)writeFileSync(root+'step'+String((k-4)*53+i).padStart(3,'0')+'.jpg',Buffer.from(frames[i].pic,'base64'))
        }else await tap('KeyJ','串入',52)
        const r=await p.evaluate(()=>info())
        if(!r.active||r.row.length!==k+1)throw Error(JSON.stringify(r))
      }
      await snap('finish'+j,63)
      const r=await p.evaluate(()=>info());console.log(j,r.goal,r.row,r.wins,r.gl)
      visit.attempts.push(r)
      assert.ok(r.done&&r.correct)
      assert.equal(r.wins,[60,90,120,0][j])
      assert.equal(r.gl,0)
      if(j===0){
         await tap('Space','拆回',11);await tap('KeyJ','串入',57)
         const again=await p.evaluate(()=>info())
         assert.equal(again.wins,0);assert.equal(again.coins,r.coins)
      }
    }
    await tap('KeyE','离开',18);await snap('exit',21)
    const r=visit.end=await p.evaluate(()=>info())
    assert.ok(!r.active&&r.gl===0)
    assert.ok(Math.hypot(...r.pos.map((v,i)=>v-q.pos[i]))<.116)
    assert.equal(r.coins,q.coins+visit.attempts.reduce((n,r)=>n+r.wins,0))
    await p.reload();await p.waitForSelector('#city:enabled',{timeout:99000})
    visit.restored=await p.evaluate(()=>({book:qa.g.plugins.records.garlands,coins:qa.g.save.coins}))
    assert.deepEqual(visit.restored,{book:r.book,coins:r.coins})
    await p.close()
 }
 assert.deepEqual(errors,[])
}finally{
 await browser.close()
 writeFileSync(root+'report.json',JSON.stringify({report,errors},null,2))
 if(errors.length)console.error(errors.slice(0,2))
}

