import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {packMesh} from '../../tools/build/mesh-planes.mjs'

function packDistances(gzip,{rows,size}){
  const raw=gunzipSync(gzip)
  if(raw.length!==rows*size*2)throw Error('Wrong number of pivot distances')
  // The survey starts a new delta stream at each row. Give the packet
  // encoder absolute distances so it can delta-code the whole table.
  for(let j=0;j<rows;j++){
    let distance=0
    for(let i=0;i<size;i++){
      const pos=(j*size+i)*2
      distance=(distance+raw.readUInt16LE(pos))&65535
      raw.writeUInt16LE(distance,pos)
    }
  }
  return packMesh(raw,[[4,rows*size]])
}

export function routePackets(){
  return {name:'singapore-route-tables',setup(esbuild){
    esbuild.onLoad({filter:/[/\\]sg-street-markings[/\\](pivots|foot)\.json$/},({path})=>{
      const {bytes,...meta}=JSON.parse(readFileSync(path))
      const gzip=Buffer.from(bytes,'base64')
      const pluginData=path.endsWith('pivots.json')?packDistances(gzip,meta):gzip
      return {loader:'js',pluginData,contents:
        `import source from 'citypatch:route-table';export default {...${JSON.stringify(meta)},source}`}
    })
    esbuild.onResolve({filter:/^citypatch:route-table$/},({importer,pluginData})=>({
      path:importer.replace(/\.json$/,'.gz'),pluginData
    }))
    esbuild.onLoad({filter:/[/\\]sg-street-markings[/\\](pivots|foot)\.gz$/},({pluginData})=>({
      contents:pluginData,loader:'file'
    }))
  }}
}
