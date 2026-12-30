import {P,label} from './finish.js'

const banks={
  everbright:'bronze',guangfa:'red',changanBank:'navy',industrial:'ocean',chinaBank:'wine'
}

function terminal(g,x){
  g.box(x,.041,1.037,.797,2.329,.314,P.silver)
  g.box(x,.12,1.194,.682,1.941,.133,P.iron)
  g.box(x,1.115,1.258,.478,.416,.036,P.black)
  g.wall(x-.184,1.174,x+.184,1.489,1.289,P.ocean)
  label(g,'withdraw',x,1.27,1.304,.311,.107,P.paper)
  g.box(x,.88,1.381,.621,.076,.317,P.zinc)
  g.wall(x-.163,.746,x+.163,.811,1.267,P.dark)
  g.wall(x-.142,.752,x+.142,.769,1.279,P.emerald)
  label(g,'atmEn',x,1.76,1.279,.498,.186)
}

export function bank(batch,s){
  const g=batch.facade(s),{w,name}=s,a=w/2
  const tone=P[banks[name]]
  g.box(0,3.12,.678,w,1.75,1.445,tone)
  label(g,name,-a*.192,3.707,1.428,w*.54,1.133)
  label(g,name+'En',-a*.192,3.392,1.429,w*.56,.263,P.letter)
  g.wall(-a,-.33,a,3.12,.269,P.stone)
  g.wall(-a+.15,.48,a-.151,3.05,.307,P.glass,[0,0,Math.round(w/1.23),1])
  g.wall(-a*.21-1.057,-.041,-a*.21+1.057,2.67,.346,P.glass,[0,0,2,1])
  g.box(w*.31,-.218,.521,w*.26,3.394,.858,P.granite)
  label(g,'atm',w*.31,2.655,.982,w*.231,.388)
  g.box(-a*.21,3.075,1.19,4.59,.16,1.991,P.zinc)
  if(g.level<1)return
  for(const side of [-1,1]){
    g.box(side*(a-.163),-.46,.447,.313,3.62,.906,P.granite)
    const x=-a*.21+side*1.045
    g.box(x,-.165,.419,.132,3.253,.347,P.silver)
    g.box(-a*.21+side*.136,.681,.404,.058,1.054,.103,P.gold)
    g.box(x*1.11,3.031,1.49,.85,.063,.124,P.strip)
    g.rod([-a*.21+side*1.964,3.414,1.4],[-a*.21+side*1.964,3.13,2.088],.041,P.silver,5)
  }
  g.box(-a*.21,-.065,.339,.077,2.924,.103,P.silver)
  g.box(-a*.21,2.67,.422,2.284,.414,.376,P.slate)
  label(g,'welcome',-a*.21,2.743,.627,1.46,.283,P.led)
  g.box(0,4.816,.629,w+.136,.118,1.744,P.zinc)
  g.box(0,3.107,1.386,w,.087,.063,P.silver)
  if(g.level===2){
    for(const side of [-1,1]){
      terminal(g,w*.31+side*.63)
      const x=w*.31+side*1.19
      g.box(x,-.134,1.17,.081,2.58,.571,P.iron)
    }
    for(const [u,v] of [[-a+.264,-a*.21-1.19],[-a*.21+1.19,w*.18-.15]]){
      g.wall(u,.981,v,1.16,.368,tone)
      g.wall(u,1.175,v,1.193,.371,P.cream)
      const n=Math.ceil((v-u)/1.32)
      for(let j=1;j<n;j++)g.box(u+j*(v-u)/n,.397,.342,.054,2.683,.071,P.zinc)
    }
  }
}

export function schoolGate(batch,s){
  const g=batch.facade(s)
  g.box(0,3.77,0,s.w,1.456,s.d,P.cream)
  g.box(0,5.067,0,s.w+.329,.178,s.d+.343,P.wine)
  g.box(0,3.752,0,s.w+.192,.133,s.d+.197,P.granite)
  label(g,'school',0,3.944,1.436,7.64,1.045,P.red)
  for(const dir of [-1,1]){
    const x=dir*5.18
    g.box(x,-.491,0,1.156,4.33,2.79,P.brick)
    g.box(x,-.49,0,1.21,1.179,2.83,P.stone)
    g.box(x,3.42,0,1.191,.381,2.89,P.cream)
    g.box(x,1.31,1.406,.805,.712,.064,P.navy)
    label(g,'schoolSign',x,1.536,1.459,.704,.187,P.letter)
  }
  g.box(-3.52,.061,.24,2.22,.167,.68,P.iron)
  g.box(-3.52,1.419,.24,2.22,.144,.609,P.zinc)
  if(g.level<1)return
  for(let j=0;j<8;j++){
    const u=-4.6+j*.274
    g.beam(u,.181,u+.274,1.398,.441,.083,.076,P.silver)
    g.beam(u,1.398,u+.274,.181,.471,.083,.076,P.iron)
  }
  g.box(-2.463,.115,.24,.184,1.472,.704,P.silver)
  g.box(-2.463,1.322,.588,.192,.123,.086,P.led)
}

export function rotunda(batch,s){
  for(let i=0;i<8;i++){
    const angle=(i+.5)*Math.PI/16,g=batch.facade({...s,angle})
    const a=s.r*Math.tan(Math.PI/32)
    g.wall(-a,-.41,a,8.29,s.r,P.slate)
    g.wall(-a,.314,a,4.053,s.r+.047,P.glass,[i*2,0,i*2+2,1])
    g.box(0,4.052,s.r,.105+2*a,1.51,.284,P.ocean)
    g.wall(-a,5.633,a,7.885,s.r+.057,P.wall,[i*2,0,i*2+2,1])
    if(i>=2&&i<=5)label(g,'unit'+(6-i),0,4.129,s.r+.163,1.827,1.311)
    if(i===3||i===4){
      g.box(0,2.83,s.r+.39,3.27,.182,.906,P.zinc)
      g.box(0,-.16,s.r+.11,.073,3.05,.071,P.zinc)
      g.box(i===3?a-.263:-a+.263,.774,s.r+.148,.051,.928,.061,P.silver)
    }
    g.floor(-a-.074,s.r-1.92,a+.074,s.r,8.277,P.roof)
    g.box(0,7.893,s.r,.17+2*a,.417,.76,P.silver)
    if(g.level<1)continue
    g.box(a,.032,s.r+.031,.209,4.058,.169,P.silver)
    g.box(0,4.019,s.r+.14,.204+2*a,.084,.129,P.strip)
    g.box(0,5.511,s.r+.14,.23+2*a,.083,.089,P.silver)
    g.box(0,7.946,s.r+.377,.29+2*a,.083,.081,P.strip)
  }
}

export function stationRoom(batch,s){
  const {w,d,h}=s
  const g=batch.facade(s)
  g.box(0,-.49,0,w,h+.308,d,P.granite)
  g.box(0,h-.247,0,w+.377,.247,d+.376,P.dark)
  if(g.level>=0){
    g.floor(.17-w/2,.17-d/2,w/2-.17,d/2-.17,h+.044,P.roof)
    g.box(.253*w,h+.022,-.29*d,1.2,.123,1.45,P.slate)
  }
  for(let i=0;i<4;i++){
    const f=batch.facade(s,i),a=f.frame.w/2,z=f.frame.d/2
    f.wall(-a,-.43,a,.542,z+.021,P.slate)
    const n=Math.max(2,Math.round(a*2/2.11))
    const dx=(a*2-.3)/n
    for(let j=0;j<n;j++){
      const x=(j-.5*(n-1))*dx
      f.wall(x-dx*.427,.78,x+dx*.427,h-.886,z+.055,P.louvre)
      if(g.level===2){
        f.box(x,.736,z+.073,dx*.879,.069,.184,P.zinc)
        f.box(x,h-.945,z+.137,dx*.884,.109,.357,P.zinc)
        f.box(x-dx*.427,.778,z+.078,.073,h-1.68,.083,P.iron)
      }
    }
    if(i===s.face){
      f.box(0,h-.888,z+.123,2*a,.67,.299,P.iron)
      label(f,'metro',-a*.614,h-.768,z+.294,a*.68,.461)
      label(f,'station',0,h-.768,z+.294,a*.731,.461)
      label(f,'lines',a*.642,h-.74,z+.294,a*.629,.284,P.letter)
      f.box(0,h-.906,z+.217,a*2,.055,.151,P.led)
    }
  }
}

export function shelter(batch,s){
  const g=batch.facade(s),a=s.w/2,b=s.d/2
  g.box(0,3.18,0,s.w,.169,s.d,P.slate)
  g.floor(-a,-b,a,b,3.534,P.blue,[0,0,Math.ceil(s.w/1.42),3])
  for(const x of [-s.w*.42,0,s.w*.42]){
    g.box(x,-.431,-.71,.229,3.722,.298,P.stone)
    g.box(x,3.12,0,.15,.379,s.d+.076,P.silver)
    if(g.level>0)g.rod([x,2.17,-.71],[x,3.221,1.134],.068,P.zinc,6)
  }
  for(const dir of [-1,1]){
    g.box(0,3.22,dir*b,s.w,.349,.083,P.iron)
    if(g.level>0)g.box(0,3.133,dir*b,s.w,.059,.093,P.light)
  }
  if(s.occupied){
    g.box(0,2.491,b-.322,2.754,.714,.12,P.navy)
    label(g,'cycles',0,2.601,b-.237,2.551,.473)
  }
}
