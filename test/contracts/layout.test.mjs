import assert from 'node:assert/strict'
import {test} from 'node:test'
import {walkLayout} from '../../tools/verification/layout.mjs'

test('walk audit catches overlapping interaction and help text, tolerating subpixel edges',async()=>{
  const keys={control:'keys',left:481,right:733,top:641,bottom:676}
  const button={control:'action',left:504,right:710,top:609,bottom:648}
  const page={locator:()=>({evaluateAll:()=>[keys,button]})}
  await assert.rejects(walkLayout(page,'on-board'),/Overlapping controls at on-board.*keys.*action/)
  button.bottom=641.1
  assert.deepEqual(await walkLayout(page,'on-board'),[keys,button])
})
