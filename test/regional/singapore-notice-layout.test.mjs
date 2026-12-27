import test from 'node:test'
import assert from 'node:assert/strict'
import {noticeLayout} from '../../cities/singapore/runtime/notice-layout.js'

const measure=s=>Array.from(s,c=>/\p{Script=Han}/u.test(c)?14:8).reduce((a,b)=>a+b,0)
test('small touch arrivals keep the full name beside the map buttons',()=>{
  for(const width of [320,360,390,650]){
    for(const text of ['Arrived · Marina Bay · Harbour lights','Arrived · Merlion Park · Cargo Shuffle','已到达 · 滨海湾 · 港湾引灯','已抵達 · 魚尾獅公園 · 碼頭移箱']){
      const edge=(width-81)/.86
      const label=noticeLayout(text,width/.86,edge,measure)
      assert.ok(label.x+label.width/2<=edge-9.99)
      assert.ok(label.x-label.width/2>=15.99)
      assert.ok(label.rows.length<=2)
      assert.equal(label.rows.join('').replaceAll(' ',''),text.replaceAll(' ',''))
      if(width===320&&text.startsWith('Arrived'))assert.equal(label.rows.length,2)
    }
  }
})
test('a long name without spaces is cut only at a whole glyph',()=>{
  const label=noticeLayout('a\u0301'.repeat(80),372,272,measure)
  assert.equal(label.rows.length,2)
  assert.ok(label.rows.every(line=>/^(?:a\u0301)+…?$/u.test(line)))
  assert.ok(label.rows.at(-1).endsWith('…'))
})
