import * as T from 'three'
import {CityKit,hash} from '../structures/kit.js'
import {localFrame} from './furniture.js'
import {plate} from '../materials/stone.js'

const frame=0xddd8ca,slate=0x546265,lead=0x3a4446,teak=0x754835
const {PI,max,min,round,floor}=Math

// Background stock only. The close, enterable buildings come from GLB packs.
// Model returns, reveals, projecting aircon casings and a raised roof parapet.
export function buildings(scene,plan){
  const stone=new CityKit(),faces=new CityKit()
  for(const b of plan.blocks){
    const {box,face}=localFrame(stone,b)
    const {width:w,depth:d,height:h}=b
    const tint=new T.Color(b.color)
    const storeys=max(1,floor(h/2.98)),span=h/storeys
    const apartment=b.kind==='apartment'
    box(tint,0,h*.5,0,w-.24,h,d-.24)
    box(0x786d5e,0,.183,0,w,.362,d)
    box(frame,0,h,0,w+.25,.223,d+.32)
    box(0x666663,0,h+.11,0,w-.27,.05,d-.27)
    for(const side of [-1,1]){
      box(tint,0,h+.32,side*(d*.5-.11),w,.51,.151)
      box(tint,side*(w*.5-.11),h+.32,0,.151,.51,d)
    }
    if(apartment){
      box(tint,-w*.23,h+.922,0,w*.27,1.82,d*.36)
      box(0x94938b,-w*.23,h+1.89,0,w*.29,.175,d*.4)
      for(let i=0;i<4;i++){
        box(slate,(i+.14)*.86,h+.415,.3,.722,.777,1.046)
        box(0x2b3a3c,(i+.14)*.86,h+.815,.3,.543,.028,.748)
      }
    }else{
      for(const s of [-1,1])face(0x92513c,[-w*.53,h+.57,s*d*.53],[w*.53,h+.57,s*d*.53],
        [w*.53,h+1.847,0],[-w*.53,h+1.847,0])
    }
    for(let side=0;side<4;side++){
      const a=side%2!==0,length=a?d:w,depth=a?w:d
      const cols=max(2,round(length/(apartment?2.754:3.388))),bay=length/cols
      const wall={...b,yaw:b.yaw+side*PI*.5}
      const {box}=localFrame(faces,wall)
      const outer=depth*.5
      for(let j=0;j<storeys;j++){
        const y=j*span
        box(frame,0,y+span-.185,outer,length,.132,.37)
        const balcony=apartment&&side%2===0&&j>0
        if(balcony)box(frame,0,y,outer+.446,length-.317,.206,1.316)
        for(let i=0;i<cols;i++){
          const x=(i+.5)*bay-length*.5
          const q=hash(i+b.x,j+b.z,side)
          const c=apartment||j>0?min(bay*.614,1.846):bay*.8
          const bottom=j===0&&!a?.26:.835
          const size=min(span*.77,span-.53-bottom)
          const mid=y+bottom+size*.5
          const pane=q<.27?0x475050:q<.47?0x364447:q<.67?0x5b6b70:q<.79?0x68605a:0x283134
          box(lead,x,mid,outer-.117,c+.21,size+.15,.032)
          box(pane,x,mid,outer-.082,c,size,.054)
          for(const edge of [-1,1])box(frame,x+edge*(c*.5+.062),mid,outer-.029,.112,size+.27,.258)
          box(frame,x,y+bottom-.055,outer,c+.371,.126,.366)
          box(0xd9cdbb,x,mid,outer-.037,.056,size,.083)
          box(slate,x,mid+size*.211,outer-.027,c,.056,.067)
          box(frame,x,mid+size*.5+.132,outer+.12,c+.387,.101,.638)
          if(balcony){
            box(lead,x,y+1.069,outer+.983,bay,.061,.069)
            for(let n=0;n<9;n++)box(slate,x+bay*(n/9-.45),y+.554,outer+.987,.034,1.019,.033)
            if(q<.4)box(q>.25?0xc8b497:0x945642,x,y+.813,outer+1.031,bay*.54,.491,.055)
          }else if(j>0&&q<.48){
            box(0xbdb9a9,x+.173,y+.466,outer+.127,.844,.544,.418)
            for(let l=0;l<5;l++)box(slate,x+.176,y+.328+l*.075,outer+.351,.713,.048,.024)
          }
          if(j===0&&!a){
            box(i%2?teak:0x40675b,x,y+size+.28,outer+.36,bay,.263,1.41)
            box(frame,x+bay*.46,span*.5,outer+.883,.237,span,.217)
          }
        }
      }
    }
  }
  const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide})
  paint.onBeforeCompile=s=>{
    s.uniforms.fine={value:plate('rock')}
    s.vertexShader='varying vec3 surfacePt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n surfacePt=position;')
    s.fragmentShader='uniform sampler2D fine;varying vec3 surfacePt;\n'+s.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n vec2 st=vec2(surfacePt.x+surfacePt.z,surfacePt.y);diffuseColor.rgb*=1.+(texture2D(fine,st*.095).r-.5)*.72;')
  }
  stone.put(scene,'Neighbouring blocks',true,paint)
  faces.put(scene,'Sunshades and windows')
}
