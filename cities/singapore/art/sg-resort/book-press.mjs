/* global window */
// The offline Blender package embeds this generated atlas. The game
// draws it on demand and never depends on a separate PNG request.
import {launch} from '../../../../test/launch.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import {build} from 'esbuild'
const source=await build({
  stdin:{contents:"import {printSheet} from './cities/singapore/places/buildings/bindery.js'; window.artist=printSheet",resolveDir:process.cwd()},
  write:false,format:'iife',bundle:true,platform:'browser',minify:true
})
const browser=await launch()
try{
 const page=await browser.newPage()
 await page.addScriptTag({content:source.outputFiles[0].text})
 const data=await page.evaluate(()=>window.artist().toDataURL())
 const output=new URL('../../../../test/sg-build-output/resort/',import.meta.url)
 mkdirSync(output,{recursive:true})
 writeFileSync(new URL('book-plates.png',output),Buffer.from(data.split(',')[1],'base64'))
}finally{await browser.close()}
