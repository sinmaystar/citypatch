import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { albumPage } from './gallery/page.mjs'
import { editionId, localDirectory, readReview } from './gallery/review.mjs'

try {
  const [batch, name = batch, ...extra] = process.argv.slice(2)
  if (!batch || extra.length) throw new Error('用法：node test/sg-editions.mjs <素材批次> [影册名称]')
  const id = editionId(name)
  const editions = localDirectory('sg-gallery', { create: true })
  const scratch = mkdtempSync(join(editions, '.album-'))
  const destination = join(editions, id)
  let reserved = false
  try {
    const frames = join(scratch, 'frames')
    mkdirSync(frames)
    const review = readReview(batch, (filename, bytes) => writeFileSync(join(frames, filename), bytes))
    writeFileSync(join(scratch, 'index.html'), albumPage(review))
    mkdirSync(destination)
    reserved = true
    renameSync(scratch, destination)
    reserved = false
  } finally {
    if (reserved) rmSync(destination, { recursive: true })
    rmSync(scratch, { recursive: true, force: true })
  }
  console.log(`打开 test/output/sg-gallery/${id}/index.html`)
} catch (error) {
  console.error(`影册生成失败：${error.code === 'EEXIST' ? '该影册名称已使用，请选择新名称。' : error.message}`)
  process.exitCode = 1
}
