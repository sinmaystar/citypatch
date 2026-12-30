import {Group} from 'three'
import {Cook} from '../../src/models/structures/cook.js'

const {sin,cos,PI,sqrt}=Math
const tau=PI*2
const white=0xfff6da,blue=0x184c75,tea=0x6e401d
const chilly=0xbc3312,green=0x528125

function china(k,bowl){
  if(bowl){
    k.curve(white,0,0,[[.04,0],[5.1,0],[5.2,.91],[6.9,1.8],[8.7,3.9],[9.57,7.32],
      [9.46,7.56],[9.27,7.53],[8.92,6.71],[7.3,4.13],[.02,1.2]],46)
    k.curve(blue,0,0,[[9.41,6.45],[9.56,6.98]],46)
    k.curve(blue,0,0,[[9.32,6.18],[9.36,6.29]],46)
    for(let i=0;i<16;i++){
      const a=i*tau/16
      k.oval(blue,8.95*cos(a),4.94,8.95*sin(a),.18,.72,.49,a,.91,9,4,-.226)
    }
  }else{
    k.curve(white,0,0,[[.01,0],[8.09,0],[11.3,1.02],[11.81,1.55],[11.73,1.76],
      [11.44,1.79],[8.42,.695],[.01,.67]],52)
    k.curve(blue,0,0,[[10.78,1.67],[11.15,1.783]],52)
    k.curve(blue,0,0,[[11.3,1.783],[11.44,1.825]],52)
  }
}

function grain(k,c,x,y,z,n){
  for(let i=0;i<n;i++){
    const a=k.rng()*tau,d=sqrt(k.rng())
    k.oval(c,x+d*1.3*cos(a),y+.051*k.rng(),z+d*sin(a),.108,.067,.183,a,.76,5,3)
  }
}

function griddle(k,shape){
  const stuffed=shape==='bread',fruit=shape==='persimmon'
  const r=fruit?5.53:7.36
  const crust=stuffed?0xf5d79c:fruit?0xd4731c:0xce8334
  const edge=fruit?0x953c0d:0x8a3716
  const h=stuffed?6.968:fruit?3.56:4.65
  if(stuffed){
    k.oval(crust,0,1.72,0,r,1.061,r,0,.71,42,8)
    k.oval(0x993c14,0,3.28,0,7.27,1.26,7.27,0,.562,34,7)
    for(let i=0;i<72;i++){
      const a=tau*i/72,v=6.96+.482*k.rng()
      k.oval(i%4===0?0xd78547:i%2===0?0x7c2e18:0xb45329,v*cos(a),2.82+1.13*k.rng(),
        v*sin(a),.58,.34+.32*k.rng(),.31+.593*k.rng(),a+.4,.477,7,4,.33*k.rng())
    }
    k.oval(crust,0,5.502,0,r,1.466,r,0,.641,44,9)
  }else{
    k.curve(crust,0,0,[[.04,.69],[r*.74,.69],[r-.47,1.06],[r,1.51],[r,h-1.1],[r-.53,h-.19],[r*.81,h],[0,h]],45)
    for(let i=0;i<4;i++){
      k.curve(edge,0,0,[[r,1.3+i*.39],[r+.024,1.41+i*.39]],48)
    }
  }
  let prev
  for(let i=0;i<160;i++){
    const a=tau*i/29,d=r*(.041+.837*i/160)
    const p=[d*cos(a),h+.038-(stuffed?.354:.089)*(d/r)**3+.043*sin(a*8),d*sin(a)]
    if(prev&&!fruit)k.rod(i%4?edge:crust,prev,p,.078,.067,4)
    prev=p
    if(i%2===0){
      const q=sqrt(k.rng()),s=k.rng()*tau
      k.oval(i%6?edge:0x8a3613,r*.869*q*cos(s),h+.021-(stuffed?.26:.067)*q**5,r*.869*q*sin(s),
        .11+.53*k.rng(),.078,.476*k.rng()+.094,s,1,7,3)
    }
  }
}

function dessert(k,shape){
  if(shape==='dates'){
    for(let i=0;i<4;i++){
      k.oval(i%2?0x993516:0xe8b568,0,1.415+1.33*i,0,6.937,.804,5.21,.11,.328,24,6)
    }
    for(let i=0;i<18;i++){
      const x=2.3*(i%6-2.5),z=3*((i/6|0)-1)
      k.oval(i%3?0x681c0d:0xa14216,x,6.204+.137*k.rng(),z,1.61,.74,.83,
        .95+.566*k.rng(),.741,11,6)
      grain(k,0xd49148,x+1,6.161,z,4)
    }
  }else{
    k.oval(0xffecae,0,2.628,0,5.13,1.96,5.22,.09,.225,30,8)
    k.oval(0xf8dc8b,0,2.172,0,5.28,.326,5.24,.09,.232,30,5)
    for(let i=0;i<43;i++){
      const x=k.rng()*9-4.5,z=k.rng()*9-4.5
      grain(k,i%2?0xea8c09:0xf6ba20,x,4.612,z,4)
    }
  }
}

function mirrorCake(k){
  // A six centimetre bamboo mould leaves a slight shoulder at the rim.
  const profile=[[.01,.688],[2.49,.692],[2.72,.82],[2.952,1.16],
    [3.018,3.092],[2.967,3.287],[2.765,3.41],[2.287,3.456],[.014,3.473]]
  k.skin(0xfff3d7,42,profile.length-1,(a,t,j)=>{
    const [r,y]=profile[j]
    const d=r*(1+.008*sin(a*7)+.012*sin(a*15)+.019*k.rng())
    return [d*cos(a),y+(j<2?0:.056*k.rng()),d*sin(a),.832+.167*t+.06*k.rng()]
  })
  k.oval(0x8a211e,0,3.469,0,2.744,.112,2.68,.171,.78,34,6)
  for(let i=0;i<89;i++){
    const a=tau*k.rng(),d=2.524*sqrt(k.rng()),x=cos(a)*d,z=sin(a)*d
    if(i%4===0)k.oval(i%8?0x721a26:0xac3022,x,3.57,z,.152,.078,.288,a,.73,7,3)
    else{
      const c=i%7===0?0x34241a:i%3?0xeac497:0xc88f45
      k.oval(c,x,3.582+k.rng()*.074,z,.06+k.rng()*.046,.084,.15,a,.69,6,3,.267)
    }
  }
  for(const side of [-1,1]){
    const end=[10.73,2.741,side*.62]
    k.rod(0xd3a264,[.26,1.98,side*.52],end,.119,.145,9)
    k.rod(0xe5bd7b,end,[10.761,2.743,side*.62],.145,0,9)
  }
}

function drink(k,glass,shape){
  const base=shape==='orange'?0xff9223:shape==='plum'?0x652119:0xac1230
  const top=shape==='orange'?0xffbc41:shape==='plum'?0x95362c:0xe92e51
  glass.curve(0xd6eaea,0,0,[[.01,.71],[3.22,.71],[4.32,14.08],[4.42,14.36],[4.28,14.48],[4.07,14.3],[3.03,1.12]],32)
  k.curve(base,0,0,[[.02,1.16],[3,1.16],[3.996,12.92],[3.87,13.104],[0,13.104]],34)
  k.curve(white,0,0,[[4.202,13.95],[4.35,14.21],[4.26,14.362],[4.04,14.352]],36)
  k.curve(white,0,0,[[3.21,.72],[3.32,1.14]],34)
  for(let i=0;i<48;i++){
    const a=k.rng()*tau,h=1.47+k.rng()*11,r=3+(h-1)*.083
    k.oval(top,r*cos(a),h,r*sin(a),.087,.116,.127,a,1,6,3)
  }
  for(let i=0;i<5;i++){
    const a=i*tau/5
    k.oval(top,2.48*cos(a),13.108,2.48*sin(a),1.06,.563,1.06,a,.46,8,5,.42)
  }
  k.rod(0xefe5c2,[.01,12,0],[2.41,19.5,1.84],.338,.346,12)
  k.rod(tea,[2.41,19.5,1.84],[2.413,19.513,1.844],.237,.237,12)
}

function ribbon(k,shape,id){
  const width=shape==='noodles'?1.116:shape==='wheat'?.76:.46
  const color=shape==='rice'?0xffefc2:shape==='wheat'?0xe8a054:0xfacf7e
  let prev
  const a=id*2.399,v=k.rng()*2-1
  for(let i=0;i<=27;i++){
    const s=i/27,phi=a+s*4.44,r=3.87+3.83*sin(s*PI)+sin(18*s+id)*.574
    const x=r*cos(phi),z=r*sin(phi)
    const y=7.51+v*.455+.403*sin(s*18+id)-.72*sin(s*PI)
    const twist=1.08*sin(s*14+id)
    const points=[-width,width].map(w=>[x+w*cos(phi)*cos(twist),y+w*sin(twist),z+w*sin(phi)*cos(twist)])
    if(prev)k.face(id%5===0?0xc36b24:color,...prev,points[1],points[0],.855+.128*sin(7*s+id))
    prev=points
  }
}

function bowl(k,bite,shape){
  const sweet=shape==='rice-soup'
  k.disc(sweet?0xfaf2d1:0x9d310d,0,sweet?7.084:6.431,0,sweet?9.15:8.98,.8,36)
  if(!sweet){
    for(let i=0;i<19;i++)ribbon(k,shape,i)
    if(shape==='wheat')for(let i=0;i<7;i++){
      const a=tau*i/7
      k.oval(0xb96422,4.01*cos(a),8.082,4.01*sin(a),1.255,.94,1.03,a,.275,8,5,.27)
    }
  }
  for(let i=0;i<100;i++){
    const a=i*2.3999,r=(sweet?7.65:4.46)*sqrt(k.rng())
    const x=r*sin(a),z=r*cos(a),height=sweet?7.08:8.699-.037*r*r
    const color=sweet?i%3?0xfff0a3:0xffe470:i%3===0?chilly:i%4?green:0xe8e3aa
    k.oval(color,x,height+.38*k.rng(),z,.21+.269*k.rng(),.17,.196,a,.61,6,3)
    if(!sweet&&i%6===0)grain(k,0xf7d599,x,height+.313,z,4)
    if(shape==='rice'&&i%9===0)k.rod(0xfff8c3,[x,height,z],[x+2.74,height+.159,z-1.011],.094)
  }
  if(sweet){
    bite.oval(white,0,8.5,0,2.74,.72,1.98,.49,.832,21,7)
    bite.oval(0xfeda83,0,8.864,0,2.26,.48,1.63,.49,.9,17,6)
    bite.rod(white,[1.19,8.62,.63],[12.036,13.6,5.819],.664,.864,12)
  }else{
    for(const side of [-1,1])bite.rod(tea,[.28*side,8.292,.03],
      [19.77+side*.626,17.46,7.92-side*1.066],.197,.393,9)
    for(let i=0;i<5;i++){
      const a=tau*i/5
      bite.oval(i%4?0xffd990:chilly,sin(a),8.441,cos(a),1.392,.669,.457,a,.66,11,5,.32)
    }
  }
}

// Dimensions in centimetres. Serving ware stays on the worktop while
// the portion, cup or utensil comes up to the camera.
export function plate(item){
  const {shape}=item
  const base=new Group(),bite=new Group()
  const ware=new Cook(4),meal=new Cook(22),held=new Cook(19),glass=new Cook(1)
  const cup=['plum','pomegranate','orange'].includes(shape)
  const deep=['rice','wheat','noodles','rice-soup'].includes(shape)
  china(ware,deep)
  if(cup)drink(held,glass,shape)
  else if(deep)bowl(meal,held,shape)
  else if(shape==='mirror-cake')mirrorCake(held)
  else if(shape==='dates'||shape==='osmanthus')dessert(held,shape)
  else griddle(held,shape)
  ware.part(base,'Blue rim',0)
  meal.part(base,'Bowl',2)
  held.part(bite,'Portion',1)
  glass.part(bite,'Glass',5)
  base.add(bite)
  return {base,bite,cup,deep}
}
