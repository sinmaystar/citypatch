import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export async function streetTurn(page,shot,out,mode){
   const list=[
      ['atlas',-3272,-610,1.04,.18],
      ['porch',-3276,-607,1.968,.196],
      ['street',-3281,-608,2.219,.341],
      ['pavement',-3262,-594,1.94,.29],
      ['lane',-3239,-583,2.13,.246],
      ['across',-3234,-574,.337,.517],
      ['west',-3299,-612,1.945,.153],
      ['bay',-3187,-692,-2.981,.47],
      ['corner',-3160,-632,-2.40,.522],
      ['lawn',-3151,-507,-.492,.534]
   ]
   for(const extra of process.argv.slice(5)){
      const [name,...values]=extra.split(',')
      list.push([name,...values.map(Number)])
   }
   const results=[]
   for(const [name,x,z,yaw,pitch] of list){
      if(mode.includes('Only')&&['atlas','porch','street','pavement','lane','across','west','bay','corner','lawn'].includes(name))continue
      const before=await page.evaluate(({x,z,yaw,pitch})=>{
         const {g,hud}=qa;qa.clear()
         const sg=g.sg
         g.sg.weather.set({hour:11.14,mode:'clear',rate:0})
         g.arrive({x,z,yaw,pitch})
         g.city.graphics.update(true)
         const p=g.p.clone(),b=sg.inside(p.x,p.z)
         const trial=p.clone()
         const floor=sg.ground(p.x,p.z,p.y+.46)
         sg.push(trial,floor,.439,1.84,.45)
         hud.hidden=true;qa.advance(9)
         return {enter:p.toArray(),floor,inside:b&&[b.x,b.z,b.type,b.name],push:trial.distanceTo(p),after:g.p.toArray(),cam:g.camDist,view:g.hero.visible}
      },{x,z,yaw,pitch})
      await shot(name+'-start')
      const path=await page.evaluate(()=>{
         const {g}=qa
         const values=[]
         qa.clear();qa.push('KeyW')
         for(let i=0;i<139;i++){
            qa.step()
            values.push([g.p.x,g.p.y,g.p.z,g.camDist,+g.hero.visible])
         }
         qa.clear();return values
      })
      await shot(name+'-walk')
      const stats={name,...before,d:Math.hypot(path.at(-1)[0]-path[0][0],path.at(-1)[2]-path[0][2]),hidden:path.filter(q=>!q[4]).length,minCam:Math.min(...path.map(q=>q[3]))}
      results.push({...stats,path})
      console.log(stats)
      if(mode.includes('Strict')){
        assert.ok(!stats.hidden&&stats.minCam>1.92&&stats.d>6)
        assert.ok(stats.push<.024)
      }
   }
   writeFileSync(out+'/paths.json',JSON.stringify(results))
}
