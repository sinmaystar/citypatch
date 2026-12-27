// Older artist commands start at a capture script. Re-enter it once under
// the same isolated build owner as npm run simulate, preserving CLI arguments.
import {basename} from 'node:path'
import {gameURL} from '../game-url.mjs'

export async function captureURL(){
  if(process.env.SG_URL)return gameURL()
  const {runSimulation}=await import('../../tools/simulate.mjs')
  const code=await runSimulation(basename(process.argv[1],'.mjs'),process.argv.slice(2))
  process.exit(code)
}
