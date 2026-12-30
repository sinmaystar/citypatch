// Run from the project root with the pinned Playwright browser.
import {build} from 'esbuild'
import {launch} from '../../../test/launch.mjs'
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'

const folder='cities/xian/canopy/'
const browser=await launch()
const records=[]
try{
  const page=await browser.newPage()
  async function bake(name,script,changes){
    const bundle=await build({
      entryPoints:[folder+script+'.js'],format:'iife',globalName:'atlas',
      write:false,bundle:true,loader:{'.webp':'dataurl','.jpg':'dataurl'}
    })
    await page.addScriptTag({content:bundle.outputFiles[0].text})
    const url=await page.evaluate(()=>globalThis.atlas.paint())
    const bytes=Buffer.from(url.split(',')[1],'base64')
    const file=name+'.webp'
    writeFileSync(folder+file,bytes)
    records.push({
      file,sha256:createHash('sha256').update(bytes).digest('hex'),
      source:folder+script+'.js',credit:'CityPatch contributors',
      rights:'Original project material.',changes
    })
  }
  await bake('leaves','brush','Procedurally drawn leaflets, flowers including cherry blossom, seed heads and sprays for ten plants.')
  await bake('crowns','crowns','Two side views and a top view of each procedural crown in model.js in summer and winter, plus clusters of distant trees.')
  writeFileSync(folder+'MEDIA.json',JSON.stringify(records,null,2)+'\n')
}finally{await browser.close()}
