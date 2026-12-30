import {daylight} from './render/daylight.js'
import {start} from '../../src/client/start.js'
import source from './geo/region.gz'
import roadbeds from './geo/roadbeds.gz'
import supports from './geo/piers.gz'
import estimates from './blocks/levels.gz'
import neighbourhoods from './geo/infill.gz'
import {inflate} from '../../src/engine/archive.js'
import {replaceFootprints} from '../../src/engine/survey/surface.js'
import {layoutSurface} from './layout.js'
import {XiAnTiles} from './render/tiles.js'
import {prepareSigns} from './quarter/print.js'
import enamel from './quarter/signs.webp'
import album from './zhonglou/studio.webp'
import menu from './life/menu.webp'
import {prepareMenu} from './life/light-box.js'
import {preparePrints} from './zhonglou/artwork.js'
import {canopyReady} from './canopy/render.js'

start(async pack=>{
  const [core,extra,homes,levels,heights,piers]=await Promise.all([
    inflate(pack.survey.url),inflate(source),inflate(neighbourhoods),inflate(roadbeds),inflate(estimates),
    inflate(supports),canopyReady(),prepareSigns(enamel),preparePrints(album),prepareMenu(menu)
  ])
  const layout=layoutSurface(new Uint8Array(core),pack.survey,new Uint8Array(extra),
    new Uint8Array(homes),new Uint8Array(levels),new Uint8Array(heights),{piers})
  const {data,reserved}=layout
  replaceFootprints(data,pack.placements,reserved)
  return {
    data,lighting:daylight,sampling:true,far:22000,space:layout.createSpace(pack.map,pack.plugins.flatMap(p=>p.sites??[])),
    create:(scene,light,software,touch)=>new XiAnTiles(data,scene,light.uniforms,software,touch)
  }
})
