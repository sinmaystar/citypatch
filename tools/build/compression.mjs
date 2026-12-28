import {gzipSync} from 'node:zlib'

// The gzip OS byte is outside the compressed payload but participates in
// every asset URL and release digest. Match the Unix production builder.
export function stableGzip(data,options){
  const bytes=gzipSync(data,options)
  bytes[9]=3
  return bytes
}
