import {handheld} from '../../engine/display.js'

// Offline embeds and model studios use one data URL. Published surfaces can
// supply a compact second URL without downloading both copies.
export function textureSource(asset){
  return Array.isArray(asset)?asset[handheld(globalThis.navigator)?1:0]:asset
}

// UVs remain in the artist's coordinate system. Limit the backing store
// before the first stroke, including sheets on hidden vehicles and signs.
export function paintSheet(width,height){
  const canvas=document.createElement('canvas')
  const scale=handheld(globalThis.navigator)?0.5:1
  canvas.width=Math.ceil(width*scale)
  canvas.height=Math.ceil(height*scale)
  if(scale!==1)canvas.getContext('2d')?.scale(canvas.width/width,canvas.height/height)
  return canvas
}
