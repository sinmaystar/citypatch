import {face,position} from '../heritage/layout.js'
import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {plaque,columnText,layers} from './prints.js'

const {PI,abs,cos,sin, min}=Math
export const sides=[-1,1]

export function inset(site,u,v,turn=0){
  const [x,z]=position(face(site,0),u,v)
  return {x,z,y:site.y,angle:site.angle+turn}
}

export function band(g,x,z,bottom,rings,p,n=8){
  let y=bottom,r=rings[0]
  for(let i=1;i<rings.length;i+=2){
    const h=rings[i],next=rings[i+1]
    g.rod([x,y,z],[x,y+h,z],r,p,n,next,false)
    y+=h;r=next
  }
}

export function lantern(g,x,y,z,r=.29,shade=M.lantern){
  const n=g.level===2?10:6
  g.rod([x,y-1.11*r,z],[x,y+1.76*r,z],r*.081,M.bronze,4,r*.081,false)
  band(g,x,z,y-.91*r,[r*.46,r*.26,r*.86,r*.38,r,r*.68,r,r*.34,r*.81,r*.2,r*.49],shade,n)
  for(const a of sides)g.box(x,y+a*r*.96-.044,z,r*.97,.09,r*.97,M.latch)
  if(g.level===2)g.rod([x,y-1.08*r,z],[x,y-1.86*r,z],r*.069,M.vermilion,5,r*.17,false)
}

function ridge(g,a,b,thickness,p){
  g.rod(a,b,thickness,p,g.level>=1?6:4,thickness,false)
}

function finial(g,x,y,scale){
  const point=(u,v)=>[x+scale*u,y+scale*v,0]
  g.rod(point(-.26,0),point(.01,.76),.28*scale,M.cap,6,.197*scale,false)
  g.rod(point(.01,.76),point(-.22,1.11),.2*scale,M.cap,6,.044*scale,false)
  g.rod(point(-.13,.32),point(-.55,.19),.13*scale,M.cap,5,.079*scale,false)
  g.rod(point(-.15,.53),point(-.4,.55),.091*scale,M.stone,5,.061*scale,false)
}

// Sweep each tile course around the hips. The eaves kick up only near the
// corners, the ridge pitch steepens towards the centre of the building.
export function roof(batch,s,w,d,y,rise,kick=.42,hip=d){
  const detail=batch.level===2
  const m=detail?4:batch.level>=0?2:1,n=detail?10:4
  const h=min(hip,w,d),peak=y+rise
  for(let i=0;i<4;i++){
    const g=batch.facade(s,i)
    const span=i%2?d:w,edge=i%2?w:d
    const at=(x,t,lift=0)=>[x*(span-t*h),
      y+rise*t*(.38+.62*t)+kick*x**8*(1-t)**2+lift,edge-t*h]
    for(let j=0;j<n;j++){
      const a=j*2/n-1,b=(j+1)*2/n-1
      for(let k=0;k<m;k++){
        const t=k/m,u=(k+1)/m
        const A=at(a,t),B=at(b,t),C=at(b,u),D=at(a,u)
        const v=t*h*.46,r=u*h*.46
        g.quad(M.roof,A,B,C,D,[A[0]*.63,v,B[0]*.63,v,C[0]*.63,r,D[0]*.63,r],[.91,.91,.82,.82])
        if(k===0&&batch.level>=0){
          g.quad(M.brown,at(a,t,-.22),at(b,t,-.22),at(b,u,-.22),at(a,u,-.22),[0,0,1,1],[.79,.79,.39,.39])
        }
      }
      if(batch.level>=0)g.quad(M.drip,at(a,0,-.23),at(b,0,-.23),at(b,0),at(a,0),[a*span*1.23,0,b*span*1.23,1])
      if(detail)ridge(g,at(a,0,-.23),at(b,0,-.23),.047,M.deep)
    }
    if(h<d&&i%2){
      g.wall(-d+h,y-.16,d-h,peak,w-h+.01,M.brick,[0,0,2,1])
    }
    if(batch.level>=0)for(let j=0;j<m;j++){
      const t=j/m,v=(j+1)/m
      ridge(g,at(1,t,.065),at(1,v,.065),detail?.127:.093,M.cap)
      if(detail){
        ridge(g,at(1,t,.17),at(1,v,.17),.048,M.stone)
        if(j===0&&kick>.3){
          const [x,b,z]=at(1,.054,.115)
          for(let k=0;k<3;k++){
            const u=x-.24*k,v=z-.24*k,h=b+k*.035
            g.rod([u,h,v],[u+.071,h+.19,v+.071],.078,M.cap,5,.058,false)
            g.rod([u,h+.145,v],[u+.14,h+.21,v+.14],.073,M.cap,4,.037,false)
          }
          g.rod([span-.15,y+kick-.17,edge-.15],[span-.15,y+kick-.61,edge-.15],.014,M.bronze,4,.014,false)
          g.rod([span-.15,y+kick-.59,edge-.15],[span-.15,y+kick-.79,edge-.15],.046,M.bronze,6,.109,false)
        }
      }
    }
  }
  if(w-h>.02){
    const g=batch.facade(s)
    g.box(0,peak-.13,0,2*(w-h)+.24,.33,.24,M.cap)
    if(batch.level>=0)g.box(0,peak+.19,0,2*(w-h)+.44,.076,.32,M.stone)
    if(detail)for(let i=0;i<2;i++)finial(batch.facade(s,2*i),w-h,peak+.18,min(1, .39+d*.103))
  }
  if(h<d)batch.facade(s).floor(h-w,h-d,w-h,d-h,peak,M.roof)
}

export function dougong(g,x,y,z,scale=1,rich=false){
  const block=(a,b,c,w,h,d,p)=>g.box(x+a*scale,y+b*scale,z+c*scale,w*scale,h*scale,d*scale,p)
  const shade=rich?M.jade:M.beam
  block(0,0,0,.41,.132,.44,shade)
  block(0,.125,.041,.71,.103,.19,rich?M.cedar:M.deep)
  block(0,.22,.18,.21,.123,.71,shade)
  if(g.level===2)for(const a of sides){
    block(a*.27,.224,.058,.154,.152,.206,shade)
    if(rich)block(a*.27,.365,.163,.17,.124,.76,M.polychrome)
    g.beam(x+a*.081*scale,y+.16*scale,x+a*.57*scale,y+.51*scale,z+.28*scale,.132*scale,.147*scale,shade)
  }
  block(0,.48,.4,1.164,.139,.22,rich?M.polychrome:M.wood)
}

export function baluster(g,x,z,h,r=.16,p=M.cedar){
  if(g.level<=0){
    g.box(x,0,z,2*r,h,2*r,p)
    return
  }
  g.box(x,-.04,z,r*2.67,.213,r*2.67,M.stone)
  band(g,x,z,.14,[r*1.44,.091,r*1.39,.109,r],M.pale,8)
  g.rod([x,.31,z],[x,h,z],r,p,g.level===2?10:6,r*.926,false)
  if(g.level===2){
    for(const a of [.38,h-.241]){
      g.rod([x,a,z],[x,a+.066,z],r*1.09,M.bronze,8,r*1.09,false)
    }
  }
}

// Three stone portals between the two yards. Studded tiles sit above
// the lintels. The freestanding side braces rest on scroll feet.
function wenmiao(batch,s){
  for(const [x,w,h] of s.portals){
    const g=batch.facade(inset(s,x,0))
    for(const a of sides){
      g.box(w*a,-.083,0,.449,h+1.053,.572,M.limestone)
      g.box(w*a,-.083,0,.517,.199,.734,M.stone)
      if(g.level<1)continue
      g.rod([(w-.318)*a,0,0],[(w-.318)*a,h,0],.118,M.vermilion,8,.115,false)
      for(const b of sides){
        const angle=b>0?0:PI
        const p=batch.facade(inset(s,x+a*w,b*.354,angle))
        p.box(0,.027,.369,.241,.314,.9,M.stone)
        p.rod([0,.174,.79],[0,1.41,.053],.131,M.stone,7,.116,false)
        p.rod([-.129,.416,.571],[.129,.416,.571],.296,M.pale,8,.296)
        p.rod([0,h+1.074,0],[0,h+1.296,0],.112,M.stone,7,.177,false)
      }
      g.box(w*a,h+.99,0,.338,.116,.343,M.pale)
      band(g,w*a,0,h+1.09,[.064,.103,.161,.116,.12,.073,.174,.153,.128,.087,.027],M.stone,7)
    }
    g.box(0,h,0,w*2,.76,.353,M.limestone)
    g.box(0,h+.754,0,w*2+.525,.264,.837,M.stone)
    if(g.level>=0){
      for(const i of [0,2]){
        const f=batch.facade(inset(s,x,0),i)
        f.wall(-w-.288,h+.779,w+.288,h+1.008,.426,M.drip,[0,0,4,1])
        if(!x)plaque(f,i?'star':'wenmiao',0,h+.018,.188,2*w-.523,.714,.61)
        else f.wall(.268-w,h+.046,w-.268,h+.721,.191,M.relief,[0,0,3,1])
        f.wall(-.382,h+1.03,.382,h+1.813,.147,M.relief)
      }
      g.box(0,h+1.026,0,.768,.788,.275,M.stone)
      g.rod([0,h+1.67,0],[0,h+2.137,0],.381,M.stone,6,.012,false)
    }
  }
  for(const a of sides){
    const g=batch.facade(inset(s,a*5.78,0))
    const w=3.91
    g.box(0,-.121,0,w*2,3.565,.439,M.dark)
    g.box(0,3.437,0,w*2,.146,.642,M.stone)
    if(g.level<0)continue
    for(const i of [0,2]){
      const f=batch.facade(inset(s,a*5.78,0),i)
      f.wall(-w,-.076,w,3.454,.231,M.dark,[0,0,3.1,1.43])
      f.wall(-w+.31,.619,w-.31,3.179,.238,paint(0x94433d,.47,layers.brick,.042),[-.5,.61,1.582,-1.477,2.45,-.61,.371,1.489])
      f.wall(-w,3.332,w,3.521,.331,M.drip,[0,0,w*1.339,1])
      f.box(0,.58,.259,w*2-.482,.087,.138,M.slab)
      f.box(0,3.175,.259,w*2-.482,.087,.138,M.slab)
    }
  }
}

function stoneArch(batch,s){
  const g=batch.facade(s)
  const y=s.clearance
  for(const x of s.posts){
    const h=y+(abs(x)<4?1.76:1.16)
    g.box(x,-.17,0,.41,h+.17,.41,M.pale)
    g.box(x,-.24,0,.72,.98,1.01,M.stone)
    g.box(x,h-.1,0,.61,.15,.61,M.pale)
    if(batch.level>=1){
      g.rod([x,h,0],[x,h+.49,0],.23,M.pale,6,.041,false)
      for(const a of sides)g.rod([x,.32,a*.6],[x,1.48,a*.104],.153,M.stone,6,.135,false)
    }
  }
  const [l,a,b,r]=s.posts
  for(const [u,v] of [[l,a],[a,b],[b,r]]){
    const width=v-u,x=(u+v)*.5,top=y+(u===a?.31:.03)
    g.box(x,top,0,width+.65,.24,.32,M.pale)
    g.box(x,top+.24,0,width,.44,.21,M.stone)
    g.box(x,top+.68,0,width+.65,.18,.43,M.pale)
    if(batch.level>0){
      for(const sign of sides){
        g.beam(x+sign*(width/2-.62),top,x+sign*width/2,top-.57,0,.175,.22,M.stone)
      }
    }
  }
  for(const i of [0,2]){
    const g=batch.facade(s,i)
    g.box(0,y+.19,.262,2.9,1.06,.16,M.wood)
    plaque(g,s.gate,0,y+.244,.351,2.78,.949)
  }
}
function craftArch(batch,s){
  const g=batch.facade(s)
  const q=s.clearance
  const gold=M.latch
  const blue=paint(0x255385,.967,layers.mottle,.24)
  const colors=paint(0xbccaff,1.12,layers.beam,.38)
  for(const x of s.posts){
    g.box(x,-.211,0,1.018,1.151,1.228,M.stone)
    g.box(x,.882,0,1.062,.103,1.269,M.pale)
    g.box(x,.981,0,.918,.387,1.011,M.stone)
    g.box(x,1.368,0,.81,.109,.908,M.pale)
    g.rod([x,1.401,0],[x,7.181,0],.338,M.beam,12,.294,false)
    if(batch.level>=0){
      for(const y of [1.527,4.112,4.828,5.991])band(g,x,0,y,[.364,.074,.364],gold)
      for(const a of sides)g.rod([x,.317,a*.856],[x,1.277,a*.342],.221,M.stone,8,.144,false)
    }
  }
  for(const a of sides){
    const wing=inset(s,a*3.814,0)
    roof(batch,wing,1.687,1.315,7.106,.677,.459)
    g.box(a*3.764,5.031,0,1.953,1.967,.671,blue)
    g.box(a*3.764,6.597,0,2.31,.277,1.189,M.deep)
    g.box(a*2.327,5.022,0,.718,3.287,.64,M.cedar)
  }
  g.box(0,q,0,8.741,1.283,.969,blue)
  g.box(0,q+1.174,0,5.639,3.373,.98,M.deep)
  g.box(0,8.261,0,5.93,.391,1.389,M.wood)
  roof(batch,s,3.425,1.376,8.882,.921,.531)
  for(const i of [0,2]){
    const f=batch.facade(s,i)
    const strip=(w,y,h,z,n,p)=>{
      f.wall(-w,y,w,y+h,z,p,[0,0,n,1])
      f.box(0,y-.047,z,w*2+.142,.064,.072,gold)
    }
    strip(4.413,q+.067,.648,.538,5,colors)
    strip(4.472,q+.747,.479,.563,7,M.polychrome)
    strip(2.871,5.389,.583,.612,3,colors)
    strip(2.913,7.959,.548,.57,4,M.polychrome)
    for(const a of sides){
      const x=a*3.58
      f.wall(x-.276,.277,x+.276,.801,.632,M.relief)
      f.box(x,1.469,.362,.513,2.714,.11,M.deep)
      columnText(f,a>0?0:1,x,1.517,.43,.462,2.618,1.841)
      f.box(a*2.481,5.161,.639,.427,2.989,.231,M.beam)
      f.wall(a*.196+2.469*a,5.599,2.275*a,7.991,.775,colors,[0,0,1,3])
      f.wall(a*2.768,5.428,a*4.694,6.453,.367,M.polychrome,[0,0,2,2])
      if(batch.level>0){
        for(let j=0;j<3;j++)dougong(f,a*(2.974+j*.827),6.421,.66,.844,true)
        for(let j=0;j<4;j++)dougong(f,a*(.423+j*.713),8.189,.693,.862,true)
        for(let j=0;j<4;j++)f.box(a*(1.781+j*.164),5.651,.736,.073,2.288,.093,gold)
        f.beam(x,q-.096,a*4.223,q+.496,.178,.137,.155,M.cedar)
      }
    }
    f.box(0,5.786,.868,3.534,2.346,.251,M.wood)
    f.box(0,5.847,1.041,3.416,2.197,.159,gold)
    plaque(f,'academyStreet',0,5.962,1.14,3.217,1.982,2.23)
    if(batch.level>0)for(const a of sides){
      f.box(a*1.666,5.807,1.097,.092,2.282,.083,M.cedar)
      f.box(0,6.886+1.109*a,1.101,3.511,.082,.096,M.cedar)
    }
  }
}

export function arch(batch,s){
  if(s.gate==='star')return wenmiao(batch,s)
  if(s.gate==='defu')return stoneArch(batch,s)
  if(s.gate==='academyStreet')return craftArch(batch,s)
  const y=s.clearance
  const g=batch.facade(s),span=s.w,mid=s.posts[2]
  for(const x of s.posts){
    const outer=abs(x)>4.1
    const h=y+(outer?1.23:2.94)
    baluster(g,x,0,h,outer?.206:.269,M.stone)
    g.box(x,-.16,0,outer?.59:.78,.91,1.06,M.stone)
    if(batch.level>0)for(const sign of sides){
      g.rod([x,.34,sign*.8],[x,1.54,sign*.27],.165,M.stone,6,.112,false)
    }
  }
  const rim=y+1.74
  roof(batch,s,span+.84,1.24,rim,.75,.54)
  roof(batch,s,3.16,1.66,rim+1.71,1.1,.62)
  g.box(0,y,0,span*2+.89,.27,.53,M.stone)
  g.box(0,y+.265,0,span*2+.27,1.16,.38,M.pale)
  g.box(0,rim-.11,0,5.55,1.71,1.12,M.stone)
  g.box(0,rim+1.6,0,6.01,.15,1.43,M.polychrome)
  for(const i of [0,2]){
    const f=batch.facade(s,i)
    f.wall(-span,y+.08,span,y+.42,.316,M.polychrome,[0,0,9,1])
    f.wall(-span,y+.41,span,y+.9,.252,M.polychrome,[0,0,5,1])
    f.wall(-2.81,rim+.29,2.81,rim+1.28,.58,M.polychrome,[0,0,4,1])
    if(batch.level>0){
      for(let j=-5;j<=5;j++)dougong(f,j*span/5,y+.926,.33,.9,true)
      for(let j=-2;j<=2;j++)dougong(f,j*1.15,rim+.99,.69,.88,true)
      for(const side of sides){
        f.beam(side*(mid-1.04),y-.02,side*mid,y-1.27,.06,.208,.28,M.jade)
        f.beam(side*(mid-.68),y,side*mid,y-.77,.118,.168,.14,M.polychrome)

      }
    }
    const z=1.28
    f.box(0,y+1.017,z,3.39,1.78,.17,M.latch)
    plaque(f,s.gate,0,y+1.087,z+.1,3.28,1.627,2.17)
  }
}

export function pagoda(batch,s){
  const g=batch.facade(s)
  const patina=paint(0xe3dbc7,.56,layers.brick,.072)
  const n=6
  const levels=[0,5.41,8.39,11.08,13.57,15.88,18.01,20.02]
  const radius=[2.91,2.59,2.31,2.01,1.74,1.51,1.29,1.07]
  for(let j=0;j<7;j++){
    const y=levels[j],h=levels[j+1]-y,a=radius[j],b=radius[j+1]
    for(let k=0;k<n;k++){
      const angle=2*PI*k/n
      const front=batch.facade({...s,angle})
      const d=a*cos(PI/6),e=b*cos(PI/6)
      front.quad(patina,[-a/2,y,d],[a/2,y,d],[b/2,y+h,e],[-b/2,y+h,e],[0,0,a/1.73,h/2.15])
      if(batch.level>=0){
        const w=.29*b,base=y+h*.24,top=y+h*.7
        const v=t=>d+(e-d)*(t-y)/h+.012
        const p=(x,t,b=.009)=>[x,t,v(t)+b]
        front.quad(M.dark,p(-w,base,0),p(w,base,0),p(w,top,0),p(-w,top,0))
        if(batch.level===2){
          front.quad(M.relief,p(-w*.7,base+.13),p(w*.7,base+.13),p(w*.7,top-.06),p(-w*.7,top-.06))
          front.beam(-w,top,0,top+.15,v(top),.096,.17,M.cap)
          front.beam(0,top+.15,w,top,v(top),.096,.17,M.cap)
        }
        front.box(0,y+h-.46,e,b*1.13,.126,.27,M.stone)
      }
    }
    band(g,0,0,y+h-.35,[b+.04,.13,b+.17,.117,b+.44,.13,b+.45],M.stone,n)
    band(g,0,0,y+h+.014,[b+.49,.15,b+.03],M.cap,n)
  }
  band(g,0,0,20.03,[1.32,.67,.44,.11,.51,.21,.32],M.cap,6)
  band(g,0,0,20.98,[.35,.21,.19,.31,.48,.36,.18,.24,.34,.25,.093,.65,.02],M.bronze,9)
  if(batch.level>=1)plaque(g,'tower',0,.89,2.59,1.51,.56)
}

export function scallop(g,w,h,z,p){
  const n=Math.round(2*w/.349)*4
  const point=(i,hem)=>[(2*i/n-1)*w,h+hem+.037*cos(i*PI*.5),z+.009*sin(i*PI*.5)]
  for(let i=0;i<n;i++){
    const a=point(i,0),b=point(i+1,0)
    g.quad(p,a,b,[b[0],h+.274,z],[a[0],h+.274,z],[i/11,0,(i+1)/11,1])
    g.quad(M.vellum,point(i,-.015),point(i+1,-.015),b,a)
  }
}
