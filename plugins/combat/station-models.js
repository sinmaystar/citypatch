import * as T from 'three'
import {CityKit} from '../../src/models/structures/kit.js'

const {sin,cos,PI}=Math
const hull=0x444b49,paint=0x938976,red=0xb74936,bronze=0xe0aa55,hub=0x303936
export function antenna(){
 const footing=new CityKit(),head=new CityKit()
 const body=new T.Group(),dish=new T.Group()
 for(const k of [-1,1]){
   footing.box(hub,0,.121,k*.91,3.51,.215,.271)
   footing.box(hub,k*1.235,1.121,0,.078,1.843,1.832)
   for(let j=0;j<12;j++)footing.box(0x939386,k*1.282,.62+j*.081,.044,.039,.044,1.286)
   for(const i of [-1,1]){
    footing.box(paint,k*.592,.981,i*1.091,1.133,1.452,.05)
    footing.box(hub,k*.188,.972,i*1.126,.069,.368,.035)
    footing.box(red,k*.58,1.56,i*1.136,1.16,.178,.043)
   }
 }
 footing.box(0x6d7471,0,1.18,0,2.51,1.975,2.125)
 footing.box(hub,0,2.178,0,2.78,.156,2.367)
 footing.rod(hull,[0,2.223,0],[0,2.637,0],.552,.477,10)
 const point=(r,a)=>[cos(a)*r,sin(a)*r+.36,-r*r*.323]
 for(let i=0;i<24;i++){
  const a=i*PI/12,b=a+PI/12
  for(let j=0;j<5;j++){
   const r=j*.244,t=r+.244
   head.face(i%4?0xd8d4c5:0xd3d1c5,point(r,a),point(t,a),point(t,b),point(r,b))
  }
  if(i%2===0)head.rod(0x837b69,[0,.36,.134],point(1.22,a),.034,.018,4)
  if(i%8===0)head.rod(0x777971,point(1.16,a),[0,.36,-1.136],.028)
  head.rod(0x908777,point(1.22,a),point(1.22,b),.031)
 }
 head.rod(hub,[0,.36,-1.298],[0,.36,-1.044],.142,.111,8)
 head.box(hull,0,0,.445,.367,1.328,.446)
 head.box(red,0,.248,.748,.826,.713,.265)
 const mat=new T.MeshStandardMaterial({roughness:.55,metalness:.26,vertexColors:true,side:T.DoubleSide})
 footing.put(body,'Relay • cabinet',true,mat);head.put(dish,'Relay • scanner',true,mat)
 body.add(dish);dish.position.y=3.214;dish.rotation.order='YXZ';dish.rotation.x=.19
 return {body,dish}
}
export function pallet(){
 const b=new CityKit()
 for(let k=-1;k<=1;k++)b.box(0x735a45,k*.441,.066,0,.11,.132,1.06)
 for(let k=-2;k<=2;k++)b.box(0x90755a,0,.16,k*.209,1.17,.065,.18)
 for(const s of [-1,1])for(const t of [-1,1]){
  const x=s*.277,z=t*.277
  b.rod(red,[x,.176,z],[x,1.14,z],.26,.26,10)
  for(const y of [.2,.465,.792,1.119])b.rod(hub,[x,y-.014,z],[x,y+.014,z],.271,.271,10)
  b.rod(0xe1c496,[x,.553,z],[x,.718,z],.266,.266,10)
  b.rod(hub,[x+.144,1.141,z],[x+.144,1.167,z],.049,.049,7)
 }
 const body=new T.Group()
 b.put(body,'Fuel drums',true,new T.MeshStandardMaterial({roughness:.52,vertexColors:true,side:T.DoubleSide}))
 return {body}
}
export function consoleModel(){
 const t=new CityKit(),obj=new T.Group()
 t.box(hull,0,.861,0,1.16,1.691,.452);t.box(0x152b35,0,1.284,.259,1.04,.616,.246)
 for(let j=-2;j<=2;j++)t.box(j===2?bronze:0x629386,-.15,1.284+j*.09,.391,.591,.044,.041)
 t.box(0x88e6cb,.328,1.277,.391,.139,.488,.049)
 for(let j=-3;j<=3;j++)t.box(0x272e28,j*.106,.674,.245,.054,.341,.084)
 t.box(0x7f8a87,0,1.682,0,1.262,.089,.82)
 t.put(obj,'Station console',true)
 return obj
}
