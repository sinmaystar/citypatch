async function digest(data) {
  const hash = await crypto.subtle.digest('SHA-256',data)
  return Array.from(new Uint8Array(hash), n=>n.toString(16).padStart(2,'0')).join('')
}

/** A data licence link must work even if the actual 3D world never loads. */
export function bindDownload(link, archive, t) {
  if (!archive || !link || !globalThis.crypto?.subtle) return
  const label = link.textContent
  const status = document.createElement('span')
  status.setAttribute('role','status')
  link.after(status)
  let working = false
  link.addEventListener('click',async event=>{
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (working) return
    working = true
    status.replaceChildren()
    link.setAttribute('aria-busy','true')
    try {
      const buffers = []
      for (const part of archive.parts) {
        link.textContent = t('map.check',{done:buffers.length+1,total:archive.parts.length})
        const res = await fetch('/'+part.url)
        if (!res.ok) throw Error('HTTP '+res.status)
        const bytes = await res.arrayBuffer()
        if (bytes.byteLength !== part.size || await digest(bytes) !== part.sha256) throw Error('Map part integrity check failed')
        buffers.push(bytes)
      }
      const blob = new Blob(buffers,{type:'application/zip'})
      if (blob.size !== archive.size || await digest(await blob.arrayBuffer()) !== archive.sha256) throw Error('Map archive integrity check failed')
      const a = document.createElement('a')
      const url = URL.createObjectURL(blob)
      a.href = url
      a.download = archive.name
      a.click()
      setTimeout(()=>URL.revokeObjectURL(url),60000)
      status.textContent=' · '+t('map.started')
    } catch (error) {
      const manual = document.createElement('a')
      manual.href = link.href
      manual.textContent = t('map.parts')
      status.replaceChildren(' · '+t('map.failed')+' ',manual)
      console.error('Map download failed',error)
    } finally {
      working = false
      link.textContent = label
      link.removeAttribute('aria-busy')
    }
  })
}
