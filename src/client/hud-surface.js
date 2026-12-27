// Canvas extensions draw in the same coordinates on every scene. Keep the
// logical size independent of anti-aliasing and the 3D quality preference.
export class HudSurface{
  hidden=false
  constructor(canvas){
    this.canvas=canvas
    this.ctx=canvas.getContext('2d')
  }
  resize(width=innerWidth,height=innerHeight,density=devicePixelRatio){
    const ratio=Math.min(2,density)
    this.scale=Math.min(1.65,Math.max(.86,Math.min(width/1280,height/720)))
    this.w=width/this.scale
    this.h=height/this.scale
    this.canvas.width=Math.round(width*ratio)
    this.canvas.height=Math.round(height*ratio)
    this.ctx.setTransform(this.canvas.width/this.w,0,0,this.canvas.height/this.h,0,0)
  }
}

// Work in centred HUD coordinates. The scene places permanent labels
// first. World-space annotations compete for the remaining space only
// for this frame, so a dismissed notice immediately frees its rectangle.
export function labelSpace(w,h){
  const boxes=[]
  const reserve=(x,y,width,height)=>boxes.push({x,y,width,height})
  function claim(x,y,width,height){
    if(![x,y,width,height].every(Number.isFinite)||width<=0||height<=0)return false
    if(x<width/2||y<height/2||x+width/2>w||y+height/2>h)return false
    for(const box of boxes){
      if(Math.abs(x-box.x)<(width+box.width)/2+4&&Math.abs(y-box.y)<(height+box.height)/2+4)return false
    }
    reserve(x,y,width,height)
    return true
  }
  return {reserve,claim}
}
