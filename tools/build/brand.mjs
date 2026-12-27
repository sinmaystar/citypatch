import {readFileSync} from 'node:fs'
const mark=readFileSync(new URL('../../src/client/mark.svg',import.meta.url))
export const icon='<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,'+mark.toString('base64')+'">'
