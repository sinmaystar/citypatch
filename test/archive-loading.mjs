// Simulated delivery failures, not launch receipts. The early licence link
// must survive an unavailable 3D client and a corrupt first download part.
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import {languages,translator} from '../src/engine/locale.js'
import {readCatalog} from '../tools/locales.mjs'
import {digest} from '../tools/build/site.mjs'

export async function faultyArchive({app,browser,report,root,build}){
  const navigation=readCatalog('src/client/locales')
  report.archives=[]
  for(const [city,archive] of Object.entries(build.maps)){
    const names=readCatalog(join('cities',city,'locales'))
    const ctx=await browser.newContext({locale:'zh-TW',isMobile:true,hasTouch:true,viewport:{width:360,height:784}})
    const errors=[]
    try{
      const p=await ctx.newPage()
      p.on('pageerror',err=>errors.push(err.message))
      p.on('console',m=>{if(m.text().includes('[CityPatch i18n]'))errors.push(m.text())})
      const route=build.routes[city]
      const html=readFileSync('dist'+route+'index.html','utf8')
      const [,module]=html.match(/<script type="module" src="(\/assets\/[^"]+\.js)"/)
      await p.route(new URL(module,app.url).href,r=>r.fulfill({status:503,body:'Unreachable'}))
      await p.route(new URL(archive.parts[0],app.url).href,r=>r.fulfill({status:200,body:'Wrong file'}),{times:1})
      await p.goto(new URL(route,app.url).href)
      await p.getByRole('alert').waitFor()
      const direct=await p.locator('#title [data-sources]').count()
      await p.tap(direct?'#title [data-sources]':'#error [data-action="choose"]')
      await p.tap('[data-map-archive]')
      const manual=p.locator('[data-map-archive] + [role="status"]')
      await manual.locator('a').waitFor()
      assert((await manual.innerText()).includes(navigation['zh-TW']['map.failed']))
      assert.equal(await manual.locator('a').innerText(),navigation['zh-TW']['map.parts'])
      await p.screenshot({path:join(root,city+'-interrupted.png')})
      await manual.locator('a').tap()
      await p.waitForURL(new URL(archive.page,app.url).href)
      for(const locale of ['zh-TW','en','zh-CN']){
        if(locale!=='zh-TW'){
          await Promise.all([p.waitForNavigation(),p.locator('#language').selectOption(locale)])
        }
        const t=translator('archive',navigation,locale)
        const title=t('archive.title',{city:names[locale].title})
        assert.equal(await p.locator('html').getAttribute('lang'),locale)
        assert.equal(await p.title(),'CityPatch · '+title)
        assert.equal(await p.locator('h1').innerText(),title)
        assert.equal(await p.locator('main p').first().innerText(),t('archive.guide',{name:archive.name}))
        assert.equal(await p.locator('footer p').last().innerText(),t('archive.license'))
        assert.equal(await p.locator('code').last().innerText(),archive.sha256)
        assert.equal(await p.locator('a[rel=home]').getAttribute('href'),route)
        assert.equal(await p.locator('a[download]').count(),archive.parts.length)
        assert(await p.evaluate(()=>globalThis.document.documentElement.scrollWidth<=globalThis.innerWidth))
        const base=join(root,city+'-manual-'+locale)
        await p.screenshot({path:base+'.png',fullPage:true})
        writeFileSync(base+'.aria.txt',await p.locator('body').ariaSnapshot())
        report.archives.push({city,locale,title})
      }
      const [file]=await Promise.all([p.waitForEvent('download'),p.locator('a[download]').first().tap()])
      assert.equal(file.suggestedFilename(),'survey-01.bin')
      assert.equal(digest(readFileSync(await file.path())),digest(readFileSync(join('dist',archive.parts[0]))))
      assert.deepEqual(errors,[])
    }finally{await ctx.close()}
    const plain=await browser.newContext({javaScriptEnabled:false})
    try{
      const p=await plain.newPage()
      await p.goto(new URL(archive.page,app.url).href)
      const text=await p.locator('body').innerText()
      for(const locale of languages)assert(text.includes(translator('archive',navigation,locale)('archive.guide',{name:archive.name})))
      assert.equal(await p.locator('a[download]').count(),archive.parts.length)
    }finally{await plain.close()}
  }
}
