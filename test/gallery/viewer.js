/* global document */
const dialog = document.querySelector('dialog')
const title = dialog.querySelector('#viewer-title')
const close = dialog.querySelector('#close')
const stage = dialog.querySelector('#stage')
const views = dialog.querySelector('#views')
const zoom = dialog.querySelector('#zoom')
const original = dialog.querySelector('#original')
const status = dialog.querySelector('#status')
const buttons = [...views.querySelectorAll('button')]
let opener
let frames
let view
let native = false

function show(next) {
  const previous = view
  view = next
  if (view === 'compare') native = false
  const selected = frames.filter(frame => view === 'compare' || frame.dataset.frame === view)
  const canvas = document.createElement('div')
  canvas.className = 'inspect'
  for (const frame of selected) {
    const copy = frame.querySelector('img').cloneNode()
    copy.loading = 'eager'
    if (view === 'compare') {
      const panel = document.createElement('figure')
      const label = document.createElement('figcaption')
      label.textContent = frame.querySelector('.frame-label strong').textContent
      panel.append(copy, label)
      canvas.append(panel)
    } else {
      canvas.append(copy)
    }
  }

  const wasNative = stage.classList.contains('native')
  const scroll = native && wasNative && previous !== 'compare' ? [stage.scrollLeft, stage.scrollTop] : [0, 0]
  stage.classList.toggle('native', native)
  stage.replaceChildren(canvas)
  if (native && !wasNative) {
    stage.scrollTo((stage.scrollWidth - stage.clientWidth) / 2, (stage.scrollHeight - stage.clientHeight) / 2)
  } else {
    stage.scrollTo(...scroll)
  }
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.view === view))
  zoom.setAttribute('aria-pressed', String(native))
  zoom.parentElement.hidden = view === 'compare'
  if (view === 'compare') {
    status.textContent = '选择一侧可查看原尺寸。'
    original.removeAttribute('href')
  } else {
    const image = canvas.querySelector('img')
    original.href = image.getAttribute('src')
    status.textContent = `${image.alt} · ${image.getAttribute('width')} × ${image.getAttribute('height')}${native ? ' · 滚动查看原图细节' : ''}`
  }
}

for (const button of document.querySelectorAll('[data-open]')) {
  button.addEventListener('click', () => {
    opener = button
    const entry = button.closest('article')
    frames = [...entry.querySelectorAll('[data-frame]')]
    title.textContent = entry.querySelector('h3').textContent
    views.hidden = frames.length === 1
    native = false
    view = null
    dialog.showModal()
    show(button.dataset.open)
    close.focus()
  })
}

for (const button of buttons) button.addEventListener('click', () => show(button.dataset.view))
zoom.addEventListener('click', () => {
  native = !native
  show(view)
})
close.addEventListener('click', () => dialog.close())
dialog.addEventListener('close', () => {
  // The close event can arrive after a keyboard user opens the next frame.
  if (dialog.open) return
  stage.replaceChildren()
  opener.focus()
})
