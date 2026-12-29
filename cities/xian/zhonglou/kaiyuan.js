import {gallery,floorAt,stairStart,stairEnd,rise,porticoBays,porticoLine} from './layout.js'
import {P,paint} from './material.js'
import {stairHall} from './stair-hall.js'
import {viewingDeck} from './viewing-deck.js'
import {eachWall,frame,turn,plantRoom,poster,storefront,tablet,shell,lantern} from './architecture.js'

const {cos,sin,PI,max,min}=Math
const ivory=paint(0xd5cfc0,.19,1,.15)
const frost=paint(0xc9c6bd,.21,1,.25)
const smoke=paint(0x343c39,.28,3,.62)
const cladding=paint(0x71665b,.16,0,.61)

function ribbon(m,x,z,r,bottom,top,start,end,finish,n,tiles=1){
 const point=(a,h)=>[x+r*sin(a),h,z+r*cos(a)]
 for(let i=0;i<n;i++){
  const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n
  m.quad(finish,point(a,bottom),point(b,bottom),point(b,top),point(a,top),
   [i*tiles/n,0,(i+1)*tiles/n,1])
 }
}
function cylinder(m,x,z,r,bottom,top,finish){
 const n=r>5?m.level>=1?40:20:r>.49?10:8
 m.rod([x,bottom,z],[x,top,z],r,finish,n,r,r>5||r===.62)
}
function crown(m){
 const n=m.level>=1?44:22
 cylinder(m,0,-9.1,9.08,24.42,32.8,ivory)
 cylinder(m,0,-9.1,9.21,32.72,33.03,P.granite)
 ribbon(m,0,-9.1,9.18,26.35,32.58,-.22,.22,P.mirrored,4)
 ribbon(m,0,-9.1,9.18,25.6,26.35,-.083,.083,P.mirrored,2)
 ribbon(m,0,-9.1,9.22,32.53,32.66,-PI,PI,P.strip,n)
 if(m.level<=0)return
 for(const y of [33.24,33.62,34.16])ribbon(m,0,-9.1,9.06,y,y+.078,-PI,PI,P.aluminum,n)
 for(let i=0;i<n;i++){
  const a=2*PI*i/n,x=9.03*sin(a),z=-9.1+9.03*cos(a)
  m.box(x,32.98,z,.084,1.23,.086,P.steel)
 }
}
function chineseKnot(f){
 f.wall(-3.23,15.18,3.23,21.64,.54,P.knot)
 f.box(0,21.25,.31,.52,1.99,.43,P.lacquer)
 for(let i=-2;i<=2;i++){
  f.rod([.16*i,11.97,.47],[.112*i,15.8,.47],.071,P.vermilion,5,.087,false)
  f.rod([.17*i,12.87,.47],[.17*i,13.21,.47],.078,P.lamp,5)
 }
 if(f.level<1)return
 const silk=paint(0xdf2418,1.84,0,.44)
 for(const side of [-1,1])for(let i=-1;i<=1;i++){
  const point=(u,v)=>[(u+v)*Math.SQRT1_2,18.41+side*(u-v)*Math.SQRT1_2,
   .68+.079*side*cos(PI*u)]
  const v=i*.976
  const curve=[point(-1.92,v+.275),point(1.92,v+.275),point(2.04,v+.164),point(2.04,v-.164),
   point(1.92,v-.275),point(-1.92,v-.275),point(-2.04,v-.164),point(-2.04,v+.164)]
  for(let j=0;j<8;j++)f.rod(curve[j],curve[(j+1)%8],.089,silk,6,.089,false)
 }
 f.rod([0,18.41,.54],[0,18.41,.88],.69,P.gold,14)
 f.rod([0,18.41,.88],[0,18.41,.95],.33,P.red,10)
}
function cylinderFace(m,g,dir){
 const x=26*dir,z=-7.62,r=14
 const n=m.level>0?24:12
 // Only the part outside the long diagonal projects into the street.
 const arc=1.167
 ribbon(m,x,z,r,8.15,26.63,-arc,arc,ivory,n)
 const p=(a,h)=>[x+r*sin(a),h,z+r*cos(a)]
 for(const h of [8.15,26.63])for(let i=0;i<n;i++){
  const a=(2*i/n-1)*arc,b=(2*(i+1)/n-1)*arc
  m.quad(h<9?P.dark:P.roof,p(a,h),p(b,h),[x,h,z],[x,h,z])
 }
 ribbon(m,x,z,14.1,18.85,20.38,-1.48,1.48,P.frieze,n,15)
 ribbon(m,x,z,14.14,22.08,23.51,-1.68,1.68,smoke,n,24)
 ribbon(m,x,z,14.16,23.51,23.61,-1.68,1.68,P.brass,n)
 ribbon(m,x,z,14.15,26.32,26.52,-1.52,1.52,P.lamp,n)
 ribbon(m,x,z,14.17,13.36,23.47,-.226,.226,P.glass,6)
 ribbon(m,x,z,14.17,8.18,8.51,-1.42,1.42,P.dark,n)
 ribbon(m,x,z,14.17,8.52,8.68,-1.42,1.42,P.strip,n)
 if(m.level<0)return
 chineseKnot(turn(m,x,z+r))
 for(let i=-4;i<4;i++){
  const a=(i+.5)*.29,u=x+r*sin(a),v=z+r*cos(a)
  const bay=turn(m,u,v,-a)
  const names=dir<0?['goods','gold','beauty','paris']:['jade','jewelry','fashion','gem']
  const k=Math.floor((i+4)/2)
  const top=paint([0x832219,0x142e24,0x49322d,0x442b2e][k],.26)
  const shop=names[k]
  const start=i*2+dir*17
  bay.wall(-2.08,-1.37,2.08,8.24,-.007,P.window,[start,0,start+3,2])
  if(m.level>=1){
   bay.box(0,.17,.08,4.12,.16,.3,P.dark)
   if(g)turn(g,u,v,-a).wall(-2.04,.28,2.04,7.57,.228,P.glass)
   if(i%2===0)bay.wall(-.91,.31,.91,3.09,.06,poster(shop))
   else{
    bay.box(0,.31,.1,3.52,.51,.22,P.wood)
    for(let j=-3;j<=3;j++){
     const h=1.46+.39*cos(j*.99+i)
     const x=j*.439
     bay.wall(x-.18,.81,x+.18,h,.11,k%2?P.brass:P.enamel)
     bay.wall(x-.156,h,x+.156,h+.29,.126,P.counter)
     bay.wall(x-.19,h-.022,x+.19,h+.012,.142,P.white)
    }
   }
   bay.box(0,3.05,.28,3.55,.066,.23,P.lamp)
   for(let j=-1;j<=1;j++)bay.box(j,4.22,.183,.065,3.77,.16,P.steel)
  }
  if(i%2===0)bay.wall(-1.94,4.29,1.94,7.47,.071,k%2?P.cloth:P.bottle)
  else{
   bay.wall(-2,4.22,2,7.47,.039,P.mirrored)
   bay.wall(-1.78,4.45,1.79,4.99,.179,P.lattice)
  }
  bay.box(0,3.12,.17,4.09,1.11,.43,top)
  if(i%2===0)tablet(bay,names[k],.12,3.18,.401,3.65,.96)
  if(m.level>0){
   for(const s of [-1,1])bay.box(s*.92,-.6,.16,.077,3.9,.18,P.brass)
   bay.box(0,7.63,.11,4.11,.1,.23,P.white)
   cylinder(bay,-1.98,.218,.38,-.64,8.24,P.lacquer)
  }
 }
}
function entrance(m){
 const stone=paint(0xe4c4ac,.4,1)
 m.box(0,8.53,1.98,31.68,2.19,7.98,stone)
 m.box(0,8.42,1.92,31.78,.19,8.17,P.wood)
 m.box(0,8.415,6.022,31.71,.079,.092,P.strip)
 m.box(0,10.63,2.13,31.98,.17,7.82,P.dark)
 m.box(0,8.55,6,16.88,2.11,.19,paint(0x865136,.27,1))
 tablet(m,'kaiyuan',.087,8.59,6.112,13.63,2.04,0x391a11,.14)
 tablet(m,'kaiyuan',0,8.68,6.148,13.63,2.04,0xffdf74,4.8)
 const point=(u,v)=>[u*(15.8-5.52*v),10.87+4.37*(v*.74+.26*v*v)+.94*u**8*(1-v),
  5.83-6.85*v-.67*u**8*(1-v)]
 const cols=m.level<1?8:18
 for(let i=0;i<cols;i++){
  const u=i*2/cols-1,w=u+2/cols
  for(let j=0;j<4;j++){
   const v=j*.25,q=v+.25
   const a=point(u,v),b=point(w,v),c=point(w,q),d=point(u,q)
   m.quad(P.mirrored,a,b,c,d,[0,0,1,1],[.81,.81,.97,.97])
   if(m.level<0)continue
   m.rod(a,b,.058,P.steel,5,.058,false)
   m.rod(a,d,i===0?.16:.068,i===0?P.cream:P.steel,5,.068,false)
   if(i===cols-1)m.rod(b,c,.16,P.cream,6,.16,false)
   if(!j)m.rod(a,b,.077,P.brass,6,.077,false)
  }
 }
 m.box(0,15.19,-1.33,21.4,1.06,1.54,P.stone)
 m.box(0,16.22,-.91,18.07,8.88,2.18,P.steel)
 m.wall(-8.74,16.51,8.74,24.73,.202,P.ad)
 if(m.level<0)return
 for(let i=-2;i<=2;i++){
  m.box(i*3.88,15.68,-.28,.64,.57,.69,P.steel)
  m.box(i*3.88,15.812,.078,.56,.259,.052,P.white)
 }
 for(const dir of [-1,1]){
  for(const x of [6.75,13.4]){
   cylinder(m,x*dir,2,.484,-.49,8.45,P.vermilion)
   cylinder(m,x*dir,2,.598,-.46,.61,P.dark)
   cylinder(m,x*dir,2,.532,.62,.76,P.brass)
   cylinder(m,x*dir,2,.627,7.85,8.42,P.lacquer)
  }
 }
 for(let i=0;i<5;i++)lantern(m,(i-2)*5.28,7.36,4.1,.792)
}
function southArcade(m,g){
 const left=38.71,right=57.51,mid=(left+right)*.5
 const w=right-left
 const f=turn(m,mid,-2)
 const display=g&&turn(g,mid,-2)
 const showroom=paint(0x423431,.24,0,.21)
 const chrome=paint(0xd3d2c9,.35,0,.84)
 f.wall(-w/2,-1.58,w/2,12.65,.007,P.dark)
 storefront(f,display,-4.69,.016,9.38,-.16,4.4,'skin',0x331e1a)
 storefront(f,display,4.69,.016,9.38,-.16,4.4,'burger',0x97221b,1)
 f.box(0,10.71,1.62,w,15.28,3.37,ivory)
 f.box(0,4.43,1.79,w,.92,3.78,frost)
 f.box(0,5.35,1.84,w+.14,.086,3.82,cladding)
 f.box(0,4.38,1.78,w,.084,3.87,P.grout)
 f.wall(-9.4,5.384,9.4,10.71,.037,P.window,[4,2,13,3])
 for(const y of [14.24,19.48]){
  f.wall(-w/2,y,w/2,y+1.52,3.326,smoke,[6,y<16?1:2,18,y<16?2:3])
  f.box(0,y-.084,3.335,w+.06,.074,.22,cladding)
  f.box(0,y+1.507,3.32,w+.09,.081,.14,P.aluminum)
  if(m.level>0)for(let i=-5;i<=5;i++){
   f.box(i*w/12,y,3.345,.038,1.51,.064,cladding)
  }
  const end=turn(f,w/2,1.68,-PI/2)
  end.wall(-1.63,y,1.66,y+1.52,.026,smoke,[1,0,3,1])
 }
 for(const u of porticoBays){
  cylinder(m,u,porticoLine,.432,-.67,10.76,P.lacquer)
  if(m.level<1)continue
  cylinder(m,u,porticoLine,.483,-.52,.28,P.steel)
  cylinder(m,u,porticoLine,.462,.26,.342,P.brass)
  for(const y of [4.2,10.45]){
   cylinder(m,u,porticoLine,.512,y,y+.224,P.vermilion)
   cylinder(m,u,porticoLine,.53,y+.113,y+.153,cladding)
  }
 }
 f.box(0,4.487,3.697,w,.049,.062,P.strip)
 f.box(4.663,4.465,3.762,7.51,.86,.112,P.lacquer)
 tablet(f,'burger',4.674,4.531,3.854,6.18,.707)
 f.box(0,10.71,1.58,w,.119,3.54,showroom)
 f.box(0,10.84,3.334,w,.12,.111,P.aluminum)
 f.box(0,25.89,1.686,w+.104,.211,3.76,chrome)
 if(m.level<=0)return
 for(const y of [5.58,6.034,6.452]){
  const r=y>6.1?.046:.026
  f.rod([-w/2,y,3.574],[w/2,y,3.574],r,chrome,6)
  f.rod([w/2,y,3.574],[w/2,y,.043],r,chrome,6)
 }
 for(let i=-7;i<=7;i++){
  const x=i*(w-.04)/14
  f.box(x,5.419,3.574,.049,1.026,.057,P.aluminum)
  if(i%2===0)f.box(x,5.41,.168,.123,5.31,.241,P.steel)
  if(i===7)break
  const l=x+.056,r=x+w/14-.056
  if(display)display.wall(l,5.57,r,6.403,3.585,P.glass)
  f.box(x+.63,6.884,.562,1.13,.074,.079,P.cream)
 }
 for(const z of [1.03,2.52])f.box(9.37,5.441,z,.05,1.033,.056,P.aluminum)
 for(const y of [4.359,10.676]){
  for(let i=-4;i<=4;i++){
   const x=i*2.021
   f.box(x,y-.064,1.51,1.063,.093,.249,showroom)
   f.box(x,y-.078,1.51,.977,.031,.176,P.white)
  }
 }
}
function streetWings(batch,glass,site){
 const m=batch.facade(site)
 southArcade(m,glass?.facade(site))
 {
  const width=12.5,offset=-38.71-width*.5
  const f=turn(m,offset,-2),g=glass&&turn(glass.facade(site),offset,-2)
  f.box(0,7.5,.48,width,12.93,1.08,ivory)
  for(const y of [12.25,17.35]){
   f.box(0,y,1,width,1.52,.31,P.glass)
   f.box(0,y,1.16,width,.08,.12,P.brass)
  }
  f.box(0,20.41,.75,width,.18,1.09,P.strip)
  f.wall(-width/2,5.34,width/2,7.58,.02,P.glass,[0,0,7,1])
  storefront(f,g,0,0,width,-.51,5.98,'tea',0x392820)
 }
 eachWall(batch,site,(f,w,i)=>{
  if(i>=28)return
  f.wall(-w/2,-2,w/2,12.6,0,P.ash)
  if(i>22&&w>5||i===0||i===1){
   storefront(f,glass?.facade(f.frame.site),0,.016,w,.03,5.48,
    ({0:'fashion',1:'coffee',22:'snow',23:'gold',25:'burger',27:'tea'})[i],0x493732,i)
  }
  if(w<4)return
  const near=i<2||i>22
  for(const y of near?[7,12,17,22]:[5,15,20]){
   const h=near?1.37:1.08
   const panes=Math.max(1,Math.round(w/1.57))
   f.wall(-w/2+.07,y,w/2-.07,y+h,.038,near?smoke:P.window,[i,y,i+panes,y+1])
   if(near){
    f.box(0,y-.06,.08,w,.091,.14,cladding)
    if(m.level>0)for(let j=1;j<panes;j++){
     f.box((j/panes-.5)*w,y,.067,.049,h,.091,P.steel)
    }
   }
  }
 })
}
export function kaiyuan(batch,glass,site){
 const m=batch.facade(site)
 if(m.level<0){
  shell(batch,site,ivory,-2,site.h,site.shell)
 }else{
  shell(batch,site,ivory,12.6,site.h,[...site.f.pts.slice(0,58),...site.shell.slice(-2)])
  streetWings(batch,glass,site)
 }
 crown(m)
 for(const dir of [-1,1])cylinderFace(m,glass?.facade(site),dir)
 entrance(m)
 const roof=frame(batch,73,site.y,83)
 roof.box(0,site.h,0,64,4.14,57,P.granite)
 roof.box(0,site.h+4.12,0,64.62,.35,57.53,P.ash)
 for(const dir of [-1,1])roof.wall(-32*dir,26.82,32*dir,29.27,28.54*dir,P.mirrored,[0,0,24,1])
 if(m.level<0)return
 for(let i=-1;i<=1;i++)plantRoom(roof,17*i,-4,30.46,14.3,6.29,1.91)
 plantRoom(m,34,-45,site.h,15,9.2,3.34)
 plantRoom(m,12,-30,site.h,10,6.3,2.01)
 approach(m,site)
 atrium(m,glass?.facade(site),site)
 stairHall(m,glass?.facade(site),site)
 viewingDeck(m,site)
}

function approach(m,{paving,pots}){
 const pt=(u,v,h=0)=>[u,paving(u,v)+h,v]
 for(let i=-10;i<10;i++){
  const u=4*i,a=u+4
  for(let j=0;j<5;j++){
   const v=1.9*j,b=v+1.9
   m.quad(j===4?P.granite:P.paving,pt(u,b),pt(a,b),pt(a,v),pt(u,v))
   if(Math.abs(u)<14&&i!==0){
    m.quad(P.grout,pt(u,b,.016),pt(u+.066,b,.016),pt(u+.066,v,.016),pt(u,v,.016))
   }
  }
  m.quad(P.dark,[u,-.62,9.5],[a,-.62,9.5],pt(a,9.5),pt(u,9.5))
 }
 for(const dir of [-1,1]){
  const x=40*dir
  for(let j=0;j<5;j++){
   const a=1.9*j,b=a+1.9
   m.quad(P.granite,[x,-.62,a],[x,-.62,b],pt(x,b),pt(x,a))
  }
 }
 for(const {u,v,w,depth,height} of pots){
  m.box(u,height-.87,v,w-.23,.72,depth-.24,P.dark)
  m.box(u,height-.46,v,w,.36,depth,P.lacquer)
  m.box(u,height-.13,v,w+.085,.141,depth+.05,P.brass)
  m.box(u,height,v,w-.18,.031,depth-.16,P.grout)
  if(m.level<1)continue
  m.wall(u-w/2+.12,height-.39,u+w/2-.12,height-.14,v+depth/2+.012,P.lattice)
 }
}

function railing(m,g,x,z,w,angle=0){
 const f=turn(m,x,z,angle),n=Math.ceil(w/2.55)
 f.box(0,gallery+.01,0,w,.13,.178,P.steel)
 f.box(0,gallery+1.06,0,w,.082,.138,P.brass)
 for(let i=0;i<=n;i++)f.box((i/n-.5)*w,gallery+.06,0,.081,1.03,.071,P.brass)
 if(g)turn(g,x,z,angle).wall(-w/2,gallery+.07,w/2,gallery+1.02,0,P.fixture)
}

function escalators(m,g){
 const low=floorAt(-stairStart)
 const n=29,run=stairEnd-stairStart,step=run/n
 for(let i=1;i<=n;i++){
  const z=-stairStart-i*step,y=rise(-z)
  m.floor(-3.78,z,3.78,z+step,y,P.steel)
  m.wall(-3.78,rise(-z-step),3.78,y,z+step,P.dark)
  if(m.level>0)m.box(0,y-.012,z+step,7.51,.028,.041,P.brass)
 }
 for(const x of [-3.78,0,3.78]){
  const f=turn(m,x,0,-PI/2)
  f.beam(stairStart,low-.2,stairEnd,gallery-.2,0,.31,.31,P.aluminum)
  f.beam(stairStart,low+.97,stairEnd,gallery+.97,0,.1,.238,P.steel)
  f.beam(stairStart,low+.039,stairEnd,gallery+.039,0,.074,.32,P.belt,[0,0,5,1])
  if(g)turn(g,x,0,-PI/2).beam(stairStart,low+.083,stairEnd,gallery+.083,0,.94,.073,P.fixture)
  for(const d of [stairStart,stairEnd]){
   const y=rise(d)
   f.box(d,y,0,.31,1.04,.22,P.steel)
   f.box(d,y+.93,0,.45,.08,.33,P.brass)
  }
 }
 m.quad(P.grout,[-3.7,low-.21,-stairStart],[3.7,low-.21,-stairStart],
  [3.7,gallery-.18,-stairEnd],[-3.7,gallery-.18,-stairEnd])
 for(const dir of [-1,1]){
  m.quad(P.dark,[dir*3.7,low-.14,-stairStart],[dir*3.7,floorAt(-stairEnd)-.12,-stairEnd],
   [dir*3.7,gallery,-stairEnd],[dir*3.7,low,-stairStart])
 }
 m.box(0,1.01,-stairEnd,7.4,gallery-1.01,.14,P.wood)
}

function cabinet(m,g,row,index){
 const [x,z,w,d,h,base=floorAt(z)]=row
 const top=base+h
 const wood=[P.wood,P.lacquer,P.enamel,P.steel][index%4]
 if(h>1.8){
  cylinder(m,x,z,.62,base-.18,base+.74,wood)
  cylinder(m,x,z,.64,base+.73,base+.79,P.brass)
  for(let i=0;i<15;i++){
   const a=i*2.35,s=sin(a),c=cos(a),y=base+1.18+.74*cos(i*4.53)**2
   m.quad([P.enamel,paint(0x438045,.54),paint(0x628338,.54)][i%3],
    [x,base+.76,z],[x+.36*s+.15*c,base+1.2,z+.28*c-.15*s],
    [x+.59*s,y,z+.58*c],[x+.36*s-.15*c,base+1.12,z+.28*c+.15*s])
  }
  return
 }
 m.box(x,base-.12,z,w,h-.34,d,wood)
 m.box(x,top-.47,z,w+.08,.09,d+.08,P.counter)
 m.box(x,top-.4,z,w-.12,.052,d-.11,P.white)
 m.box(x,base+.12,z,w+.06,.044,d+.06,P.brass)
 if(m.level<2)return
 for(const dir of [-1,1]){
  m.box(x,top-.021,z+d*.5*dir,w,.046,.043,P.brass)
  m.box(x+w*.5*dir,top-.021,z,.044,.046,d,P.brass)
  for(const side of [-1,1])m.box(x+w*.5*dir,top-.453,z+d*.5*side,.046,.45,.046,P.brass)
 }
 if(g){
  g.floor(x-w/2,z-d/2,x+w/2,z+d/2,top,P.fixture)
  for(const dir of [-1,1])g.wall(x-w/2,top-.39,x+w/2,top,z+d*.5*dir,P.fixture)
 }
 const n=w>d?6:3
 for(let j=0;j<n;j++)for(let k=0;k<(w>d?2:5);k++){
  const u=x+((j+.5)/n-.5)*w,v=z+((k+.5)/(w>d?2:5)-.5)*d
  const tint=[P.gold,P.vermilion,P.enamel,P.counter,P.brass][(j+k+index)%5]
  if(index%2===0){
   const y=top-.34+.115+.068*Math.abs(sin(j+k))
   m.box(u,top-.34,v,.18,y-top+.34,.137,tint)
   m.box(u,y,v,.134,.067,.101,P.brass)
   m.wall(u-.059,y-.105,u+.059,y-.03,v+.073,P.cream)
  }else {
   m.box(u,top-.34,v,.296,.06,.237,P.wood)
   m.rod([u,top-.28,v],[u,top-.172,v],.072,tint,7,.105)
  }
 }
}
function interiorWall(m,y,w,n,ids){
 const step=w/n
 for(let j=0;j<n;j++){
  if(!ids[j%ids.length])continue
  const u=(j+.5-n*.5)*step
  const a=u-step*.5+.12,b=u+step*.5-.12
  m.wall(a,y+.03,b,y+3.77,0,P.wood)
  const name=ids[j%ids.length]
  m.box(u,y+3.36,.14,step-.21,.84,.22,[P.enamel,P.wood,P.lacquer,P.steel][j%4])
  tablet(m,name,u,y+3.416,.262,min(3.4,step-.31),.704)
  m.box(u,y+3.29,.23,step-.24,.062,.16,P.white)
  m.box(a-.09,y-.3,.15,.27,4.89,.33,P.brass)
  const cx=(u+a)*.5
  const image=j%3===1?P.lattice:poster(name)
  m.wall(a+.08,y+.44,u+.26,y+3.13,.043,P.dark)
  m.wall(cx-.862,y+.48,cx+.862,y+3.09,.061,image)
  m.wall(u+.37,y+.44,b-.11,y+3.11,.056,P.lattice,[0,0,1,2])
  if(j%3===1&&m.level>0){
   m.rod([cx,y+.24,.205],[cx,y+1.22,.205],.578,P.counter,8,.578,false)
   m.rod([cx,y+1.22,.205],[cx,y+1.34,.205],.613,P.brass,8)
   m.rod([cx,y+1.34,.205],[cx,y+1.91,.205],.227,P.enamel,8,.384,false)
   m.rod([cx,y+1.91,.205],[cx,y+2.28,.205],.384,P.enamel,8,.138,false)
   m.rod([cx,y+2.28,.205],[cx,y+2.41,.205],.138,P.gold,10)
  }
  if(m.level<2)continue
  for(let i=0;i<4;i++){
   const h=y+i*.62+.67
   m.box((u+b)/2+.14,h,.26,(b-u)-.46,.068,.45,P.counter)
   for(let k=0;k<4;k++){
    m.box(u+.61+(b-u-.89)/3*k,h+.052,.28,.21,.34+.14*cos(k*j+2*i),.15,
     [P.cream,P.lacquer,P.enamel,P.brass,P.stone][(j+i+k)%5])
   }
  }
 }
}
function ceiling(m){
 m.box(0,12.4,-19.5,40,.2,35,P.inside)
 for(const dir of [-1,1]){
  const x=dir*13.8
  for(const z of [-12,-23,-32]){
   cylinder(m,x,z,.43,floorAt(z)-.06,12.6,P.cream)
   for(const y of [floorAt(z),gallery]){
    cylinder(m,x,z,.49,y,y+.42,P.wood)
    cylinder(m,x,z,.48,y+.425,y+.51,P.brass)
   }
   for(const top of [gallery-.36,12.41]){
    cylinder(m,x,z,.454,top-.84,top-.733,P.brass)
    cylinder(m,x,z,.524,top-.74,top-.32,P.wood)
    cylinder(m,x,z,.583,top-.34,top-.26,P.gold)
    m.box(x,top-.26,z,1.36,.27,1.36,P.wood)
   }
  }
 }
 for(let j=0;j<7;j++){
  const z=-4.28-j*4.89
  m.box(0,12.26,z,40,.19,.86,P.wood)
  m.box(0,12.235,z,40,.036,.17,P.white)
 }
 for(let i=-3;i<=3;i++){
  m.box(i*5.62,12.181,-19.5,.43,.218,35,P.wood)
  m.box(i*5.62,12.145,-19.5,.081,.04,35,P.brass)
 }
 if(m.level<1)return
 for(const dir of [-1,1]){
  m.box(dir*19.69,10.04,-19.5,.78,.53,35,P.wood)
  m.box(dir*19.27,10.56,-19.5,.15,.091,35,P.white)
  m.box(dir*19.54,11.9,-19.5,1.044,.49,35,P.counter)
  m.box(0,10.04,-19.5+dir*17.24,39.3,.53,.78,P.wood)
  m.box(0,10.58,-19.5+dir*16.85,38.7,.061,.16,P.strip)
 }
 for(let i=-2;i<3;i++)for(let j=0;j<6;j++){
  const x=5.62*i,z=-6.734-j*4.89
  if(Math.hypot(x,z+15)<6)continue
  m.box(x,12.03,z,.54,.12,.54,P.steel)
  m.box(x,12.02,z,.43,.042,.43,P.white)
 }
 cylinder(m,0,-15,5.66,11.95,12.37,P.wood)
 cylinder(m,0,-15,5.18,11.86,12.17,P.white)
 for(const r of [5.07,4.52,3.62,2.36])ribbon(m,0,-15,r,11.76,12,-PI,PI,P.brass,36)
 for(let i=0;i<36;i++){
  const a=PI*i/18,r=2.1+2.24*cos(i*5)**2
  const x=sin(a)*r,z=cos(a)*r-15,y=6.97+1.83*sin(2*a)+1.18*cos(i*7.3)**2
  m.rod([x,11.89,z],[x,y,z],.017,P.brass,4,.017,false)
  m.rod([x,y+.46,z],[x,y,z],.099,P.gold,5,.181,false)
  m.rod([x,y,z],[x,y-.45,z],.181,P.lamp,5,.046,false)
 }
}
function atrium(m,g,site){
 for(const [z1,z2,y1,y2] of [[-37,-2,floorAt(-37),0],[-2,0,0,0]]){
  m.quad(P.marble,[-20,y2,z2],[20,y2,z2],[20,y1,z1],[-20,y1,z1])
  for(const dir of [-1,1])for(const x of [5.17,5.32,12.8]){
   const u=x*dir
   m.quad(P.brass,[u,y2+.013,z2],[u+.076,y2+.013,z2],[u+.076,y1+.013,z1],[u,y1+.013,z1])
  }
 }
 for(const [x,z,w,d] of [[0,-33.125,40,7.75],[0,-5,40,6],[-16.625,-18.625,6.75,21.25],[16.625,-18.625,6.75,21.25]]){
  m.box(x,gallery-.36,z,w,.36,d,P.inside)
  m.floor(x-w/2,z-d/2,x+w/2,z+d/2,gallery+.011,P.marble)
  m.box(x,gallery-.25,z,w+.062,.062,d+.042,P.strip)
 }
 ceiling(m)
 railing(m,g,0,-8,26.5)
 for(const dir of [-1,1]){
  railing(m,g,13.25*dir,-18.625,21.25,PI/2)
  railing(m,g,8.8*dir,-29.25,9)
  const x=11.85*dir
  m.box(x,-.17,-2,16.3,5.4,.245,P.wood)
  const front=turn(m,dir*8.42,-1.87)
  storefront(front,g&&turn(g,dir*8.42,-1.87),0,0,9.23,-.21,5.38,dir===1?'skin':'cafe',dir===1?0x175658:0x173b34)
  const back=turn(m,x,-2.15,PI)
  back.wall(-7.96,.21,7.96,4.79,.04,P.window,[0,0,7,1])
  for(let i=-3;i<=3;i++)back.box(i*2.02,0,.12,.08,4.71,.16,P.brass)
  m.box(dir*3.64,.02,-2,.16,5.17,.43,P.brass)
  m.box(dir*3.75,1.35,-1.7,.093,1.43,.39,P.gold)
  const side=turn(m,20*dir,-19.5,PI/2*dir)
  if(dir>0){
   const {low,high}=site.lookout
   const a=19.5-high,b=19.5-low
   side.wall(-17.65,0,a,12.54,-.09,P.inside)
   side.wall(b,0,17.65,12.54,-.09,P.inside)
   side.wall(a,0,b,gallery,-.09,P.inside)
   side.wall(a,gallery+3.19,b,12.54,-.09,P.inside)
  }else side.wall(-17.65,0,17.65,12.54,-.09,P.inside)
  interiorWall(side,.72,34.8,6,dir===1?['jewelry','jade','gem','goods','gold','craft']:['skin','paris','beauty','herb','skin','paris'])
  interiorWall(side,gallery,34.8,6,dir===1?[null,'silk','art','flavor','porcelain','jade']:['porcelain','flavor','jade','craft','art','silk'])
 }
 m.box(0,4.07,-2,7.5,1.12,.32,P.steel)
 m.wall(-3.74,4.92,3.74,5.13,-1.816,P.inside)
 tablet(m,'mall',0,4.23,-1.807,5.58,.776)
 m.box(0,4.98,-2,40,.36,.78,P.brass)
 m.wall(-20,8.61,20,12.61,-2,P.mirrored,[0,0,22,3])
 m.wall(20,8.61,-20,12.58,-2.03,P.inside)
 if(g)g.wall(-20,5.51,20,8.63,-2.17,P.fixture)
 for(let i=-10;i<=10;i++)m.box(i*2,5.5,-2.13,.072,3.16,.14,P.brass)
 m.box(0,6.63,-2.28,40,.073,.12,P.brass)
 m.box(0,8.36,-2.13,40,.25,.35,P.wood)
 m.box(0,8.38,-2.324,40,.067,.1,P.strip)
 tablet(turn(m,0,-2.09,PI),'kaiyuan',0,9.33,.11,9.14,1.85)
 m.wall(-20,0,20,12.47,-37.03,P.inside)
 interiorWall(turn(m,0,-37),gallery,40,5,['jade','craft','silk','flavor','porcelain'])
 if(m.level>0)interiorWall(turn(m,0,-37),1.4,40,5,['gold','gem',null,'herb','porcelain'])
 escalators(m,g)
 site.displays.forEach((row,i)=>cabinet(m,g,row,i))
}
