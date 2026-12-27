// A printed exhibition guide. Bone 12 carries the binding and both
// supporting hands. Bone 13 is a separate, flexible-looking page.
import * as T from 'three'
import {bookHand} from './hands.js'

const {sin,cos,PI,max}=Math
const {smoothstep:S}=T.MathUtils
const V=new T.Vector3(),Q=new T.Matrix4(),A=new T.Euler()
const ink=(c,f=1)=>[0,f,c]
const paper=ink(0xeae3cb),shadow=ink(0xbeb8a5),red=ink(0x99402f)
const blue=ink(0x356273),gold=ink(0xcea76c),type=ink(0x4c504d)

export function libraryGuide(b){
 const {set,box,rod,middle}=b
 set(12)
 // Spine, boards, page blocks and exposed jacket edges. The two leaves
 // settle on a shallow V so one far edge catches a different highlight.
 box(blue,0,-.007,0,.012,.024,.213)
 for(const side of [-1,1]){
   const tilt=side*.084
   const at=(x,y,z,w,h,d,c)=>box(c,side*(x*cos(tilt)-y*sin(tilt)*side),y*cos(tilt)+x*sin(tilt)*side,z,w,h,d,tilt)
   at(.074,-.0145,0,.149,.0038,.214,blue)
   at(.073,-.005,0,.141,.016,.207,middle?paper:shadow)
   at(.073,.0035,0,.142,.0019,.207,paper)
   at(.075,-.0173,-.057,.129,.0016,.014,gold)
   at(.083,-.0178,-.034,.112,.0016,.005,gold)
   if(middle)continue
   at(.132,-.0177,.069,.007,.0015,.035,gold)
   // Red-brick path and building blocks on the printed map. No names
   // or data are copied from the actual map displayed in the gallery.
   at(.073,.00471,-.084,.103,.001,.0025,red)
   for(let j=0;j<4;j++){
      const x=.038+.022*j,z=-.041-.004*j
      at(x,.00486,z,.016,.001,.028+j*.003,j===2?red:blue)
   }
   for(let j=0;j<14;j++){
      const span=.071+.037*sin(j*.73+side)**2
      if(j===3||j===8)continue
      at(.022+span*.5,.00498,.006+.0062*j,span,.0011,j===0?.0028:.0013,j===0?blue:type)
   }
   const sx=side*.142
   for(let j=0;j<3;j++)rod(paper,[sx,.001+j*.005,-.100],[sx,.001+j*.005,.1],.00081,.00081,4)
 }
 for(const s of [-1,1]){
   if(middle)b.ell(1,.147*s,-.023,.052,.027,.041,.077,8)
   else{
      bookHand(b,s)
      b.ell(1,.17*s,-.047,.088,.027,.025,.026,13)
   }
 }
 set(13)
 // A single slightly arched leaf. Offsets keep the two sides readable
 // when the light grazes the top of the book.
 for(const s of [-1,1])b.surface(paper,middle?4:11,2,(u,t)=>{
    if(s<0)t=1-t
    return [.003+.136*u,.00053*s+.00437*sin(PI*u),-.101+.202*t,.848+.152*u]
 },false)
 if(!middle){
    for(let j=0;j<7;j++){
       const x=.028+.016*j
       box(j<4?blue:red,x,.00148+.00437*sin(x/.14*PI),-.049,.013,.001,.031+.021*sin(j*1.211)**2)
       if(j>1)box(type,x,.00144+.00437*sin(x/.14*PI),.027,.011,.001,.003)
    }
 }
}

export function readingPose(w,t,b,reach){
 const phase=w.phase*2*PI,pulse=S(w.speed,.04,.91),pace=cos(phase-.467)*pulse
 const cue=t*.685+w.rhythm,read=w.check
 const flutter=S(sin(cue),.688,.976)
 const gaze=.032*sin(phase+.37)*pulse+.037*sin(cue)
 const waist=b[0].elements[13]
 const X=.014+.018*pace
 const Y=waist+.189+.166*read+.007*sin(2.046*t+w.rhythm)
 const Z=-.308-.044*read+.013*sin(phase)*pulse
 const angle=.297+.339*read
 const book=b[12].makeRotationFromEuler(A.set(angle,.032+.068*pace,-.063+.037*pace,'YXZ')).setPosition(X,Y,Z)
 const sight=.8*read+.041*pace
 Q.makeRotationFromEuler(A.set(-sight,.157*sin(cue*1.13)*(1-read)+gaze+w.glance*w.attention,-.027*cos(cue),'YXZ'))
 Q.setPosition(0,.697,-.022)
 b[1].multiplyMatrices(b[0],Q)
 for(let i=0;i<2;i++){
    V.set((i?1:-1)*.17,-.047,.09).applyMatrix4(book)
    reach(i,b[0],false,V,.229)
 }
 Q.makeRotationZ(.114+.038*flutter+.028*max(0,sin(8.112*t+w.rhythm))**2)
 b[13].multiplyMatrices(book,Q.setPosition(0,.006,0))
}

