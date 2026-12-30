import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {layoutSurface} from '../layout.js'
import survey from '../survey.json' with {type:'json'}

const read=file=>gunzipSync(readFileSync(new URL(file,import.meta.url)))
const inputs=[read('../survey.bin.gz'),survey,read('region.gz'),read('infill.gz'),read('roadbeds.gz'),read('../blocks/levels.gz')]
const record={posts:[],frames:[]}
const expected=layoutSurface(...inputs,{record}).data.supports
const posts=record.posts.join(''),frames=record.frames
assert.ok(frames.every(row=>!row||row.every(i=>Number.isInteger(i)&&i>=0)))
const plan={version:1,survey:survey.sha256,key:record.key,posts,frames}
const piers=Buffer.from(JSON.stringify(plan))
const packed=gzipSync(piers,{level:9})
console.log({tiles:expected.size,sites:posts.length,rail:frames.length,compressed:packed.length})

const check=process.argv.includes('--check')
if(check)assert.ok(read('piers.gz').equals(piers),'Update Xi’an pier choices with node cities/xian/geo/bake-piers.mjs')
const fallback={posts:[],frames:[]}
const actual=layoutSurface(...inputs,{piers,record:fallback}).data.supports
assert.equal(fallback.posts.length+fallback.frames.length,0,'Xi’an support replay fell back to the solver')
assert.equal(actual.size,expected.size)
const ordered=expected.entries()
for(const entry of actual)assert.deepEqual(entry,ordered.next().value)
if(!check)writeFileSync(new URL('piers.gz',import.meta.url),packed)
