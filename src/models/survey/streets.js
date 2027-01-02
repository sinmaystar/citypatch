import * as T from 'three'
import {CityKit} from '../structures/kit.js'
import {plate} from '../materials/stone.js'
import {railDeck,surveyFixtures} from '../destruction/survey-fixtures.js'
import {asphaltMaterial} from '../destruction/asphalt-mask.js'
import {hasKerb,kerbInner,kerbOuter,kerbSection,kerbWidth,streetLift} from '../../engine/survey/kerbs.js'

const surface=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
surface.onBeforeCompile=s=>{
  s.uniforms.paving={value:plate('asphalt')}
  s.vertexShader='varying vec2 pavingXZ;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\npavingXZ=position.xz;')
  s.fragmentShader='varying vec2 pavingXZ;uniform sampler2D paving;\n'+s.fragmentShader.replace(
    '#include <color_fragment>',`#include <color_fragment>
    vec3 grit=texture2D(paving,pavingXZ*.195).rgb;
    diffuseColor.rgb*=.68+.72*grit;
  `)
}

function road(kit,data,f,level){
  const {pts,flags,type,h:width}=f
  if(flags&2)return
  const deck=!!(flags&1)
  const lane=type<20,runway=type===21,rail=type===22
  const kerb=level>0&&hasKerb(f)
  if(!level&&(!lane||type>18)&&!runway&&!deck)return
  let distance=0
  const half=width*.5
  for(let i=2;i<pts.length;i+=2){
    const x=pts[i-2],z=pts[i-1],dx=pts[i]-x,dz=pts[i+1]-z,len=Math.hypot(dx,dz)
    if(len<.03)continue
    const ux=dx/len,uz=dz/len
    const section=level>=1?kerbSection:10
    const count=Math.ceil(len/section)
    const edge=(d,s,offset=0)=>{
      const a=x+ux*d-uz*s,b=z+uz*d+ux*s
      const deckLift=runway?.04:lane?.02:rail?.031:0
      const landLift=lane?streetLift:.05+deckLift
      const y=deck?data.roadY(f,x+ux*d,z+uz*d)+deckLift:data.land(a,b)+landLift
      return [a,y+offset,b]
    }
    function strip(color,l,r,a,b,h){
      kit.face(color,edge(a,l,h),edge(b,l,h),edge(b,r,h),edge(a,r,h))
    }
    const tint=runway?0x737477:lane?(type<18?0x616468:0x67696b):rail?0x8d8173:0xb6aea2
    if(!deck&&data.land(x,z)<-.5&&data.land(x+dx,z+dz)<-.5)continue
    for(let n=0;n<count;n++){
      const a=len*n/count,b=len*(n+1)/count
      strip(tint,-half,half,a-.025,b+.025,0)
      if(!level)continue
      if(rail)for(const sign of [-1,1])strip(0x393c40,sign*.74-.048,sign*.74+.048,a,b,.06)
      if(lane&&width>4||runway){
        for(const sign of [-1,1]){
          const side=sign*(half-.29)
          strip(runway?0xe8e4d8:0xe2cf82,side-.061,side+.061,a,b,.016)
          if(kerb){
            const e=sign*half,r=e+sign*kerbWidth
            kit.face(0xc9c3b8,edge(a,e,kerbInner),edge(b,e,kerbInner),edge(b,r,kerbOuter),edge(a,r,kerbOuter))
            kit.face(0x878889,edge(a,e,kerbInner),edge(b,e,kerbInner),edge(b,e,-.02),edge(a,e,-.02))
            kit.face(0x878889,edge(b,r,kerbOuter),edge(a,r,kerbOuter),edge(a,r,-.08),edge(b,r,-.08))
          }
        }
        if(runway||width>6.7){
          const period=runway?42:7.8,dash=runway?22:3.2
          const n=Math.max(2,Math.round(width/3.6)),r=runway?.39:.063
          for(let j=runway?1:n-1;j>0;j--){
            const s=runway?0:j*width/n-half
            for(let d=Math.floor((distance+a)/period)*period-distance;d<b;d+=period){
              if(d+dash>a)strip(0xeeeee4,s-r,s+r,Math.max(d,a),Math.min(b,d+dash),.021)
            }
          }
        }
      }
      if(deck){
        for(const sign of [-1,1]){
          const e=sign*half
          kit.face(0x9b9b91,edge(a,e,.045),edge(b,e,.045),edge(b,e,-.54),edge(a,e,-.54))
          if(level>1&&!(data.destruction?.streets&&railDeck(f)))kit.rod(0x636d6e,edge(a,e,.92),edge(b,e,.92),.054)
        }
      }
    }
    distance+=len
  }
}

export function streets(root,data,tile,level){
  const kit=new CityKit(),decks=[]
  for(const f of tile.ways){
    const start=kit.p.length/3
    road(kit,data,f,level)
    if((f.flags&1)||f.type===22)decks.push([start,kit.p.length/3])
  }
  const paving=kit.put(root,'Surveyed streets and crossings',false,asphaltMaterial(surface,data,'tagged'))
  if(paving){
    const atGrade=new Uint8Array(kit.p.length/3).fill(1)
    for(const [start,end] of decks)atGrade.fill(0,start,end)
    paving.geometry.setAttribute('asphaltGrade',new T.BufferAttribute(atGrade,1))
  }
  if(level>0&&data.destruction?.streets)surveyFixtures(root,data,tile)
}
