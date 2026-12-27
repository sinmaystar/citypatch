import test from 'node:test'
import assert from 'node:assert/strict'
import {HudSurface} from '../../src/client/hud-surface.js'

test('HUD labels, pointer locations and view centres survive rotation and fractional device pixels',()=>{
  let factor
  const canvas={getContext:()=>({setTransform(x,xy,yx,y){factor={x,y}}})}
  const hud=new HudSurface(canvas)
  for(const [w,h] of [[320,568],[844,390],[1440,810],[3840,2160]]){
    hud.resize(w,h,1)
    const width=hud.w,height=hud.h
    assert(hud.scale*14>=12)
    for(const dpr of [1,1.25,2,3]){
      hud.resize(w,h,dpr)
      assert.equal(width,hud.w)
      assert.equal(height,hud.h)
      assert(Math.abs(width*factor.x-canvas.width)<.01)
      assert(Math.abs(height*factor.y-canvas.height)<.01)
      assert(Math.abs(w/2/hud.scale-width/2)<.01)
      assert(Math.abs(h/2/hud.scale-height/2)<.01)
    }
  }
})
