import {CanvasTexture,DoubleSide,MeshLambertMaterial,SRGBColorSpace} from 'three'
import {track} from './track.js'
import labels from './labels.json' with {type:'json'}

const gold='#ffda92',paper='#f2efda',green='#1e3e35',river='#64a4ae',clay='#be5337'
const folio=['greenway','timber','landing']

function label(c,text,x,y,size,width,color=paper,weight=600){
  c.font=weight+' '+size+'px "Noto Sans CJK SC", "Microsoft Yahei", sans-serif'
  c.fillStyle=color
  c.fillText(text,x,y,width)
}

function crest(c,x,y,r){
  c.save()
  c.translate(x,y)
  c.scale(r/100,r/100)
  c.fillStyle=gold
  c.beginPath()
  c.arc(0,0,98,0,Math.PI*2)
  c.fill()
  c.fillStyle=green
  c.beginPath()
  c.moveTo(-81,-9)
  c.bezierCurveTo(-35,-14,-26,16,-3,9)
  c.bezierCurveTo(16,-3,-23,-43,18,-57)
  c.quadraticCurveTo(39,-60,44,-49)
  c.lineTo(81,-41)
  c.lineTo(28,-40)
  c.bezierCurveTo(-2,-42,37,-2,14,21)
  c.quadraticCurveTo(-11,48,-49,17)
  c.fill()
  c.beginPath()
  c.moveTo(-73,32)
  c.bezierCurveTo(-29,20,-40,70,75,14)
  c.quadraticCurveTo(41,67,-40,53)
  c.fill()
  c.restore()
}

// An in-world diagram of this end of the park. Local coordinates, north up.
function plan(c,park){
  c.save()
  c.translate(0,272)
  c.fillStyle=paper
  c.fillRect(0,0,1200,744)
  c.fillStyle=green
  c.fillRect(0,0,1200,98)
  crest(c,55,50,41)
  label(c,labels.park[0],381,48,46,543)
  label(c,labels.guide[0],1004,46,34,262,gold)
  c.save()
  c.beginPath()
  c.rect(24,120,834,600)
  c.clip()
  c.fillStyle='#d1dcb0'
  c.fillRect(24,120,834,600)
  const x=u=>420+1.59*(u+4120),y=v=>223+1.59*(v+16137)
  function path(points,color,w=0){
    c.beginPath()
    for(const p of points)c.lineTo(x(p[0]),y(p[1]))
    if(!w){
      c.fillStyle=color
      c.fill()
    }else{
      c.strokeStyle=color
      c.lineWidth=w
      c.stroke()
    }
  }
  path([[-4400,-15772],[-3810,-16062],[-3810,-15760]],river)
  path([[-3932,-16110],[-3922,-16085],[-3931,-16070],[-3963,-16057],[-4006,-16064],
    [-4107,-16013],[-4147,-15976],[-4224,-15960],[-4242,-15973],[-4081,-16072],
    [-4062,-16078],[-4024,-16063],[-3980,-16100]],river)
  path([[-4380,-15995],[-4350,-16015],[-4296,-16013],[-4272,-15970],
    [-4249,-15973],[-4246,-15965],[-4291,-15940],[-4302,-15965],[-4372,-15963]],river)
  path(track,'#df9f40',9)
  path([[-4146,-16146],[-4132,-16134],[-4121,-16060]],paper,21)
  for(const way of park.paved){
    if(way.left> -3850||way.right< -4370)continue
    const points=[]
    for(let j=0;j<way.pts.length;j+=2)points.push([way.pts[j],way.pts[j+1]])
    path(points,way.name?clay:green,way.name?14:8)
  }
  path([[-4087,-15979],[-4093,-15962],[-4113,-15947],[-4137,-15914],[-4126,-15894]],green,8)
  for(const [i,u,v] of [[1,-4147,-16138],[2,-4049,-16059],[3,-4126,-15894]]){
    c.fillStyle=i===1?clay:green
    c.beginPath()
    c.arc(x(u),y(v),24,0,Math.PI*2)
    c.fill()
    label(c,String(i),x(u),y(v),30,40)
  }
  label(c,labels.river[0],647,585,54,204)
  label(c,labels.river[1],647,642,25,179)
  label(c,'N',798,204,38,58,green)
  path([[-3896,-16170],[-3882,-16195],[-3868,-16170],[-3882,-16177]],green)
  c.restore()
  for(const [i,key] of ['entrance','timber','landing','greenway','running'].entries()){
    const top=i*113+170
    if(i<3)label(c,String(i+1),911,top,43,60,i?green:clay)
    else{
      c.fillStyle=i===3?clay:'#df9f40'
      c.fillRect(889,top,43,10)
    }
    label(c,labels[key][0],1054,top,39,208,green)
    label(c,labels[key][1],1054,top+44,20,216,green)
  }
  c.restore()
}

function lettering(park){
  const canvas=document.createElement('canvas')
  canvas.width=2048
  canvas.height=1024
  const c=canvas.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillStyle='#20372f'
  c.fillRect(0,0,2048,256)
  c.save()
  c.shadowColor='#0e160f'
  c.shadowOffsetX=4
  c.shadowOffsetY=7
  c.shadowBlur=5
  crest(c,128,128,118)
  const brass=c.createLinearGradient(0,8,0,178)
  brass.addColorStop(0,'#ffebae')
  brass.addColorStop(.74,'#f0c97d')
  brass.addColorStop(1,'#d7a557')
  label(c,labels.park[0],1156,87,157,1742,brass,800)
  c.shadowOffsetY=3
  label(c,labels.park[1],1156,207,62,1642,paper,700)
  c.restore()
  plan(c,park)
  for(const [i,key] of folio.entries()){
    const y=272+i*248
    c.fillStyle=green
    c.fillRect(1216,y,832,248)
    crest(c,1336,y+124,92)
    label(c,labels[key][0],1712,y+79,106,534)
    label(c,labels[key][1],1712,y+181,39,534,gold)
  }
  const texture=new CanvasTexture(canvas)
  texture.colorSpace=SRGBColorSpace
  texture.anisotropy=8
  return texture
}

export function plaqueUV(key){
  let x=0,y=0,w=2048,h=256
  if(key==='guide'){
    y=272;w=1200;h=744
  }else if(key!=='name'){
    x=1216;y=272+folio.indexOf(key)*248;w=832;h=248
  }
  return [(x+2)/2048,1-(y+h-2)/1024,(x+w-2)/2048,1-(y+2)/1024]
}

const cache=new WeakMap()
export function letters(park,u){
  if(cache.has(u))return cache.get(u)
  const mat=new MeshLambertMaterial({side:DoubleSide,flatShading:true})
  mat.customProgramCacheKey=()=>'Wei River park lettering'
  mat.onBeforeCompile=s=>{
    s.uniforms.ink={value:park.ink??=lettering(park)}
    s.uniforms.weiNight=u.sgNight
    s.vertexShader='varying vec2 faceUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      faceUV=uv;
    `)
    s.fragmentShader='varying vec2 faceUV; uniform sampler2D ink; uniform float weiNight;\n'+
      s.fragmentShader.replace('#include <color_fragment>',`
        vec4 mark=texture2D(ink,faceUV);
        diffuseColor.rgb=mark.rgb*.84;
        totalEmissiveRadiance+=mark.rgb*mix(.146,1.036,weiNight);
      `)
  }
  cache.set(u,mat)
  return mat
}
