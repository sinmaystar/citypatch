import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {chromium} from 'playwright'

// Use the pinned Playwright browser in CI. Developers can use installed Chrome.
export async function launch() {
  const channel = process.env.CITYPATCH_BROWSER ||
    (process.env.CI || existsSync(chromium.executablePath()) ? 'chromium' : 'chrome')
  if (!['chromium','chrome'].includes(channel)) throw new Error('Set CITYPATCH_BROWSER to chromium or chrome')
  const mesa=process.platform==='linux'&&process.env.CITYPATCH_SOFTWARE==='mesa'
  const browser=await chromium.launch({
    channel, headless: true,
    // The Node fixture can request a language missing from glibc's locale
    // archive. Keep Chromium's filesystem encoding independent of page locale.
    ...(process.platform==='linux'?{env:{...process.env,LANG:'C.UTF-8',LC_ALL:'C.UTF-8',
      ...mesa&&{EGL_PLATFORM:'surfaceless',LIBGL_ALWAYS_SOFTWARE:'1'}}}:{}),
    args: ['--force-device-scale-factor=1', '--enable-unsafe-swiftshader',
      ...(mesa?['--enable-webgl','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl-egl']:
        process.env.CITYPATCH_SOFTWARE==='1'?['--use-gl=angle','--use-angle=swiftshader']:[])]
  })
  // Pin the authored fixture language, leaving callers free to exercise any browser locale.
  const newContext=browser.newContext.bind(browser)
  browser.newContext=options=>newContext({locale:'zh-CN',...options})
  return browser
}

if (import.meta.main) {
  const browser = await launch()
  try {
    const page = await browser.newPage()
    const gpu = await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2')
      return gl && gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    })
    if (!gpu) throw new Error('WebGL 2 is unavailable')
    console.log(gpu)
    assert.equal(await page.evaluate(()=>navigator.language),'zh-CN')
    for(const [kind,name] of [['data','CityPatch - 01 滨海湾.jpg'],['blob','CityPatch - 02 維港.jpg']]){
      await page.setContent('<a download>Save</a>')
      const link=page.locator('a')
      await link.evaluate((a,{kind,name})=>{
        a.download=name
        a.href=kind==='data'?'data:image/jpeg;base64,/9j/2Q==':
          URL.createObjectURL(new Blob([Uint8Array.of(255,216,255,217)],{type:'image/jpeg'}))
      },{kind,name})
      const [file]=await Promise.all([page.waitForEvent('download'),link.click()])
      assert.equal(file.suggestedFilename(),name,kind+' download should keep its Unicode name')
      assert.equal(await file.failure(),null)
      await file.delete()
      if(kind==='blob')await link.evaluate(a=>URL.revokeObjectURL(a.href))
    }
    console.log('Browser locale and both Unicode download names verified')
  } finally { await browser.close() }
}
