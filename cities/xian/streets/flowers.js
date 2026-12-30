import {planting} from './season.js'
import * as T from 'three'
import {random,tau} from '../../../src/models/structures/kit.js'
import {plate} from '../../../src/models/materials/stone.js'

const finishes=new WeakMap()

function groundcover(){
  const canvas=document.createElement('canvas')
  const n=canvas.width=canvas.height=512
  const c=canvas.getContext('2d'),rand=random(36772)
  c.fillStyle='#292c39'
  c.fillRect(0,0,n,n)
  function print(r,g,b,x,z,w,h,a){
    c.fillStyle='rgb('+r+' '+g+' '+b+')'
    c.beginPath()
    c.ellipse(x,z,w,h,a,0,tau)
    c.fill()
  }
  for(let i=0;i<19500;i++){
    const x=rand()*n,z=rand()*n,angle=rand()*tau
    const s=2.3+rand()*5.6,f=.15+.6*rand()+.19*i/19500
    const v=f*265
    function stamp(x,z){
      print(11,v*.7,v*.87,x,z,s,s*.419,angle)
      print(0,v,v*1.03,x,z,s*.829,s*.235,angle+.135)
    }
    stamp(x,z)
    if(x<10||x>n-10)stamp(x<n/2?x+n:x-n,z)
    if(z<10||z>n-10)stamp(x,z<n/2?z+n:z-n)
  }
  for(let i=0;i<1550;i++){
    const x=rand()*n,z=rand()*n,s=1.6+rand()*4,v=.57+.43*rand(),a=rand()*tau
    for(let k=0;k<6;k++){
      const b=a+k*tau/6
      print(178*v,117*v,44*v,x+s*.63*Math.cos(b),z+s*.63*Math.sin(b),s*.78,s*.55,b)
      print(255*v,176*v,37*v,x+s*.73*Math.cos(b),z+s*.73*Math.sin(b),s*.66,s*.31,b)
    }
    print(242,177,121,x,z,s*.56,s*.56,0)
  }
  const tex=new T.CanvasTexture(canvas)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=4
  return tex
}

export function blossoms(uniforms){
  if(finishes.has(uniforms))return finishes.get(uniforms)
  let petals
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  m.onBeforeCompile=s=>{
    petals??=groundcover()
    Object.assign(s.uniforms,{xaMonth:uniforms.xaMonth,petals:{value:petals},chip:{value:plate('rock')},
      sgNight:uniforms.sgNight,sgWet:uniforms.sgWet})
    s.vertexShader='varying vec3 spot;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nspot=position;')
    s.fragmentShader=`
      ${planting}
      uniform float sgNight,sgWet;
      uniform sampler2D petals,chip;
      varying vec3 spot;
    `+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uv=spot.xz*.344+spot.y*vec2(.23,.391);
      vec3 dotting=texture2D(petals,uv).rgb;
      float erode=texture2D(chip,spot.xz*.193).b-.5;
      float cluster=texture2D(chip,spot.xz*.069).b-.5;
      float raised=smoothstep(.101,.562,dotting.r+erode*.32+cluster*.69+.126);
      float flower=step(.24,diffuseColor.r);
      vec3 base=mix(diffuseColor.rgb,vec3(.057,.094,.024),flower);
      vec3 bush=base*(.283+1.268*dotting.g);
      vec3 bloom=inflorescence(diffuseColor.rgb)*(.538+dotting.g*.816);
      vec3 tint=mix(bush,bloom,flower*raised);
      diffuseColor.rgb=tint*max(.26,1.+cluster*1.6+erode*1.2)*(1.-sgWet*.19);
      float uplight=bedLamps(spot);
      vec3 lamp=mix(vec3(.347,.261,.215),vec3(.631,.542,.536),flower);
      totalEmissiveRadiance=sgNight*diffuseColor.rgb*uplight*lamp;
    `)
  }
  finishes.set(uniforms,m)
  return m
}
