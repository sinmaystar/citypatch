import {existsSync} from 'node:fs'
import {chromium} from 'playwright'

// Use the pinned Playwright browser in CI. Developers can use installed Chrome.
export async function launch() {
  const channel = process.env.CITYPATCH_BROWSER ||
    (process.env.CI || existsSync(chromium.executablePath()) ? 'chromium' : 'chrome')
  if (!['chromium','chrome'].includes(channel)) throw new Error('Set CITYPATCH_BROWSER to chromium or chrome')
  const browser=await chromium.launch({
    channel, headless: true,
    args: ['--force-device-scale-factor=1', '--enable-unsafe-swiftshader',
      ...(process.env.CITYPATCH_SOFTWARE==='1'?['--use-gl=angle','--use-angle=swiftshader']:[])]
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
  } finally { await browser.close() }
}
