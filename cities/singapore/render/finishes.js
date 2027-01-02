// Local construction surfaces. The direction comes from the local roof
// plane after the surveyed non-uniform parcel transform has been applied.
import * as T from 'three'
import {textureSource} from '../../../src/models/materials/source.js'
import tile from '../art/sg-ground/clay_roof_tiles_03.jpg?texture'
import relief from '../art/sg-ground/clay_roof_tiles_03_normal.jpg?texture'
import ashlar from '../art/sg-ground/granite_tile_04.jpg?texture'
import joints from '../art/sg-ground/granite_tile_04_normal.jpg?texture'
import sgLawn from '../art/sg-ground/leafy_grass.jpg?texture'
const surfaces={}
const pending=[]
export function stoneTextures(){
 if(surfaces.tile)return surfaces
 for(const [name,src] of Object.entries({tile,relief,ashlar,joints,sgLawn})){
  let done,fail
  pending.push(new Promise((ok,bad)=>{done=ok;fail=bad}))
  const t=new T.TextureLoader().load(textureSource(src),done,undefined,fail)
  t.name='Architectural finish / '+name
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=6
  if(name==='tile'||name==='ashlar'||name==='sgLawn')t.colorSpace=T.SRGBColorSpace
  surfaces[name]={value:t}
 }
 return surfaces
}
export const finishesReady=()=>Promise.all(pending)
export const finishVertex=`
  sitePosition=mat3(modelMatrix)*position;
  #ifdef USE_INSTANCING
    sitePosition=mat3(modelMatrix)*mat3(instanceMatrix)*position;
  #endif
`
export const finishFragment=`
  if(finishId>12.5&&finishId<14.5&&abs(globalNormal.y)>.885){
    vec2 loc=vec2(dot(sitePosition.xz,vec2(-.563985,.825785)),dot(sitePosition.xz,vec2(-.825785,-.563985)));
    bool pattern=finishId>13.5;
    vec2 grid=loc*(pattern?3.623188:2.384);
    vec2 fc=fract(grid)-.5;
    float aa=clamp(.5*length(fwidth(grid)),.011,.351);
    float detail=1.-smoothstep(.083,.39,aa);
    float border=smoothstep(.47-aa,.474+aa,max(abs(fc.x),abs(fc.y)))*detail;
    float grainValue=lot(floor(grid));
    diffuseColor.rgb*=mix(1.,.843+grainValue*.302,detail)*(1.-.423*border);
    roughnessFactor=pattern?.335:.613;
    if(pattern){
      float v=abs(fc.x)+abs(fc.y);
      float diamond=1.-smoothstep(.331-aa,.333+aa,v);
      float corner=smoothstep(.642-aa,.65+aa,v);
      float blossom=1.-smoothstep(.091-aa,.098+aa,length(abs(fc)-vec2(.095)));
      vec3 enamel=mix(vec3(.119,.179,.156),vec3(.986,.787,.464),blossom);
      vec3 tileTone=mix(vec3(.973,.962,.881),enamel,diamond*.95);
      tileTone=mix(tileTone,vec3(.39,.173,.09),corner);
      diffuseColor.rgb*=mix(vec3(.676,.621,.518),tileTone,detail);
    }
  }
  if(finishId>6.5&&finishId<8.5){
    bool clay=finishId<7.5;
    vec3 across=vec3(-globalNormal.z,0.,globalNormal.x);
    if(dot(across,across)<.00055)across=vec3(1.,0.,0.);
    across=normalize(across);
    vec3 ridge=cross(globalNormal,across);
    vec2 st=vec2(dot(sitePosition,across),dot(sitePosition,ridge))*(clay?.3846154:.5);
    vec3 albedo=clay?texture2D(tile,st).rgb:texture2D(ashlar,st).rgb;
    vec2 N=(clay?texture2D(relief,st).xy:texture2D(joints,st).xy)*2.-1.;
    float light=clay?dot(albedo,vec3(2.326,4.31,1.29)):dot(albedo,vec3(1.84,3.88,1.67));
    diffuseColor.rgb*=clamp(mix(1.,light,clay?.81:.77),.29,1.637);
    if(clay){
      float age=.5+.5*sin(worldBlock.x*.094+worldBlock.z*.118+worldBlock.y*1.164);
      diffuseColor.rgb*=mix(vec3(.856,.932,.917),vec3(1.04,1.126,1.17),age);
    }
    vec3 bump=across*N.x+ridge*N.y;
    normal=normalize(normal+mat3(viewMatrix)*bump*(clay?.92:.67));
    roughnessFactor=clamp(roughnessFactor+dot(N,N)*.182,.24,.904);
  }
`

