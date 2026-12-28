import {t as msg} from './messages.js'
// Software WebGL is common on headless CI, remote desktops and after GPU
// driver resets. Keep full-sized DOM and HUD layers, and honour the player's
// saved graphics preference when a GPU becomes available again.
export function softwareRasterizer(gl){
  const info=gl.getExtension('WEBGL_debug_renderer_info')
  const renderer=gl.getParameter(info?.UNMASKED_RENDERER_WEBGL??gl.RENDERER)
  return /swiftshader|llvmpipe|softpipe|software rasterizer|microsoft basic render driver/i.test(renderer)
}

// iPad can request the desktop version of a site. Pointer size alone would
// also select touch-screen laptops, which can run the full desktop scene.
export function handheld({userAgent='',platform='',maxTouchPoints=0,userAgentData}={}){
  return !!userAgentData?.mobile||/iPhone|iPad|iPod|Android/i.test(userAgent)||
    (platform==='MacIntel'&&maxTouchPoints>1)
}

export function drawingRatio(width,height,requested,software,compact=false){
  const pixels=software?192000:compact?495000:Infinity
  return Math.min(requested,Math.sqrt(pixels/(width*height)))
}

// Test before requesting the real default framebuffer. Multisample storage
// cannot be changed on a live context. Keep the probe tiny and release it
// immediately so parallel city tabs do not retain an extra WebGL context.
export function surfaceOptions(){
  const probe=document.createElement('canvas')
  probe.width=probe.height=1
  const settings={alpha:false,powerPreference:'high-performance'}
  const gl=probe.getContext('webgl2',settings)
  if(!gl)throw new Error(msg('error.webgl'))
  try{
    const software=softwareRasterizer(gl)
    const compact=handheld(navigator)
    return {software,compact,settings:{...settings,antialias:!software&&!compact}}
  }finally{gl.getExtension('WEBGL_lose_context')?.loseContext()}
}
