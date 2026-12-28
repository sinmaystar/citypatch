// The Blender exporters keep each section self-contained for desktop
// studies. The game ships one binary stream per site, allowing parallel
// native decompression while the world grid is loaded.
import {readFileSync} from 'node:fs'
import {inflateSync,gzipSync} from 'node:zlib'
import {basename,dirname} from 'node:path'
const prefix='export const geometry='
export function packet(text,compress){
 const start=text.indexOf(prefix)
 if(start<0)return null
 const pos=start+prefix.length,end=text.indexOf('\n',pos)
 const rows=JSON.parse(text.slice(pos,end<0?undefined:end))
 const bytes=[]
 for(const row of rows){
    const [name,,,,,vc,ic,b64]=row
    const raw=inflateSync(Buffer.from(b64,'base64'))
    if(raw.length!==10*vc+(vc>=65536?4:2)*ic)throw Error('Section length mismatch at '+name)
    bytes.push(raw);row[7]=raw.length
 }
 const raw=Buffer.concat(bytes)
 const data=compress?compress(raw,rows):gzipSync(raw,{level:5})
 const body=text.slice(0,pos)+JSON.stringify(rows)+(end<0?'':text.slice(end))
 return {body,data}
}
export function modelPackets(web,compress){
 const store=new Map()
 return {name:'landmark-buffers',setup(esbuild){
    esbuild.onLoad({filter:/[/\\](sg-resort[/\\][^/\\]+|sg-durians[/\\]halls)\.js$/},arg=>{
       const packed=packet(readFileSync(arg.path,'utf8'),compress)
       if(!packed)return
       const name=basename(arg.path,'.js')
       const deferred=web&&(name==='jewel'||name==='airside')
       const key='model-'+name+(deferred?'.bin':'.gz')
       store.set(key,packed.data)
       return {loader:'js',resolveDir:dirname(arg.path),contents:
        'import {queueModel} from "../../map/model-load.js"\n'+
        'import dataPacket from "citypatch:'+key+'"\n'+
        packed.body+'\nqueueModel(geometry,dataPacket,'+!deferred+')\n'}
    })
    esbuild.onResolve({filter:/^citypatch:model-/},arg=>({path:arg.path.slice(10),namespace:'sg-sites'}))
    esbuild.onLoad({filter:/.*/,namespace:'sg-sites'},arg=>({
       contents:store.get(arg.path),loader:web?'file':'binary'
    }))
 }}
}
