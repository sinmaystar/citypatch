import {museum} from './museum.js'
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
  // The precast skins meet at the centres of the piers.
  if(level>0)for(const k of [-1,1]){
    for(const u of [6.1,18.3,30.5]){
      const x=u*k,pt=(a,y)=>[x+a,y,z(y)+.012]
      f.quad(M.aged,pt(-.026,0),pt(.026,0),pt(.026,h),pt(-.026,h))
      f.quad(M.pillar,pt(.026,0),pt(.047,0),pt(.047,h),pt(.026,h))
    }
  }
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
        f.rod([u,v,leaf],[u,v,leaf+.126],.153,M.aged,6,.098,false)
        f.wall(u-.086,v-.086,u+.086,v+.086,leaf+.126,M.nail)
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
      if(front||i&&i<count&&abs(post)>2.52)f.box(post,14.79,ledge,.132,1.01,.132,M.pillar)
      if(f.level>1&&(i===0||i===count))f.box(post,15.78,ledge,.181,.16,.181,M.bronze)
    }
    if(f.level>1)for(let i=0;i<count*4;i++){
      const x=((i+.5)*2/(count*4)-1)*half
      if(front||abs(x)>2.52)f.box(x,14.8,ledge,.039,.68,.042,M.pillar)
    }
    for(const y of [15.04,15.33,15.62]){
      if(front)f.box(0,y,ledge,half*2,.072,.098,M.pillar)
      else for(const k of [-1,1])f.box(k*(half+2.52)*.5,y,ledge,half-2.52,.072,.098,M.pillar)
    }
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
  for(const k of [-1,1]){
    for(const [a,b] of [[-d,-4.72],[4.72,d]]){
      const l=a===-d?-topZ:a,r=b===d?topZ:b
      f.quad(M.podium,[k*w,0,b],[k*w,0,a],[k*topX,h,l],[k*topX,h,r])
      const start=Math.max(a,-16.72),end=Math.min(b,16.72)
      f.quad(M.iron,[k*37.64,0,start],[k*37.64,0,end],[k*34.14,h,end],[k*34.14,h,start])
      const z=a===-d?b:a
      f.quad(M.ochre,[k*37.64,0,z],[k*w,0,z],[k*topX,h,z],[k*34.14,h,z])
    }
    f.box(k*36.54,7.48,0,2.26,3.37,9.44,M.iron)
    const lintel=w-retreat*7.48/h
    f.quad(M.podium,[k*lintel,7.48,4.72],[k*lintel,7.48,-4.72],
      [k*topX,h,-4.72],[k*topX,h,4.72])
  }
  museum(batch,s,f)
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
    if(level>0)for(const {u,v,h,track} of s.fixtures){
      if(track)continue
      f.box(u,h-.034,v,.85,.047,.27,M.bronze)
      f.box(u,h+.012,v,.71,.011,.137,M.warm)
    }
  }
}
