// Chromium touch events go through pointer capture, the public touch buttons,
// the camera drag surface and the virtual stick. No keyboard fallback.
import assert from 'node:assert/strict'

export async function touchControls(p){
 const cdp=await p.context().newCDPSession(p)
 const bind=k=>({j:'Mouse0',k:'Mouse2',e:'KeyE',q:'KeyQ',c:'KeyC',r:'KeyR',f:'KeyF',
   z:'KeyZ',Space:'Space',ShiftLeft:'ShiftLeft','menu-dispatch':'menu-dispatch'})[k]
 const button=k=>{
    assert.ok(bind(k),'Unmapped touch action '+k)
    return p.locator('#touch [data-bind="'+bind(k)+'"]')
 }
 const send=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points})
 const centre=async locator=>{
    const b=await locator.boundingBox()
    assert.ok(b,'Missing touch control '+locator)
    const {x,y,width:w,height:h}=b
    return {x:x+w*.5,y:y+h*.5,scale:w*.33}
 }
 const tap=async k=>{
    if(k==='m')return p.locator('#map').tap({timeout:3500})
    // Dispatch opens on the native click. Use the simulation's deadline for the full gesture.
    if(k==='menu-dispatch')return button(k).tap()
    await button(k).tap({timeout:3500})
 }
 const down=async(...keys)=>{
    const fingers=await Promise.all(keys.map(async(k,id)=>{
      const {x,y}=await centre(button(k))
      return {id,x,y}
    }))
    await send('touchStart',fingers)
 }
 let stickBase
 async function up(){
    stickBase=null
    await send('touchEnd',[])
 }
 async function stick(mx,mz){
    const moving=!!stickBase
    stickBase??=await centre(p.locator('#stick'))
    const scale=stickBase.scale/Math.max(1,Math.hypot(mx,mz))
    await send(moving?'touchMove':'touchStart',[{id:0,x:stickBase.x+scale*mx,y:stickBase.y-scale*mz}])
 }
 async function drag(dx,dy=0){
    const {width,height}=p.viewportSize()
    const x=width*.5-dx*.5,y=height*.48-dy*.5
    await send('touchStart',[{id:0,x,y}])
    await send('touchMove',[{id:0,x:x+dx,y:y+dy}])
    await up()
 }
 async function face(target,elevation){
    for(let i=0;i<6;i++){
       const {yaw,pitch,sensitivity}=await p.evaluate(()=>({yaw:qa.g.yaw,pitch:qa.g.pitch,sensitivity:qa.g.save.sensitivity}))
       const a=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw))
       const r=pitch-(elevation??pitch)
       if(Math.hypot(a,r)<.005)break
       const {width,height}=p.viewportSize()
       const delta=(v,n)=>Math.max(-n*.49,Math.min(n*.49,v/(.0052*sensitivity)))
       await drag(delta(a,width),delta(r,height))
       await p.evaluate(()=>qa.advance(5))
    }
 }
 async function walk(page,points){
    assert.equal(page,p)
    const traces=[]
    for(const {x,z,cut=.2,settle=14} of points){
       const sample=n=>p.evaluate(({n,x,z})=>{
          const {g}=qa
          for(let i=0;i<n;i++)qa.step()
          const dx=x-g.p.x,dz=z-g.p.z,dist=Math.hypot(dx,dz)
          return {a:Math.atan2(dx,-dz)-g.yaw,dist,swim:g.swim,xyz:g.p.toArray()}
       },{n,x,z})
       let q=await sample(0),best=q.dist,idle=0,t=0
       while(q.dist>cut&&t<3800){
          const amount=Math.min(1,q.dist*1.97)
          await stick(Math.sin(q.a)*amount,Math.cos(q.a)*amount)
          const n=Math.max(2,Math.min(q.swim?89:23,Math.floor((q.dist-cut)*(q.swim?21:9))))
          q=await sample(n);t+=n
          if(best>q.dist+.002){best=q.dist;idle=0}
          else if((idle+=n)>171)break
       }
       await up()
       if(q.dist>cut)throw Error('Stick blocked '+JSON.stringify({x,z,cut,t,q}))
       if(settle)q=await sample(settle)
       traces.push({...q,frames:t,near:await p.evaluate(()=>qa.g.near()?.text)})
    }
    await p.evaluate(()=>qa.render())
    return traces
 }
 async function dive(){
    await stick(0,1)
    try{
      return await p.evaluate(()=>{
        const {g}=qa,d=()=>g.plugins.states.diving
        const id=d().target,initial=d().range
        for(let i=0;i<460&&d().range>1.68;i++)qa.step()
        return {id,initial,range:d().range,depth:d().maxDepth}
      })
    }finally{
      await up();await p.evaluate(()=>qa.advance(22))
    }
 }
 async function boardMove(d){
    const {width,height}=p.viewportSize()
    const boardSpan=Math.max(1.144,.817/Math.max(.24,width/height))
    const move=Math.max(11,height*.071/boardSpan*.738)*1.103
    await drag([1,0,-1,0][d]*move,[0,1,0,-1][d]*move)
 }
 async function rally(){
    let frames=0
    const strokes={clear:1,drop:0,smash:0}
    while(frames<11000){
       const q=await p.evaluate(()=>{
          const {g}=qa
          for(let i=0;i<560;i++){
             const v=g.plugins.states.badminton
             if(v.phase==='final')return {i,finished:true}
             if(v.serveReady)return {i,action:'clear'}
             if(v.returnIn!=null&&v.returnIn<.247)return {i,action:v.rivalZ< -4?'drop':'smash'}
             qa.step()
          }
          return {i:560}
       })
       frames+=q.i
       if(q.finished)break
       if(!q.action)continue
       await p.evaluate(()=>qa.render())
       await tap(({clear:'j',drop:'k',smash:'Space'})[q.action])
       strokes[q.action]++
       await p.evaluate(()=>qa.advance(6));frames+=6
    }
    return p.evaluate(({frames,strokes})=>{
       const {g}=qa,v=g.plugins.states.badminton
       return {frames,strokes,phase:v.phase,score:v.score,rallies:v.rallies,court:v.court,
          record:g.plugins.records.badminton}
    },{frames,strokes})
 }
 async function reel(){
    let peak=0,moves=0
    for(;moves<340;moves++){
       const v=await p.evaluate(()=>{
          const f=qa.g.plugins.states.fishing
          return f.stage==='reel'&&f
       })
       if(!v)break
       peak=Math.max(peak,v.tension)
       const keys=[]
       if(v.tension<.54)keys.push('j')
       if(v.warning&&v.tension>.22)keys.push('k')
       if(keys.length)await down(...keys)
       await p.evaluate(()=>{
          for(let i=0;i<6&&qa.g.plugins.states.fishing.stage==='reel';i++)qa.step()
       })
       if(keys.length)await up()
    }
    return p.evaluate(({peak,moves})=>{
       qa.advance(77)
       return {peak,moves,...qa.g.plugins.states.fishing}
    },{peak,moves})
 }
 return {tap,down,up,stick,face,walk,dive,boardMove,rally,reel}
}
