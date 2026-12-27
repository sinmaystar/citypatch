import * as T from 'three'
import {CityKit,hash} from '../structures/kit.js'

const {sin,cos,PI}=Math
const timber=0x86604b,dark=0x2e393d,steel=0x606866,bright=0xa7aa9c,green=0x235449,canvas=0xe2d9c3
export function localFrame(kit,site){
  const c=cos(site.yaw),s=sin(site.yaw)
  const at=(x,y,z)=>[site.x+c*x-s*z,y+(site.y??0),site.z+s*x+c*z]
  const box=(tint,x,y,z,w,h,d,tilt=0)=>kit.box(tint,...at(x,y,z),w,h,d,site.yaw+tilt)
  const rod=(tint,start,end,r,r2=r,n=8)=>kit.rod(tint,at(...start),at(...end),r,r2,n)
  const face=(tint,a,b,c,d)=>kit.face(tint,at(...a),at(...b),at(...c),d?at(...d):null)
  return {box,rod,face,at}
}

function sign(scene,site,frame,where,width,height){
  const image=document.createElement('canvas')
  image.width=896;image.height=168
  const brush=image.getContext('2d')
  brush.fillStyle='#193f43';brush.fillRect(0,0,896,168)
  brush.strokeStyle=brush.fillStyle='#f8f0d9'
  brush.lineWidth=3;brush.strokeRect(10,10,876,148)
  brush.font='600 79px system-ui, sans-serif'
  brush.textAlign='center';brush.textBaseline='middle'
  brush.fillText(site.label,448,84,817)
  const map=new T.CanvasTexture(image)
  map.anisotropy=4
  map.colorSpace=T.SRGBColorSpace
  const board=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshStandardMaterial({map}))
  board.position.set(...frame.at(...where))
  board.rotation.y=-site.yaw
  board.receiveShadow=true
  scene.add(board)
}

function dining(frame,shade,palette){
  const {box,rod,face}=frame
  box(0xb57b53,0,.78,0,1.02,.066,.88)
  for(const side of [-1,1]){
    for(const x of [-.36,.36])box(steel,x,.391,.29*side,.058,.76,.058)
    const z=side*.675
    box(timber,0,.44,z,.52,.062,.53)
    for(const x of [-.21,.21]){
      box(dark,x,.25,z-side*.16,.043,.49,.043)
      box(dark,x,.465,z+side*.205,.044,.94,.043)
    }
    for(let i=0;i<4;i++)box(timber,0,.704+i*.067,z+side*.225,.477,.054,.037)
    rod(canvas,[.29*side,.816,.216*side],[.29*side,.928,.216*side],.037,.048)
  }
  if(!shade)return
  rod(bright,[0,0,0],[0,2.923,0],.048,.023)
  for(let i=0;i<10;i++){
    const rim=k=>[1.67*cos(k*PI/5),2.184,1.67*sin(k*PI/5)]
    const a=rim(i),b=rim(i+1),tint=i%2?palette:canvas
    face(tint,[0,2.855,0],b,a)
    face(tint,a,b,[b[0],2.036,b[2]],[a[0],2.036,a[2]])
    rod(timber,[0,2.809,0],a,.017)
  }
}

export function streets(scene,plan){
  const kit=new CityKit()
  for(const item of plan.furnishings){
    const frame=localFrame(kit,{...item,y:plan.land(item.x,item.z)})
    const {box,rod,face}=frame
    const accent=hash(item.x,item.z,651)<.44?0xa5593a:0x24695e
    if(item.kind==='lantern'){
      rod(dark,[0,0,0],[0,.42,0],.124,.085,12)
      rod(steel,[0,.31,0],[0,4.42,0],.078,.056,12)
      for(const d of [-1,1]){
        rod(steel,[0,3.98,0],[0,4.41,d*.53],.033,.023)
        rod(steel,[0,4.41,0],[0,4.41,d*.661],.049,.025)
        box(dark,0,4.388,d*.681,.288,.104,.384)
        box(0xf2e6cb,0,4.334,d*.705,.248,.015,.306)
      }
    }else if(item.kind==='bench'){
      for(const x of [-.67,.67]){
        box(dark,x,.036,0,.156,.05,.57)
        box(dark,x,.247,0,.091,.471,.282)
        box(dark,x,.43,0,.084,.063,.599)
        rod(dark,[x,.41,-.211],[x,.928,-.352],.033)
        rod(steel,[x,.684,-.294],[x,.66,.196],.024)
        rod(steel,[x,.66,.196],[x,.426,.23],.022)
      }
      for(let i=0;i<5;i++){
        box(i%2?timber:0x986e54,0,.48,-.22+.11*i,1.817,.054,.094)
        if(i<4)box(timber,0,.604+i*.093,-.225-.024*i,1.817,.083,.047)
      }
    }else if(item.kind==='bollard'){
      rod(dark,[0,0,0],[0,.667,0],.107,.088)
      rod(0xb9a16a,[0,.494,0],[0,.554,0],.1,.1)
    }else if(item.kind==='planter'){
      box(0xa46b52,0,.266,0,1.295,.521,.554)
      box(0xb67f5c,0,.506,0,1.34,.116,.58)
      box(0x4a3626,0,.568,0,1.238,.019,.503)
      for(let i=0;i<105;i++){
        const a=i*2.39996,x=.99*(hash(i,item.x,79)-.5),z=.272*(hash(i,item.z,35)-.5)
        const h=.633+hash(i,0,234)*.31
        const top=[x+.225*sin(a),h,z+.215*cos(a)]
        face(i%3?0x446035:0x718248,[x,.57,z],[top[0]-.04*cos(a),h-.098,top[2]+.04*sin(a)],top,
          [top[0]+.04*cos(a),h-.088,top[2]-.04*sin(a)])
        if(i%8===0)rod(0xc05727,top,[x,h+.076,z],.022,.008)
      }
    }else if(item.kind==='cycle-rack'){
      for(const x of [-.72,-.36,0,.36,.72]){
        for(const d of [-.245,.245])rod(bright,[x,0,d],[x,.663,d],.022)
        rod(bright,[x,.663,-.25],[x,.663,.25],.023)
      }
    }else if(item.kind==='sign'){
      rod(steel,[0,0,0],[0,2.469,0],.042)
      box(green,0,2.247,0,1.917,.395,.091)
      if(item.label)sign(scene,item,frame,[0,2.247,.049],1.9,.37)
    }else if(item.kind==='parasol'||item.kind==='dining')dining(frame,item.kind==='parasol',accent)
    else if(item.kind==='kiosk'||item.kind==='awning'){
      const shop=item.kind==='kiosk'
      for(const x of [-1.86,1.86])for(const z of [-1.04,1.04])box(steel,x,1.38,z,.132,2.76,.132)
      box(green,0,2.752,0,4.32,.221,2.89)
      for(const d of [-1,1])face(0x483831,[-2.16,2.86,1.444*d],[2.16,2.86,1.444*d],[2.16,3.404,0],[-2.16,3.404,0])
      if(shop){
        box(0x55605b,0,1.24,-1.113,3.72,2.47,.1)
        box(green,0,.521,0,4.11,1.042,2.26)
        for(let i=0;i<34;i++)box(0x256053,-1.971+i*.119,.56,1.141,.102,.928,.043)
        for(let i=0;i<21;i++){
          box(i%2?canvas:0xad5738,-2+i*.2,2.56,1.396,.199,.26,.074)
          rod(i%3?canvas:0x833f28,[-1.72+i*.169,1.11,.85],[-1.72+i*.169,1.25,.85],.064)
        }
        box(timber,0,1.06,.07,4.25,.093,2.51)
        if(item.label)sign(scene,item,frame,[0,2.778,1.459],2.128,.448)
      }
    }else if(item.kind==='jetty'){
      rod(timber,[0,-1,0],[0,.526,0],.156,.173,12)
      rod(dark,[0,.276,0],[0,.33,0],.181)
    }
  }
  kit.put(scene,'Promenade · street hardware and café')
}
