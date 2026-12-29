import {t1Labels} from '../places/airport/t1.js'
import {kerbs} from './kerbs.js'
import {roadPrint} from './paint.js'
import {callPosition,pushbutton,digits,displayShader,drawInstruction} from './crossing.js'
import {zebraSites} from './signals.js'
import {streetLayout,expressway} from './layout.js'
import {parkingTile} from './parking-render.js'
import {scottsTile} from './scotts.js'
import {viaduct} from './bridges.js'
import {trailFurniture,naturePath} from './trail.js'
import {ferryQuay} from '../transit/marine-piers.js'
import {bedokPier} from './jetty.js'
import {padang} from './padang.js'
import {spanTile} from './span.js'
import {kusuTile} from './kusu.js'
import {riverTile} from './river.js'
import {quays} from './quays.js'
import * as T from 'three'
import {surveyNormals,surveyBounds} from '../../../src/models/structures/buffer.js'
import {CityKit,mesh} from './kit.js'
import {streetFixtureLayer} from '../../../src/models/destruction/streets.js'
import {streetBox,streetRod} from '../../../src/engine/destruction/street-parts.js'
import {asphaltMaterial} from '../../../src/models/destruction/asphalt-mask.js'

const {sin,cos,atan2,min,max,hypot,abs,PI}=Math
const tin=0x869599,iron=0x445457,pale=0xc7c9bc,white=0xe3e0d1,gold=0xe5af37,steel=0x576a69,ash=0x313c3c
const seconds={value:0}
export function signalTime(t){seconds.value=t}

const streetStone=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const streetDepth=new T.MeshDepthMaterial({side:T.DoubleSide,depthPacking:T.RGBADepthPacking})
const lens=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
lens.onBeforeCompile=shader=>{
  shader.uniforms.clock=seconds
  shader.uniforms.activeButton=callPosition
  shader.vertexShader='varying vec2 buttonXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbuttonXZ=position.xz;')
  shader.fragmentShader='varying vec2 buttonXZ; uniform vec2 activeButton;\n'+shader.fragmentShader
  shader.fragmentShader='uniform float clock;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float code=diffuseColor.b;
    float phase=mod(clock+step(.42,mod(code+.075,2.))*16.,32.);
    vec3 rgb=vec3(.014,.023,.020);
    ${displayShader}
      bool crossNow=phase>16.&&phase<30.42;
      if(diffuseColor.r>.5){if(!crossNow)rgb=vec3(2.05,.026,.017);else discard;}
      else if(crossNow&&(phase<26.7||fract(clock*1.38)>.42))rgb=vec3(.017,1.819,.386);
    }else if(diffuseColor.r>.5){
      if(diffuseColor.g>.5){if(phase>=12.&&phase<15.)rgb=vec3(1.9,.62,.03);}
      else if(phase>=15.)rgb=vec3(1.7,.028,.013);
    }else if(phase<12.)rgb=vec3(.029,1.42,.48);
    diffuseColor.rgb=rgb;
  `)
}

function frame(kit,x,y,z,ux,uz){
 const a=atan2(uz,ux)
 const p=(d,h=0,s=0)=>[x+ux*d+uz*s,y+h,z+uz*d-ux*s]
 const box=(c,d,h,s,w,H,D)=>kit.box(c,...p(d,h,s),w,H,D,a)
 const post=(c,d,l,r,s,w,R=w,n=6)=>kit.rod(c,p(d,l,s),p(d,r,s),w,R,n)
 return {p,box,post}
}

// Each close tile owns its own small street-name sheet. Geometry disposal is
// also the lifetime of its WebGL texture. No growing global canvas cache.
class Labels{
  keys=new Map();data=[];p=[];ix=[]
  label(text,style,a,b,c,d){
    if(!text||typeof document==='undefined')return
    const key=style+text
    if(!this.keys.has(key))this.keys.set(key,[this.keys.size,style,text])
    const [i]=this.keys.get(key)
    this.data.push(i)
    const n=this.p.length/3
    this.p.push(...a,...b,...c,...d);this.ix.push(n,n+1,n+2,n,n+2,n+3)
  }
  put(root){
    if(!this.p.length)return
    let cols=1,rows=1
    while(rows*cols<this.keys.size)rows<cols*4?rows*=2:cols*=2
    const canvas=document.createElement('canvas')
    canvas.width=256*cols;canvas.height=64*rows
    const ctx=canvas.getContext('2d')
    ctx.textAlign='center';ctx.textBaseline='middle'
    for(const [n,style,text] of this.keys.values()){
      const x=n%cols*256,y=Math.floor(n/cols)*64
      if(style==='height'){
        ctx.save();ctx.translate(x+128,y+32);ctx.scale(4,1)
        ctx.fillStyle='#fff8eb';ctx.strokeStyle='#d63428';ctx.lineWidth=5
        ctx.beginPath();ctx.arc(0,0,27,0,2*PI);ctx.fill();ctx.stroke()
        ctx.fillStyle='#171714';ctx.font='bold 17px Arial, sans-serif'
        ctx.fillText(text,0,1)
        for(const sign of [-1,1]){
          ctx.beginPath();ctx.moveTo(0,12*sign);ctx.lineTo(-5,20*sign);ctx.lineTo(5,20*sign);ctx.fill()
        }
        ctx.restore();continue
      }
      if(style>=7){drawInstruction(ctx,x,y,style);continue}
      if(style===5||style===6){
        ctx.save();ctx.translate(x+128,y+35)
        ctx.fillStyle='#f7f7ee';ctx.font=style===5?'bold 67px Arial, sans-serif':'bold 55px Arial, sans-serif'
        ctx.scale(style===5?4.33:Math.min(2.49,242/ctx.measureText(text).width),1)
        ctx.fillText(text,0,0);ctx.restore()
        continue
      }
      ctx.fillStyle=style===0?'#0a6549':style===1?'#24313a':style===3?'#583c28':'#e7e5ce'
      if(style!==4)ctx.fillRect(x,y,256,64)
      const ink=style===2?'#242f32':'#f3f4e6'
      ctx.lineWidth=2.5;ctx.strokeStyle=ink
      if(style!==1&&style!==4)ctx.strokeRect(x+5,y+5,246,54)
      ctx.fillStyle=ink
      const short=text.replace(/\bRoad\b/g,'Rd').replace(/\bStreet\b/g,'St').replace(/\bAvenue\b/g,'Ave')
        .replace(/\bBoulevard\b/g,'Blvd').replace(/\bDrive\b/g,'Dr').replace(/\bExpressway\b/g,'Expwy')
      ctx.font=style===4?'bold 43px Arial, sans-serif':'bold 34px Arial, sans-serif'
      ctx.fillText(short,x+128,y+34,227)
    }
    const uv=[]
    for(const n of this.data){
      const x=n%cols,y=rows-1-Math.floor(n/cols)
      const l=(x+.008)/cols,r=(x+.992)/cols,b=(y+.03)/rows,t=(y+.97)/rows
      uv.push(l,b,r,b,r,t,l,t)
    }
    const g=new T.BufferGeometry(),map=new T.CanvasTexture(canvas)
    map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
    const m=new T.MeshLambertMaterial({map,emissive:0x383a37,emissiveMap:map,side:T.DoubleSide,alphaTest:.234})
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(this.ix);surveyNormals(g);surveyBounds(g)
    g.addEventListener('dispose',()=>{map.dispose();m.dispose()})
    mesh(root,'Singapore • street names',g,m)
  }
}

const lampHeight=high=>high?11.9:8.7
const lampArm=high=>high?3.34:2.08
function lamp(kit,x,y,z,ux,uz,high,near,fallen=false){
 const {box,p,post}=frame(kit,x,y,z,ux,uz),h=lampHeight(high)
 post(tin,0,fallen?.028:-.51,h,0,.118,.061,near?7:4)
 if(near){
   post(steel,0,fallen?.028:-.08,.52,0,.161,.135)
   post(white,0,.7,.81,0,.118)
   box(iron,.074,1,0,.105,.59,.063)
   post(tin,0,h-.66,h-.48,0,.085)
 }
 const l=lampArm(high)
 kit.rod(tin,p(0,h-.73),p(.37*l,h+.18),.069,.052,5)
 kit.rod(tin,p(.37*l,h+.18),p(l,h+.45),.052,.046,5)
 box(steel,l,h+.43,0,.88,.126,.37)
 if(near)box(fallen?0x9b9d8b:white,l+.08,h+.337,0,.61,.072,.313)
}

const nameWidth=name=>max(1.6,min(3.65,1.01+.113*name.length))
function streetSign(kit,labels,f,x,y,z,ux,uz,fallen=false){
 const {p,box,post}=frame(kit,x,y,z,ux,uz)
 const w=nameWidth(f.name),h=.435
 post(tin,0,fallen?.016:-.334,2.401,0,.051,.048,9)
 post(iron,0,2.247,2.448,0,.066,.056,9)
 post(steel,0,.052,.324,0,.08,.062,8)
 box(fallen?0x135940:iron,0,2.61,0,w+.017,h+.017,.103)
 if(!labels)return
 for(const side of [-1,1]){
   const edge=side*.056,l=side*w/2
   labels.label(f.name,0,p(l,2.61-h*.5,edge),p(-l,2.61-h*.5,edge),p(-l,2.61+h*.5,edge),p(l,2.61+h*.5,edge))
 }
}

function busStop(kit,labels,q,paving){
 const {f,x,y,z,ux,uz,depth}=q
 const {p,box,post}=frame(kit,x,y,z,ux,uz)
 // The slim, cantilevered roof sits over a perforated seat, timetable and
 // bollards. Green roof and a pale soffit remain visible from a bus deck.
 box(0x777971,0,-.104-depth*.5,0,3.19,.423+depth,9.81)
 box(pale,0,.113,0,3.23,.141,9.84)
 // Both ends return to the sloping pavement with a load-bearing fascia.
 for(const s of [-1,1]){
    const edge=q[s]
    const a=p(-1.611,.184,4.92*s),b=p(1.611,.184,4.92*s)
    const c=p(1.611,edge[1]-y,7.46*s),d=p(-1.611,edge[0]-y,7.46*s)
    paving.footway(a,b,c,d,0,2.54)
    const under=w=>[w[0],w[1]-.418-depth,w[2]]
    kit.face(0x828176,a,d,under(d),under(a))
    kit.face(0x898b80,b,c,under(c),under(b))
    kit.face(0x81867c,c,d,under(d),under(c))
 }
 box(0xcbac4a,1.23,.19,0,.239,.018,9.68)
 for(let i=-19;i<=19;i++)box(0xe1c675,1.23,.204,i*.247,.188,.011,.016)
 box(steel,0,2.95,0,3.72,.163,9.98)
 box(0x72844e,0,3.047,0,3.58,.064,9.78)
 box(white,-.532,2.84,0,.166,.055,8.54)
 for(const d of [-4,-1.88,1.88,4]){
   post(tin,-1.019,-.17,2.96,d,.102)
   kit.rod(steel,p(-1.02,2.24,d),p(.54,2.87,d),.056,.047)
   box(iron,.071,2.82,d,3.115,.11,.126)
 }
 for(const s of [-2.69,.12,2.9]){
   for(const dx of [-.21,-.068,.068,.21])box(tin,-.5+dx,.654,s,.11,.066,1.98)
   for(const q of [-.75,.75])post(ash,-.55,.147,.654,s+q,.07)
   box(steel,-.756,.998,s,.07,.34,1.94)
 }
 for(let i=-3;i<=3;i++){
   const s=i*1.49
   post(steel,1.41,.084,.992,s,.091)
   post(gold,1.41,.81,.91,s,.098)
 }
 box(ash,-1.074,1.68,-3.001,.12,1.811,1.72)
 box(white,-.999,1.68,-3.001,.041,1.66,1.51)
 for(let i=0;i<14;i++)box(i%4===0?0xb37757:0x657c7c,-.969,1.02+i*.085,-3.001,.032,.034,i%4===0?1.38:1.17)
 box(0x1e3235,1.77,2.74,0,.135,.435,9.96)
 const stop=q.pt?.bus
 const label=stop?.name||f.name||'SINGAPORE'
 labels.label(label,1,p(1.854,2.535,-1.35),p(1.854,2.535,1.35),p(1.854,2.948,1.35),p(1.854,2.948,-1.35))
 post(tin,1,0,3.8,5.44,.064)
 post(steel,1,-.17,.521,5.44,.093)
 box(white,1,3.12,5.44,.126,1.53,.741)
 box(0x267154,1.084,3.49,5.44,.072,.591,.729)
 box(0x2363a1,1.064,2.948,5.44,.075,.248,.724)
 labels.label('BUS',4,p(1.133,3.332,5.139),p(1.133,3.332,5.741),p(1.133,3.625,5.741),p(1.133,3.625,5.139))
 labels.label(stop?.code||'SG',4,p(1.124,2.837,5.119),p(1.124,2.837,5.763),p(1.124,3.071,5.763),p(1.124,3.071,5.119))
 const refs=stop?.refs||[]
 const groups=min(5,Math.ceil(refs.length/3))
 for(let j=0;j<groups;j++){
   const y=2.817-j*.183,s=5.44
   const text=refs.slice(j*3,j*3+3).join('  ')
   if(j>0)box(white,1.072,y-.092,s,.1,.184,.721)
   labels.label(text,2,p(1.137,y-.167,s-.306),p(1.137,y-.167,s+.306),p(1.137,y-.012,s+.306),p(1.137,y-.012,s-.306))
 }
}

// A shallow barrel and a projecting metal visor. At street level the
// signalling face is visible, but the inactive back stays fully opaque.
const signalHeight=(site,major)=>major?6.636:site.walkOnly?3.128:4.083
const signalSweep=q=>min(5.83,max(3.56,q.width*.641))
const dark={face(){},label(){}}
function signal(kit,lights,labels,q,site,major,fallen=false){
 const {x,y,z,ux,uz,side}=site
 const {p,box,post}=frame(kit,x,y+.071,z,ux,uz)
 const h=signalHeight(site,major),out=-side
 // A cast plinth, bolted flange and alternating bands without an
 // intersecting inner tube. Keep sleeves flush on every bearing.
 box(0x797e7a,0,.075,0,.359,.112,.359)
 box(0x3e4849,0,.135,0,.309,.026,.309)
 for(const a of [-.117,.117])for(const b of [-.117,.117]){
   post(0x8d9289,a,.147,.166,b,.019,.019)
   post(steel,a,.166,.175,b,.019,.001)
 }
 post(iron,0,fallen?-.058:-.09,.279,0,.13,.119,10)
 post(0x222a2c,0,.279,.304,0,.119,.103,10)
 const cuts=[.304,.537,.794,1.052,1.31,1.545]
 for(let i=0;i<5;i++)post(i%2?0x252e30:0xe4b43d,0,cuts[i],cuts[i+1],0,.101-.002*i,.099-.002*i,10)
 post(steel,0,1.545,1.587,0,.101,.101,10)
 post(tin,0,1.587,h-.59,0,.091,.059,10)
 if(!major)post(iron,0,h-.59,h-.565,0,.062,.001,10)
 const sweep=signalSweep(q)
 if(major){
    let a=p(0,h-.597)
    for(let i=1;i<=5;i++){
       const u=PI*.1*i,r=.748
       const b=p(out*r*(1.-cos(u)),h-.597+r*sin(u))
       kit.rod(tin,a,b,.064,.064,6);a=b
    }
    kit.rod(tin,a,p((sweep+.327)*out,h+.151),.064,.046,6)
    for(const d of [-.163,.163])post(iron,(sweep+d)*out,h-.199,h+.167,0,.039)
 }
 const unit=(dx,center,r)=>{
   box(white,dx,center,.102,r*3.57,r*8.37,.064)
   box(0x353f3e,dx,center,.148,r*3.24,r*8.04,.033)
   box(0x576466,dx,center,.172,r*2.91,r*7.68,.034)
   for(const y of [-1,1]){
     box(0x323e3e,dx,center+y*r*2.53,.197,r*3.13,.038,.023)
     box(0x7a8888,dx,center+y*r*2.53,.218,.101,.107,.037)
   }
   if(dx===.214*out){
     kit.rod(iron,p(0,center+r*2.53,.055),p(dx,center+r*2.53,.22),.033,.034,6)
     kit.rod(iron,p(0,center-r*2.53,.055),p(dx,center-r*2.53,.22),.033,.034,6)
   }
   box(0x171d20,dx,center,.014,r*3.24,r*8.14,.141)
   for(let j=0;j<3;j++){
     const cy=center+(1-j)*r*2.39
     const color={r:j!==2?1:0,g:j!==0?1:0,b:q.phase/16}
     let a=p(dx+r,cy,-.098),back=p(dx+r,cy,-.054)
     for(let i=1;i<=12;i++){
       const ang=i*PI/6,c=cos(ang)*r,s=sin(ang)*r
       const b=p(dx+c,cy+s,-.098),rim=p(dx+c,cy+s,-.054)
       if(fallen)kit.face(0x191e1c,p(dx,cy,-.099),a,b)
       else lights.face(color,p(dx,cy,-.099),a,b)
       kit.face(0x202728,back,a,b,rim)
       if(i<=6){
         const u=ang-PI/6
         kit.face(0x1e2425,a,p(dx+cos(u)*r,cy+sin(u)*r,-.189-.144*sin(u)),p(dx+c,cy+s,-.189-.144*sin(ang)),b)
       }
       a=b;back=rim
     }
   }
 }
 if(!site.walkOnly)unit(.214*out,2.981,.113)
 if(major)unit(sweep*out,h-.565,.151)
 if(q.mark===4)return
 // The walk symbol is on a separate housing facing the opposite kerb.
 // Local d is across the pedestrian face and s points away from viewers.
 const face=frame(kit,x+out*.174*ux,y,z+out*.174*uz,uz*out,-ux*out)
 face.box(0x151b1a,0,2.147,.017,.315,.581,.171)
 pushbutton(kit,lights,labels,q,site,frame)
 if(fallen)return
 digits(lights,q,face)
 for(const go of [0,1]){
   const Y=go?2.019:2.284
   const color={r:go?0:1,g:0,b:2+q.phase/16}
   face.box(0x252b2b,0,Y+.119,-.089,.253,.024,.109)
   const stroke=(u,v,x,z,w)=>{
     const k=w*.5/hypot(z-v,x-u),dx=(z-v)*k,dz=(u-x)*k
     const at=(x,y)=>face.p(x,Y+y,-.077)
     lights.face(color,at(u+dx,v+dz),at(u-dx,v-dz),at(x-dx,z-dz),at(x+dx,z+dz))
   }
   const head=go?.018:0
   for(let j=0;j<8;j++){
     const u=PI*j/4,v=PI*(j+1)/4
     const xy=a=>face.p(head+.021*cos(a),Y+.071+.022*sin(a),-.077)
     lights.face(color,face.p(head,Y+.071,-.077),xy(u),xy(v))
   }
   stroke(go?.011:0,.047,0,-.018,.035)
   for(const i of [-1,1]){
     if(go){
        stroke(.005,.031,i*.042,.007,.014)
        stroke(i*.042,.007,i*.066,i===1?.025:-.021,.013)
        stroke(0,-.013,i*.041,-.051,.019)
        stroke(i*.041,-.051,i*.052,-.096,.016)
        stroke(i*.052,-.092,i*.052+.012,-.095,.012)
     }else{
        stroke(i*.014,.033,i*.029,.022,.014)
        stroke(i*.029,.022,i*.031,-.022,.014)
        stroke(i*.01,-.013,i*.014,-.094,.018)
     }
   }
 }
}

function lampFixture(layer,q,near,show){
 const {x,y,z,ux,uz,high}=q
 const h=lampHeight(high),l=lampArm(high),yaw=atan2(uz,ux)
 if(layer.near&&!layer.near(x,z,h+1))return
 const {p}=frame(null,x,y,z,ux,uz)
 layer.add({kind:'lamp',x,y,z,height:h+1,heel:.2,show,
   parts:[
     streetRod(p(0,.028),p(0,h*.48),.11),
     streetRod(p(0,h*.48),p(0,h),.078),
     streetRod(p(0,h-.73),p(.37*l,h+.18),.06),
     streetRod(p(.37*l,h+.18),p(l,h+.45),.049),
     streetBox(...p(l,h+.403),.88,.182,.37,yaw)
   ],
   draw:(kit,details,fallen)=>lamp(kit,x,y,z,ux,uz,high,near,fallen)
 })
}

function signFixture(layer,q,show){
 const {f,x,y,z,ux,uz}=q
 if(layer.near&&!layer.near(x,z,3.5))return
 layer.add({kind:'sign',x,y,z,height:3.5,heel:.1,show,
   parts:[
     streetRod([x,y+.016,z],[x,y+2.42,z],.05),
     streetBox(x,y+2.61,z,nameWidth(f.name)+.017,.452,.113,atan2(uz,ux))
   ],
   draw:(kit,details,fallen)=>streetSign(kit,details?.labels,f,x,y,z,ux,uz,fallen)
 })
}

function signalFixture(layer,q,site,major,show){
 const {x,y,z,ux,uz,side}=site
 const h=signalHeight(site,major),out=-side,sweep=signalSweep(q),yaw=atan2(uz,ux)
 if(layer.near&&!layer.near(x,z,h+(major?sweep:1)))return
 const {p}=frame(null,x,y+.071,z,ux,uz)
 const parts=[
   streetBox(...p(0,.075),.359,.112,.359,yaw),
   streetRod(p(0,-.055),p(0,1.587),.101),
   streetRod(p(0,1.587),p(0,h-.565),.076)
 ]
 const head=(d,y,r)=>parts.push(streetBox(...p(d,y,.012),r*3.57,r*8.37,.37,yaw))
 if(!site.walkOnly)head(.214*out,2.981,.113)
 if(major){
   let a=p(0,h-.597)
   for(let i=1;i<=5;i++){
     const t=PI*.1*i
     const b=p(out*.748*(1-cos(t)),h-.597+.748*sin(t))
     parts.push(streetRod(a,b,.063));a=b
   }
   parts.push(streetRod(a,p((sweep+.327)*out,h+.151),.058))
   head(sweep*out,h-.565,.151)
 }
 if(q.mark!==4){
   parts.push(streetBox(x+out*.157*ux,y+2.147,z+out*.157*uz,.315,.581,.171,yaw-PI*.5))
 }
 layer.add({kind:'signal',x,y,z,height:h+(major?sweep:1),heel:.245,show,parts,
   draw:(kit,details,fallen)=>signal(kit,details?.lights??dark,details?.labels??dark,q,site,major,fallen)
 })
}

function skipWay(f){
 return f.flags&2||f.civic||f.joinDeck||ferryQuay(f)||f.type===22&&/^(East West Line|North South Line)/.test(f.name)
}

const genericBridge=f=>f.flags&1&&f.name!=='The Helix'&&f.name!=='OCBC Skyway'

function streetFixtures(layer,layout,local){
 for(const q of layout.lamps)lampFixture(layer,q,local,q.f.type!==18||local)
 for(const q of layout.signs)signFixture(layer,q,local)
 for(const q of layout.signals.list){
   signalFixture(layer,q,q.primary,q.width>4.5,local)
   if(q.secondary)signalFixture(layer,q,q.secondary,false,local)
 }
}

export function singaporeStreetFixtures(sg,tile,layer){
 for(const f of tile.ways){
   if(!genericBridge(f)||skipWay(f)||naturePath(sg,f)||f.name==='Bedok Jetty')continue
   viaduct(null,null,sg,f,sg.software||sg.compact?1:2,layer)
 }
 streetFixtures(layer,streetLayout(sg,tile),true)
}

export function infrastructure(root,sg,tile,level,paving,streetBeds){
 const kit=new CityKit(),bulbs=new CityKit(),labels=new Labels(),curbSpans=[]
 scottsTile(kit,sg,tile,level)
 parkingTile(sg,tile,level,paving,kit,labels)
 const near=level===2
 const fixtures=level&&sg.destruction?.streets&&streetFixtureLayer(root,tile,'Singapore • street fixtures',near,()=>{
   const lights=new CityKit(),labels=new Labels()
   return {lights,labels,put(group){
     lights.put(group,'Singapore • crossing signals',false,lens)
     labels.put(group)
   }}
 })
 const localFixtures=near||!!(fixtures&&(sg.software||sg.compact))
 for(const f of tile.ways){
   if(skipWay(f))continue
   if(naturePath(sg,f)&&level)continue
   if(f.name==='Bedok Jetty'){bedokPier(kit,sg,f,labels,level);continue}
   if(f.flags&1){if(genericBridge(f))viaduct(kit,labels,sg,f,level,fixtures);continue}
   if(!level||f.type>18||f.h<4)continue
   if(near&&!expressway(f)){
     const start=kit.p.length/3
     kerbs(kit,sg,f,paving)
     curbSpans.push([start,kit.p.length/3])
   }
 }
 const layout=level&&streetLayout(sg,tile)
 if(fixtures)streetFixtures(fixtures,layout,localFixtures)
 else if(level){
   for(const q of layout.lamps)if(near||q.f.type!==18)lamp(kit,q.x,q.y,q.z,q.ux,q.uz,q.high,near)
   if(near)for(const q of layout.signs)streetSign(kit,labels,q.f,q.x,q.y,q.z,q.ux,q.uz)
 }
 if(near){
   streetBeds?.(kit,sg,tile)
   for(const q of layout.stops)busStop(kit,labels,q,paving)
 }
 if(near)for(const q of layout.signals.list){
   if(!fixtures){
     signal(kit,bulbs,labels,q,q.primary,q.width>4.5)
     if(q.secondary)signal(kit,bulbs,labels,q,q.secondary,false)
   }
   roadPrint(paving,sg,q,true)
 }
 if(near)for(const q of zebraSites(sg,tile))roadPrint(paving,sg,q,false)
 if(fixtures)fixtures.finish()
 t1Labels(sg,tile,labels)
 trailFurniture(kit,labels,root,sg,tile,level)
 quays(kit,labels,root,sg,tile,level)
 spanTile(root,sg,tile,level,paving,labels)
 padang(kit,root,sg,tile,level)
 riverTile(root,sg,tile,level,kit,labels)
 if(tile.z>5160&&tile.z<5800)kusuTile(root,labels,sg,tile,level)
 if(curbSpans.length){
   const mesh=kit.put(root,'Singapore • footpaths, lamp posts and bridges',near,asphaltMaterial(streetStone,sg,'tagged'))
   if(mesh){
     const atGrade=new Uint8Array(kit.p.length/3)
     for(const [start,end] of curbSpans)atGrade.fill(1,start,end)
     mesh.geometry.setAttribute('asphaltGrade',new T.BufferAttribute(atGrade,1))
     mesh.customDepthMaterial=asphaltMaterial(streetDepth,sg,'tagged')
   }
 }else kit.put(root,'Singapore • footpaths, lamp posts and bridges',near)
 bulbs.put(root,'Singapore • crossing signals',false,lens);labels.put(root)
}
