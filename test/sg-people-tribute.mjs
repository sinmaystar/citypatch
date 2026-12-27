import {kranjiPoint,memorial} from '../cities/singapore/places/heritage/kranji-plan.js'
import {writeFileSync as write} from 'node:fs'
import assert from 'node:assert/strict'
export async function tribute(page,shot,out,mode){
 const visit=await page.evaluate(([p,yaw])=>{
    const {g,hud}=qa
    qa.clear()
    g.sg.weather.set({mode:'clear',hour:11.323,rate:0})
    g.arrive({...p,y:28+1.316,yaw,pitch:-.213,raw:true})
    g.city.graphics.update(true);qa.advance(14)
    hud.hidden=true
    return [g.p.toArray(),g.near()?.text]
 },[kranjiPoint(0,7.93),Math.PI-.1746-memorial.wing])
 console.log(visit)
 assert.match(visit[1],/兰花/)
 const press=()=>page.evaluate(()=>{qa.clear();qa.push('KeyE');qa.advance(1);qa.clear();qa.advance(1)})
 await press()
 const sample=async (n,detail)=>page.evaluate(([n,detail])=>{
    const {g}=qa
    const arm=g.scene.getObjectByName('Forearm • offering'),palm=g.scene.getObjectByName('Hand • orchid stem')
    const flower=g.scene.getObjectByName('White orchid • Singapore Memorial')
    if(!arm||!palm||!flower)throw Error('Offering geometry did not mount')
    const rows=[]
    const v=g.p.clone(),q=g.p.clone(),P=g.p.clone()
    for(let i=0;i<n;i++){
       qa.step()
       const state=g.plugins.states.remembrance
       const row={t:g.t,eye:g.camera.position.toArray(),laid:state.laid,present:palm.visible}
       if(palm?.visible){
          row.p=palm.position.toArray()
          row.f=palm.morphTargetInfluences[0]
          row.a=palm.quaternion.toArray()
          const base=flower.position.y
          for(const [mesh,name] of [[palm,'hand'],[arm,'arm']]){
             let minY=Infinity,where=0,minZ=Infinity,tooClose=0
             mesh.updateWorldMatrix(true,false)
             const p=mesh.geometry.attributes.position,m=mesh.geometry.morphAttributes.position?.[0]
             for(let j=0;j<p.count;j+=detail?1:7){
                P.fromBufferAttribute(p,j)
                if(m)mesh.getVertexPosition(j,P)
                P.applyMatrix4(mesh.matrixWorld)
                if(P.y<minY){minY=P.y;where=j}
                v.copy(P).applyMatrix4(g.camera.matrixWorldInverse)
                if(-v.z<minZ)minZ=-v.z
                if(-v.z<.058&&Math.abs(v.x)<.066&&Math.abs(v.y)<.05)tooClose++
             }
             row[name]=[minY-29.316,where,minZ,tooClose]
          }
          row.base=base
          const start=56*18,span=26*49
          const stem=flower.geometry.attributes.position
          const points=[]
          flower.updateWorldMatrix(true,false)
          for(let k=0;k<4;k++){
             const a=v.clone().set(0,0,0)
             for(let j=0;j<7;j++)a.add(P.fromBufferAttribute(stem,7*k+j))
             a.multiplyScalar(1/7).applyMatrix4(flower.matrixWorld)
             points.push(palm.worldToLocal(a))
          }
          const AB=v.clone(),R=v.clone()
          row.pads=[]
          for(let i=0;i<5;i++){
             let contact=Infinity
             for(let j=0;j<span;j+=detail?1:6){
                palm.getVertexPosition(start+i*span+j,P)
                for(let k=0;k<3;k++){
                   AB.subVectors(points[k+1],points[k])
                   const t=Math.min(1,Math.max(0,R.subVectors(P,points[k]).dot(AB)/AB.lengthSq()))
                   const d=R.addScaledVector(AB,-t).length()
                   contact=Math.min(contact,d-(.0054-(k+t)*.0035/14))
                }
             }
             row.pads.push(+contact.toFixed(6))
          }
       }
       rows.push(row)
    }
    return rows
 },[n,detail])
 const timeline=[]
 const start=await page.evaluate(()=>qa.g.t-2/60)
 let i=-1
 const frames=mode.includes('Motion')?[0,12,29,...Array.from({length:111},(_,i)=>30+i),152,187,214,253]:
    [0,29,39,49,56,60,68,74,81,88,92,96,100,104,108,112,116,121,127,137,158,211,253]
 for(const j of frames){
    const rows=await sample(j-i,mode.includes('Strict'))
    timeline.push(...rows.map(row=>({...row,t:row.t-start})))
    i=j
    await shot('put'+String(j).padStart(3,'0'))
 }
 write(out+'/timeline.json',JSON.stringify(timeline))
 await press()
 const leave=await page.evaluate(()=>{
   qa.advance(27)
   const {g}=qa
   return [g.near()?.text,g.plugins.states.remembrance.laid,g.scene.getObjectByName('White orchid • Singapore Memorial').visible,
     g.hero.visible,!!g.plugins.id]
 })
 await shot('out')
 console.log(leave)
 assert.match(leave[0],/静思/)
 assert.deepEqual(leave.slice(1),[true,true,true,false])
 await press()
 const repeat=await page.evaluate(()=>{
   qa.advance(86)
   const {g}=qa,{visiting,laid}=g.plugins.states.remembrance
   return [visiting,laid,!!g.scene.getObjectByName('Hand • orchid stem')?.visible]
 })
 assert.deepEqual(repeat,[true,true,false])
 await press()
 const alive=timeline.filter(r=>r.present)
 const minA=Math.min(...alive.map(q=>q.arm[0])),minP=Math.min(...alive.map(q=>q.hand[0]))
 const near=alive.filter(q=>q.arm[3]||q.hand[3]).length
 console.log({frames:alive.length,minA,minP,near})
 if(mode.includes('Strict')){
   assert.ok(minA>-.0001&&minP>-.0001)
   assert.equal(near,0)
   for(const q of alive){
      for(const i of [0,4]){
         if(q.t<1.635)assert.ok(q.pads[i]<.0001)
         if(q.t>1.803)assert.ok(q.pads[i]>.0008)
      }
      assert.ok(q.pads.every(n=>n>-.00076))
   }
 }
}

