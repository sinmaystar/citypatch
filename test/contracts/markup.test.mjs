import assert from 'node:assert/strict'
import {test} from 'node:test'
import {escapeText} from '../../src/engine/markup.js'

test('city, model and catalogue names keep punctuation literal in markup',()=>{
  assert.equal(escapeText('Pen & Ink <A> "店" '+String.fromCharCode(39)+'街'),
    'Pen &amp; Ink &lt;A&gt; &quot;店&quot; &#39;街')
  assert.equal(escapeText('繁體中文 '),'繁體中文 ')
  assert.equal(escapeText(0),'0')
  assert.equal(escapeText(null),'')
})
