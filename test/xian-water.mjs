// A geometric check independent of shoreline silhouettes. Reflect two
// moving targets in a flat pool and sample their virtual world positions.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {launch} from './launch.mjs'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'

const out='test/output/xian-water/'
mkdirSync(out,{recursive:true})
const textures=Object.fromEntries(['wood','rock'].map(tone=>[tone,
  'data:image/jpeg;base64,'+readFileSync('art/surfaces/'+tone+'.jpg').toString('base64')]))
const bundle=await build({
  stdin:{contents:`
    export * as T from 'three'
    export * from './cities/xian/render/water.js'
    export {moatLight} from './cities/xian/terrain/moat-light.js'
    export {Masonry} from './cities/xian/heritage/mesh.js'
    export {royalSteps} from './cities/xian/lintong/courts.js'
    export {palaceFinish} from './cities/xian/lintong/pigments.js'
    export {lake,terraces} from './cities/xian/lintong/spring.js'
    export {weather} from './src/models/atmosphere/weather.js'
    export {season} from './cities/xian/render/climate.js'
    export {dir} from './src/engine/math.js'
    export {plate,ready} from './src/models/materials/stone.js'
    export {depthPrelude} from './src/models/atmosphere/depth.js'
    export {pavementFilm} from './src/models/atmosphere/puddles.js'
    export {atmosphereFields} from './src/models/atmosphere/weather.js'
  `,resolveDir:process.cwd()},
  bundle:true,write:false,format:'iife',globalName:'basin',target:'es2022',
  define:{__SURFACES__:JSON.stringify(textures)}
})

async function inspect(){
  const {T,plate,ready,waterFilm,openWater,moatWater,stillWater,polishedGlass,depthPrelude,pavementFilm,atmosphereFields}=globalThis.basin
  const w=448,h=248
  const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true})
  renderer.setSize(w,h)
  const camera=new T.PerspectiveCamera(36,w/h,.094,22000)
  camera.position.set(0,2,0)
  const scene=new T.Scene(),pass=new T.Scene()
  const ortho=new T.OrthographicCamera()
  const depth=new T.DepthTexture(w,h,T.UnsignedIntType)
  const target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthTexture:depth})
  target.texture.minFilter=T.LinearMipmapLinearFilter
  target.texture.generateMipmaps=true
  const surface={value:stillWater}
  const floor=new T.Mesh(new T.PlaneGeometry(100,100),new T.ShaderMaterial({
    uniforms:{surface},
    fragmentShader:'uniform float surface;void main(){gl_FragColor=vec4(.02,.04,.02,surface);}'
  }))
  floor.rotation.x=-Math.PI/2
  scene.add(floor)
  const bodies=[]
  for(const sign of [-1,1]){
    const box=new T.Mesh(new T.BoxGeometry(3.5,3,.4),new T.MeshBasicMaterial({
      color:sign<0?0xff0000:0x0000ff
    }))
    box.position.set(3*sign,1.5,-18.2)
    scene.add(box)
    bodies.push(box)
  }
  const uniforms={
    sgDay:{value:1},world:{value:camera.matrixWorld},depth:{value:depth},beauty:{value:target.texture},
    dims:{value:new T.Vector2(w,h)},clip:{value:new T.Vector2(camera.near,camera.far)},
    focal:{value:camera.projectionMatrix.elements[5]*h/2},sgTime:{value:3},sgRain:{value:0},grit:{value:plate('rock')}
  }
  await ready()
  pass.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,
    vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      ${atmosphereFields}
      ${depthPrelude}
      uniform sampler2D beauty;
      float rainCeiling(vec2 ground){return -10.;}
      ${pavementFilm}
      ${waterFilm}
      void main(){
        vec4 sampleAt=texture2D(beauty,coord);
        vec3 rgb=sampleAt.rgb;
        if(surfaceWater(sampleAt.a))rgb=reflectedBank(rgb,zAt(coord),sampleAt.a);
        gl_FragColor=vec4(rgb,1.);
      }
    `
  })))
  const gl=renderer.getContext(),images={},samples={}
  function render(id){
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    renderer.render(pass,ortho)
    images[id]=renderer.domElement.toDataURL()
    samples[id]=bodies.map(mesh=>{
      const p=mesh.position.clone()
      p.y*=-1
      p.project(camera)
      const pixel=new Uint8Array(4*81)
      gl.readPixels(Math.floor((1+p.x)*w/2)-4,Math.floor((1+p.y)*h/2)-4,9,9,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      const mean=c=>pixel.reduce((s,k,i)=>s+(i%4===c?k:0),0)/81
      return [mean(0),mean(2)]
    })
  }
  render('lake')
  for(const box of bodies)box.position.x*=-1
  render('moving')
  camera.position.x=.94
  camera.rotation.set(-.041,.113,.078)
  surface.value=openWater
  render('bank')
  surface.value=moatWater
  render('moat')
  uniforms.sgRain.value=.96
  render('moatRain')
  uniforms.sgRain.value=0
  surface.value=polishedGlass
  render('overlook')
  surface.value=.125
  render('stone')
  // Project the same aerial view on both sides of the masonry bridges.
  // Keep the sky, depth and scattering inputs fixed across the section.
  const water=pass.children[0]
  const site=new T.Vector2()
  water.material=new T.ShaderMaterial({
    uniforms:{
      site:{value:site},xaCurrent:{value:plate('rock')},
      sgDay:{value:1},sgAir:{value:new T.Color(0xb9d3e0)},sgZenith:{value:new T.Color(0x3e78bb)},
      sgLightDir:{value:new T.Vector3(0,.91,.416)}
    },
    vertexShader:water.material.vertexShader,
    fragmentShader:`
      ${atmosphereFields}
      uniform sampler2D xaCurrent;
      uniform vec2 site;
      vec3 wp;
      const float moat=1.,bed=2.;
      ${globalThis.basin.moatLight}
      void main(){
        wp=vec3(site.x,407.,site.y);
        vec3 view=vec3(-66.,479.,1142.)-wp;
        vec3 c=moatSurface(vec3(.0),normalize(view),vec2(.0),sgAir,.0,.5,length(view));
        gl_FragColor=vec4(c,1.);
      }
    `
  })
  renderer.setSize(1,1)
  const south=[]
  for(const [x,z] of [[-179,957],[-96,990],[-27,992],[53,954],[-135,985],[9,988]]){
    site.set(x,z)
    renderer.render(pass,ortho)
    const pixel=new Uint8Array(4)
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    south.push(Array.from(pixel.slice(0,3)))
  }
  return {samples,images,south,error:gl.getError()}
}
// The far lip of the upper Huaqing stair occupies a fraction of one
// pixel at the northern waterfront. Check the actual HDR values before
// tone mapping, where an invalid normal first shows up as a black dash.
async function waterfront(){
  const {T,lake,terraces,royalSteps,Masonry,palaceFinish,weather,season,dir,ready}=globalThis.basin
  const {x,z,angle}=lake,c=Math.cos(angle),s=Math.sin(angle)
  const batch=new Masonry(2)
  royalSteps(batch,{x:x+34*c-57.5*s,z:z+34*s+57.5*c,y:terraces[2],angle:angle+Math.PI,
    w:40,d:9,n:22,run:9/22,rise:3.52/22})
  const scene=new T.Scene()
  scene.fog=new T.FogExp2()
  const state=weather(scene,new T.HemisphereLight(),new T.DirectionalLight(),season)
  scene.add(batch.mesh(palaceFinish({halls:[],trees:[]},state.uniforms)))
  const w=736,h=552,camera=new T.PerspectiveCamera(48,w/h,.094,22000)
  camera.position.set(24337.582678789306,460.77036,-11569.795779895405)
  camera.lookAt(camera.position.clone().add(dir(-2.8905926535897932,.034)))
  state.set({hour:14,mode:'cloud',rate:0})
  state.update(1,camera.position)
  const renderer=new T.WebGLRenderer()
  const target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType})
  renderer.setRenderTarget(target)
  await ready()
  renderer.render(scene,camera)
  const pixels=new Uint16Array(w*h*4)
  renderer.readRenderTargetPixels(target,0,0,w,h,pixels)
  let invalid=0,drawn=0
  for(let i=0;i<pixels.length;i++){
    if((pixels[i]&0x7c00)===0x7c00)invalid++
    if(i%4===0&&pixels[i])drawn++
  }
  target.dispose()
  renderer.dispose()
  return {invalid,drawn}
}
const browser=await launch()
try{
  const page=await browser.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const {samples,images,south,error}=await page.evaluate(inspect)
  for(const [id,url] of Object.entries(images))writeFileSync(out+id+'.png',Buffer.from(url.split(',')[1],'base64'))
  const {invalid,drawn}=await page.evaluate(waterfront)
  assert.deepEqual(errors,[])
  assert.ok(drawn>120,'missing Huaqing steps')
  assert.equal(invalid,0,'non-finite samples on the far bank')
  console.log('Huaqing steps',{invalid,drawn})
  assert.equal(error,0)
  console.log('Surface samples',samples,south)
  for(const [outer,inner,bridge] of [[0,1,4],[3,2,5]]){
    const [r,g,b]=south[outer]
    assert.ok(b>g&&g>r&&b>south[inner][2]+24,'missing open sky outside the Yongning bridge')
    assert.ok(south[inner][1]>south[inner][2]&&south[bridge][2]<=south[inner][2],'missing shelter by the gate')
  }
  for(const [name,[[red,other],[other2,blue]]] of Object.entries(samples)){
    if(name==='stone')assert.ok(Math.max(red,blue)<8,'dry paving reflected an object')
    else assert.ok(red>other+49&&blue>other2+49,'missing reflection in '+name)
  }
}finally{await browser.close()}
