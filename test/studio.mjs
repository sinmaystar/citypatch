// Rehearse a watched file rejection in an isolated copy of the Studio.
import assert from 'node:assert/strict'
import {existsSync,mkdtempSync,readFileSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {studio} from '../tools/studio.mjs'
import {starter} from '../tools/model-cli.mjs'
import {studioCity,studioDistrict} from './support/studio-district.mjs'
import {newProof,studioDoctor,closeStudio,finish} from '../tools/verification/authoring.mjs'
import {state,walkTo} from '../tools/verification/places.mjs'
import {launch} from './launch.mjs'

const {output,report}=newProof('reload')
const base=mkdtempSync(join(output,'working-'))
const place='blossom'
const copy={
  'zh-CN':{
    details:'编辑未生效 · 查看修复详情',title:'本次编辑未生效',summary:'你仍可在上次有效的预览中试玩。',period:'。',
    help:'修复下方的错误并保存文件，工作台会自动重新检查。',back:'返回预览',
    reload:'街区已更新 · 重新载入',on:'开灯',off:'关灯'
  },
  en:{
    details:'Edit rejected · Repair details',title:'Edit rejected',summary:'The last valid preview is still playable.',period:'. ',
    help:'Fix the error below and save the file. Studio checks saved edits automatically.',back:'Back to preview',
    reload:'District updated · Reload',on:'Light on',off:'Light off'
  },
  'zh-TW':{
    details:'編輯未生效 · 查看修復詳情',title:'這次編輯未生效',summary:'你仍可在上次有效的預覽中試玩。',period:'。',
    help:'修復下方的錯誤並儲存檔案，工作台會自動重新檢查。',back:'返回預覽',
    reload:'街區已更新 · 重新載入',on:'開燈',off:'關燈'
  }
}
const displays={
  desktop:{width:1280,height:800},
  compact:{width:640,height:400},
  touch:{width:390,height:844}
}
let app,browser
function edit(path,data){
  // Exporters replace the old file in a rename.
  writeFileSync(path+'.tmp',typeof data==='string'?data:JSON.stringify(data))
  renameSync(path+'.tmp',path)
}
function monitor(page){
  page.on('pageerror',e=>report.errors.push(e.message))
  page.on('console',m=>{
    if(m.type()==='error'||m.text().includes('[CityPatch i18n]'))report.errors.push(m.text())
  })
  page.on('request',r=>{
    if(!r.url().startsWith(app.url)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))report.errors.push(r.url())
    if(!['GET','HEAD'].includes(r.method()))report.errors.push(r.method()+' '+r.url())
  })
}
async function assertClear(page,notice){
  // Serial layout queries can each cost a full software-rendered frame.
  const selectors=['.citypatch-preview','#title .aux','#city','#walk nav','#walk .where','#action','#keys','#stick','#deck']
  const [box,...controls]=await Promise.all([notice,...selectors.map(selector=>page.locator(selector))]
    .map(locator=>locator.boundingBox()))
  const {width,height}=page.viewportSize()
  assert(box&&box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=height)
  for(const [index,control] of controls.entries()){
    if(!control)continue
    const overlap=box.x<control.x+control.width&&control.x<box.x+box.width&&
      box.y<control.y+control.height&&control.y<box.y+box.height
    assert(!overlap,'Studio update blocks '+selectors[index])
  }
}
async function exercise(display,locale,overlay,lights){
  const words=copy[locale],viewport=displays[display],mobile=display==='touch'
  const name=display+'-'+locale,first=name==='desktop-zh-CN'
  const context=await browser.newContext({viewport,locale,isMobile:mobile,hasTouch:mobile})
  const page=await context.newPage()
  page.setDefaultTimeout(25000)
  monitor(page)
  const event=(action,details={})=>report.events.push({at:new Date().toISOString(),name,action,...details})
  const action=(label,perform,selector)=>{event(label,{selector});return perform()}
  const click=(selector,locator=page.locator(selector))=>action(mobile?'tap':'click',
    ()=>mobile?locator.tap():locator.click(),selector)
  const press=key=>action('press '+key,()=>page.keyboard.press(key))
  const snap=async(frame)=>{
    const label=name+'-'+frame
    await page.screenshot({path:join(output,label+'.png')})
    writeFileSync(join(output,label+'.aria.txt'),(await page.locator('body').ariaSnapshot())+'\n')
    event('frame',{frame:label,revision:app.info.version,url:page.url()})
  }
  const play=page.locator('#city:enabled'),notice=page.locator('#studio-change')
  const dialog=page.getByRole('dialog',{name:words.title})
  const version=page.locator('#studio-version')
  const row=JSON.parse(readFileSync(overlay,'utf8'))[0]
  try{
    report.events.push({...await studioDoctor(app,page,true),name,display,locale,viewport,mobile})
    assert.equal(await page.locator('html').getAttribute('lang'),locale)
    if(first){
      assert.match(await page.locator('.citypatch-preview').innerText(),/私人模型/)
      await snap('private')
      const root=join(base,'cities',studioCity)
      event('save valid district title')
      for(const [code,title] of [['en','South Pavilion'],['zh-CN','南亭'],['zh-TW','南亭']]){
        const catalog=join(root,'locales',code+'.json')
        edit(catalog,{...JSON.parse(readFileSync(catalog)),title})
      }
      const city=join(root,'city.json')
      edit(city,{...JSON.parse(readFileSync(city)),title:'南亭'})
      await page.getByRole('button',{name:'漫游南亭'}).waitFor()
    }
    const draft=locale==='en'
    if(draft){
      await click('#studio-plan')
      await page.locator('#south').fill('0.1')
      assert.equal(await page.locator('#check').getAttribute('data-error'),'false',await page.locator('#check').innerText())
      await click('#trial')
      await page.waitForURL(url=>url.searchParams.get('walk')==='1')
      assert.match(await page.locator('.citypatch-preview').innerText(),/Trial walk/)
    }
    const previous=await version.getAttribute('content')
    await click('#city',play)
    await page.locator('#walk:visible').waitFor()
    if(first)await snap('new-title')
    event('save invalid placement JSON')
    edit(overlay,'[{')
    const opener=page.getByRole('button',{name:words.details})
    await opener.waitFor()
    assert.equal(await version.getAttribute('content'),previous)
    assert.equal(await opener.getAttribute('aria-haspopup'),'dialog')
    await assertClear(page,opener)
    const alert=page.getByRole('alert').filter({hasText:words.summary})
    assert.equal(await alert.textContent(),words.title+words.period+words.summary)
    await snap('diagnosis')
    if(mobile)await click('Repair details',opener)
    else await action('focus and open repair details with Enter',()=>opener.press('Enter'))
    await dialog.waitFor()
    assert(await dialog.getByText(words.summary,{exact:true}).isVisible())
    assert(await dialog.getByText(words.help,{exact:true}).isVisible())
    const detail=dialog.locator('pre')
    assert.match(await detail.innerText(),/\.local\/cities\/practice-lane\/models\.json/)
    const back=dialog.getByRole('button',{name:words.back})
    assert(await back.evaluate(node=>node===node.ownerDocument.activeElement))
    await snap('repair')
    if(first){
      event('save a second invalid edit with repair details open')
      edit(overlay,'invalid')
      await detail.filter({hasText:'"invalid"'}).waitFor()
      assert.equal(await version.getAttribute('content'),previous)
      await snap('retry-rejected')
    }
    if(mobile)await click('Back to preview',back)
    else await press('Escape')
    await dialog.waitFor({state:'hidden'})
    assert(await opener.evaluate(node=>node===node.ownerDocument.activeElement))
    assert(!(await page.locator('#atlas').isVisible()))
    if(draft){
      event('reload the rejected draft')
      await page.reload({waitUntil:'domcontentloaded'})
      await opener.waitFor()
      await play.waitFor()
      assert.equal(await version.getAttribute('content'),previous)
      assert.match(await page.locator('.citypatch-preview').innerText(),/Trial walk/)
      await assertClear(page,opener)
      await snap('draft-reload')
      await click('#city',play)
      await page.locator('#walk:visible').waitFor()
      await assertClear(page,opener)
    }
    if(lights){
      await walkTo({p:page,mobile,action},new RegExp(row.name+'.*'+words.on))
      await assertClear(page,opener)
      if(mobile)await click('[data-bind="KeyE"]')
      else await press('e')
      await state(page,new RegExp(row.name+'.*'+words.off))
    }else event('The light-switch check needs the homes plugin')
    await snap('still-playable')
    if(mobile)await click('#map')
    else await press('m')
    await page.locator('#atlas').waitFor()
    await click('#resume')
    await page.locator('#walk:visible').waitFor()
    if(first)await click('Repair details',opener)
    const repaired=first?'来风阁':'House '+app.info.version
    event('save repaired placement',{placement:repaired})
    edit(overlay,[{...row,name:repaired}])
    const reload=page.getByRole('button',{name:words.reload})
    await reload.waitFor()
    assert(!(await dialog.isVisible()))
    if(first)assert(await reload.evaluate(node=>node===node.ownerDocument.activeElement))
    assert.equal(await version.getAttribute('content'),previous)
    assert(!(await page.locator('#title').isVisible()))
    await assertClear(page,reload)
    await snap('ready')
    await Promise.all([page.waitForEvent('domcontentloaded'),click('Reload',reload)])
    assert.notEqual(await version.getAttribute('content'),previous)
    assert.equal(await page.locator('html').getAttribute('lang'),locale)
    await click('#city',play)
    if(lights)await walkTo({p:page,mobile,action},new RegExp(repaired+'.*'+words.off))
    else await state(page,repaired)
    assert(!(await notice.isVisible()))
    await snap('retained')
  }catch(error){
    await snap('failure').catch(()=>{})
    throw error
  }finally{await context.close()}
}

try{
  const {lights}=studioDistrict(base)
  report.lights=lights
  const {overlay}=starter('my-studio',studioCity,place,base)
  app=await studio({base,place,privateMode:true})
  browser=await launch()
  for(const display of Object.keys(displays)){
    for(const locale of Object.keys(copy))await exercise(display,locale,overlay,lights)
  }
  assert.deepEqual(report.errors,[])
  report.pass=true
}catch(error){
  report.errors.push(error.message)
  throw error
}finally{
  try{try{await browser?.close()}finally{await closeStudio(app)}}
  finally{
    rmSync(base,{recursive:true,force:true})
    report.cleaned=!existsSync(base)&&(!app||!existsSync(app.directory))
    finish(output,report)
  }
  assert(report.cleaned)
}
