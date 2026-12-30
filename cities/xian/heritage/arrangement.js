import {paint} from './finishes.js'
import {burnt,edge,sculpture} from './gilding.js'

const {cos,sin,PI}=Math
const celadon=paint(0x789487,.916,3,.677)
const glaze=paint(0x3b5f5b,.644,3,.444)
const stem=paint(0x597432,.694,3,.17)
const leaf=paint(0x3d592d,.536,3,.184)
const light=paint(0x799047,.774,3,.142)
const red=paint(0xb63551,1.221,3,.121)
const pink=paint(0xe87688,1.193,3,.098)
const blush=paint(0xf2bda6,1.163,3,.096)
const pearl=paint(0xfce3c8,1.238,3,.116)

function bloom(g,x,y,z,w,white,turn){
 const {oval}=sculpture(g,x,y,z,w)
 const center=white?blush:red,tip=white?pearl:pink
 for(let j=0;j<12;j++){
  const a=turn+j*2.4,c=cos(a),s=sin(a)
  const point=(u,v,r)=>[x+w*(r*c-u*s),y+w*(v-r*.19*s),z+w*(r*s+u*c)]
  const r=1.08-j*.061,h=.541+.049*j,b=.422-.016*j
  const foot=point(0,-.061,.011)
  for(const k of [-1,1]){
   const crease=point(0,h*.437,r*.764),end=point(0,h,r)
   const mid=point(k*b,h*.386,r*.616),outer=point(k*b*.836,h*.888,r*.787)
   g.quad(center,foot,crease,mid,foot,undefined,[.526,.977,.891,.526])
   g.quad(j<7?tip:center,crease,end,outer,mid,undefined,[.783,1,1,.802])
  }
 }
 oval(0,.313,0,.344,.292,.347,edge,6)
}

function foliage(g,x,y,z,a,r,h){
 const c=cos(a),b=sin(a)
 const point=(t,u,v)=>[x+r*t*c-u*b,y+h*t+v,z+r*t*b+u*c]
 const base=point(0,0,0),tip=point(1,0,-.03),knee=point(.614,0,.089)
 for(const sign of [-1,1]){
  const arc=point(.471,.067*sign,.106),end=point(.831,.044*sign,.055)
  g.quad(sign<0?leaf:stem,base,knee,end,arc,undefined,[.47,.831,1,.76])
  g.quad(sign<0?stem:light,knee,tip,end,knee,undefined,[.86,1,.884,.86])
 }
}

export function vessel(g,x,y,z,dir){
 const {form,curve,near,oval}=sculpture(g,x,y,z)
 const n=near?18:8
 const ring=(v,r,t,p)=>form([[v,0,0,r,r],[v+t,0,0,r,r]],p,n)
 form([[0,0,0,.103,.103],[.039,0,0,.105,.105],[.043,0,0,.084,.084],
  [.105,0,0,.108,.108],[.202,0,0,.153,.153],[.287,0,0,.16,.16],
  [.335,0,0,.141,.141],[.389,0,0,.092,.092],[.448,0,0,.067,.067],
  [.559,0,0,.074,.074],[.604,0,0,.113,.113],[.617,0,0,.106,.106],
  [.61,0,0,.086,.086],[.546,0,0,.064,.064],[.542,0,0,0,0]],celadon,n)
 if(near){
  ring(.022,.107,.017,burnt)
  ring(.137,.13,.014,glaze)
  ring(.305,.161,.013,glaze)
  ring(.451,.073,.013,glaze)
  ring(.598,.114,.012,edge)
  for(let k=0;k<12;k++){
   const p=(t,h,r)=>[r*cos((k+t)*PI/6),h,r*sin((k+t)*PI/6),.007]
   curve([p(0,.154,.134),p(.32,.24,.16),p(0,.281,.161),p(-.32,.241,.16),p(0,.154,.134)],glaze,4)
  }
 }
 for(let i=0;i<(near?16:5);i++){
  const a=2.399*i+dir*.756
  foliage(g,x,y+.598,z,a,.294+.113*cos(i*1.75),.227+.126*sin(i*1.713))
 }
 for(let j=0;j<8;j++){
  const a=j*2.4+dir*.484,r=.318-.035*j
  const u=r*cos(a)*dir,v=r*sin(a)*.773,h=.796+.063*j+.031*cos(j*3.72+dir)
  const w=.077+.023*sin(j*1.477+dir),white=(j+dir+1)%3===0
  curve([[u*.131,.554,v*.13,.008],[u*.461,.728+(h-.911)*.426,v*.43,.007],[u,h,v,.004]],stem,4)
  if(near)bloom(g,x+u,y+h,z+v,w,white,a)
  else oval(u,h+.024,v,w,w*.58,w,white?pearl:pink,5)
 }
}
