import {Color,PMREMGenerator,Vector2,Vector3,Vector4} from 'three'
import {mountPrint,rememberFrame} from './prints.js'
import {renderRoot} from '../models/transform-link.js'
import {registerRenderer} from '../models/stage-material.js'
import {saveKey} from '../engine/progress.js'

function captureKey(city,id,key){
  if(typeof key!=='string'||!key||key.length>150)throw Error('Expected a local media key')
  return saveKey(city,id)+':media:'+key
}

export function gallery(city,id,queue){
  return Object.freeze({
    mount(parent,key,title,photo,details){
      return mountPrint(parent,captureKey(city,id,key),title,photo,details)
    },
    capture(key,complete,compact=false){
      queue(canvas=>{
        const local=typeof key==='function'?key():key
        if(local==null)return
        complete(rememberFrame(canvas,captureKey(city,id,local),compact))
      })
    }
  })
}

const worldTargets=new WeakSet()

function privateScene(object,scene){
  for(let node=object;node;node=node.parent){
    if(node===scene)throw Error('Main world rendering requires a declared world grant')
  }
}

export function withoutAvatar(g,draw){
  const old=g.hero.visible
  g.hero.visible=false
  try{return draw()}finally{g.hero.visible=old}
}

export function renderPass(g,composite,{worldAllowed,offscreen=false,onLocalTarget}={}){
  const {renderer,scene}=g
  const canvas=renderer.domElement
  const outer=renderer.getRenderTarget()
  const clear=renderer.autoClear
  let open=true
  function active(){
    if(!open)throw Error('Render frame expired')
  }
  function render(world,camera,target){
    renderer.setRenderTarget(target)
    renderer.render(world,camera)
  }
  const frame={
    width:canvas.width,height:canvas.height,quality:g.save.quality,
    render(world,camera,target=null){
      active()
      if(offscreen&&!target)throw Error('An offscreen viewport requires a render target')
      privateScene(world,scene)
      render(world,camera,target)
      if(target)onLocalTarget?.(target)
    },
    overlay(layer,camera){
      active()
      if(offscreen)throw Error('An offscreen viewport cannot draw a canvas overlay')
      privateScene(layer,scene)
      renderer.setRenderTarget(null)
      renderer.autoClear=false
      try{renderer.clearDepth();renderer.render(layer,camera)}
      finally{renderer.autoClear=clear}
    }
  }
  if(worldAllowed){
    function worldActive(){
      active()
      if(!worldAllowed())throw Error('World render scope has ended')
    }
    frame.world=(camera,target=null)=>{
      worldActive()
      if(target)worldTargets.add(target)
      const shadow=renderer.shadowMap
      const old=shadow.autoUpdate
      if(target)shadow.autoUpdate=false
      try{render(scene,camera,target)}
      finally{shadow.autoUpdate=old}
    }
    frame.hideAvatar=fn=>{
      worldActive()
      return withoutAvatar(g,fn)
    }
  }
  try{return composite(Object.freeze(frame))===true}
  finally{
    open=false
    renderer.autoClear=clear
    renderer.setRenderTarget(outer)
  }
}

export function sceneTools(g,id,cleanup){
  registerRenderer(g.renderer)
  const {root:group,release}=renderRoot(g.scene)
  group.name='plugin/'+id
  cleanup(release)
  const lights=new Map(),enabled=new Set()
  cleanup(()=>{for(const [light,mask] of lights)light.layers.mask=mask})
  return Object.freeze({
    add(object){group.add(object);return object},
    remove(object){group.remove(object)},
    shelter(enabled=true){group.userData.shelter=!!enabled},
    get quality(){return g.save.quality},
    get resolution(){
      const {width,height}=g.renderer.domElement
      return Object.freeze({width,height})
    },
    plume:(...args)=>g.fx.plumes.emit(...args),
    wake:(...args)=>g.fx.plumes.wake(...args),
    tracer:(from,to,...args)=>g.fx.tracer(new Vector3().copy(from),new Vector3().copy(to),...args),
    particle:(position,velocity,...args)=>g.fx.particle(new Vector3().copy(position),new Vector3().copy(velocity),...args),
    burst(point,...args){g.fx.burst(new Vector3().copy(point),...args)},
    refresh(){g.needsRefresh=true},
    lightLayer(index){
      if(enabled.has(index))return
      enabled.add(index)
      g.scene.traverse(node=>{
        if(!node.isLight)return
        if(!lights.has(node))lights.set(node,node.layers.mask)
        node.layers.enable(index)
      })
    }
  })
}

function thumbnail(renderer,target){
  const {width,height}=target
  const pixels=new Uint8Array(width*height*4)
  renderer.readRenderTargetPixels(target,0,0,width,height,pixels)
  const card=document.createElement('canvas')
  card.width=width;card.height=height
  const context=card.getContext('2d')
  const image=context.createImageData(width,height)
  const stride=width*4
  for(let y=0;y<height;y++){
    const from=(height-1-y)*stride
    image.data.set(pixels.subarray(from,from+stride),y*stride)
  }
  context.putImageData(image,0,0)
  return card.toDataURL('image/webp',.92)
}

export function renderTools(g,cleanup,menuOwns){
  const {renderer}=g
  const views=new Map(),localTargets=new WeakSet()
  let open=true
  cleanup(()=>{
    open=false
    for(const canvas of views.values())canvas.remove()
    views.clear()
  })
  function viewport(element,draw,grant){
    if(!open)throw Error('Render service closed')
    const viewport=renderer.getViewport(new Vector4())
    const scissor=renderer.getScissor(new Vector4())
    const clip=renderer.getScissorTest()
    const shadows=renderer.shadowMap.enabled
    const previous=renderer.getRenderTarget()
    const clear=renderer.getClearColor(new Color())
    const alpha=renderer.getClearAlpha()
    let canvas
    try{
      renderer.shadowMap.enabled=false
      if(element){
        const size=renderer.getSize(new Vector2())
        const box=element.getBoundingClientRect()
        const w=Math.round(Math.min(box.width,size.x)),h=Math.round(Math.min(box.height,size.y))
        if(w<=0||h<=0)return
        renderer.setRenderTarget(null)
        renderer.setViewport(0,0,w,h)
        renderer.setScissor(0,0,w,h)
        renderer.setScissorTest(true)
        canvas=views.get(element)
        if(!canvas){
          for(const [node,old] of views)if(!node.isConnected){old.remove();views.delete(node)}
          canvas=document.createElement('canvas')
          element.prepend(canvas)
          views.set(element,canvas)
        }
        const ratio=renderer.getPixelRatio()
        const width=Math.round(w*ratio),height=Math.round(h*ratio)
        if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
        renderer.setClearColor(0,0)
        renderer.clear()
        renderer.setClearColor(clear,alpha)
      }else renderer.setClearColor(0,0)
      renderPass(g,draw,{worldAllowed:grant,offscreen:!element,onLocalTarget:target=>localTargets.add(target)})
      if(canvas){
        const src=renderer.domElement,context=canvas.getContext('2d')
        context.clearRect(0,0,canvas.width,canvas.height)
        context.drawImage(src,0,src.height-canvas.height,canvas.width,canvas.height,0,0,canvas.width,canvas.height)
      }
    }finally{
      renderer.setClearColor(clear,alpha)
      renderer.setViewport(viewport)
      renderer.setScissor(scissor)
      renderer.setScissorTest(clip)
      renderer.setRenderTarget(previous)
      renderer.shadowMap.enabled=shadows
    }
  }
  const tools={
    viewport:(element,draw)=>viewport(element,draw),
    environment(scene,{sigma=0,near=.1,far=100}={}){
      if(!open)throw Error('Render service closed')
      privateScene(scene,g.scene)
      const pmrem=new PMREMGenerator(renderer)
      try{return pmrem.fromScene(scene,sigma,near,far)}
      finally{pmrem.dispose()}
    },
    image(target){
      if(!open)throw Error('Render service closed')
      if(!localTargets.has(target)||worldTargets.has(target))throw Error('Preview readback requires a private render target')
      return thumbnail(renderer,target)
    }
  }
  if(menuOwns)tools.worldViewport=(element,draw)=>{
    const withinMenu=()=>menuOwns(element)
    if(!withinMenu())throw Error('World viewport requires an element in the plugin’s open menu')
    return viewport(element,draw,withinMenu)
  }
  return Object.freeze(tools)
}
