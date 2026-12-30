import {P} from './finishes.js'
import {roof} from './roofs.js'

const {PI,cos,sin}=Math

function voussoirs(f,x,width,clear,top,z,coat){
  const r=width*.5
  const n=f.level<1?8:16
  const centre=clear-r
  const edge=(i,v,delta=0)=>[x+(r+delta)*cos(i*PI/n),centre+(r+delta)*sin(i*PI/n),v]
  for(let i=0;i<n;i++){
    f.quad(P.sill,edge(i,z),edge(i+1,z),edge(i+1,-z),edge(i,-z))
    for(const k of [-1,1]){
      const v=z*k,a=edge(i,v),b=edge(i+1,v)
      f.quad(coat,a,b,[b[0],top,v],[a[0],top,v])
      if(f.level>0){
        const s=v+k*.028
        f.quad(i%3===2?P.stone:P.cream,edge(i,s),edge(i+.984,s),edge(i+.984,s,.136),edge(i,s,.136))
      }
    }
  }
  for(const k of [-1,1]){
    f.box(x+k*(r+.052),0,0,.106,centre,z*2+.052,P.cream)
    f.box(x+k*(r+.083),centre-.121,0,.211,.132,z*2+.163,P.stone)
  }
}

function pier(f,x,h,w){
  f.box(x,0,0,w,h,w,P.stone)
  if(f.level<0)return
  f.box(x,0,0,w+.176,.138,w+.176,P.cream)
  f.box(x,.138,0,w+.103,.35,w+.103,P.stone)
  for(const k of [-1,1])f.wall(x-w*.45,.212,x+w*.45,.474,k*(w*.5+.056),P.carving)
  f.box(x,.489,0,w+.176,.088,w+.176,P.cream)
  f.box(x,h-.41,0,w+.1,.128,w+.179,P.stone)
  f.box(x,h-.31,0,w+.218,.24,w+.224,P.cream)
  f.box(x,h-.11,0,w+.14,.14,w+.17,P.stone)
}

export function arch(f){
  voussoirs(f,0,2.65,2.58,3.26,.18,P.stone)
  for(const k of [-1,1])pier(f,k*1.48,3.32,.31)
  f.box(0,3.159,0,3.41,.151,.613,P.cream)
  f.box(0,3.303,0,3.51,.241,.742,P.stone)
}

export function gate(batch,site){
  const f=batch.facade(site)
  for(const k of [-1,1]){
    pier(f,k*1.34,3.82,.44)
    pier(f,k*3.25,2.94,.442)
    const x=k*2.295
    voussoirs(f,x,1.47,2.52,2.814,.211,P.stone)
    f.box(x,2.642,0,1.81,.223,.59,P.cream)
    for(const side of [-1,1])f.wall(x-.74,2.67,x+.74,2.844,side*.301,P.carving)
    const {c,s}=f.frame
    if(f.level>0)for(const t of [-1,1]){
      for(let j=-2;j<=2;j++)f.box(x+j*.286,2.79,t*.378,.126,.14,.25,P.cream)
    }
    roof(batch,{...site,x:site.x+x*c,z:site.z+x*s},2.74,1.86,2.997,.506,'ash')
  }
  voussoirs(f,0,2.24,3.18,3.829,.219,P.stone)
  f.box(0,3.394,0,2.89,.252,.64,P.cream)
  f.box(0,3.633,0,3.34,.25,.813,P.stone)
  if(f.level>=1)for(const k of [-1,1]){
    // Pale central stone. No lettering is legible on the north face.
    f.box(0,3.344,.381*k,1.58,.175,.031,P.cream)
    for(const t of [-1,1]){
      const u=t*.961
      f.wall(u-.164,3.32,u+.164,3.54,k*.378,P.carving)
      f.box(t*.817,3.316,.397*k,.035,.227,.059,P.chalk)
      f.box(t*1.364,3.541,.324*k,.314,.096,.26,P.cream)
    }
    for(let j=-5;j<=5;j++){
      const x=j*.291
      f.box(x,3.608,.445*k,.128,.177,.258,P.cream)
      if(f.level===2){
        f.box(x,3.62,.598*k,.139,.071,.144,P.stone)
        f.box(x,3.683,.677*k,.192,.114,.204,P.cream)
        f.box(x,3.748,.873*k,.094,.083,.376,P.larch)
      }
    }
  }
  roof(batch,site,3.9,2.286,4.018,.691,'ash')
}

export function lion(f,site){
  const sign=site.side
  f.box(0,0,0,.767,.119,.926,P.cream)
  f.box(0,.119,0,.674,.372,.82,P.stone)
  f.box(0,.491,0,.751,.098,.913,P.cream)
  f.wall(-.281,.154,.281,.447,-.417,P.carving)
  if(f.level<1){
    f.rod([0,.58,.146],[0,1.468,-.109],.317,P.cream,6,.214)
    return
  }
  if(f.level===2){
    for(const k of [-1,1]){
      const x=k*.341
      f.quad(P.carving,[x,.157,-.348],[x,.157,.348],[x,.451,.348],[x,.451,-.348])
    }
    f.box(0,.124,0,.709,.028,.856,P.sill)
    f.box(0,.46,0,.717,.036,.868,P.stone)
  }
  guardian(f,sign)
}

export function guardian(f,sign,u=0,h=0,scale=1,dir=1){
  const point=(x,y,z)=>[u+scale*x,h+scale*y,dir*scale*z]
  const n=scale<1?5:8,close=f.level===2&&scale===1
  function mass(x,y,z,r,h,p=P.cream){
    if(close){
      let base=point(x,y-h,z),radius=0
      for(let j=1;j<=5;j++){
        const angle=j*PI/5,next=point(x,y-h*cos(angle),z),width=r*sin(angle)
        f.rod(base,next,radius,p,n,width,false)
        base=next
        radius=width
      }
      return
    }
    f.rod(point(x,y-h,z),point(x,y,z),r*.53*scale,p,n,r*scale,false)
    f.rod(point(x,y,z),point(x,y+h,z),r*scale,p,n,r*.228*scale)
  }
  mass(0,.867,.148,.298,.312)
  mass(0,1.046,.059,.214,.285,P.stone)
  mass(0,1.31,-.096,.257,.232)
  mass(0,1.231,-.292,.156,.066,P.stone)
  mass(0,1.306,-.261,.111,.076)
  mass(0,1.277,-.348,.075,.045,P.sill)
  for(const k of [-1,1]){
    f.rod(point(k*.153,.719,-.156),point(k*.176,1.141,-.056),.078*scale,P.cream,n,.101*scale)
    mass(k*.163,.708,-.168,.117,.117)
    mass(k*.25,.676,.16,.102,.087,P.stone)
    mass(k*.196,1.46,-.134,.087,.083)
    mass(k*.237,1.355,-.053,.075,.086,P.stone)
    mass(k*.194,1.239,.021,.122,.126)
    mass(k*.102,1.355,-.31,.033,.032,P.sill)
    mass(k*.106,1.404,-.284,.079,.034)
  }
  if(close){
    for(const k of [-1,1]){
      for(let i=-1;i<=1;i++)mass(k*.161+i*.061,.652,-.253,.041,.061)
      mass(k*.076,1.285,-.371,.064,.043)
      mass(k*.102,1.355,-.338,.018,.021,P.dark)
      mass(k*.062,1.201,-.362,.063,.038)
      mass(k*.147,1.255,-.275,.067,.056)
      f.rod(point(k*.099,1.25,-.368),point(k*.086,1.215,-.374),.017,P.cream,6,.012)
      for(let j=0;j<5;j++){
        const a=(j+.4)*PI/5
        mass(k*.183,1.362+.139*cos(a),.028+.089*sin(a),.071,.073,P.stone)
      }
      for(let j=0;j<5;j++){
        const a=(j+.41)*PI/10
        mass(k*.216*sin(a),1.008+.126*(1-cos(a)),.041-.224*cos(a),.043,.041,P.stone)
      }
    }
    mass(0,.957,-.194,.066,.09)
    mass(0,1.274,-.414,.047,.031,P.sill)
  }
  mass(sign*.166,.707,-.282,.107,.117,P.stone)
  if(f.level===2)for(let i=0;i<9;i++){
    const a=i*PI/8
    mass(.259*cos(a),1.29+.235*sin(a),-.139,.072,.067,P.stone)
  }
}

export function bastion(f,site){
  const {points}=site
  for(let i=0;i<points.length;i++){
    const [a,b]=points[i],[x,z]=points[(i+1)%points.length]
    const d=Math.hypot(a-x,b-z)
    f.quad(P.paving,[a,0,b],[x,0,z],[0,0,0],[0,0,0],[a,b,x,z,0,0,0,0])
    f.quad(P.stone,[a,0,b],[x,0,z],[x,-.317,z],[a,-.317,b])
    f.quad(P.wall,[a,-.31,b],[x,-.31,z],[x*.86,-.31,z*.73],[a*.86,-.31,b*.73])
    f.quad(P.wall,[a*.86,-.31,b*.73],[x*.86,-.31,z*.73],[x*.86,-22,z*.73],[a*.86,-22,b*.73],
      [0,0,d,0,d,21.69,0,21.69],[.89,.91,.44,.48])
  }
}

// The frame on the outside of the bastion is separated from the
// visitor path by a marble railing. Its lower landing is obscured.
export function trestle(f){
  f.box(0,-21,.13,2.31,12.48,1.88,P.wall)
  for(const k of [-1,1])for(const j of [-1,1]){
    f.box(k*1.011,-8.71,j*.511,.111,8.44,.111,P.rust)
  }
  for(let i=0;i<4;i++){
    const h=-.34-2.062*i,k=i%2?-1:1
    f.box(0,h-.138,.598,2.147,.142,2.39,P.oxblood)
    f.beam(-k,h-1.966,k,h-.17,0,.15,.94,P.rust)
    if(f.level===0)continue
    f.beam(-k,h-1.182,k,h+.474,-.51,.071,.082,P.sill)
    for(let j=0;j<9;j++)f.box(k*(j/4-1),h-1.89+j*.222,0,.26,.057,.93,P.sill)
  }
}
