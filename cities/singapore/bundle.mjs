// The city owns its specialised assets. No other map must pay to fetch them.
import {readFileSync as read, existsSync} from 'node:fs'
import {basename} from 'node:path'
import {portable} from './portable.mjs'
import {modelPackets} from './art/sg-resort/packets.mjs'
import {resortMesh,archivePackets} from './mesh-packets.mjs'
import {specimenPackets} from './specimen-packets.mjs'
import {routePackets} from './route-packets.mjs'
import {surfaceNames} from '../../tools/plugins/registry.mjs'
import {texture} from '../../tools/build/textures.mjs'
import {bundle} from '../../tools/build/compiler.mjs'
export {layoutSurface} from './layout.mjs'

import {execFileSync} from 'node:child_process'
import courts from './art/sg-flora-estates/courts.json' with {type:'json'}

export const clock=true
export const courtKinds=new Set(courts.map(row=>row[1]))
export const archive={
  name:'Singapore-Data.zip',
  sources:{
    'street-network':['art/sg-street-fleet/routes.py'],
    'water-regions':['art/sg-fish/habitat.py']
  },
  write(target,excluded){
    const flags=excluded.map(file=>'--exclude='+file)
    execFileSync('python3',['cities/singapore/geo/package.py',target,...flags],{stdio:'inherit'})
  }
}

const data = {
  lakes:'cities/singapore/geo/reservoirs.json',
  esplanade:'cities/singapore/art/sg-durians/halls.js',
  fountain:'cities/singapore/art/sg-build/wave-bloom.js',
  lots:'cities/singapore/art/sg-street-parking/areas.js'
}

export async function template({output, pack, test, profile, plugins=[]}) {
  const web = !!output
  function binary(path,mime) {
    const bytes = read(path)
    return web ? '/'+output.asset(basename(path),bytes) : 'data:'+mime+';base64,'+bytes.toString('base64')
  }
  const music = existsSync('art/sea.mp3')?binary('art/sea.mp3','audio/mpeg'):''
  const sound = Object.fromEntries(['harbor'].map(name=>
    [name,read('art/sounds/'+name+'.mp3').toString('base64')]))
  const surfaces = {}
  for(const name of surfaceNames(pack,['sky','rock','asphalt','sand','wood','basalt'])){
    surfaces[name]=await texture('art/surfaces/'+name+'.jpg',output)
  }
  surfaces.myrtle = await texture('cities/singapore/art/sg-resort/myrtle.webp',output)
  const split={...data}
  if(pack.plugins.some(p=>p.layers?.includes('street-network')))split.routes='cities/singapore/art/sg-street-fleet/routes.js'
  const js = await bundle({
    pack, output, id:pack.city.id, owner:'cities/'+pack.city.id, entry:'cities/singapore/runtime/main.js', data:split, test, profile,
    plugins:[...(test?plugins:[]),modelPackets(web,resortMesh),archivePackets(web),specimenPackets,...(web?[routePackets()]:[])],
    define:{__PORTABLE__:portable(output),__AUDIO__:sound, __SURFACES__:surfaces, __SKY__:'', __THEME__:music}
  })
  const cover = binary('cities/singapore/design/arrival.jpg','image/jpeg')
  const handheld = binary('cities/singapore/design/handheld.jpg','image/jpeg')
  // Prioritize one matching image before the 3D module graph. Offline builds
  // already embed both in CSS, so never repeat those data URLs in the head.
  const preload = web ? [
    [cover,'(aspect-ratio > 5/6)'], [handheld,'(aspect-ratio <= 5/6)']
  ].map(([url,media])=>'<link rel="preload" as="image" data-title-cover fetchpriority="high" media="'+media+'" href="'+url+'">').join('\n') : ''
  const css = read('cities/singapore/runtime/style.css','utf8').replace('/*COVER*/',()=>cover).replace('/*HANDHELD*/',()=>handheld)
  const html = read('cities/singapore/runtime/page.html','utf8').replace('/*CSS*/',()=>css)
    .replace('<style>',()=>preload+'\n<style>')
    .replace('</head>',()=>js.links+'\n</head>')
    .replace('<script>/*JS*/</script>',()=>js.script)
  return html
}
