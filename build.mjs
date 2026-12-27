import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {discover} from './tools/cities.mjs'
import {packPage,standardTemplate} from './tools/build/packs.mjs'
import {stage,site} from './tools/build/site.mjs'
import {buildSurvey,editionArchive} from './tools/build/survey.mjs'
import {pagePath} from './tools/installation.mjs'

const flags=new Set(process.argv.slice(2))
const test=flags.has('--test'),profile=flags.has('--profile')
const privateMode=flags.has('--private')
if(privateMode&&(!flags.has('--web')||test||process.env.CITYPATCH_BUILD_DIR)){
  throw Error('Private preview can only write test/output/private')
}
const content=await discover({privateMode})
if(!content.playable.length)throw Error('An edition needs at least one playable city. Run npm run check:cities to inspect imports.')
const home=content.playable[0].city.id
const version=JSON.parse(readFileSync('package.json','utf8')).version

async function compile(output,scratch){
  const plugins=test&&(flags.has('--study')||flags.has('--uniform-check'))?
    (await import('./test/support/graphics.mjs')).capturePlugins(flags):[]
  const options={output,scratch,test,profile,plugins}
  for(const pack of output?content.playable:[content.playable[0]]){
    const {city}=pack
    const view=content.scenes.get(city.id)
    let survey
    if(city.preset==='survey'&&!test){
      const archive=editionArchive(pack,view)
      if(output)survey=buildSurvey(output,scratch,pack,home,archive)
      else{
        archive.write(archive.name)
        survey={name:archive.name}
      }
    }
    const template=view?.template?
      await view.template({...options,pack,survey}):
      await standardTemplate({...options,pack})
    const html=packPage(template,{...pack,archive:survey},content,output)
    if(output)output.page(city.id,pagePath(city.id,home),html)
    else{
      const path=test?join('test','local.html'):'index.html'
      writeFileSync(path,html)
      console.log('Built standalone '+city.name+' · '+(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB')
    }
  }
}
if(flags.has('--web')){
  const target=privateMode?'test/output/private':process.env.CITYPATCH_BUILD_DIR||(test?'test/output/qa':'dist')
  await stage(target,async(directory,scratch)=>{
    const output=site(directory,privateMode?'private':test?'simulation':'production',version)
    await compile(output,scratch)
    output.finish()
  })
}else await compile()
