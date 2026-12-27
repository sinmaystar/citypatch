// A near table plane, deep bar and projected ceiling. The eye ray meets all
// three in room space, so objects parallax behind each sash on the promenade.
import * as T from 'three'
import {random} from '../../streets/kit.js'
let rooms
export function roomSheet(){
 if(rooms)return rooms
 const cn=document.createElement('canvas')
 cn.width=1024;cn.height=1024
 const c=cn.getContext('2d'),r=random(82454)
 const fill=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const stroke=(col,x,y,X,Y,w=1)=>{
   c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 const oval=(col,x,y,a,b)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()}
 const halo=(x,y,R,alpha=1)=>{
   const rad=c.createRadialGradient(x,y,0,x,y,R)
   rad.addColorStop(0,'rgba(255,248,202,'+alpha+')')
   rad.addColorStop(.22,'rgba(255,186,96,'+alpha*.74+')')
   rad.addColorStop(1,'rgba(233,149,80,0)')
   fill(rad,x-R,y-R,2*R,2*R)
 }
 const fern=(x,y,s)=>{
    const leaf=['#334022','#365332','#696934','#233421','#807434']
    for(let i=0;i<44;i++){
       const a=(r()-.5)*2.73,u=Math.sin(a)*s*(31+51*r()),v=Math.cos(a)*s*(72+76*r())
       const col=leaf[(r()*leaf.length)|0]
       stroke(col,x,y,x+u,y-v,2*s)
       c.save();c.translate(x+u,y-v);c.rotate(a);oval(col,0,0,(2+8*r())*s,41*s);c.restore()
    }
    fill('#312a23',x-21*s,y-4*s,42*s,54*s);fill('#54463a',x-24*s,y-9*s,48*s,9*s)
 }
 const shade=c.createLinearGradient(0,0,0,496)
 shade.addColorStop(0,'#271b17');shade.addColorStop(.49,'#986041');shade.addColorStop(1,'#523d31')
 fill(shade,0,0,1024,512)
 for(let i=0;i<=21;i++){
    const x=i*49
    fill('#473022',x,0,3,361);fill('#815337',x+3,0,1,361)
    fill('#221c17',x-2,0,6,66)
 }
 for(const x of [78,284,490,696,902]){
    fill('#2c221b',x-92,133,184,199)
    fill('#513729',x-88,139,176,187)
    for(let i=0;i<3;i++){
       const y=148+i*60
       fill('#32241d',x-85,y,170,55)
       fill('#f5a062',x-85,y,170,3)
       halo(x,y+13,71,.57)
       for(let j=0;j<10;j++){
          const u=x-78+j*17,h=15+18*r(),w=6+5*r()
          const col=['#743b26','#413420','#39271a','#67603a','#26301e','#794b27'][(r()*6)|0]
          fill(col,u-w/2,y+54-h,w,h)
          fill(col,u-2,y+43-h,4,h)
          fill(r()<.4?'#cdb290':'#725937',u-w/2,y+48-h*.6,w,8)
          fill('#e3c894',u-w/2,y+56-h,1,4+h*.26)
       }
    }
 }
 fill('#37261b',0,334,1024,25)
 fill('#997254',0,357,1024,19)
 fill('#e1af65',0,374,1024,3)
 fill('#50301d',0,378,1024,121)
 for(let j=0;j<192;j++){
    const x=j*5.393
    fill(j%7===4?'#2e1c15':'#382618',x,385,3,106)
 }
 for(let j=0;j<8;j++){
   const x=78+j*126
   fill('#211a16',x-4,411,8,85)
   oval('#171310',x,492,25,4);oval('#2e2620',x,417,23,6);oval('#c57e53',x,414,23,5)
   fill('#78563c',x-16,353,10,7)
   stroke('#b79161',x,360,x,325,3);oval('#d8b06d',x,324,12,6)
 }
 for(let i=0;i<9;i++){
   const x=(i+.52)*114
   halo(x,106,98,.84)
   fill('#31271c',x-2,0,4,96);oval('#746147',x,94,17,12);oval('#fff1ca',x,102,18,6)
 }
 fern(36,445,1.33);fern(807,435,1.18)
 c.save();c.translate(0,512)
 // A separate plane with clear gaps between chairs and hanging lamps.
 for(let j=0;j<6;j++){
    const x=80+168*j
    const leather=['#5e3d27','#6b3223','#3e3426'][j%3]
    for(const s of [-1,1]){
       const a=x+s*51
       stroke('#28231c',a-14,498,a-11,445,4);stroke('#2d241e',a+13,498,a+9,445,4)
       fill(leather,a-16,436,32,11)
       fill(leather,a+15*s-4,385,9,54)
       fill('#302820',a+15*s-5,385,11,5)
    }
    fill('#2b201b',x-4,409,8,91);fill('#362c24',x-21,494,42,6)
    fill('#67422e',x-48,402,96,8);fill('#b38159',x-48,400,96,3)
    oval('#c29560',x-9,382,8,11)
    stroke('#94542b',x-9,383,x-9,400,3);oval('#ffe690',x-9,381,5,8)
    halo(x-9,382,38,.84)
    for(const a of [-36,21]){
       fill('#896b42',x+a,386,9,14);fill('#e4b788',x+a-1,387,3,9)
       fill('#fff9e4',x+a-1,386,10,1)
    }
    const y=117+(j%2)*31
    stroke('#2b211a',x,0,x,y,3)
    oval('#593724',x,y-3,23,17)
    oval('#fee8be',x,y+4,25,9)
    halo(x,y+6,47,.65)
 }
 fern(175,443,.943);fern(671,448,1.18)
 c.restore()
 rooms=new T.CanvasTexture(cn)
 rooms.wrapS=T.RepeatWrapping;rooms.colorSpace=T.SRGBColorSpace
 rooms.anisotropy=4
 return rooms
}
export const roomFragment=`
 uniform sampler2D sgRooms;
 vec3 FullertonRoom(vec3 p,vec3 V,vec3 N,float facing,float old){
    vec2 T=normalize(vec2(N.z,-N.x)+.00001);
    vec2 dx=p.xz+mix(vec2(3080.375,1256.625),vec2(3166.,1334.),old);
    vec2 ray=vec2(dot(T,V.xz),V.y)/max(.31,facing);
    float localY=p.y-2.086;
    float story=mix(4.698,4.338,old);
    float up=step(story,localY);
    float layer=localY-story*up;
    float H=mix(story,mix(4.933,4.581,old),up);
    float along=dot(T,dx)+up*4.393;
    vec2 xy=vec2(along,layer);
    vec2 shape=vec2(mix(10.67,13.71,up),H);
    vec2 uv=(xy+5.611*ray)/shape;
    vec2 near=(xy+1.826*ray)/shape;
    float roomPhase=lot(floor(vec2(uv.x*3.,up)));
    float soft=lot(floor(vec2(near.x*2.,up)));
    float bulbPhase=.613+.476*roomPhase;
    vec3 wall=texture2D(sgRooms,vec2(uv.x,.509+.485*clamp(uv.y,0.,1.))).rgb;
    vec4 front=texture2D(sgRooms,vec2(near.x,.006+.484*clamp(near.y,0.,1.)));
    float fstep=clamp(mix(-layer,H-layer,step(0.,ray.y))/(ray.y+.0001),.01,5.611);
    vec2 tilePt=vec2(along+fstep*ray.x,fstep);
    vec2 ceiling=abs(fract(tilePt*vec2(.44,.618))-.5);
    float bulb=1.-smoothstep(.011,.064,length(ceiling));
    float reflection=.049+.113*exp(-31.*ceiling.x*ceiling.x);
    float joint=smoothstep(.452,.5,max(ceiling.x,ceiling.y));
    vec3 below=vec3(.32,.228,.179)*(reflection-.021*joint);
    vec3 above=vec3(.039,.024,.017)*(1.-.301*joint)
      +vec3(.981,.706,.372)*(.128*exp(-15.*dot(ceiling,ceiling))+bulb*1.783);
    vec3 room=mix(below,wall*bulbPhase,smoothstep(.0,.038,uv.y));
    room=mix(room,above,smoothstep(.978,1.,uv.y));
    room=mix(room,front.rgb,front.a *(.263+.737*smoothstep(.098,.477,soft))*smoothstep(.004,.047,near.y)*(1.-smoothstep(.958,.99,near.y)));
    return room*vec3(1.156,1.066,.976);
 }
`

