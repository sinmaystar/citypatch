import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {Effects} from '../../src/models/effects.js'

test('a custom palette and a large or small particle count never select a hidden recipe',()=>{
  const fx=new Effects(new Scene()),point=new Vector3()
  for(const [colour,count,force] of [
    [0xff643e,6,1.2],[0x39fff1,13,3.4],[0x95ffea,8,3.1],[0x38ffeb,14,4.9],[0xffd462,42,12]
  ]){
    fx.pool.length=0
    fx.burst(point,colour,count,force)
    assert.equal(fx.pool.length,count)
    assert(fx.pool.every(p=>!p.streak))
    assert.equal(fx.plumes.live.length,0)
  }
  fx.burst(point,0x6190ad,7,2,'blast')
  assert(fx.plumes.live.length>0)
})
