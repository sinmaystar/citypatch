import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {launch} from './launch.mjs'

const bundle=await build({
  stdin:{contents:`
    export * as T from 'three'
    export {atmosphereFields,weather} from './src/models/atmosphere/weather.js'
    export {depthPrelude} from './src/models/atmosphere/depth.js'
    export {season} from './cities/xian/render/climate.js'
    export {colour} from './cities/xian/render/colour.js'
    export {haze} from './cities/xian/terrain/outlook.js'
  `,resolveDir:process.cwd()},
  bundle:true,write:false,format:'iife',globalName:'plain',target:'es2022'
})

// Black and white patches follow the same ray through both passes.
// Subtracting their radiance measures contrast independently of sky colour.
function measure(){
  const {T,weather,season,haze,colour,depthPrelude,atmosphereFields}=globalThis.plain
  const renderer=new T.WebGLRenderer()
  const width=401
  const view=new T.OrthographicCamera()
  view.position.set(0,424,0)
  view.lookAt(-1,424,0)
  const scene=new T.Scene()
  scene.fog=new T.FogExp2()
  const climate=weather(scene,new T.HemisphereLight(),new T.DirectionalLight(),season)
  const surface=new T.WebGLRenderTarget(width,2,{type:T.HalfFloatType})
  const result=new T.WebGLRenderTarget(width,2)
  const uniforms={...climate.uniforms,world:{value:view.matrixWorld},
    dims:{value:new T.Vector2(width,2)},clip:{value:new T.Vector2(.094,22000)},
    focal:{value:1},beauty:{value:surface.texture}}
  const plane=new T.PlaneGeometry(2,2)
  function pass(fields,body){
    const mesh=new T.Mesh(plane,new T.ShaderMaterial({
      uniforms,
      vertexShader:`
        varying vec2 coord;
        varying float sceneKey;
        void main(){
          coord=vec2(.5);
          sceneKey=.2;
          gl_Position=vec4(position.xy,0.,1.);
        }`,
      fragmentShader:`
        ${atmosphereFields}
        ${fields}
        void main(){
          float d=25.*floor(gl_FragCoord.x);
          ${body}
        }`
    }))
    mesh.frustumCulled=false
    return mesh
  }
  const city=pass(haze,`
    vec3 p=cameraPosition-vec3(d,0.,0.);
    vec3 target=vec3(step(1.,gl_FragCoord.y));
    gl_FragColor=vec4(airColor(target,p,d),1.);`)
  const film=pass(depthPrelude+colour+'uniform sampler2D beauty;',`
    vec3 rgb=texelFetch(beauty,ivec2(gl_FragCoord.xy),0).rgb;
    gl_FragColor=vec4(streetscape(rgb,d),1.);`)
  const pixels=new Uint8Array(8*width)
  function sweep(mode,hour){
    climate.set({mode,hour,rate:0})
    climate.update(0,new T.Vector3())
    // Hold density at the clear wall observation to isolate the directional term.
    uniforms.sgHaze.value=.000233
    renderer.setRenderTarget(surface)
    renderer.render(city,view)
    renderer.setRenderTarget(result)
    renderer.render(film,view)
    renderer.readRenderTargetPixels(result,0,0,width,2,pixels)
    return Array.from({length:width},(_,i)=>pixels[4*(width+i)+1]-pixels[4*i+1])
  }
  return {clear:sweep('clear',15.62),cloud:sweep('cloud',15.62),dusk:sweep('clear',19.03)}
}

const browser=await launch()
try{
  const page=await browser.newPage()
  const errors=[]
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const {clear,cloud,dusk}=await page.evaluate(measure)
  assert.deepEqual(errors,[])
  const at=d=>clear[d/25]
  console.log('Westward contrast at 0, 1, 2, 3, 5, 7 and 10 km',[0,1,2,3,5,7,10].map(d=>at(d*1000)))
  assert.equal(at(0),255)
  assert.ok(at(2000)>220&&at(2000)<254,'Backlit apartments beyond Zhuque Gate')
  assert.ok(at(2000)>cloud[80]+40&&at(2000)>dusk[80]+40)
  assert.ok(at(5000)<at(3000)&&at(5000)>32&&at(10000)<26,'Distant urban layers')
  for(let i=1;i<clear.length;i++){
    const drop=clear[i-1]-clear[i]
    assert.ok(drop>=-2&&drop<=5,'Sudden contrast change at '+25*i+' m')
  }
}finally{await browser.close()}
