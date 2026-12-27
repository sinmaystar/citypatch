import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import {
  existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync
} from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { PNG } from 'pngjs'

test('local Singapore review album preserves originals and rejects unsafe manifests', async t => {
  const batch = `contract-${randomUUID()}`
  const folder = join('test/output/sg-review', batch)
  const frames = join(folder, 'frames')
  const album = join('test/output/sg-gallery', batch)
  const rejected = `${batch}-rejected`
  mkdirSync(frames, { recursive: true })
  t.after(() => {
    rmSync(folder, { recursive: true, force: true })
    rmSync(album, { recursive: true, force: true })
    rmSync(join('test/output/sg-gallery', rejected), { recursive: true, force: true })
  })
  const image = new PNG({ width: 2, height: 3 })
  image.data.fill(255)
  const original = PNG.sync.write(image)
  writeFileSync(join(frames, 'local.png'), original)
  writeFileSync(join(frames, 'disguised.png'), '<svg xmlns="http://www.w3.org/2000/svg"></svg>')
  symlinkSync('local.png', join(frames, 'link.png'))
  mkdirSync(join(frames, 'references'))
  writeFileSync(join(frames, 'references', 'local.png'), original)

  const frame = {
    file: 'local.png', title: '树冠 & 水雾', source: 'Contract fixture', evidence: 'diagnostic',
    attribution: { label: '公开署名', url: 'https://example.invalid/credits' }
  }
  const manifest = entry => ({
    title: '本地 <script>影册</script>',
    groups: [{ title: '星耀樟宜', entries: [{ title: '森林谷', ...entry }] }]
  })
  function generate(value, name, source = batch) {
    writeFileSync(join(folder, 'manifest.json'), JSON.stringify(value))
    return spawnSync(process.execPath, ['test/sg-editions.mjs', source, name], { encoding: 'utf8' })
  }

  await t.test('creates an offline album with an escaped title, credit, labeled pair and byte-exact originals', () => {
    const run = generate(manifest({ before: frame, after: { ...frame, evidence: 'gameplay' } }), batch)
    assert.equal(run.status, 0, run.stderr)
    const html = readFileSync(join(album, 'index.html'), 'utf8')
    assert.match(html, /本地 &lt;script&gt;影册&lt;\/script&gt;/)
    assert.match(html, /树冠 &amp; 水雾/)
    assert.match(html, /实玩截图/)
    assert.match(html, /诊断渲染/)
    assert.match(html, /改动前/)
    assert.match(html, /改动后/)
    assert.match(html, /href="https:\/\/example\.invalid\/credits"/)
    assert(!html.includes(folder))
    assert(!html.includes(frame.file))
    assert.deepEqual(readdirSync(join(album, 'frames')), ['frame-1.png'])
    assert.deepEqual(readFileSync(join(album, 'frames/frame-1.png')), original)
    const duplicate = generate(manifest({ image: frame }), batch)
    assert.equal(duplicate.status, 1)
    assert.match(duplicate.stderr, /影册名称已使用/)
    assert.equal(readFileSync(join(album, 'index.html'), 'utf8'), html)
  })

  const invalid = [
    ['remote image', { image: { ...frame, file: 'https://example.invalid/image.png' } }, /PNG\/JPEG 相对路径/],
    ['absolute image path', { image: { ...frame, file: '/local.png' } }, /PNG\/JPEG 相对路径/],
    ['traversal', { image: { ...frame, file: '../frames/local.png' } }, /PNG\/JPEG 相对路径/],
    ['reference directory', { image: { ...frame, file: 'references/local.png' } }, /PNG\/JPEG 相对路径/],
    ['link', { image: { ...frame, file: 'link.png' } }, /不接受符号链接/],
    ['missing image', { image: { ...frame, file: 'missing.png' } }, /file 不存在/],
    ['disguised SVG', { image: { ...frame, file: 'disguised.png' } }, /内容与 PNG\/JPEG 格式不符/],
    ['active credit URL', { image: { ...frame, attribution: { label: '链接', url: 'javascript:0' } } }, /公开的 http\(s\) 链接/],
    ['source that leaks a machine path', { image: { ...frame, source: 'file:///private/local.png' } }, /含本机路径/],
    ['unclassified evidence', { image: { ...frame, evidence: 'photo' } }, /evidence 必须是/],
    ['one-sided pair', { before: frame }, /完整的 before 和 after/],
    ['ambiguous single and pair', { image: frame, before: frame, after: frame }, /完整的 before 和 after/]
  ]
  for (const [name, entry, diagnostic] of invalid) {
    await t.test(`rejects ${name} without a published album`, () => {
      const run = generate(manifest(entry), rejected)
      assert.equal(run.status, 1, run.stderr)
      assert.match(run.stderr, diagnostic)
      assert(!existsSync(join('test/output/sg-gallery', rejected)))
    })
  }
})
