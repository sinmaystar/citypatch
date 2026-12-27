import {t as msg} from './messages.js'
// Software WebGL is common on headless CI, remote desktops and after GPU
// driver resets. Keep full-sized DOM and HUD layers, and honour the player's
// saved graphics preference when a GPU becomes available again.
export function softwareRasterizer(gl){
  const info=gl.getExtension('WEBGL_debug_renderer_info')
  const renderer=gl.getParameter(info?.UNMASKED_RENDERER_WEBGL??gl.RENDERER)
  return /swiftshader|llvmpipe|softpipe|software rasterizer|microsoft basic render driver/i.test(renderer)
}

export function drawingRatio(width,height,requested,software){
  return software?Math.min(requested,Math.sqrt(192000/(width*height))):requested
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
    return {software,settings:{...settings,antialias:!software}}
  }finally{gl.getExtension('WEBGL_lose_context')?.loseContext()}
}
