import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {test} from 'node:test'
import {gunzipSync} from 'node:zlib'
import {checkLayout} from './build.mjs'
import {Space} from '../../src/engine/space.js'
import {Survey} from '../../src/engine/survey/data.js'
import {surveySurface} from '../../src/engine/survey/surface.js'

const city=new URL('../../cities/hong-kong/',import.meta.url)
const file=name=>new URL(name,city)
const json=name=>JSON.parse(readFileSync(file(name),'utf8'))

test('Victoria Harbour entry clears actual survey geometry',{skip:!existsSync(file('plugins/fishing.json'))},()=>{
  const bytes=gunzipSync(readFileSync(file('survey.bin.gz')))
  const data=new Survey(bytes,json('survey.json'))
  data.readVectors(bytes)
  const space=new Space(surveySurface({},data))
  const {sites}=json('plugins/fishing.json')
  assert.ok(sites.length)
  checkLayout({space,sites})
})
