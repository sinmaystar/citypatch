import assert from 'node:assert/strict'
import {lstatSync,readFileSync,realpathSync} from 'node:fs'
import {resolve} from 'node:path'

// Validate data only. No importing scripts from model directories, fetching
// external resources, or trusting a contributor's self-reported bounds.
export const slug=/^[a-z][a-z0-9-]{0,47}$/
export function localFile(path,limit=256*1024) {
  const full=resolve(path)
  assert.equal(realpathSync(full),full,'No symlinks in content packs: '+path)
  const info=lstatSync(full)
  assert(info.isFile()&&info.size>0&&info.size<=limit,'Missing or oversized input: '+path)
  return readFileSync(full)
}
