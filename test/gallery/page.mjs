import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const source = filename => readFileSync(new URL(filename, import.meta.url), 'utf8').replace(/\r\n?/g, '\n')
const style = source('./album.css')
const script = source('./viewer.js')
const escape = value => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]))
const hash = value => createHash('sha256').update(value).digest('base64')
const policy = [
  "default-src 'none'", "img-src file: 'self'", "base-uri 'none'", "form-action 'none'",
  `style-src 'sha256-${hash(style)}'`, `script-src 'sha256-${hash(script)}'`
].join('; ')

function frameMarkup(frame, view) {
  const { title, source, evidence, attribution, filename, width, height } = frame
  const version = { before: '改动前', after: '改动后', single: '' }[view]
  return `<figure data-frame="${view}">
    <button type="button" class="preview" data-open="${view}" aria-label="放大${version}：${escape(title)}">
      <img alt="${escape(title)}" src="frames/${filename}" width="${width}" height="${height}" loading="lazy" decoding="async">
      <span class="enlarge" aria-hidden="true">放大 <span>↗</span></span>
    </button>
    <figcaption>
      <div class="frame-label">${version ? `<strong>${version}</strong>` : ''}<span>${evidence}</span><span>${width} × ${height}</span></div>
      <p class="frame-title">${escape(title)}</p>
      <p class="source">来源 · ${escape(source)}${attribution ?
    ` <a href="${escape(attribution.url)}" target="_blank" rel="noopener noreferrer">${escape(attribution.label)} ↗</a>` : ''}</p>
    </figcaption>
  </figure>`
}

function entryMarkup(entry, feature) {
  const { title, note, frames } = entry
  const isPair = frames.length === 2
  return `<article class="entry${isPair || feature ? ' wide' : ''}">
    <header class="entry-head">
      <div><h3>${escape(title)}</h3>${note ? `<p>${escape(note)}</p>` : ''}</div>
      ${isPair ? '<button type="button" class="compare" data-open="compare">并排查看 <span aria-hidden="true">↗</span></button>' : ''}
    </header>
    <div class="frames${isPair ? ' pair' : ''}">
      ${frames.map((frame, index) => frameMarkup(frame, isPair ? ['before', 'after'][index] : 'single')).join('')}
    </div>
  </article>`
}

export function albumPage({ title, description, groups }) {
  const count = groups.flatMap(group => group.entries.flatMap(entry => entry.frames)).length
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<title>${escape(title)} · CityPatch 视觉审阅</title>
<style>${style}</style>
</head>
<body>
<div class="publication">
  <header class="masthead">
    <strong>CityPatch</strong>
    <span>视觉审阅</span>
  </header>
  <main>
    <header class="intro">
      <div><h1>${escape(title)}</h1>${description ? `<p>${escape(description)}</p>` : ''}</div>
      <div class="index">
        <p>${groups.length} 个主题 <span aria-hidden="true">/</span> ${count} 张原帧</p>
        <nav aria-label="影册目录">${groups.map((group, index) =>
    `<a href="#group-${index + 1}">${escape(group.title)} <span aria-hidden="true">↓</span></a>`
  ).join('')}</nav>
      </div>
    </header>
    ${groups.map((group, index) => `<section class="chapter" id="group-${index + 1}">
      <header class="chapter-head"><h2>${escape(group.title)}</h2>${group.description ? `<p>${escape(group.description)}</p>` : ''}</header>
      <div class="entries">${group.entries.map((entry, entryIndex) => entryMarkup(entry, index === 0 && entryIndex === 0)).join('')}</div>
    </section>`).join('')}
  </main>
  <footer>CityPatch · 本地审阅影册</footer>
</div>
<dialog aria-labelledby="viewer-title">
  <header class="viewer-head"><h2 id="viewer-title"></h2><button type="button" id="close" autofocus>关闭 <span aria-hidden="true">×</span></button></header>
  <div class="viewer-controls">
    <div id="views" role="group" aria-label="对照视图">
      <button type="button" data-view="compare">并排</button>
      <button type="button" data-view="before">改动前</button>
      <button type="button" data-view="after">改动后</button>
    </div>
    <div class="viewer-actions" role="group" aria-label="原图操作">
      <button type="button" id="zoom" aria-pressed="false">100% 原尺寸</button>
      <a id="original" target="_blank" rel="noopener noreferrer">打开原图 <span aria-hidden="true">↗</span></a>
    </div>
  </div>
  <p id="status" aria-live="polite"></p>
  <div id="stage" tabindex="0" role="region" aria-label="原帧查看区域"></div>
</dialog>
<script>${script}</script>
</body>
</html>
`
}
