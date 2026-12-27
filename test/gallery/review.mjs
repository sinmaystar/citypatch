import { lstatSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../test/', import.meta.url))
const evidenceTypes = {
  gameplay: '实玩截图',
  diagnostic: '诊断渲染',
  blender: 'Blender 渲染'
}

export function editionId(value) {
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(value ?? '')) {
    throw new Error('批次和影册名称必须使用小写英文字母、数字或连字符。')
  }
  return value
}

function verify(path, label, predicate, create = false) {
  if (create) {
    try {
      mkdirSync(path)
    } catch (error) {
      if (error.code !== 'EEXIST') throw error
    }
  }
  let stat
  try {
    stat = lstatSync(path)
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error(`${label} 不存在。`)
    throw error
  }
  if (stat.isSymbolicLink() || !predicate(stat)) throw new Error(`${label} 必须是本地普通文件或目录，不接受符号链接。`)
  return path
}

export function localDirectory(name, { create = false } = {}) {
  const output = verify(join(root, 'output'), 'test/output', stat => stat.isDirectory(), create)
  return verify(join(output, editionId(name)), `test/output/${name}`, stat => stat.isDirectory(), create)
}

export function localAlbum(name) {
  const editions = localDirectory('sg-gallery')
  const folder = verify(join(editions, editionId(name)), `影册 ${name}`, stat => stat.isDirectory())
  return verify(join(folder, 'index.html'), 'index.html', stat => stat.isFile())
}

function object(value, path, fields) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${path} 必须是对象。`)
  for (const field of Object.keys(value)) {
    if (!fields.includes(field)) throw new Error(`${path} 不支持字段 ${field}。`)
  }
  return value
}

function list(value, path) {
  if (!Array.isArray(value) || !value.length) throw new Error(`${path} 必须是非空数组。`)
  return value
}

function text(value, path, optional = false) {
  if (optional && value === undefined) return ''
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${path} 必须是非空文本。`)
  if (/(?:file:\/\/|\/(?:Users|home|private|tmp|Volumes)\/|\b[a-z]:\\)/i.test(value)) {
    throw new Error(`${path} 含本机路径，请填写读者可见的来源说明。`)
  }
  return value.trim()
}

function credit(value, path) {
  if (value === undefined) return null
  const { label, url } = object(value, path, ['label', 'url'])
  let parsed
  try {
    if (typeof url === 'string') parsed = new URL(url)
  } catch {
    throw new Error(`${path}.url 必须是公开的 http(s) 链接。`)
  }
  if (!parsed || !['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
    throw new Error(`${path}.url 必须是公开的 http(s) 链接。`)
  }
  return { label: text(label, `${path}.label`), url: parsed.href }
}

function framePath(root, file, label) {
  const parts = typeof file === 'string' ? file.split('/') : []
  const filename = parts.at(-1)
  if (!parts.length || !/\.(?:png|jpe?g)$/i.test(filename) || parts.some(part =>
    !/^[\p{L}\p{N}_][\p{L}\p{N}_ .@~-]*$/u.test(part) || /^references?$/i.test(part)
  )) {
    throw new Error(`${label} 必须是素材目录内的 PNG/JPEG 相对路径。`)
  }
  for (const directory of parts.slice(0, -1)) {
    root = verify(join(root, directory), label, stat => stat.isDirectory())
  }
  return verify(join(root, filename), label, stat => stat.isFile())
}

function pngSize(buffer) {
  const signature = Buffer.from('89504e470d0a1a0a', 'hex')
  const end = Buffer.from('0000000049454e44ae426082', 'hex')
  if (buffer.length >= 45 && buffer.subarray(0, 8).equals(signature) &&
      buffer.readUInt32BE(8) === 13 && buffer.toString('ascii', 12, 16) === 'IHDR' &&
      buffer.subarray(-12).equals(end)) {
    return [buffer.readUInt32BE(16), buffer.readUInt32BE(20)]
  }
}

function jpegSize(buffer) {
  if (buffer[0] !== 0xff || buffer[1] !== 0xd8 || buffer.readUInt16BE(buffer.length - 2) !== 0xffd9) return
  for (let index = 2; index + 4 <= buffer.length && buffer[index] === 0xff;) {
    while (buffer[index] === 0xff) index++
    const marker = buffer[index++]
    if (index + 2 > buffer.length || marker === 0xda) break
    const length = buffer.readUInt16BE(index)
    if (length < 2 || index + length > buffer.length) break
    // Start of frame markers, excluding the Huffman table, arithmetic table and extension.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker) && length >= 8) {
      return [buffer.readUInt16BE(index + 5), buffer.readUInt16BE(index + 3)]
    }
    index += length
  }
}

export function readReview(batch, store) {
  const reviews = localDirectory('sg-review')
  const folder = verify(join(reviews, editionId(batch)), `批次 ${batch}`, stat => stat.isDirectory())
  const manifest = verify(join(folder, 'manifest.json'), 'manifest.json', stat => stat.isFile())
  const frames = verify(join(folder, 'frames'), 'frames', stat => stat.isDirectory())
  let raw
  try {
    raw = JSON.parse(readFileSync(manifest, 'utf8'))
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error('manifest.json 不是有效的 JSON。')
    throw error
  }
  const album = object(raw, 'manifest.json', ['title', 'description', 'groups'])
  const copies = new Map()
  function frame(value, path) {
    const { file, title, source, evidence, attribution } = object(value, path,
      ['file', 'title', 'source', 'evidence', 'attribution'])
    const label = text(title, `${path}.title`)
    const origin = text(source, `${path}.source`)
    if (typeof evidence !== 'string' || !Object.hasOwn(evidenceTypes, evidence)) {
      throw new Error(`${path}.evidence 必须是 gameplay、diagnostic 或 blender。`)
    }
    const attributionLink = credit(attribution, `${path}.attribution`)
    if (!copies.has(file)) {
      const bytes = readFileSync(framePath(frames, file, `${path}.file`))
      const png = /\.png$/i.test(file)
      const dimensions = png ? pngSize(bytes) : jpegSize(bytes)
      if (!dimensions?.every(size => size > 0)) throw new Error(`${path}.file 的内容与 PNG/JPEG 格式不符。`)
      const filename = `frame-${copies.size + 1}${png ? '.png' : '.jpg'}`
      store(filename, bytes)
      copies.set(file, { filename, width: dimensions[0], height: dimensions[1] })
    }
    return { ...copies.get(file), title: label, source: origin, evidence: evidenceTypes[evidence], attribution: attributionLink }
  }
  return {
    title: text(album.title, 'title'),
    description: text(album.description, 'description', true),
    groups: list(album.groups, 'groups').map((value, groupIndex) => {
      const path = `groups[${groupIndex}]`
      const { title, description, entries } = object(value, path, ['title', 'description', 'entries'])
      return {
        title: text(title, `${path}.title`),
        description: text(description, `${path}.description`, true),
        entries: list(entries, `${path}.entries`).map((value, entryIndex) => {
          const entryPath = `${path}.entries[${entryIndex}]`
          const { title, note, image, before, after } = object(value, entryPath, ['title', 'note', 'image', 'before', 'after'])
          const paired = image === undefined && before !== undefined && after !== undefined
          const single = image !== undefined && before === undefined && after === undefined
          if (!paired && !single) throw new Error(`${entryPath} 需要单张 image 或完整的 before 和 after。`)
          return {
            title: text(title, `${entryPath}.title`),
            note: text(note, `${entryPath}.note`, true),
            frames: paired ? [frame(before, `${entryPath}.before`), frame(after, `${entryPath}.after`)]
              : [frame(image, `${entryPath}.image`)]
          }
        })
      }
    })
  }
}
