import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { launch } from './launch.mjs'
import { editionId, localAlbum, localDirectory } from './gallery/review.mjs'

async function inspectNative(image) {
  const size = await image.evaluate(async node => {
    await node.decode()
    return {
      width: node.getBoundingClientRect().width, height: node.getBoundingClientRect().height,
      originalWidth: node.naturalWidth, originalHeight: node.naturalHeight
    }
  })
  assert.deepEqual([size.width, size.height], [size.originalWidth, size.originalHeight])
  return size
}

const [name, ...extra] = process.argv.slice(2)
if (!name || extra.length) throw new Error('Usage: node test/sg-gallery.mjs <album>')
const id = editionId(name)
const album = localAlbum(id)
const url = pathToFileURL(album).href
const output = localDirectory('sg-gallery-checks', { create: true })
const proof = join(output, id + '-' + Date.now())
mkdirSync(proof)
const browser = await launch()
const checks = { browser: browser.version(), album: id, layouts: [] }
try {
  for (const { name, width, height, touch } of [
    { name: 'desktop', width: 1440, height: 900, touch: false },
    { name: 'portrait', width: 393, height: 852, touch: true },
    { name: 'narrow', width: 320, height: 568, touch: true }
  ]) {
    const context = await browser.newContext({
      viewport: { width, height }, isMobile: touch, hasTouch: touch, offline: true
    })
    const page = await context.newPage()
    page.setDefaultTimeout(8000)
    const check = { name, width, height, touch, actions: [], requests: [], errors: [] }
    checks.layouts.push(check)
    const snap = suffix => page.screenshot({ path: join(proof, `${name}-${suffix}.png`) })
    const activate = locator => touch ? locator.tap() : locator.press('Enter')
    page.on('console', event => { if (event.type() === 'error') check.errors.push(event.text()) })
    page.on('pageerror', error => check.errors.push(error.message))
    page.on('requestfailed', request => check.errors.push(request.failure()?.errorText))
    page.on('request', request => {
      const address = new URL(request.url())
      check.requests.push(address.protocol === 'file:' ? relative(dirname(album), fileURLToPath(address)) : address.href)
    })
    try {
      await page.goto(url)
      assert(await page.getByRole('heading', { level: 1 }).isVisible())
      const images = page.locator('main img')
      const decoded = await images.evaluateAll(all => Promise.all(all.map(async image => {
        image.loading = 'eager'
        await image.decode()
        return [image.naturalWidth, image.naturalHeight,
          Number(image.getAttribute('width')), Number(image.getAttribute('height'))]
      })))
      assert(decoded.length > 0)
      for (const [naturalWidth, naturalHeight, declaredWidth, declaredHeight] of decoded) {
        assert(naturalWidth > 0 && naturalHeight > 0)
        assert.deepEqual([naturalWidth, naturalHeight], [declaredWidth, declaredHeight])
      }
      check.decoded = decoded.map(([width, height]) => ({ width, height }))
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
      await snap('album')
      await activate(page.getByRole('navigation', { name: '影册目录' }).getByRole('link').last())
      assert.match(new URL(page.url()).hash, /^#group-\d+$/)
      check.actions.push('Opened the last group via the album index')
      const article = page.getByRole('article').first()
      const compare = page.getByRole('button', { name: '并排查看' })
      const hasPair = await compare.count() > 0
      const pairedArticle = page.getByRole('article').filter({ has: compare }).first()
      const subject = hasPair ? pairedArticle : article
      const opener = hasPair ? subject.getByRole('button', { name: '并排查看' }) : subject.getByRole('button', { name: /^放大/ }).first()
      const dialog = page.getByRole('dialog')
      await activate(opener)
      assert(await dialog.isVisible())
      assert.equal(await dialog.getByRole('heading').textContent(), await subject.getByRole('heading').textContent())
      const display = dialog.getByRole('region', { name: '原帧查看区域' })
      if (hasPair) {
        assert.equal(await display.getByRole('img').count(), 2)
        assert.deepEqual(await display.locator('figcaption').allTextContents(), ['改动前', '改动后'])
        const sides = await display.getByRole('img').evaluateAll(all => Promise.all(all.map(async image => {
          await image.decode()
          const box = image.getBoundingClientRect()
          return { left: box.left, top: box.top }
        })))
        assert(touch ? sides[1].top > sides[0].top : sides[1].left > sides[0].left)
        await snap('pair')
        for (const name of ['改动前', '改动后']) {
          await activate(dialog.getByRole('button', { name, exact: true }))
          assert.equal(await display.getByRole('img').count(), 1)
          assert.equal(await dialog.getByRole('button', { name, exact: true }).getAttribute('aria-pressed'), 'true')
          check.actions.push(`Selected ${name} via ${touch ? 'touch' : 'keyboard'}`)
        }
      }
      const viewerImage = display.getByRole('img')
      await viewerImage.evaluate(image => image.decode())
      const zoom = dialog.getByRole('button', { name: '100% 原尺寸' })
      await activate(zoom)
      check.native = await inspectNative(viewerImage)
      assert.equal(await zoom.getAttribute('aria-pressed'), 'true')
      if (await display.evaluate(node => node.scrollWidth > node.clientWidth)) {
        const initial = await display.evaluate(node => node.scrollLeft)
        if (touch) {
          const { x, y, width, height } = await display.boundingBox()
          const client = await context.newCDPSession(page)
          const point = fraction => ({ x: x + width * fraction, y: y + height / 2 })
          try {
            await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(.8)] })
            for (const fraction of [.68, .56, .44, .32, .2]) {
              await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point(fraction)] })
            }
            await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
          } finally {
            await client.detach()
          }
        } else {
          await display.focus()
          await page.keyboard.press('ArrowRight')
        }
        await page.waitForFunction(position => document.querySelector('#stage').scrollLeft > position, initial)
        check.actions.push(`Panned the original with ${touch ? 'a browser touch swipe' : 'ArrowRight'}`)
      }
      await snap('native')
      if (!touch) {
        const original = page.waitForEvent('popup')
        await activate(dialog.getByRole('link', { name: '打开原图' }))
        const popup = await original
        try {
          const path = new URL(await viewerImage.getAttribute('src'), url).href
          assert.equal(await popup.getByRole('img').evaluate(image => image.decode().then(() => image.currentSrc)), path)
          check.actions.push('Opened the selected original in a separate tab')
        } finally {
          await popup.close()
        }
        await page.keyboard.press('Escape')
      } else {
        await activate(dialog.getByRole('button', { name: /^关闭/ }))
      }
      assert.equal(await dialog.count(), 0)
      assert(await opener.evaluate(node => node === document.activeElement))
      check.actions.push(`Closed via ${touch ? 'touch' : 'Escape'} and restored focus`)
      const single = page.getByRole('button', { name: /^放大：/ }).first()
      if (hasPair && await single.count()) {
        await activate(single)
        assert.equal(await display.getByRole('img').count(), 1)
        assert.equal(await dialog.getByRole('button', { name: '改动前', exact: true }).count(), 0)
        await snap('single-fit')
        await activate(zoom)
        check.singleNative = await inspectNative(viewerImage)
        await snap('single-native')
        await activate(dialog.getByRole('button', { name: /^关闭/ }))
        assert(await single.evaluate(node => node === document.activeElement))
        check.actions.push('Opened a single frame with the same viewer and restored focus on close')
      }
      assert.deepEqual(check.errors, [])
      assert(check.requests.some(path => path.startsWith('frames/')))
      assert(check.requests.every(path => path === 'index.html' || /^frames\/frame-\d+\.(png|jpg)$/.test(path)))
      check.requests = [...new Set(check.requests)]
    } finally {
      await context.close()
    }
  }
  checks.result = 'PASS'
} finally {
  await browser.close()
  writeFileSync(join(proof, 'checks.json'), JSON.stringify(checks, null, 2) + '\n')
  console.log(relative(process.cwd(), proof))
}
