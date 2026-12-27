/* global window */
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {build} from 'esbuild'

// Place one repeatable opponent on an isolated level surface. Live
// Singapore maps use the mounted combat plugin and own their encounters.
export async function duel(browser,out,width,height){
 const compiled=await build({entryPoints:['test/sports/duel-scene.js'],bundle:true,write:false,format:'iife'})
 const page=await browser.newPage({viewport:{width,height}})
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 try{
   await page.setContent('<meta charset="utf-8"><body style="margin:0"></body>')
   await page.addScriptTag({content:compiled.outputFiles[0].text})
   const captures=new Set([18,24,29,30,34,39,45,50,56,68,77])
   for(const style of ['punch','blade','dodge']){
     await page.evaluate(style=>window.stageDuel(style),style)
     const samples=[]
     for(let k=0;k<84;k++){
       const capture=captures.has(k)
       samples.push(await page.evaluate(([style,k,capture])=>window.duelFrame(style,k,capture),[style,k,capture]))
       if(capture)await page.screenshot({path:out+'/'+style+'-'+k+'.jpg',quality:95})
     }
     writeFileSync(out+'/'+style+'.json',JSON.stringify(samples,null,1))
     const final=samples.at(-1),counter=Math.max(...samples.map(v=>v.counter)),clash=Math.max(...samples.map(v=>v.clash))
     const freeze=samples.filter(v=>v.hit>0).length,damage=500-final.enemy
     console.log(style,{hp:final.hp,counter,clash,freeze,damage})
     assert.equal(final.hp,100)
     assert.equal(counter,1.5)
     assert.equal(clash,style==='dodge'?0:.43)
     assert.equal(damage,style==='punch'?67:100)
     assert.ok(freeze>=5)
     assert.ok(samples.every(v=>v.gl===0))
   }
   assert.deepEqual(errors,[])
 }finally{await page.close()}
}
