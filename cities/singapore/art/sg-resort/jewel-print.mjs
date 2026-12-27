// The generated colour and height field also drives the leaf relief
// in the offline Cycles scene. No photography or external textures.
import {myrtle} from '../../places/resort/topiary.js'
import {writeFileSync} from 'node:fs'
import {deflateSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const {width,height,data}=myrtle().image
if(process.argv.includes('--pack')){
  const dest=fileURLToPath(new URL('myrtle.webp',import.meta.url))
  execFileSync(process.env.PIL_PYTHON||'python3',['-c',[
    'import sys',
    'from PIL import Image',
    'packed=Image.frombytes("RGBA",('+width+','+height+'),sys.stdin.buffer.read())',
    'packed.transpose(Image.Transpose.FLIP_TOP_BOTTOM).save(sys.argv[1],quality=94,method=6,exact=True)'
  ].join('\n'),dest],{input:data})
}
const header=Buffer.alloc(8)
header.writeUInt32LE(width)
header.writeUInt32LE(height,4)
writeFileSync(new URL('../../../../test/sg-build-output/resort/myrtle.rgba.z',import.meta.url),
              Buffer.concat([header,deflateSync(data)]))

