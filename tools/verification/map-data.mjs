import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {verifyArchive} from '../build/survey.mjs'
import {digest} from '../build/site.mjs'
import {readCatalog} from '../locales.mjs'
import {enter} from './enter.mjs'

// Use the player's downloaded bytes. Do not import or execute any code in
// the archive. Both standard exports and curated archives have a survey,
// source notes, a reader, and a list of independently verifiable file hashes.
export async function download(ui,scope){
  const {click,p,report,root,run,show,locale}=ui
  const city=report.city,manifest=run.build.maps[city]
  const survey=JSON.parse(readFileSync(join('cities',city,'survey.json')))
  assert(!report.requests.some(r=>r.pathname.includes('-survey-')&&r.pathname.endsWith('.bin')),'Unexpected map prefetch')
  const link=scope+' [data-map-archive]'
  await show(link)
  const [file]=await Promise.all([p.waitForEvent('download',{timeout:60000}),click(link)])
  const name=file.suggestedFilename()
  assert.equal(name,manifest.name)
  const path=join(root,name)
  await file.saveAs(path)
  const archive=readFileSync(path),sha256=digest(archive)
  assert.equal(sha256,manifest.sha256)
  const parts=report.requests.filter(r=>/-survey-\d+\.bin$/.test(r.pathname)).map(r=>r.pathname.slice(1))
  assert.deepEqual(parts,manifest.parts)
  const {files,checksums,stats}=verifyArchive(path,city,survey.sha256)
  report.effects.download={name,size:archive.length,sha256,parts,files,checksums}
  report.effects.survey={...survey,...stats,archive:sha256,parts}
  ui.note('verify browser download, CRCs, file inventory and survey identity')
  const status=p.locator(scope+' [role="status"]')
  await status.waitFor()
  assert((await status.innerText()).includes(readCatalog('src/client/locales')[locale]['map.started']))
}

export async function mapDownload(ui,fromAtlas){
  const {p,report,press,click,show,hide,snap}=ui
  const area=fromAtlas?'#atlas':'#title'
  if(fromAtlas){
    await enter(ui)
    await press('m')
    await show(area)
    await snap('atlas')
  }
  const direct=await p.locator(area+' [data-sources]').isVisible()
  const dialog=direct?'#sources':'#cities'
  if(!direct){
    const credit=p.locator(area+' [data-survey-credit]')
    await credit.waitFor({state:'visible'})
    assert.match(await credit.innerText(),/© OpenStreetMap contributors/i)
    assert.equal(await credit.getAttribute('href'),'https://www.openstreetmap.org/copyright')
    assert.equal(await credit.locator('i').textContent(),readCatalog('src/client/locales')[ui.locale]['sources.short'])
    await snap('visible-attribution')
  }
  await click(area+(direct?' [data-sources]':' [data-survey-credit]'))
  await show(dialog)
  const credits=await p.locator(dialog).innerText()
  assert.match(credits,/OpenStreetMap contributors/)
  assert.match(credits,/ODbL 1\.0/)
  await snap('licences')
  const places=JSON.parse(readFileSync(join('cities',report.city,'models.json')))
  if(!direct)await click('#cities summary')
  const notices=p.locator(dialog+' .runtime-notices')
  await notices.waitFor({state:'visible'})
  assert.equal(await notices.textContent(),readFileSync('THIRD_PARTY_NOTICES.txt','utf8'))
  if(places.length){
    for(const id of new Set(places.map(q=>q.model))){
      const model=JSON.parse(readFileSync(join('models',id,'model.json')))
      const row=p.locator(dialog+' [data-model-credit="'+id+'"]')
      await row.scrollIntoViewIfNeeded()
      const text=await row.innerText()
      assert(text.includes(model.name)&&text.includes(model.author))
      if(model.rights==='original')assert(text.includes(readCatalog('src/client/locales')[ui.locale]['city.original']))
    }
    await snap('credits')
  }
  await download(ui,dialog)
  await snap('downloaded')
  if(fromAtlas)await press('Escape')
  else await click(dialog+' button:first-of-type')
  await hide(dialog)
  await show(fromAtlas?'#atlas':'#city:enabled')
  await snap('returned')
}
