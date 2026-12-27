// Multi-surface on-map walk. Resolve the actual outsoles from the skinned
// character rather than comparing the root transform to its own floor.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
export async function footing(page,shot,out){
 const stops=[
   ['pagoda',-4183.568,-924.13,2.094],['pagodaWest',-4224,-948.2,-1.047],
   ['merlion',-3074,-1295,1.84],['bicycle',-3067.841,-1293.289,-2.29],
   ['jubilee',-3073,-1340,-.14],['jetty',6703.3,-3347.3,2.81],
   ['quay',-3627,-1430,.972],['clarke',-4060,-1619,2.768],
   ['concert',-2891.972,-1564.39,0],['theatre',-2891.972,-1605.229,0],
   ['garage',-3818.544,-315.826,-1.013],['orchard',-5880,-3488,-1.07],
   ['EW9'],['EW7'],['CE1'],['CC2'],['NE4'],['EW14A'],['CG2'],['hill',-11967,-8759,.27]
 ]
 const rows=[]
 for(const [name,X,Z,A] of stops){
   const first=await page.evaluate(({name,X,Z,A})=>{
      const {g,hud}=qa
      const entry=name==='EW14A'?g.sg.rail.codes.get('EW14').gates.find(a=>a.ref==='A'):g.sg.rail.codes.get(name)?.entrance
      const {x,z,yaw}=X==null?entry:{x:X,z:Z,yaw:A}
      window.entry=entry
      qa.clear()
      g.arrive({x,z,yaw,pitch:-.105,raw:true})
      g.city.graphics.update(true);g.strolling=true;qa.advance(19)
      hud.hidden=true;hud.until=0
      const shell=g.hero.getObjectByName('City • shaded walkwear')
      const {position:p,skinIndex:k}=shell.geometry.attributes
      const search=[]
      for(let i=0;i<k.count;i++){
         if((k.getX(i)===4||k.getX(i)===9)&&p.getY(i)<-.894)search.push(i)
      }
      window.contactSample=()=>{
         g.hero.updateMatrixWorld(true);shell.skeleton.update()
         const sole=[Infinity,Infinity],at=[null,null],gap=[Infinity,Infinity]
         const v=g.p.clone()
         for(const j of search){
            const i=k.getX(j)===4?0:1
            shell.applyBoneTransform(j,v.fromBufferAttribute(p,j)).applyMatrix4(shell.matrixWorld)
            if(v.y>=sole[i])continue
            sole[i]=v.y;at[i]=v.toArray()
         }
         for(const i of [0,1]){
            const [x,y,z]=at[i]
            gap[i]=y-g.space.ground(x,z,g.p.y+.34)
         }
         return {at,gap,min:Math.min(...gap),p:g.p.toArray(),air:g.air}
      }
      window.contactView=()=>{
         const c=g.camera,Q=g.hero.getWorldQuaternion(c.quaternion.clone())
         const o=g.p.clone().set(name.startsWith('EW')?.805:1.486,.39,name.startsWith('EW')?1.393:-.976).applyQuaternion(Q)
         c.position.copy(g.p).add(o);c.near=.06;c.fov=25;c.updateProjectionMatrix()
         c.lookAt(g.p.x,g.p.y+.218,g.p.z);c.updateMatrixWorld()
      }
      window.contactView()
      return {name,first:window.contactSample(),near:g.near()?.text}
   },{name,X,Z,A})
   await shot(name)
   if(X==null){
      await page.evaluate(name=>{
         const {g}=qa,c=g.camera
         const a=window.entry
         c.position.set(a.x-Math.sin(a.yaw)*4.16,a.y+1.22,a.z+Math.cos(a.yaw)*4.16)
         c.fov=58;c.updateProjectionMatrix();c.lookAt(a.x,a.y+1.31,a.z);c.updateMatrixWorld()
      },name)
      await shot(name+'Outside')
      if(name==='EW14A'){
         await page.evaluate(()=>{
            const c=qa.g.camera,a=window.entry
            c.position.set(a.x-Math.sin(a.yaw)*9.15,a.y+1.589,a.z+Math.cos(a.yaw)*9.15)
            c.lookAt(a.x,a.y+2.999,a.z);c.updateMatrixWorld()
         })
         await shot(name+'Facade')
      }
   }
   const walk=await page.evaluate(()=>{
      qa.push('KeyW')
      const out=[]
      for(let i=0;i<52;i++){qa.step();out.push(window.contactSample())}
      qa.clear();qa.advance(19)
      window.contactView()
      return {steps:out,last:window.contactSample()}
   })
   await shot(name+'End')
   if(X==null){
      const gate=await page.evaluate(()=>{
         const {g}=qa
         const near=g.near()?.text
         qa.clear();qa.push('KeyE');qa.step();qa.clear();qa.advance(12)
         const rail=g.plugins.states.rail
         const result={near,entered:rail?.phase,code:rail?.station,y:g.p.y}
         return result
      })
      console.log('entrance',name,gate)
      first.gate=gate
   }
   const mm=x=>Math.round(x*1000)
   const steps=walk.steps.filter(f=>!f.air).map(f=>f.min)
   console.log(name,first.first.p.map(x=>+x.toFixed(3)),first.first.gap.map(mm),'steps',mm(Math.min(...steps)),mm(Math.max(...steps)),walk.last.gap.map(mm))
   rows.push({...first,...walk})
 }
 writeFileSync(out+'/footing.json',JSON.stringify(rows))
 for(const {name,first,last,gate} of rows){
   if(gate)assert.equal(gate.entered,'platform',name+' platform')
   if(name==='CE1')assert.ok(first.p[1]>2.125)
   if(name.startsWith('pagoda'))assert.ok(first.p[1]>=2.112,'Raised pavers')
   assert.ok([first,last].every(q=>q.gap.every(Number.isFinite)),name)
 }
}
