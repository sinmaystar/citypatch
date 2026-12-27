import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Singapore} from '../../cities/singapore/map/data.js'

export function survey() {
  return new Singapore(gunzipSync(readFileSync(new URL('../../cities/singapore/survey.bin.gz',import.meta.url))))
}
