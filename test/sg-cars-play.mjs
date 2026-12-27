// node test/sg-cars-play.mjs run-name 1280 models cameras
import {captureURL} from './support/capture.mjs'
import assert from 'node:assert/strict'

assert(/^[a-zA-Z0-9_-]+$/.test(process.argv[2]??'preview'))
await captureURL()
if(process.argv[5]?.startsWith('entry')||process.argv[5]?.startsWith('road')||process.argv[5]?.startsWith('wipe'))await import('./sg-cars-movement.mjs')
else if(process.argv[5]?.startsWith('motor'))await import('./sg-motor.mjs')
else if(process.argv[5]?.startsWith('hoops')){
   process.argv.splice(5,1)
   await import('./sg-hoops-play.mjs')
}
else if(process.argv[5]?.startsWith('gallery'))await import('./sg-cars-catalogue.mjs')
else await import('./sg-showroom.mjs')
