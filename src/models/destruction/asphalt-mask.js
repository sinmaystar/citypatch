import {DataArrayTexture,DataTexture,FloatType,RedFormat,RGFormat,Vector3,Vector4} from 'three'
import {segments,side,cutDepth,gradeClearance} from '../../engine/destruction/asphalt.js'
import {cellSize} from '../../engine/destruction/grid.js'

export const windowCells=24
// Four cells per layer keeps a full window below WebGL 2's minimum of
// 256 layers. A new impact only uploads the layers its cut crosses.
const perLayer=4,values=side*side*2
const shaders=new WeakMap(),materials=new WeakMap()

function uniforms(data){
  let state=shaders.get(data)
  if(!state){
    state={
      asphaltDirectory:{value:null},asphaltAtlas:{value:null},
      asphaltWindow:{value:new Vector3()},asphaltBounds:{value:new Vector4()}
    }
    shaders.set(data,state)
  }
  return state
}

export function asphaltAtlas(data){
  const state=uniforms(data)
  let directory,atlas
  const slots=new Map(),free=[]
  function ensure(count){
    if(atlas&&count<=atlas.image.depth*perLayer)return
    const layers=Math.ceil(Math.min(windowCells**2,count*1.35)/perLayer)
    atlas?.dispose()
    const pixels=new Float32Array(values*perLayer*layers)
    atlas=state.asphaltAtlas.value=new DataArrayTexture(pixels,side,side*perLayer,layers)
    atlas.format=RGFormat
    atlas.type=FloatType
    slots.clear()
    free.length=0
    for(let i=layers*perLayer-1;i>=0;i--)free.push(i)
  }
  function write(cell,slot){
    const pixels=atlas.image.data
    for(let j=cell.top;j<=cell.bottom;j++)for(let i=cell.left;i<=cell.right;i++){
      const k=i-cell.left+(j-cell.top)*cell.width,n=slot*values+2*(j*side+i)
      pixels[n]=cell.base.depths[k]
      pixels[n+1]=cell.base.land[k]
    }
    atlas.addLayerUpdate(Math.floor(slot/perLayer))
    atlas.needsUpdate=true
  }
  function update(cells,x,z){
    if(!cells.size){
      // A distant hit can deepen a cell while its view is unloaded. Remap
      // from the session field on return, even if the window was empty.
      if(atlas){
        atlas.dispose()
        atlas=state.asphaltAtlas.value=null
        slots.clear()
        free.length=0
      }
      if(directory){
        directory.dispose()
        directory=state.asphaltDirectory.value=null
      }
      state.asphaltWindow.value.z=0
      return
    }
    if(!directory)directory=state.asphaltDirectory.value=new DataTexture(
      new Float32Array(windowCells**2),windowCells,windowCells,RedFormat,FloatType)
    ensure(cells.size)
    const grid=directory.image.data
    grid.fill(0)
    for(const [cell,slot] of slots)if(!cells.has(cell)){
      slots.delete(cell)
      free.push(slot)
    }
    let west=Infinity,north=Infinity,east=-Infinity,south=-Infinity
    for(const cell of cells)if(cell.base){
      let slot=slots.get(cell)
      if(slot===undefined){
        slot=free.pop()
        slots.set(cell,slot)
        // A slot can previously have held a crater with a larger footprint.
        atlas.image.data.fill(0,slot*values,(slot+1)*values)
        write(cell,slot)
      }
      grid[cell.i-x+(cell.j-z)*windowCells]=slot+1
      west=Math.min(west,cell.x);north=Math.min(north,cell.z)
      east=Math.max(east,cell.x+cellSize);south=Math.max(south,cell.z+cellSize)
    }
    directory.needsUpdate=true
    state.asphaltBounds.value.set(west,north,east,south)
    state.asphaltWindow.value.set(x,z,slots.size)
  }
  function change(cell){
    const slot=slots.get(cell)
    if(slot!==undefined)write(cell,slot)
  }
  return {update,change}
}

const hole=`
uniform sampler2D asphaltDirectory;
uniform highp sampler2DArray asphaltAtlas;
uniform vec3 asphaltWindow;
uniform vec4 asphaltBounds;
varying vec3 craterPoint;
vec2 craterField(){
  if(asphaltWindow.z<.5||any(lessThan(craterPoint.xz,asphaltBounds.xy))||
    any(greaterThanEqual(craterPoint.xz,asphaltBounds.zw)))return vec2(0.);
  vec2 index=craterPoint.xz/${cellSize}.;
  vec2 bin=floor(index),local=bin-asphaltWindow.xy;
  if(any(lessThan(local,vec2(0.)))||any(greaterThanEqual(local,vec2(${windowCells}.))))return vec2(0.);
  int page=int(texelFetch(asphaltDirectory,ivec2(local),0).r)-1;
  if(page<0)return vec2(0.);
  vec2 uv=fract(index)*${segments}.;
  ivec2 base=min(ivec2(floor(uv)),ivec2(${segments-1}));
  vec2 ab=uv-vec2(base);
  ivec3 at=ivec3(base.x,base.y+(page%${perLayer})*${side},page/${perLayer});
  vec2 east=texelFetch(asphaltAtlas,at+ivec3(1,0,0),0).rg;
  vec2 south=texelFetch(asphaltAtlas,at+ivec3(0,1,0),0).rg;
  float sum=ab.x+ab.y;
  if(sum<=1.)return texelFetch(asphaltAtlas,at,0).rg*(1.-sum)+east*ab.x+south*ab.y;
  return texelFetch(asphaltAtlas,at+ivec3(1,1,0),0).rg*(sum-1.)+east*(1.-ab.y)+south*(1.-ab.x);
}
`

export function asphaltMaterial(base,data,layer){
  let copies=materials.get(base)
  if(!copies)materials.set(base,copies=new WeakMap())
  let layers=copies.get(data)
  if(!layers)copies.set(data,layers=new Map())
  let material=layers.get(layer)
  if(material)return material
  material=base.clone()
  layers.set(layer,material)
  const state=uniforms(data)
  const previous=base.onBeforeCompile,key=base.customProgramCacheKey()
  const tagged=layer==='tagged'
  material.customProgramCacheKey=()=>key+'| asphalt '+layer
  material.onBeforeCompile=(s,r)=>{
    previous.call(base,s,r)
    Object.assign(s.uniforms,state)
    s.vertexShader='varying vec3 craterPoint;\n'+(tagged?'attribute float asphaltGrade; varying float craterGrade;\n':'')+
      s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        craterPoint=(modelMatrix*vec4(transformed,1.)).xyz;${tagged?'craterGrade=asphaltGrade;':''}`)
    const cut=tagged?
      `if(craterGrade>.5){
        vec2 craterSample=craterField();
        if(craterSample.x>${cutDepth}&&(craterGrade<1.5||abs(craterPoint.y-craterSample.y)<${gradeClearance}))discard;
      }`:
      `if(craterField().x>${cutDepth})discard;`
    s.fragmentShader=hole+(tagged?'varying float craterGrade;\n':'')+
      s.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
        ${cut}`)
  }
  return material
}
