import * as T from 'three'
import {v,half,pi,piece,sides} from '../../src/models/actors/actors-model.js'
import {flightMaterial,canvas,leather,alloy,enamel,loft,pipe} from '../../src/models/actors/rig-surfaces.js'
import {web} from '../../src/models/actors/gear-tailor.js'
import {fieldWear} from '../../src/models/mounts/field-clothes.js'
const {sin,cos}=Math
const drab=leather(0x4b4e41),seal=leather(0x252927),ring=alloy(0x6a706d),buckle=alloy(0xbab7a7)
const olive=canvas(0x515642),dark=canvas(0x323934),thread=canvas(0x9d977a)
const hoseMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.642,metalness:.056})
function face({add,bar,box,tube}){
   // The mask encloses the radio socket and rests below the visor.
   add(loft([[-.026,.018,.022,-.139],[-.043,.041,.04,-.142],[-.059,.059,.044,-.145],
      [-.086,.064,.046,-.143],[-.108,.053,.052,-.136],[-.123,.034,.039,-.133],[-.127,.019,.031,-.131]],24,.741),seal)
   add(loft([[-.031,.014,.021,-.153],[-.042,.029,.03,-.158],[-.066,.046,.035,-.161],
      [-.087,.051,.034,-.157],[-.11,.047,.037,-.149],[-.126,.029,.029,-.146]],22,.707),drab)
   for(let i=0;i<5;i++)box(seal,0,-.057-.006*i,-.194,.023+.004*i,.003,.003,0,.044)
   for(let s of sides){
      box(seal,s*.046,-.08,-.173,.013,.051,.017,.004,0,-s*.51)
      web(add,dark,[[s*.051,-.077,-.171],[s*.071,-.074,-.144],[s*.099,-.067,-.095],
        [s*.113,-.04,-.049],[s*.123,-.018,-.015]],.022,.01,[0,1,0],null,10)
      bar(ring,[s*.078,-.071,-.141],[s*.096,-.064,-.107],.015,8)
      bar(seal,[s*.079,-.071,-.143],[s*.082,-.069,-.134],.016,8)
      bar(buckle,[s*.09,-.066,-.121],[s*.094,-.065,-.112],.016,8)
      tube(seal,s*.114,-.022,.002,.051,.022,0,half,.046,16)
      tube(ring,s*.127,-.023,.002,.04,.008,0,half,.044,16)
      tube(enamel(0x3c4441),s*.132,-.023,.002,.034,.009,0,half,.037,16)
      tube(seal,s*.137,-.023,.002,.025,.01,0,half,.028,16)
      box(olive,s*.138,-.024,.005,.009,.035,.017,.004,-.12)
      pipe(add,seal,[[s*.129,-.029,.011],[s*.126,-.037,.06],[s*.11,-.018,.084],[s*.079,-.006,.107]],.0064,10,6)
   }
   bar(ring,[0,-.086,-.17],[0,-.114,-.211],.022,14)
   bar(seal,[0,-.097,-.187],[0,-.112,-.208],.024,14)
   bar(buckle,[0,-.108,-.203],[0,-.112,-.209],.023,14)
}

function harness({add,bar,tube,box}){
   for(let s of sides){
      web(add,olive,[[s*.114,.537,.147],[s*.13,.582,.068],[s*.128,.594,.004],[s*.126,.574,-.083],
         [s*.115,.532,-.159],[s*.106,.493,-.191],[s*.105,.441,-.201],[s*.097,.382,-.2],
         [s*.083,.318,-.196],[s*.069,.236,-.19],[s*.023,.107,-.159]],.044,.008,[1,0,0],thread,24)
      for(let x of [-1,1])box(buckle,s*.11+x*.023,.48,-.204,.006,.052,.009,.001)
      for(let y of [-1,1])box(ring,s*.11,.48+y*.024,-.204,.048,.006,.011,.001)
      box(dark,s*.109,.451,-.21,.037,.053,.007)
      box(olive,s*.109,.456,-.215,.034,.051,.005)
      box(buckle,s*.108,.465,-.216,.047,.006,.006)
      web(add,dark,[[s*.194,.118,-.069],[s*.141,.081,-.144],[s*.084,.086,-.157],[s*.018,.101,-.166]],.047,.011,[0,1,0],null,10)
   }
   tube(seal,0,.088,-.169,.041,.019,half,0,.04,16)
   tube(ring,0,.088,-.181,.037,.011,half,0,.032,16)
   tube(enamel(0xb99547),0,.088,-.189,.023,.009,half,0,.023,14)
   box(seal,0,.088,-.195,.032,.007,.006)
   bar(seal,[.076,.302,-.178],[.076,.303,-.214],.027,12)
   bar(ring,[.076,.302,-.211],[.076,.312,-.223],.021,12)
}

function flexibleHose(body,head){
 const n=8,rows=77,vertices=(rows+1)*n
 const p=new Float32Array(vertices*3),rgb=new Float32Array(vertices*3),idx=[]
 const span=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage)
 const radius=[.015,.0162,.0142,.0134],k=new T.Color(0x373c34)
 for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
   const id=j*n+i,next=j*n+(i+1)%n
   const shade=[.893,1.09,.769,.526][j%4]
   rgb[id*3]=k.r*shade;rgb[id*3+1]=k.g*shade;rgb[id*3+2]=k.b*shade
   if(j)idx.push(id-n,next-n,id,id,next-n,next)
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(idx)
 geo.setAttribute('position',span)
 geo.setAttribute('color',new T.BufferAttribute(rgb,3))
 geo.boundingSphere=new T.Sphere(v(.041,.481,-.243),.387)
 const hose=new T.Mesh(geo,hoseMaterial)
 hose.name='Flight • mask hose'
 hose.castShadow=hose.receiveShadow=true;body.add(hose)
 const start=v(),high=v(),low=v(.131,.344,-.32),end=v(.076,.304,-.208)
 const curve=new T.CubicBezierCurve3(start,high,low,end)
 const axis=v(),u=v(),b=v(),center=v(),q=v()
 function fit(){
    body.worldToLocal(head.localToWorld(start.set(0,-.109,-.203)))
    body.worldToLocal(head.localToWorld(high.set(.013,-.203,-.352)))
    u.set(1,0,0)
    for(let j=0;j<=rows;j++){
       const f=j/rows
       curve.getPoint(f,center);curve.getTangent(f,axis)
       b.crossVectors(axis,u).normalize()
       u.crossVectors(b,axis).normalize()
       const r=radius[j%4]
       for(let i=0;i<n;i++){
          const a=i*2*pi/n
          q.copy(center).addScaledVector(u,r*cos(a)).addScaledVector(b,r*sin(a))
          q.toArray(p,(j*n+i)*3)
       }
    }
    span.needsUpdate=true
    geo.computeVertexNormals()
 }
 return {hose,fit}
}
export function pilotGear(avatar){
 const outfit=avatar.outfit(fieldWear)
 const head=new T.Group(),body=new T.Group(),mat=flightMaterial()
 piece(head,'Flight • regulator',mat,face)
 piece(body,'Flight • retention',mat,harness)
 const {hose,fit}=flexibleHose(body,head)
 head.visible=body.visible=false
 const detachHead=avatar.attach('head',head),detachBody=avatar.attach('back',body)
 return {
   outfit:outfit.token,
   update(visible){
     head.visible=body.visible=!!visible
     if(visible)fit()
   },
   dispose(){
     outfit.remove()
     detachHead()
     detachBody()
     hose.geometry.dispose()
     mat.dispose()
   }
 }
}
