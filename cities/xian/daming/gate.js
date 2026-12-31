import {eave,hall,podium,profile,ridgeHeight,tail} from './roof.js'
import {M,label} from './finishes.js'

const {abs,cos,sin,PI,ceil}=Math

// The podium is a steel enclosure faced with brick-patterned panels.
// Its five leaves close the symbolic entrances on both long sides.
// Only the galleries at the ends of the lower wings admit the visitor.
function doors(f,s){
  const {level}=f,{w,d,h,batter,retreat,leaf}=podium
  const low=0,head=10.57,z=y=>d-y*batter
  const panel=(l,r,a=low,dl=0,dr=0)=>{
    f.quad(M.podium,[l,a,z(a)],[r,a,z(a)],[r+dr,h,z(h)],[l+dl,h,z(h)],
      undefined,[.94,.94,.82,.82])
  }
  for(const [l,r] of s.bays)panel(l,r,low,l===-w?retreat:0,r===w?-retreat:0)
  for(const {x,l,r} of s.doors){
    panel(l,r,head)
    // Chamfer the lintel corners and close the reveals all the way to
    // the inner skin. At eye level a person can stand in these recesses.
    f.floor(l,leaf,r,z(head),head,M.dou)
    f.wall(l,0,r,8.18,leaf,M.door,undefined,[.95,.95,.82,.82])
    f.wall(l,8.18,r,head,leaf,M.ochre)
    f.wall(x-2.17,8.61,x+2.17,10.14,18.22,M.grille)
    for(const a of [l,r]){
      f.quad(M.podium,[a,low,z(low)],[a,low,leaf],[a,head,leaf],[a,head,z(head)],
        undefined,[.87,.52,.43,.77])
    }
    if(level< -1)continue
    f.box(x,8.18,18.02,r-l,.43,1.58,M.dou)
    f.box(x,10.14,18.02,4.51,.43,1.67,M.pillar)
    f.box(x,0,leaf+.05,.067,8.18,.12,M.aged)
    for(const a of [-1,1]){
      const u=x+4.15*a,v=x+2.25*a
      f.beam(u,8.18,v,10.14,18.02,.43,1.67,M.pillar)
      const corner=[u,8.61,z(8.61)]
      f.quad(M.podium,corner,[u,head,z(head)],[v,head,z(head)],corner,undefined,[.81,.8,.8,.81])
      if(level<1)continue
      f.box(x+2.17*a,8.61,18.25,.11,1.53,.14,M.pillar)
      f.box(x+3.93*a,.01,leaf+.09,.26,8.18,.24,M.ochre)
      f.box(x+2.02*a,7.93,leaf+.08,3.96,.24,.19,M.pillar)
      f.box(x+3.94*a,7.79,18.27,.28,.4,.82,M.dou)
      f.beam(u,8.18,v,10.14,18.88,.076,.09,M.wood)
      const pin=x+.73*a
      f.rod([pin,3.93,leaf],[pin,3.93,leaf+.19],.31,M.patina,10,.28)
      f.rod([pin,3.97,leaf+.19],[pin,3.97,leaf+.33],.092,M.aged,6,.072)
      if(level===2)for(let k=0;k<10;k++){
        const pt=t=>[pin+.216*cos(t*PI/5),3.76+.216*sin(t*PI/5),leaf+.29]
        f.rod(pt(k),pt(k+1),.043,M.bronze,4,.043,false)
      }
    }
    if(level<1)continue
    for(let j=0;j<7;j++)for(let k=0;k<10;k++){
      if(j===3&&(k===4||k===5))continue
      const u=x+(k-4.5)*.624+(k>=5?.406:-.406),v=1.06+j*.98
      if(level===2){
        f.rod([u,v,leaf],[u,v,leaf+.126],.143,M.nail,6,.077,false)
        f.wall(u-.066,v-.066,u+.066,v+.066,leaf+.126,M.pillar)
      }else f.wall(u-.107,v-.107,u+.107,v+.107,leaf+.067,M.nail)
    }
  }
  f.quad(M.iron,[37.64,low,leaf-.55],[-37.64,low,leaf-.55],
    [-34.14,h,leaf-.55],[34.14,h,leaf-.55])
  f.box(0,h-.045,z(h),2*(w-retreat)+.25,.16,.48,M.dou)
  if(level>=0){
    f.box(0,h+.097,z(h),2*(w-retreat)+.41,.08,.61,M.pillar)
    f.box(0,h-.095,z(h),2*(w-retreat)+.23,.063,.54,M.aged)
  }
}

// Successive cantilevers meet the next purlin at its underside.
// Keep the feet deep in the wall and the exposed tips darker beneath the cap.
function bracket(f,x,base,top,foot,tip,width){
  const count=f.level===1?2:width>2?4:3
  const step=(top-base)/count
  for(let k=0;k<count;k++){
    const t=(k+1)/count,run=(tip-foot)*t,y=base+k*step
    const end=foot+run,arm=width*(.21+.79*t),h=step*.42
    f.box(x,y,foot+run*.5,.13*width,h,run+.73,M.dou)
    f.box(x,y+h,end,arm,.33*step,.52,M.wood)
    if(f.level===2){
      const v=end+.257
      f.wall(x-arm*.49,y+h,x+arm*.49,y+step*.75,v+.007,M.pillar,undefined,[.62,.62,.95,.95])
      f.box(x,y+.027,end+.376,.094*width,h*.71,.026,M.pillar)
    }
    f.box(x,y+step*.74,end,.151*width,.27*step,.56,M.dou)
    for(const a of [-1,1]){
      const v=x+a*.39*arm
      f.box(v,y+step*.74,end,.105*width,.27*step,.56,M.dou)
      if(k+1<count){
        const advance=(tip-foot)/count
        f.box(v,y+step,end+.5*advance,.082*width,h,advance+.31,M.wood)
      }
    }
  }
}

function shutterBay(f,x,span,z,closed){
  const half=span*.36
  const v=z+.16
  const fill=closed?M.screen:M.louver
  f.wall(x-half,15.34,x+half,19.74,v,fill,undefined,
    closed?[.97,.97,.94,.94]:[.93,.93,.85,.85])
  if(f.level<1)return
  for(const side of [-1,1]){
    f.box(x+side*(half+.057),15.25,v,.118,4.54,.213,M.pillar)
    if(closed){
      const a=x+side*half*.149
      f.rod([a,17.31,v],[a,17.31,v+.086],.14,M.patina,6,.124)
    }
  }
  f.box(x,15.16,v,span-.58,.21,.31,M.pillar)
  f.box(x,19.74,v,span-.76,.16,.29,M.pillar)
  if(closed){
    f.box(x,15.34,v+.033,.046,4.4,.095,M.dou)
  }else if(f.level===2)for(let i=0;i<21;i+=5){
    f.box(x+half*(2*(i+.5)/21-1),15.34,v+.131,.073,4.4,.148,M.screenBar)
  }
}

function transom(f,x,span,z){
  for(let i=0;i<3;i++){
    const y=20.87+i*.617
    f.box(x,y,z+.061,span-.61,.11,.18,M.dou)
  }
  f.box(x,20.88,z+.19,.139,1.81,.16,M.dou)
  for(const side of [-1,1]){
    f.beam(x,21.42,x+side*.69,20.91,z+.24,.134,.18,M.dou)
    f.box(x+side*.156,21.51,z+.21,.284,.11,.23,M.pillar)
    if(f.level===2)f.box(x+side*.68,20.93,z+.186,.296,.13,.16,M.pillar)
  }
}

function plaque(f){
  const v=20.48
  f.box(0,19.11,v,2.73,3.77,.52,M.bronze)
  for(const k of [-1,1]){
    f.box(1.14*k,20.34,18.11,.17,.21,4.84,M.dou)
    f.beam(0,19.11,1.39*k,18.89,v+.09,.157,.39,M.gold)
    f.beam(1.39*k,18.91,1.53*k,19.41,v+.13,.39,.41,M.gold)
    f.box(1.327*k,19.24,v+.23,.15,3.34,.28,M.gold)
    f.box(1.418*k,20.42,v+.16,.153,1.21,.38,M.bronze)
  }
  f.wall(-1.27,19.28,1.27,22.69,v+.27,label('gate'))
  f.box(0,22.63,v,3.09,.21,.79,M.gold)
}

function upperHall(f,side){
  const front=!(side%2),z=front?hall.d:hall.w,x=front?hall.w:hall.d
  const n=front?11:5,ledge=(front?hall.deckZ:hall.deckX)-.55
  f.wall(-x,14.78,x,23.29,z,M.ochre,undefined,[.89,.89,.59,.59])
  if(f.level< -1)return
  for(const [h,tint] of [[15.04,M.pillar],[20.22,M.pillar],[20.63,M.dou],[22.69,M.dou]]){
    f.box(0,h,z+.13,x*2,.21,.51,tint)
  }
  let u=-x
  for(let i=0;i<=n;i++){
    // Both centre bays are seven metres clear between the post axes.
    const span=i===(n-1)/2?7:6.2
    if(i<n){
      const mid=u+span*.5
      shutterBay(f,mid,span,z,i>1&&i<n-2)
      if(f.level>0)transom(f,mid,span,z)
    }
    if(f.level>=0){
      if(f.level===0)f.box(u,14.81,z,.76,6.36,.69,M.pillar)
      else{
        if(front||i&&i<n){
          f.rod([u,14.81,z],[u,21.16,z],.423,M.pillar,10,.367,false)
          f.box(u,20.64,z+.16,1.18,.34,1.12,M.dou)
          f.box(u,20.57,z+.16,.91,.12,.98,M.pillar)
        }
        bracket(f,u,20.97,22.95,z+.29,z+3.53,3.28)
        if(f.level===2)for(const k of [-1,1]){
          f.rod([u+k*.186,20.91,z+.58],[u+k*.97,22.99,z+3.31],.142,M.dou,4,.203,false)
        }
        bracket(f,u,12.67,14.07,ledge-1.33,ledge+.3,1.76)
      }
    }
    u+=span
  }
  if(f.level>0){
    const half=(front?hall.deckX:hall.deckZ)-.55,count=ceil(half*2/3.31)
    for(let i=0;i<=count;i++){
      const post=(i*2/count-1)*half
      if(front||i&&i<count)f.box(post,14.79,ledge,.132,1.01,.132,M.pillar)
      if(f.level>1&&(i===0||i===count))f.box(post,15.78,ledge,.181,.16,.181,M.bronze)
    }
    if(f.level>1)for(let i=0;i<count*4;i++){
      f.box(((i+.5)*2/(count*4)-1)*half,14.8,ledge,.039,.68,.042,M.pillar)
    }
    for(const y of [15.04,15.33,15.62])f.box(0,y,ledge,half*2,.072,.098,M.pillar)
    f.box(0,20.41,z+.29,x*2+.84,.11,.67,M.pillar)
    f.box(0,22.95,z+3.53,x*2+5.82,.44,.73,M.dou)
    f.box(0,23.14,z+1.82,x*2+4.56,.28,4.21,M.wood)
    for(const sign of [-1,1]){
      // At each hip, consoles turn the corner and carry the rising soffit.
      for(let j=0;j<3;j++){
        f.box((x+.34+j*1.09)*sign,22.38+j*.31,z+2.16+j*.62,
          1.38+j*.43,.36,3.02-j*.29,M.dou)
      }
      if(front)for(let k=-1;k<=1;k++){
        f.rod([x*sign,21.36,z],[(x+4.78+k*.69)*sign,24.13,z+4.38-k*.69],
          .34,M.dou,4,.24,false)
      }
    }
  }
  if(front)plaque(f)
}

// The upturned ends turn in towards the centre of the ridge. Their
// open throats show the sky even in the long views from the railway.
function finial(f,side){
  const outline=[...tail,[-2.04,2.47],[-1.71,2.43],
    [-1.51,2.25],[-1.42,1.92],[-1.47,1.42],[-1.73,1.03],[-2.12,.71],[-2.68,.45],[-3,0]]
  const base=ridgeHeight(eave.ridge)-.46
  const at=([u,v],d)=>[(eave.ridge+u)*side,base+v,d]
  for(const t of [-.39,.39]){
    const a=at(outline[0],t),b=at([-.76,.54],t)
    f.quad(M.dou,a,at([-.91,2.21],t),b,a)
    f.quad(M.dou,a,b,at(outline.at(-1),t),a)
  }
  for(let i=1;i<outline.length;i++){
    const a=outline[i-1],b=outline[i]
    f.quad(M.dou,at(a,-.39),at(b,-.39),at(b,.39),at(a,.39))
    for(const t of [-.39,.39]){
      const c=at(i>12?[-.76,.54]:[-.91,2.21],t)
      f.quad(M.dou,c,at(a,t),at(b,t),c)
      if(i===13)f.quad(M.dou,c,at([-.91,2.21],t),at(a,t),c)
      if(f.level>0&&i<9)f.rod(at(a,t),at(b,t),.058,M.pillar,5,.058,false)
    }
  }
  if(f.level>0)for(const t of [-.39,.39]){
    for(let j=0;j<6;j++){
      const y=.48+j*.31
      f.rod(at([-.19,y],t),at([-1.09,y+.36],t),.065,M.bronze,4,.065,false)
    }
  }
}

function crest(f){
  const n=f.level>0?14:6
  for(let i=0;i<n;i++){
    const u=(i*2/n-1)*eave.ridge,v=((i+1)*2/n-1)*eave.ridge
    const a=ridgeHeight(u),b=ridgeHeight(v)
    f.beam(u,a-1.1,v,b-1.1,0,1.1,.92,M.dou)
    if(f.level>=0)f.beam(u,a-.14,v,b-.14,0,.14,1.02,M.pillar)
  }
  for(const k of [-1,1])finial(f,k)
}

// Repeat the lotus motif radially, once across the complete stop tile.
function capTile(f,x,y,z){
  const end=z+.19,c=[x,y,end]
  f.rod([x,y,z-.22],c,.136,M.pillar,7,.133,false)
  for(let i=0;i<7;i++){
    const a=i*2*PI/7,b=(i+1)*2*PI/7
    const point=t=>[x+.133*cos(t),y+.133*sin(t),end]
    f.quad(M.stop,c,point(a),point(b),c,
      [.5,.5,.5+.5*cos(a),.5+.5*sin(a),.5+.5*cos(b),.5+.5*sin(b),.5,.5])
  }
}

// Pitch is about 410 mm across the lip. Each course terminates under
// the hip roll. Tile caps and the colour print use the same spacing.
function tileRuns(f,front,edge,ridge,span,base,n,runs){
  for(let i=0;i<runs;i++){
    const x=((i+.5)*2/runs-1)*edge
    const start=Math.max(.012,(abs(x)+.11-ridge)/(edge-ridge))
    const point=(t,dx)=>{
      const along=x/(ridge+t*(edge-ridge))
      return [x+dx,profile(front,along,t)+(dx?.016:.118),base+(span-base)*t]
    }
    const lip=profile(front,x/edge,1)
    if(f.level===2){
      for(let j=0;j<n;j++){
        const a=Math.max(start,j/n),b=(j+1)/n
        if(a>=b)continue
        const head=point(a,0),foot=point(b,0)
        for(const k of [-1,1]){
          f.quad(M.barrel,head,foot,point(b,k*.113),point(a,k*.113))
        }
      }
      f.box(x,lip-.68,span-1.46,.172,.18,3.13,M.dou)
      f.wall(x-.07,lip-.664,x+.07,lip-.538,span+.116,M.pillar)
      capTile(f,x,lip-.01,span)
    }else{
      f.rod([x,lip-.01,span-.19],[x,lip-.01,span+.17],.131,M.pillar,4,.127,false)
    }
  }
}

function tiledRoof(f,side){
  const front=!(side%2),edge=front?eave.x:eave.z,ridge=front?eave.ridge:0
  const span=front?eave.z:eave.x,base=front?0:eave.ridge
  const runs=front?196:104,pitch=16*edge/runs
  const level=f.level,count=level===2?24:level===1?14:level===0?8:4,n=level===2?8:level===1?6:level===0?4:3
  const point=(u,t,drop=0)=>[
    u*(ridge+(edge-ridge)*t),profile(front,u,t)-drop,base+(span-base)*t
  ]
  if(level>=1)tileRuns(f,front,edge,ridge,span,base,n,runs)
  for(let i=0;i<count;i++){
    const u=2*i/count-1,v=2*(i+1)/count-1
    for(let j=0;j<n;j++){
      const a=j/n,b=(j+1)/n
      const p=point(u,b),q=point(v,b),r=point(v,a),s=point(u,a)
      f.quad(M.hip,p,q,r,s,[p[0]/pitch,b*7,q[0]/pitch,b*7,r[0]/pitch,a*7,s[0]/pitch,a*7])
      if(!i&&level>=-1)f.rod(s,p,.285,M.dou,6,.285,false)
    }
    const inner=t=>[t*(front?hall.w:hall.d),22.89,front?hall.d:hall.w]
    f.quad(M.dou,inner(u),inner(v),point(v,1,.52),point(u,1,.52),undefined,[.51,.51,.93,.93])
    f.quad(M.dou,point(u,1,.52),point(v,1,.52),point(v,1),point(u,1))
    if(level>=0)f.rod(point(u,1,.31),point(v,1,.31),.062,M.pillar,4,.062,false)
  }
}

export function gate(batch,s){
  const f=batch.facade(s),level=batch.level
  // The sloping cheeks close against the lower wings. Their thickness
  // conceals the side seams of the steel-framed gallery inside.
  const {w,d,h,batter,retreat}=podium
  const topX=w-retreat,topZ=d-batter*h
  for(const {u,v,w,d,h} of s.walls)if(abs(u)>=39)f.box(u,-.72,v,w,h+.72,d,M.adobe)
  for(const k of [-1,1]){
    for(const [a,b] of [[-d,-6.8],[2.4,d]]){
      const l=a===-d?-topZ:a,r=b===d?topZ:b
      f.quad(M.podium,[k*w,0,b],[k*w,0,a],[k*topX,h,l],[k*topX,h,r])
      const start=Math.max(a,-16.72),end=Math.min(b,16.72)
      f.quad(M.iron,[k*37.64,0,start],[k*37.64,0,end],[k*34.14,h,end],[k*34.14,h,start])
      const z=a===-d?b:a
      f.quad(M.ochre,[k*37.64,0,z],[k*w,0,z],[k*topX,h,z],[k*34.14,h,z])
    }
    f.box(k*36.11,6.25,-2.2,1.54,4.61,9.2,M.iron)
    const lintel=w-retreat*6.25/h
    f.quad(M.podium,[k*lintel,6.25,2.4],[k*lintel,6.25,-6.8],
      [k*topX,h,-6.8],[k*topX,h,2.4])
  }
  for(const {span,end,side,landing,banners} of s.wings){
    const u=(end+39)*side/2
    const lintel=side*(landing+36.06)*.5
    f.box(u-1.47*side,6.25,-.8,span+2.94,2.85,13.61,M.adobe)
    f.box(u-1.47*side,8.85,-.8,span+2.94,.28,13.84,M.sandstone)
    f.box(lintel,6.25,-9.64,landing-36.06,2.85,4.08,M.adobe)
    f.box(lintel,8.85,-9.64,landing-36.06,.28,4.21,M.sandstone)
    if(level>=0)for(const x of banners)banner(f,x)
    const n=ceil(span/2.64)
    if(level>=-1)for(let i=0;i<n;i++){
      const x=side*(39+span*(i+.5)/n)
      f.box(x,9.13,5.53,1.63,.93,.84,M.ochre)
      if(level>0)f.box(x,10.06,5.53,1.75,.12,.98,M.sandstone)
    }
    if(level>=0){
      const a=side*53.75
      f.wall(a+4,6.58,a-4,8.23,-11.69,label('museum'))
      f.box(a,6.19,-10.75,10.8,.34,2.74,M.bronze)
      f.box(a,6.11,-11.74,9.8,.085,.17,M.warm)
      portal(f,a,side)
      f.box(u,-.53,-.8,span,.53,13.6,M.museum)
      f.box(side*(39+landing)*.5,-.53,-9.64,landing-39,.53,4.08,M.museum)
    }
  }
  f.box(0,10.85,0,2*topX,h-10.85,2*topZ,M.ochre)
  f.box(0,h,0,2*topX-.98,1.62,2*topZ-1.13,M.ochre)
  f.box(0,14.07,0,2*hall.deckX,.74,2*hall.deckZ,M.pillar)
  if(level>=-1){
    f.box(0,14.07,0,2*hall.deckX+.13,.121,2*hall.deckZ+.13,M.dou)
    f.box(0,14.58,0,2*hall.deckX+.19,.16,2*hall.deckZ+.19,M.ochre)
  }
  f.box(0,22.89,0,2*hall.w,.38,2*hall.d,M.wood)
  crest(f)
  for(let i=0;i<4;i++){
    const side=batch.facade(s,i)
    if(!(i%2))doors(side,s)
    upperHall(side,i)
    tiledRoof(side,i)
  }
  if(level>=0){
    f.box(0,-.71,0,2*w,.71,2*d,M.museum)
    gateMuseum(f,s)
    if(level>0)for(const {u,v,h,track} of s.fixtures){
      if(track)continue
      f.box(u,h-.034,v,.85,.047,.27,M.bronze)
      f.box(u,h+.012,v,.71,.011,.137,M.warm)
    }
  }
}

function banner(f,x){
  const z=-5.51
  f.rod([x,9.13,z],[x,16.28,z],.067,M.bronze,5,.048,false)
  if(f.level<1)return
  f.rod([x,16.28,z],[x,16.42,z],.093,M.gold,5,.014,false)
  const edge=(u,v)=>[x-u*1.38,15.99-v*(1.93-.69*u)-.21*u,z+.28*u*sin(x+5*u)]
  for(let j=0;j<4;j++){
    const a=j*.25,b=a+.25
    f.quad(M.rust,edge(a,1),edge(b,1),edge(b,0),edge(a,0),[a,0,b,1])
    f.quad(M.gilded,edge(a,0),edge(b,0),edge(b,-.08),edge(a,-.08))
    f.quad(M.gilded,edge(a,1.08),edge(b,1.08),edge(b,1),edge(a,1))
  }
}

function portal(f,x,side){
  if(f.level===0)f.box(x,3.98,-10,8.53,2.25,.31,M.glass)
  else for(let i=-3;i<=3;i++)f.box(x+1.055*i,3.98,-10,.08,2.25,.163,M.bronze)
  f.box(x,3.66,-10,8.53,.33,.59,M.bronze)
  f.box(x,3.53,-10.16,6.07,.12,.32,M.warm)
  for(const k of [-1,1]){
    if(f.level===0)f.box(x+3.39*k,0,-10,1.66,3.71,.32,M.glass)
    for(const u of [4.18,2.64])f.box(x+u*k,0,-10,.18,6.13,.39,M.bronze)
    f.box(x+3.39*k,.12,-10,1.66,.39,.39,M.bronze)
    f.box(x+3.39*k,1.22,-10,1.66,.14,.36,M.gold)
  }
  f.box(x,5.68,2.75,11.6,.23,.46,M.bronze)
  f.box(x,5.64,2.51,10.96,.064,.087,M.warm)
  f.box(x,2.34,2.81,9.77,2.08,.42,M.darkClay)
  f.wall(x+3.06,2.79,x-3.06,4.11,2.59,label('passage'))
  f.box(x-3.9*side,3.24,2.57,1.34,.14,.1,M.gold)
  for(const k of [-1,1]){
    f.beam(x-4.55*side,3.24,x-4.06*side,3.24+.53*k,2.57,.14,.11,M.gold)
  }
  if(f.level<1)return
  for(let i=0;i<6;i++){
    const z=-8.61+i*1.69
    f.box(x,5.91,z,8.5,.34,.17,M.wood)
  }
  for(const k of [-1,1]){
    f.box(x+k*3.8,5.79,-5,.19,.17,8.75,M.bronze)
    f.box(x+k*3.8,5.75,-5,.08,.05,8.24,M.warm)
  }
  for(const a of [44,64,72])f.box(a*side,6.12,0,7.21,.13,.21,M.warm)
}

function erodedPier(f,{u,v,w,d,h}){
  const rows=f.level>0?15:4
  function section(i){
    const t=2*i/rows-1,slump=1-.36*t**6
    const a=.15*sin(t*11+u),b=.14*cos(t*15-u)
    const z=v+t*d/2,x=u+a*.7,y=.98*h*slump+b,width=w*(1-.13*t**8)
    return [
      [x-width*.5,0,z],[x-width*.45,y*.61+a,z-.34*t],
      [x-width*.34,y+a,z-.77*t],[x,y+.15-b,z-.94*t],
      [x+width*.36,y-a,z-.77*t],[x+width*.43,y*.54+b,z-.34*t],[x+width*.5,0,z]
    ]
  }
  let a=section(0)
  for(let i=0;i<rows;i++){
    const b=section(i+1)
    for(let j=0;j<6;j++){
      const color=j<2||j>3?M.clay:M.soil
      f.quad(color,a[j],b[j],b[j+1],a[j+1])
      for(const edge of [a,b])if(i===(edge===a?0:rows-1)){
        const foot=[u,0,edge[0][2]]
        f.quad(M.clay,foot,edge[j],edge[j+1],foot)
      }
    }
    a=b
  }
  if(f.level<1)return
  for(let i=0;i<rows;i++){
    const t=2*i/rows-1,z=v+t*d*.47,a=.23+.17*cos(i*2+v)
    for(const k of [-1,1]){
      const x=u+k*(w*.47+.16*sin(z))
      f.box(x,.04,z,.54,.213+a,.77,M.brick)
      f.box(x-.06*k,.25+a,z,.52,a,.68,M.ash)
      if(i%3===0)f.box(x+.46*k,.04,z+.13,.41,.16,.52,M.brick)
    }
  }
}

function gateMuseum(f,s){
  f.floor(-34.7,16.72,34.7,-16.72,10.845,M.shadow)
  f.floor(-32.5,-13.25,32.5,13.25,.047,M.soil)
  for(const pier of s.piers)erodedPier(f,pier)
  for(const {x} of s.doors){
    f.floor(x-2.78,-11.25,x+2.78,11.25,.079,M.stone)
    if(f.level<1)continue
    for(const a of [-1,1])f.wall(x+2*a,3.35,x-2*a,4.11,16.65*a,label(x?'cross':'passage'))
  }
  if(f.level<1)return
  for(const {u,v,h,track} of s.fixtures){
    if(!track)continue
    f.box(u,h+.08,v,8.3,.25,.42,M.iron)
    f.box(u,h,v,7.6,.11,.14,M.warm)
    f.box(u,h+.31,v,.071,10.54-h,.076,M.iron)
  }
  for(let i=-5;i<=5;i++){
    const x=i*6.43
    f.box(x,9.38,0,.39,1.46,33.36,M.iron)
    f.box(x,9.26,0,.52,.14,33.36,M.bronze)
  }
  for(const [i,[x,z]] of s.cases.entries()){
    f.box(x,0,z,4.4,.88,1.2,M.wood)
    f.box(x,.88,z,4.46,.14,1.24,M.highlight)
    for(let j=-1;j<=1;j++){
      const u=x+j*1.18
      if(i%2)f.rod([u,1.29,z+.17],[u,1.29,z-.17],.267,M.tile,12)
      else{
        f.box(u,1.02,z,.81,.16,.55,M.sandstone)
        f.box(u,1.18,z,.51,.29,.32,M.clay)
      }
    }
    f.box(x,1.63,z,4.42,.08,1.2,M.bronze)
    f.box(x,1.59,z,4.2,.053,.17,M.warm)
    for(const a of [-1,1]){
      for(const b of [-1,1])f.box(x+a*2.14,1.02,z+b*.55,.048,.67,.048,M.bronze)
      f.wall(x-a*.79,.34,x+a*.79,.69,z+a*.61,label(i%2?'end':'exhibit'))
    }
  }
}
