// Fixed 60 Hz in-engine exposures. The film strips include every frame at
// the two menisci, the true bite, the first hook, and the return to player.
import {writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'

export function fishState(){
 const {plugins}=qa.g
 return plugins.states.fishing
}

export async function advanceFish(go,target,limit=1800){
 const last=await go(([target,limit])=>{
   const {plugins}=qa.g
   let state
   for(let i=0;i<limit;i++){
     state=plugins.states.fishing
     const reached=target==='feint'?plugins.current?.status?.().includes('试探轻啄'):
       target==='rush'?state?.stage==='reel'&&state.warning:
       target==='surface'?state?.stage==='reel'&&state.progress>.873:state?.stage===target
     if(reached){qa.clear();qa.render();return {reached,state}}
     qa.clear()
     if(state?.stage==='reel'){
       if(state.tension<.55)qa.push('KeyJ')
       if(state.warning&&state.tension>.28)qa.push('KeyK')
     }
     qa.step()
   }
   qa.clear()
   return {reached:false,state}
 },[target,limit])
 assert.ok(last.reached,'Expected '+target+', last observed '+JSON.stringify(last.state))
 return last.state
}

export async function filmFish(go,out,mode){
 const result=[]
 const sequence=async (name,n=24,stride=1,control='idle')=>{
   const info=await go(([n,stride,control])=>{
     const {g}=qa
     const w=280,h=158,across=6
     const c=document.createElement('canvas'),small=document.createElement('canvas')
     c.width=w*across;c.height=h*Math.ceil(n/across)
     small.width=w;small.height=h
     const board=c.getContext('2d'),thumb=small.getContext('2d',{willReadFrequently:true})
     const frames=[],errors=[]
     let last,before
     for(let i=0;i<n;i++){
       const f=g.plugins.states.fishing
       qa.clear()
       const held=control==='hook'||control==='jig'&&!i||control==='land'&&f?.stage==='reel'&&f.tension<.55
       if(held)qa.push('KeyJ')
       if(control==='swap'&&!i||control==='release'&&!i||control==='land'&&f?.warning&&f.tension>.28)qa.push('KeyK')
       qa.advance(stride)
       const src=g.renderer.domElement,gl=g.renderer.getContext()
       const error=gl.getError()
       if(error)errors.push(error)
       thumb.drawImage(src,0,0,w,h)
       const rgba=thumb.getImageData(0,0,w,h).data
       const y=new Uint8Array(w*h)
       let total=0,spikes=0,reversals=0
       for(let k=0;k<y.length;k++){
         y[k]=(rgba[k*4]*2+rgba[k*4+1]*4+rgba[k*4+2])/7
         if(!last)continue
         const diff=y[k]-last[k]
         total+=Math.abs(diff)
         if(Math.abs(diff)>46)spikes++
         if(before&&diff*(last[k]-before[k])< -2304)reversals++
       }
       before=last;last=y
       board.drawImage(small,w*(i%across),h*Math.floor(i/across))
       board.fillStyle='#102335ba'
       board.fillRect(w*(i%across),h*Math.floor(i/across),49,15)
       board.font='10px monospace';board.fillStyle='#f5f6eb'
       board.fillText(g.t.toFixed(3),w*(i%across)+4,h*Math.floor(i/across)+11)
       const state=g.plugins.states.fishing
       frames.push({t:+g.t.toFixed(4),stage:state?.stage,catch:state?.stage==='landing'?state.phase:undefined,mean:+(total/y.length).toFixed(3),spikes,reversals})
     }
     qa.clear()
     return {png:c.toDataURL('image/png').split(',')[1],errors,frames}
   },[n,stride,control])
   assert.equal(info.errors.length,0)
   writeFileSync(out+'/'+mode+'-'+name+'.png',Buffer.from(info.png,'base64'))
   const max=field=>info.frames.reduce((a,b)=>a[field]>b[field]?a:b)
   console.log(name,'peak ΔY',max('mean').mean,'at',max('mean').t,'peak flashes',max('reversals').reversals,'at',max('reversals').t)
   result.push({name,n,stride,control,frames:info.frames})
 }
 await sequence('launch',36)
 await sequence('entry',36)
 await go(()=>qa.advance(24))
 await sequence('jig',24,2,'jig')
 await sequence('swap',24,2,'swap')
 await advanceFish(go,'feint',460)
 await sequence('feint',24)
 await advanceFish(go,'bite',160)
 await sequence('strike',24)
 await sequence('hook',24,1,'hook')
 await advanceFish(go,'rush',156)
 await sequence('rush',24,2,'land')
 await advanceFish(go,'surface',1150)
 await sequence('surface',30,1,'land')
 await advanceFish(go,'landing',310)
 await sequence('lift',24,1)
 await sequence('display',36)
 await sequence('lower',36,1,'release')
 await sequence('release',30)
 await sequence('vanish',30)
 await sequence('return',48)
 await sequence('settle',12)
 writeFileSync(out+'/'+mode+'-sequence.json',JSON.stringify(result,null,1))
 assert.equal((await go(fishState)).stage,'idle')
 assert.ok(result.flatMap(v=>v.frames).some(frame=>frame.catch>.8),'The release returned below the waterline')
 console.log('Continuous time check passed',result.reduce((n,v)=>n+v.n,0),'frames')
}
