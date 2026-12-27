// Pool outfit. The suit is a second lightweight mesh cut on exactly the
// same anchor list as the walkwear. No loadout, pack or duplicate head.
import * as T from 'three'
import {strokeFoot} from './art/foot.js'
import {gripMesh} from './art/hand.js'
import {decodePalm} from '../../src/models/actors/rig-palm.js'
import {skin,canvas,loft} from '../../src/models/actors/rig-surfaces.js'
import {bronze} from '../../src/models/actors/rig-profile.js'
import {welting} from '../../src/models/actors/gear-tailor.js'
import {sides} from '../../src/models/actors/actors-model.js'
const {smoothstep:S}=T.MathUtils
const {PI,cos,sin,sqrt,sign}=Math
const body=canvas(0x122d4f),shoulders=canvas(0x1c4665),side=canvas(0x176479)
const navy=canvas(0x10213a),aqua=canvas(0x5fa8b6),seam=canvas(0x19314e)
const flesh=skin(bronze)
let template,hand
function foot(s){
   const view=template??=new DataView(Uint8Array.from(atob(strokeFoot),s=>s.charCodeAt(0)).buffer)
   const n=view.getUint16(0,true),positions=new Float32Array(n*3),dye=new Float32Array(n)
   let j=2
   for(let i=0;i<n;i++,j+=7){
      const x=view.getInt16(j,true)/32766,y=view.getInt16(j+2,true)/32766,z=view.getInt16(j+4,true)/32766
      positions[i*3]=x*s;positions[i*3+1]=y;positions[i*3+2]=z
      const shade=1-.401*S(y,-.349,-.286)
      dye[i]=view.getUint8(j+6)*shade/224
   }
   const ix=new Uint16Array((view.byteLength-j)/2)
   for(let k=0;k<ix.length;k+=3,j+=6){
      ix[k]=view.getUint16(j,true)
      ix[k+1]=view.getUint16(j+(s>0?2:4),true)
      ix[k+2]=view.getUint16(j+(s>0?4:2),true)
   }
   const m=new T.BufferGeometry()
   m.setAttribute('position',new T.BufferAttribute(positions,3))
   m.setAttribute('occlusion',new T.BufferAttribute(dye,1))
   m.setIndex(new T.BufferAttribute(ix,1));m.computeVertexNormals()
   return m
}
function torso({add,box}){
   add(loft([[.71,.052,.052],[.684,.05,.059,-.003,.78],[.657,.056,.059,-.004,.85],
      [.626,.061,.063,-.008],[.598,.072,.076,-.006,.94],[.551,.111,.093,0,.61]],24),flesh)
   const coat=loft([[.639,.056,.061,-.006],[.641,.064,.071,-.006],[.631,.066,.072,-.006],[.616,.073,.078,-.004],
      [.604,.083,.087,-.002],[.59,.122,.09],[.573,.164,.104],[.558,.19,.116],[.538,.211,.13],
      [.514,.214,.135],[.488,.211,.138,-.002],[.471,.208,.144,-.007],[.444,.208,.145,-.008],
      [.409,.203,.143,-.008],[.389,.197,.138,-.006,.971,.002],[.355,.192,.122,0,1,.002],
      [.309,.181,.116,-.001,.989,.003],[.278,.172,.116,-.004,.982,.004],[.237,.16,.111,-.003,.978,.003],
      [.198,.161,.109,-.002,.968,.006],[.171,.159,.112,0,1,.003],[.13,.166,.114,0,.994,.005],
      [.098,.174,.123,0,1,.002],[.058,.183,.129],[.028,.19,.135],[.004,.194,.134,.001,.97,.003],
      [-.013,.192,.138,.004],[-.019,.19,.133,.004,.93],[-.016,.169,.12,.004,.623]],40,.978)
   add(coat,body)
   add(loft([[.634,.066,.073,-.005],[.628,.067,.074,-.005]],28),aqua)
   for(const s of sides){
      const j=s>0?10:30
      welting(add,coat,40,j,side,-.013,.587,.043)
      welting(add,coat,40,j+s,aqua,-.013,.559,.0054)
      welting(add,coat,40,j-s,seam,-.013,.548,.017)
   }
   for(let i=0;i<3;i++)box(i===2?aqua:side,.065+.009*i,.512-.004*i,-.131+.0037*i,.006,.021,.0017,0,.054,-.292,-.48)
   add(loft([[.035,.154,.096],[0,.153,.106,.004,.811],[-.045,.144,.103,.005,.92],
      [-.076,.111,.09,.008,.94],[-.105,.079,.059,.009,.788],[-.115,0]],26,.936),navy)
}
function legs({add},s){
   const shorts=loft([[.051,.034],[.028,.074,.097,.001,.654],[-.019,.091,.121,.002,.793],
     [-.063,.096,.127,.003,.975,.003],[-.11,.098,.12,.002,1,.003],[-.15,.094,.107,.001,.975,.004],
     [-.175,.091,.104,.001,.989,.002],[-.211,.086,.098,.001,.959,.003],
     [-.244,.083,.095,.001,.982,.002],[-.285,.081,.089],[-.306,.08,.087],
     [-.311,.081,.088],[-.323,.079,.085],[-.326,.076,.083,0,.951],[-.319,.061,.066,0,.54]],32)
   const p=shorts.attributes.position
   for(let i=0;i<p.count;i++){
      const y=p.getY(i)
      if(y<-.151)continue
      const w=1-S(-y,.043,.151),a=2*PI*(i%32)/32
      const t=.5+.5*s*sin(a)
      const z=sqrt(Math.max(0,1-t*t))*sign(cos(a))*(.124-.027*S(y,-.024,.041))+.003
      const x=s*((.184-.031*S(y,-.031,.041))*t-.098)
      p.setXYZ(i,p.getX(i)*(1-w)+x*w,y,p.getZ(i)*(1-w)+z*w)
   }
   shorts.computeVertexNormals();add(shorts,navy)
   welting(add,shorts,32,s>0?8:24,shoulders,-.321,-.024,.025)
   welting(add,shorts,32,s>0?9:23,aqua,-.311,-.064,.004)
   add(loft([[-.306,.081,.088],[-.311,.082,.089]],28),side)
   add(foot(s),flesh)
}
export const poolKit=Object.freeze({
   key:'Pool • compression rash guard',bareFeet:true,fixedShoulders:true,panel:shoulders,trim:navy,piping:aqua,
   customTorso:torso,legs,wrist(){},
   palm(side){
      hand??=new DataView(Uint8Array.from(atob(gripMesh),s=>s.charCodeAt(0)).buffer)
      return decodePalm(side,hand)
   }
})
