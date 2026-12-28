import {resolve} from 'node:path'
import {packMesh} from '../../tools/build/mesh-planes.mjs'

export const specimenPackets={name:'singapore-fish',setup(build){
  build.onLoad({filter:/[/\\]sg-fish[/\\]specimens\.js$/},async({path})=>{
    if(path!==resolve('art/sg-fish/specimens.js'))return
    const {default:specimens}=await import('../../art/sg-fish/specimens.js')
    const rows=specimens.map(([count,encoded])=>{
      const raw=Buffer.from(encoded,'base64')
      const indices=(raw.length-count*16)/2
      const packet=packMesh(raw,[[3,count],[4,indices]])
      return [count,packet.toString('base64'),'cpmp']
    })
    return {loader:'json',contents:JSON.stringify(rows)}
  })
}}
