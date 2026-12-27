import {drawCourtTile} from '../../../src/models/courts/model.js'
import {weatherUniforms} from '../render/weather.js'
import {canopyShade} from '../places/plants/flora-shade.js'

const models=new WeakMap()
const wallShade=`
     vec2 mapUV=(courtPt.xz+vec2(37892.,24580.))/vec2(61440.,40960.);
     float wall=0.;
     for(int i=1;i<=7;i++){
       float spread=float(i*i)*1.921;
       vec2 spot=mapUV+sgLightDir.xz*spread/max(.285,sgLightDir.y)/vec2(61440.,40960.);
       float rise=textureLod(blockHeight,spot,.0).r*102.;
       wall=max(wall,smoothstep(spread*.422,spread+3.,rise));
     }
     diffuseColor.rgb*=1.-wall*.32*sgDirect;
`

export function courtTile(root,sg,tile,level){
  const list=sg.courts?.tiles.get(tile.id)
  if(!list || !level)return
  if(!models.has(sg))models.set(sg,{
    uniforms:weatherUniforms(sg),courts:sg.courts,roadOcclusion:sg.roadOcclusion,
    bankSeats:sg.bankSeats??=new Map(),wallShade,canopyShade
  })
  drawCourtTile(root,models.get(sg),list,level)
}
