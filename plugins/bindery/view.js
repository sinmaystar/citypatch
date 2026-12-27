import {t as msg} from './messages.js'
import * as T from 'three'

function leafTexture(page,i,left,art){
  const canvas=document.createElement('canvas')
  const w=canvas.width=768,h=canvas.height=1024
  const c=canvas.getContext('2d')
  const {title,heading,background,foreground,lines,illustration}=page
  const type='"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif'
  const ocean='#153d42',rust='#983d26',ink='#202e2e',paper='#f6edd8'
  const rules=(x,y,w,h,a)=>{c.fillStyle=a;c.fillRect(x,y,w,h)}
  const text=(value,x,y,size,color,align='left',font=type,weight=600,max=628)=>{
    c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
    c.font=weight+' '+size+'px '+font;c.fillText(value,x,y,max)
  }
  const digits=String(i+1).padStart(2,'0')
  rules(0,0,w,h,paper)
  // Oatmeal paper has thin short fibres and uneven end grain.
  let seed=12963+i*750
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(let n=0;n<51042;n++){
    rules(w*rnd(),h*rnd(),.7+3.4*rnd(),.8+1.2*rnd(),rnd()>.49?'#381c0110':'#fffffe42')
  }
  const v=c.createLinearGradient(0,0,w,0)
  for(const [at,color] of [[0,'#683c0438'],[.017,'#36190009'],[.073,'#57330800'],[.912,'#4d280000'],[1,'#5b33002a']])v.addColorStop(at,color)
  rules(0,0,w,h,v)
  const sans='Arial, "PingFang SC", sans-serif'
  const centre=w*.5
  rules(63,70,642,2.5,ocean)
  text(left?art.illustrationHeader:art.textHeader,65,43,17,ocean,'left',sans,700)
  text(msg(left?'plate':'collection'),700,42,19,ocean,'right',sans,600)
  if(left){
    rules(75,106,618,797,background)
    rules(91,123,586,762,foreground);rules(94,126,580,756,background)
    c.drawImage(illustration(),45,57,687,894,106,138,556,723)
    text(msg('pictureBook',{page:digits}),centre,948,24,ink,'center',sans,600)
  }else{
    text(digits,65,184,148,rust,'left','Georgia,serif',400)
    text(heading,257,153,64,ocean,'left',type,700,428)
    text(title,259,218,32,rust,'left','Georgia,serif',400)
    rules(63,282,642,2,ocean)
    for(const [n,line] of lines.entries()){
      const x=81+(n===0?30:0),max=697-x
      text(line,x,349+68*n,46,ink,'left',type,500,max)
    }
    rules(68,884,630,2,ocean)
    text(art.footer,68,945,24,ocean,'left',sans,600)
    text('0'+(2*i+2),699,944,31,rust,'right','Georgia, serif',400)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
}

const NW=42,NH=6,leafRatio=4/3
function paperLeaf(group,moving,back=false){
  const geom=new T.PlaneGeometry(1,leafRatio,NW,NH)
  const {position:pos,uv}=geom.attributes
  const colour=new T.BufferAttribute(new Float32Array(3*pos.count),3)
  geom.setAttribute('color',colour)
  pos.setUsage(T.DynamicDrawUsage);colour.setUsage(T.DynamicDrawUsage)
  const ink=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
  const mesh=new T.Mesh(geom,ink)
  mesh.frustumCulled=false;group.add(mesh)
  let sign=0
  return (map,side,t,overlap)=>{
     if(!map){mesh.visible=false;return}
     mesh.visible=true
     ink.map=map
     const dir=back?-side:side
     if(sign!==dir){
        sign=dir
        ink.side=moving?(dir===1?T.FrontSide:T.BackSide):T.DoubleSide
        ink.needsUpdate=true
        for(let k=0;k<pos.count;k++){
          let u=(k%(NW+1))/NW
          uv.setX(k,dir===1?u:1-u)
        }
        uv.needsUpdate=true
     }
     // Integrate unit tangents, keeping the length of every strip of
     // paper constant as the corner rises and the fold travels across.
     const lifting=Math.sin(t*Math.PI)
     for(let j=0;j<=NH;j++){
        const v=j/NH,y=(.5-v)*leafRatio
        let x=0,z=moving?.0084:0
        for(let i=0;i<=NW;i++){
           const k=j*(NW+1)+i,u=i/NW
           const initial=.312*Math.exp(-u*12)-.044*u
           const angle=t*Math.PI+initial*(1.-2*t)+lifting*((.42-.985*u)+(.5-v)*u*.682)
           if(i){x+=Math.cos(angle)/NW;z+=Math.sin(angle)/NW}
           // The leaf rests on the sewn spine. Keep central highlights
           // subtle and lower the luminance of the underside of the curl.
           const ao=.973-.457*Math.exp(-u*14)
           const key=moving?.918+.067*Math.cos(angle)+(back?-.141:.037)*lifting:1.
           const shadow=1-overlap*.421*Math.exp(-u*3.2)
           const shade=ao*key*shadow
           pos.setXYZ(k,side*x,y+.021*lifting*u*v,z)
           colour.setXYZ(k,shade,shade,shade*.986)
        }
     }
     colour.needsUpdate=pos.needsUpdate=true
  }
}

export function bookView(art){
  const scene=new T.Scene(),rig=new T.Group()
  const lens=new T.PerspectiveCamera(23,1,.05,33)
  scene.add(rig);lens.position.set(0,0,7.4)
  const solid=(x,y,z,w,h,d,colour)=>{
    const box=new T.BoxGeometry(w,h,d)
    const m=new T.MeshBasicMaterial({color:colour,toneMapped:false})
    const obj=new T.Mesh(box,m);obj.position.set(x,y,z);rig.add(obj);return obj
  }
  const veil=new T.Mesh(new T.PlaneGeometry(56,56),new T.MeshBasicMaterial({
    depthWrite:false,transparent:true,color:0x0b1317,toneMapped:false
  }))
  veil.position.z=-3.7;veil.renderOrder=-8;scene.add(veil)
  solid(0,0,-.09,2.132,1.461,.064,0x59291b)
  solid(0,0,-.084,2.089,1.412,.067,0x92392d)
  solid(0,0,-.079,2.053,1.373,.076,0xb3894c)
  solid(-.614,-.684,-.061,.046,.223,.009,0x246c60)
  solid(-.614,-.755,-.053,.047,.008,.007,0xd4a74b)
  for(let i=0;i<7;i++){
     const v=0.004*Math.sin(7.25*i)
     solid(v,0,-.051+i*.0069,2.013+v,1.34+v,.009,
           [0xaf7f4a,0xe1ba82,0xceac86,0xf1dfbd,0xe2c8a2,0xd8bd8c,0xecdbb8][i])
  }
  const left=paperLeaf(rig,false),right=paperLeaf(rig,false)
  const front=paperLeaf(rig,true),back=paperLeaf(rig,true,true)
  const surfaces=[]
  function face(n,side){
    const j=n*2+(side<0?0:1)
    return surfaces[j]??=leafTexture(art.pages[n],n,side<0,art)
  }
  function render(frame,index,dir,t,rise,spread){
    const rc=T.MathUtils.smoothstep(rise,0,1)
    const a=frame.width/frame.height,single=a<1.04
    const span=single?Math.max(1.84,1.16/a):Math.max(1.792,2.29/a)
    lens.aspect=a;lens.fov=T.MathUtils.radToDeg(2*Math.atan(.5*span/7.4));lens.updateProjectionMatrix()
    veil.material.opacity=rc*.71
    const k=T.MathUtils.smoothstep(t,0,1)
    const next=(index+dir+art.pages.length)%art.pages.length
    const turned=dir<0?next:index,rest=dir>0?next:index
    left(face(turned,-1),-1,0,dir===1?Math.sin(Math.PI*k):0)
    right(face(rest,1),1,0,dir===-1?Math.sin(Math.PI*k):0)
    front(dir?face(index,dir):null,dir,k,0)
    back(dir?face(next,-dir):null,dir,k,0)
    // On a phone both leaves remain fully rendered. Pan the camera
    // smoothly across the binding instead of shrinking the type.
    const focus=single?T.MathUtils.smoothstep(spread,0,1)*1.018-.509:.014*(1.-rc)
    rig.position.set(focus,-.991*span*(1.-rc)+.026,-.65*(1.-rc))
    rig.rotation.set(-.029-.51*(1.-rc),.039*(1.-rc),.13*(1.-rc))
    frame.overlay(scene,lens)
  }
  function dispose(){
    for(const image of surfaces)image?.dispose()
    scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
  }
  return {render,dispose}
}

export function drawTabs(c,w,h,page,pages,readTime,touch,illustration){
  c.save()
  c.globalAlpha=T.MathUtils.smoothstep(readTime,.05,.76)
  const y=h*.9365,m=w*.5
  const size=Math.min(22,.027*h,.038*w)
  const span=Math.max(size*9.51,Math.min(w*.279,255))
  function tab(label,x,accent,top=y){
     const wide=accent?size*9.61:size*7.56
     c.fillStyle=accent?'rgba(237,216,168,.97)':'rgba(17,31,35,.92)'
     c.beginPath();c.roundRect(x-wide*.5,top-size,wide,size*2.08,size*1.04);c.fill()
     c.font='600 '+size+'px "PingFang SC",sans-serif'
     c.textAlign='center';c.textBaseline='middle'
     c.fillStyle=accent?'#283537':'#f9edda'
     c.fillText(label,x,top+.061*size,wide-size*.81)
  }
  if(touch)tab(msg('pagePosition',{page:page+1,pages}),m,true,h*.058)
  else{
     tab(msg('prevKeyboard'),m-span,false)
     tab(msg('closeKeyboard',{page:page+1,pages}),m,true)
     tab(msg('nextKeyboard'),m+span,false)
     if(w/h<1.04)tab(msg(illustration?'showTextKeyboard':'showArtKeyboard'),m,false,h*.058)
  }
  c.restore()
}
