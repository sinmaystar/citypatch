import {daylight} from './render/daylight.js'
import {start} from '../../src/client/start.js'
import source from './geo/region.gz'
import {inflate} from '../../src/engine/archive.js'
import {replaceFootprints} from '../../src/engine/survey/surface.js'
import {layoutSurface} from './layout.js'
import {XiAnTiles} from './render/tiles.js'

start(async pack=>{
  const [core,extra]=await Promise.all([inflate(pack.survey.url),inflate(source)])
  const layout=layoutSurface(new Uint8Array(core),pack.survey,new Uint8Array(extra))
  const {data,reserved}=layout
  replaceFootprints(data,pack.placements,reserved)
  return {
    data,lighting:daylight,sampling:true,space:layout.createSpace(pack.map),
    create:(scene,light,software,touch)=>new XiAnTiles(data,scene,light.uniforms,software,touch)
  }
})
