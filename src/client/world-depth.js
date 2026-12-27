import {
  DepthTexture,Mesh,OrthographicCamera,PlaneGeometry,ShaderMaterial,UnsignedIntType,Vector4,WebGLRenderTarget
} from 'three'

const samples=15

function sampler(renderer){
  const source=new WebGLRenderTarget(1,1,{depthTexture:new DepthTexture(1,1,UnsignedIntType)})
  const target=new WebGLRenderTarget(samples,samples,{depthBuffer:false})
  const pixels=new Uint8Array(samples*samples*4)
  const crop=new Vector4()
  const camera=new OrthographicCamera(-1,1,1,-1,0,1)
  const plane=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({
    uniforms:{source:{value:source.depthTexture},crop:{value:crop}},
    depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec2 point;
      uniform vec4 crop;
      void main(){
        point=crop.xy+(uv-.5)*crop.zw;
        gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader:`
      #include <packing>
      varying vec2 point;
      uniform sampler2D source;
      void main(){
        if(min(point.x,point.y)<0.||max(point.x,point.y)>1.){
          gl_FragColor=vec4(0.);
          return;
        }
        gl_FragColor=vec4(packDepthToRGB(texture2D(source,point).r),1.);
      }`
  }))
  plane.frustumCulled=false
  return {
    read(scene,view,{x,y,width,height}){
      const previous=renderer.getRenderTarget()
      const clear=renderer.autoClear,shadows=renderer.shadowMap.autoUpdate
      const w=Math.max(1,Math.min(384,Math.round(384*view.aspect)))
      const h=Math.max(1,Math.min(384,Math.round(384/view.aspect)))
      source.setSize(w,h)
      crop.set(x,y,width,height)
      try{
        renderer.autoClear=true
        renderer.shadowMap.autoUpdate=false
        renderer.setRenderTarget(source)
        renderer.render(scene,view)
        renderer.setRenderTarget(target)
        renderer.render(plane,camera)
        pixels.fill(0)
        renderer.readRenderTargetPixels(target,0,0,samples,samples,pixels)
      }finally{
        renderer.setRenderTarget(previous)
        renderer.autoClear=clear
        renderer.shadowMap.autoUpdate=shadows
      }
      const {near,far}=view
      const distances=new Float32Array(samples*samples)
      for(let i=0,j=0;i<pixels.length;i+=4,j++){
        // Three packs depth into three successive base-256 digits.
        const d=pixels[i]/256+pixels[i+1]/65536+pixels[i+2]/16777216
        distances[j]=pixels[i+3]?near*far/(far+d*(near-far)):NaN
      }
      return {columns:samples,rows:samples,distances}
    },
    dispose(){
      source.dispose()
      target.dispose()
      plane.geometry.dispose()
      plane.material.dispose()
    }
  }
}

export function worldDepth(g,claim,cleanup){
  let reader
  cleanup(()=>reader?.dispose())
  return Object.freeze({
    sample(crop){
      const {x,y,width,height}=crop??{}
      if(![x,y].every(n=>Number.isFinite(n)&&n>=0&&n<=1)||
         ![width,height].every(n=>Number.isFinite(n)&&n>0&&n<=1)){
        throw TypeError('Depth crop must use normalized view coordinates')
      }
      if(!claim())throw Error('World depth requires an active capture for the same foreground or declared platform')
      reader??=sampler(g.renderer)
      return reader.read(g.scene,g.camera,{x,y,width,height})
    }
  })
}
