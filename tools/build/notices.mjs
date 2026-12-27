import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const read=name=>readFileSync(new URL('../../'+name,import.meta.url),'utf8')
export const notices=read('THIRD_PARTY_NOTICES.txt')

// Check the exact notices in the released npm sources whenever Three
// changes. Its distribution embeds the two smaller libraries directly.
export function checkNotices(){
  const version=JSON.parse(read('node_modules/three/package.json')).version
  assert(notices.startsWith('Three.js '+version+'\n'),'Review notices for the new Three.js version')
  assert(notices.includes(read('node_modules/three/LICENSE').trim()),'Missing Three.js terms')
  assert(read('node_modules/three/src/extras/lib/earcut.js').includes('earcut/tree/v3.0.2'))
  assert(read('node_modules/three/examples/jsm/libs/fflate.module.js').includes('version 0.8.2'))
  assert.equal(createHash('sha256').update(notices).digest('hex'),
    '1e94200f3a12b9376e66837f34d95da7cd9c7c5c2b0dbff58433660eae7c3d2a','Compare the changed runtime notices with the upstream packages')
}
