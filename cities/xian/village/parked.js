import {p} from './palette.js'

const {cos,sin,PI}=Math

function wheel(g,x,r,motor){
  const n=g.level<2?9:16,b=motor?.058:.029
  const y=r-.006
  const point=(t,s,a)=>[x+a*cos(t),y+a*sin(t),s]
  if(g.level<2){
    g.rod([x,y,-b],[x,y,b],r,p.black,n)
    return
  }
  const rim=r-(motor?.052:.033)
  for(let i=0;i<n;i++){
    const t=i*2*PI/n,u=(i+1)*2*PI/n
    g.quad(p.black,point(t,-b,r),point(u,-b,r),point(u,b,r),point(t,b,r))
    for(const dir of [-1,1]){
      const v=dir*b
      g.quad(p.cast,point(t,v,r),point(t,v,rim),point(u,v,rim),point(u,v,r))
      g.quad(p.chrome,point(t,v,rim),point(t,v,rim-.012),
        point(u,v,rim-.012),point(u,v,rim))
    }
    const span=rim-.009
    g.quad(p.lead,point(t,0,.037),point(t,0,span),point(t+.046,0,span),point(t+.139,0,.037))
  }
  g.rod([x,y,-b-.013],[x,y,b+.013],motor?.108:.055,p.cast,9)
}

function basket(g,x,y){
  const h=.224
  g.floor(x-.126,-.144,x+.126,.144,y,p.lead)
  for(const sign of [-1,1]){
    const a=sign*.144,b=sign*.171
    g.quad(p.grille,[x-.126,y,a],[x+.126,y,a],[x+.159,y+h,b],[x-.156,y+h,b],[0,0,9,7])
    const l=x+sign*.126,r=x+sign*.157
    g.quad(p.grille,[l,y,-.144],[l,y,.144],[r,y+h,.171],[r,y+h,-.171],[0,0,9,7])
    g.box(x,y+h,b,.322,.018,.017,p.lead)
    for(const dir of [-1,1]){
      g.rod([l,y,dir*.144],[r,y+h,dir*.171],.009,p.lead,4,.009,false)
    }
    g.box(x,y+h*.419,b*.912,.291,.011,.01,p.lead)
    g.box(l+(r-l)*.42,y+h*.419,0,.013,.01,.307,p.lead)
    g.box(r,y+h,0,.016,.019,.351,p.lead)
  }
  g.box(x-.192,y-.021,0,.216,.038,.087,p.lead)
}

function handlebars(g,u,h){
  g.rod([u,h,-.276],[u,h,.276],.023,p.frame,6)
  for(const sign of [-1,1]){
    g.rod([u,h,sign*.16],[u,h,sign*.293],.032,p.black,6)
    if(g.level>1){
      const q=[u+.044,h,sign*.291]
      g.rod([u,h,sign*.149],q,.009,p.chrome,4)
    }
  }
}

function motorbike(g,tone,seed){
  g.box(.022,.191,0,.802,.123,.368,p.cast)
  g.box(-.363,.286,0,.499,.312,.421,tone)
  g.rod([-.477,.617,0],[-.237,.617,0],.217,p.black,8,.183)
  g.box(-.698,.562,0,.231,.064,.316,p.frame)
  g.box(-.791,.462,0,.084,.13,.241,p.red)
  if(seed%3){
    g.box(-.717,.621,0,.344,.277,.394,p.black)
    g.box(-.723,.819,0,.349,.036,.398,tone)
  }
  const stem=.355
  g.rod([.428,.242,0],[stem,.947,0],.108,tone,6,.052)
  g.box(.471,.539,0,.191,.274,.321,tone)
  g.box(.581,.643,0,.042,.091,.232,p.white)
  handlebars(g,stem,.934)
  g.box(stem,.884,0,.272,.104,.183,p.lead)
  for(const side of [-1,1]){
    const z=.181*side
    g.rod([stem,.941,z],[stem+.049,1.136,z+.047*side],.012,p.chrome,4)
    g.box(stem+.049,1.096,z+.047*side,.038,.084,.114,p.steel)
    g.box(stem+.029,1.101,z+.047*side,.01,.075,.099,p.mirror)
  }
}

export function parked(g,s){
  const motor=s.type==='bike'
  const tone=[p.teal,p.red,p.white,p.ink,p.plum,p.blue,p.yellow][s.seed%7]
  const a=motor?.552:.524,r=motor?.225:.316,y=r-.006
  for(const dir of [-1,1])wheel(g,dir*a,r,motor)
  const k=motor?.355:.332
  for(const sign of [-1,1]){
    const z=sign*(motor?.082:.054),w=motor?.042:.018
    g.rod([a,y,z],[k,motor?.743:.837,0],w,p.lead,5,w,false)
    g.rod([-a,y,z],[-.014,.269,0],w,p.lead,5,w,false)
  }
  g.rod([-.129,.264,0],[-.27,-.011,.178],.021,p.steel,5)
  if(motor){
    motorbike(g,tone,s.seed)
    return
  }
  const fork=[k,.817,0],seat=[-.191,.766,0]
  const foot=[-.052,.27,0]
  for(const [a,b] of [[foot,seat],[foot,fork],[seat,fork],[seat,[-.524,y,0]]]){
    g.rod(a,b,.025,tone,6)
  }
  g.rod(seat,[-.214,.852,0],.022,p.chrome,5)
  g.box(-.209,.844,0,.216,.066,.139,p.black)
  g.rod(fork,[.312,.989,0],.024,p.chrome,6)
  handlebars(g,.312,.987)
  basket(g,.581,.697)
  for(const side of [-1,1]){
    const x=-.057+side*.084,h=.271-side*.114
    g.rod(foot,[x,h,side*.142],.016,p.lead,5)
    g.box(x,h,side*.147,.071,.03,.118,p.black)
  }
}
