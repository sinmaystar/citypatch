import {VENT,FAN,PLEAT,CONTACT} from './finish.js'

const {sin,cos,PI}=Math
const dark=0x252729,iron=0x4d4d4b,steel=0x797974,zinc=0xbcbfba

function wheel(m,x,side,car){
  const small=!car.line
  const r=small?.277:.42,rail=small?.105:.16
  const z=small?.61:.7175,w=small?.21:.135
  if(!m.detail){
    const a=x-.64*r,b=x+.64*r,y=rail+1.94*r
    for(const d of [-1,1])m.facing(x,z*side+d*w*.5,b-a,rail,y,d,dark)
    const f=z*side+w*.5,t=f-w
    m.face([a,rail,t],[b,rail,t],[b,rail,f],[a,rail,f],0,dark)
    return
  }
  const edge=side*(z+w*.5),inner=side*(z-w*.5)
  const y=rail+r,n=m.close?(car.cab?16:12):8
  const point=(i,t,q=r)=>[x+q*cos(i*2*PI/n),y+q*sin(i*2*PI/n),t]
  for(let i=0;i<n;i++){
    const a=point(i,edge),b=point(i+1,edge)
    m.face(a,point(i,inner),point(i+1,inner),b,0,small?dark:zinc,1,1,side<0)
    if(!m.close)continue
    const hub=edge+side*.025
    m.face(a,b,point(i+1,hub,r*.72),point(i,hub,r*.72),0,small?dark:iron,1,1,side<0)
    m.face([x,y,hub],point(i,hub,r*.72),point(i+1,hub,r*.72),null,0,small?iron:dark,1,1,side<0)
    m.face([x,y,inner],point(i,inner),point(i+1,inner),null,0,dark,1,1,side>0)
  }
}

function bogie(m,x,car){
  m.slab(x,0,3.03,1.26,.406,1.084,dark)
  for(const s of [-1,1]){
    if(m.detail)m.slab(x,.937*s,2.72,.244,.542,.824,iron)
    for(const d of [-1,1]){
      const u=x+d*1.1
      wheel(m,u,s,car)
      if(!m.detail)continue
      if(m.close)m.slab(u,s*.994,.453,.307,.439,.754,dark)
      m.facing(u,s*1.154,.244,.489,.687,s,steel)
      if(!m.close)continue
      m.post(u-d*.34,s*.976,.693,1.055,.131,iron)
      m.slab(u+d*.276,s*.924,.115,.12,.463,.907,steel)
      m.beam([u,.736,1.13*s],[x,.459,1.06*s],.096,steel)
    }
    if(!m.close)continue
    m.slab(x,1.041*s,.688,.18,.428,.937,iron)
    m.slab(x,1.091*s,.941,.188,.79,.997,dark)
    m.beam([x-.406,.472,s*1.132],[x+.402,.942,s*1.181],.069,steel)
    const cable=[[.34,.884],[.394,.548],[.455,.407],[.573,.382],[.741,.438],[.965,.617]]
    for(let i=1;i<cable.length;i++){
      const [a,y]=cable[i-1],[b,h]=cable[i]
      const t=.012/Math.hypot(b-a,h-y)
      const dx=t*(b-a),dy=t*(h-y)
      m.beam([x+a-dx,y-dy,s*1.174],[x+b+dx,h+dy,s*(i===cable.length-1?1.132:1.174)],.035,dark)
    }
  }
}

function coupler(m){
  m.slab(9.127,0,1.042,.31,.63,.934,dark)
  m.slab(9.543,0,.299,.495,.636,.936,iron)
  if(!m.close)return
  m.slab(9.662,0,.105,.459,.587,.717,steel)
  m.slab(9.676,0,.102,.417,.892,.957,steel)
  m.facing(9.702,0,.451,.716,.889,2,dark)
  for(const s of [-1,1]){
    m.slab(9.695,s*.212,.064,.056,.713,.896,steel)
    m.beam([9.326,.661,s*.083],[9.125,.476,s*.274],.053,dark)
    m.beam([9.125,.476,s*.274],[8.816,.469,s*.273],.051,dark)
  }
  // Offset guide cone beside the receiving socket.
  const point=(x,r,i)=>[x,.804+r*cos(i*PI/5),.106+r*sin(i*PI/5)]
  for(let i=0;i<10;i++){
    const a=point(9.743,.094,i),b=point(9.743,.094,i+1)
    m.face(point(9.698,.115,i),point(9.698,.115,i+1),b,a,0,steel)
    m.face(a,b,point(9.743,.065,i+1),point(9.743,.065,i),0,zinc)
    m.face(point(9.743,.065,i),point(9.743,.065,i+1),[9.711,.804,.106],null,0,dark)
  }
  m.slab(9.697,-.123,.051,.067,.717,.736,zinc)
  m.beam([9.717,.887,-.146],[9.714,.8,-.023],.024,steel)
  m.slab(9.574,0,.235,.311,.548,.616,iron)
}

function underframe(m,car){
  const {cab}=car
  for(const s of [-1,1])bogie(m,s*6.3,car)
  m.slab(0,0,9.15,2.124,.534,1.076,iron)
  if(cab)coupler(m)
  if(!m.detail)return
  for(const s of [-1,1]){
    m.slab(0,s*1.276,cab?17.19:18.39,.132,.948,1.093,steel)
    if(!m.close){
      m.facing(0,s*1.083,8.824,.575,.913,s,steel,VENT)
      continue
    }
    for(let j=0;j<4;j++){
      const x=(j-1.5)*2.27
      m.slab(x,s*1.079,2.164,.213,j%2?.471:.562,1.042,j%2?iron:steel)
      m.facing(x,s*1.194,1.886,.618,.889,s,iron,j%2?VENT:0)
      for(const k of [-1,1])m.facing(x+k*.796,s*1.204,.047,.66,.853,s,zinc)
    }
    m.beam([-4.49,.965,1.207*s],[4.46,.965,1.207*s],.055,dark)
  }
}

function collector(m){
  const base=-6.06
  m.slab(base,0,1.832,1.23,m.detail?3.962:3.894,4.135,iron)
  for(const s of [-1,1]){
    const elbow=[base+1.383,4.69,s*.245]
    m.beam([base-.756,4.123,s*.41],elbow,.079,iron)
    m.beam(elbow,[base-.62,5.218,s*.344],.065,0x8f393f)
    m.slab(base-.62+s*.121,0,.077,1.745,5.258,5.32,dark)
    if(!m.detail)continue
    for(const d of [-1,1])m.post(base+d*.71,s*.484,3.858,4.112,.079,0x835050)
    m.beam([base-.62,5.268,s*.824],[base-.62,5.108,s*1.04],.049,dark)
    m.beam([base+.963,4.569,s*.213],[base-.586,5.192,s*.298],.042,iron)
    if(m.close){
      m.post(base+.97,s*.32,3.869,4.167,.077,0x783631)
      m.beam([base-.658,4.153,s*.384],[base+.93,4.552,-s*.224],.048,iron)
      m.beam([base+1.383,4.69,s*.245],[base-.623,5.226,-s*.302],.042,dark)
      m.slab(base+.97,s*.32,.164,.185,4.128,4.175,zinc)
    }
  }
  m.slab(base-.62,0,.375,.884,5.178,5.274,iron)
  if(m.detail)m.beam([base+1.383,4.69,-.283],[base+1.383,4.69,.283],.087,iron)
}

function roof(m,car){
  for(const x of car.pantograph?[-2.361,4.685]:[-4.724,4.724]){
    m.slab(x,0,3.41,1.718,3.815,4.127,steel)
    if(!m.detail)continue
    m.slab(x,0,3.344,1.687,4.129,4.204,zinc)
    for(const s of [-1,1]){
      m.facing(x,s*.868,3.258,3.937,4.099,s,iron,VENT)
      m.flat(x+s*.823,0,1.4,1.4,4.212,iron,FAN)
      if(!m.close)continue
      m.slab(x,s*.821,3.276,.048,4.186,4.251,steel)
      m.slab(x+s*1.664,0,.066,1.722,4.147,4.22,zinc)
      m.slab(x+s*.821,0,.162,.193,4.208,4.248,iron)
    }
  }
  if(m.detail)for(const s of [-1,1]){
    m.slab(0,s*.876,car.cab?15.187:17.906,.063,3.871,3.957,zinc)
    if(m.close)m.slab(0,s*.385,17.51,.062,3.89,3.96,steel)
  }
  if(m.close){
    m.slab(.479,0,1.278,.524,3.905,3.998,steel)
    m.flat(.479,0,1.171,.479,4.003,zinc,VENT)
    if(car.cab){
      m.slab(7.074,0,.31,.629,3.903,4.006,iron)
      m.slab(7.074,0,.223,.531,3.988,4.081,steel)
    }
  }
  if(car.pantograph)collector(m)
}

function trackShadow(m,small,length){
  if(small){
    for(const s of [-1,1])m.flat(0,.61*s,length-.5,.283,.114,0x16191b,CONTACT)
    return
  }
  m.flat(0,0,length-.6,2.585,.022,0x57534f,CONTACT)
  for(const s of [-1,1]){
    m.flat(0,.7175*s,length-.6,.457,.092,0x625e59,CONTACT)
    m.flat(0,.7175*s,length-1.31,.061,.17,0x66625d,CONTACT)
  }
}

export function equipment(m,car){
  const small=!car.line
  if(m.close)trackShadow(m,small,car.length)
  if(small){
    for(const s of [-1,1])for(const d of [-1,1])wheel(m,s*2.2,d,car)
    if(m.detail){
      m.slab(0,0,5.975,.625,.153,.364,dark)
      m.flat(0,0,5.975,.625,.153,dark)
      if(car.cab){
        m.slab(3.058,0,.34,.497,.127,.316,iron)
        m.slab(3.195,0,.17,.249,.038,.24,dark)
        if(m.close){
          m.slab(3.273,0,.057,.326,.072,.136,steel)
          for(const side of [-1,1]){
            m.beam([3.305,.116,.12*side],[3.32,.116,.12*side],.021,zinc)
          }
        }
      }
      m.flat(-.53,0,2.842,.962,3.287,steel,VENT)
      m.slab(-.53,0,1.171,.75,3.278,3.332,zinc)
    }
  }else{
    underframe(m,car)
    roof(m,car)
  }
  for(const s of car.cab?[-1]:[-1,1]){
    const gap=small?.18:.254
    const x=s*(car.length-gap)*.5,w=small?1.907:2.446
    m.slab(x,0,gap,w,small?.413:1.129,small?3.178:3.737,dark,PLEAT)
    if(m.detail)m.slab(x,0,gap,.474,small?.281:.671,small?.473:1.134,iron)
  }
}
