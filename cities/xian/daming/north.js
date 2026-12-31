import {spotSeed} from '../../../src/engine/sampling.js'
import {collections} from './collections-plan.js'

const sides=[-1,1]

const {sin,cos,PI}=Math

// The June meadows and lawns differ in colour and height.
// Tint the existing terrain vertices. Keep the paths, normal field and
// collision surface intact, including the seams between terrain tiles.
const lawns=[
  {x:1587.5,z:-3734,w:68,d:74,mown:false},
  {x:1633,z:-3522,w:73,d:76,mown:true},
  {x:1554,z:-3387,w:55,d:57,mown:true,amount:.66}
]
function tintLawns(x,z,n,step,colors,usage){
  const end=(n-1)*step
  if(step>32)return
  for(const lawn of lawns){
    const {w,d,mown,amount=1}=lawn
    if(x>lawn.x+w||x+end<lawn.x-w||z>lawn.z+d||z+end<lawn.z-d)continue
    const left=Math.max(0,Math.ceil((lawn.x-w-x)/step))
    const top=Math.max(0,Math.ceil((lawn.z-d-z)/step))
    for(let j=top;j<n&&z+j*step<lawn.z+d;j++)for(let i=left;i<n&&x+i*step<lawn.x+w;i++){
      const at=j*n+i
      if(usage[at*4]||usage[at*4+3])continue
      const a=x+i*step,b=z+j*step
      const margin=Math.min(w-Math.abs(a-lawn.x),d-Math.abs(b-lawn.z))
      const t=Math.min(1,margin/17),fade=amount*t*t*(3-2*t)
      // Clipped straw interspersed with patches of green regrowth.
      const dry=spotSeed(a,b)/4294967296
      const k=3*at
      colors[k]*=1+fade*(mown?-.05+.43*dry:-.57+.38*dry)
      colors[k+1]*=1+fade*(mown?-.21-.09*dry:-.52+.08*dry)
      colors[k+2]*=1+fade*(mown?.19+.62*dry:-.32+.25*dry)
    }
  }
}

function museum(p){
  collections(p)
  p.visitors([1515,-3172],[1515,-3336],9)
  for(const side of sides){
    for(let i=0;i<11;i++){
      const v=-3186-i*13
      if(i===0||v< -3190&&v> -3216)continue
      p.tree(1515+side*(43+cos(i)),v,9+2.4*sin(i),'pine')
      p.tree(1515+side*(52+sin(i)),v-5,8+cos(i),'scholar')
      if(i%3===1)p.object('lamp',1515+side*6,v,.32,.32,5.5)
    }
  }
}

// The small palace city has separate groups around the model pond. Keep
// the winding footpaths, including the spur ending at x=1759, open.
function miniature(p){
  p.object('sign',1686,-3293,3.4,.25,2.36,{inscription:'model'})
  const groups=[
    [1707,-3263,5,4],[1749,-3263,1,4],[1770,-3263,2,4],
    [1792,-3263,1,4],[1682,-3336,2,4],[1741,-3306,3,1],
    [1737,-3370,2,2],[1712,-3380,2,1],[1788,-3365,2,3]
  ]
  for(const [x,z,n,m] of groups){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const u=x+(i-(n-1)*.5)*10,v=z+(j-(m-1)*.5)*11.5
      const court=(i+j*3+x)%7
      const h=court===2?1.85:.95+.21*cos(i+j*2)
      p.object('model',u,v,8.7,9.8,h,{h,y:p.data.land(u,v)+.17,court})
      if(court%3!==2)continue
      for(const k of sides)p.tree(u+k*3.41,v+2.53,1.26+.45*cos(i+k),'shrub')
    }
  }
  for(const x of [1703,1754]){
    p.object('modelGate',x,-3235,10.2,2.26,2.23)
    p.pave(x,-3232.46,13.6,2.68,'stone')
  }
  p.pave(1738,-3264,5.8,62,'stone')
  p.visitors([1688,-3297.6],[1779,-3297.6])
  p.visitors([1738,-3295],[1738,-3235],7)
  overlook(p)
}

// The visitor walkway stands on columns. Leave both paths underneath it
// traversable, including directly beneath its side rails.
function overlook(p){
  const x=1728,z=-3228.43,base=p.data.land(x,z),rise=3.22,y=base+rise
  const s=p.site('overlook',x,z,78,3.2,{y:base,rise,legs:[]})
  p.plot(s,101,7)
  p.plot(s,78,3.2,()=>y)
  p.roof(s,0,0,78,3.2,rise,rise-.32)
  for(const k of sides){
    const a=x+39*k,b=a+8.87*k,foot=p.data.land(b,z)+.13
    // A flat approach separates the raised paving from the first riser.
    p.pave(b+k,z,2,3.2,'stone',.13)
    p.run([b,z],[a,z],3.2,foot,y,'stone')
    p.rail(x-39,z+k*1.54,x+39,z+k*1.54,y,'iron',0,rise)
    for(const j of sides)p.rail(b,z+j*1.54,a,z+j*1.54,foot,'iron',y-foot)
  }
  for(let i=-5;i<=5;i++)for(const k of sides){
    const u=i*7.56,v=k*1.15
    p.block(s,u,v,.22,.22,rise-.3)
    s.legs.push([u,v])
  }
  p.visitors([1690,z],[1766,z],9)
}

function grasses(p,x,z,width,depth,count){
  for(let i=0;i<count;i++){
    const a=x+sin(i*2.71)*.5*width,b=z+cos(i*3.87)*.5*depth
    for(let j=0;j<6;j++){
      const u=a+sin(j*2+1)*.61+j*.51,v=b+cos(j)*.57
      p.tree(u,v,.47+.26*sin(i*3+j),'grass')
      if(j===3)p.site('sedges',u,v,3.1,1.65,{y:p.data.land(u,v),angle:sin(i*2.42)})
    }
  }
}

function remains(p,x,z,w,d,h,inscription){
  const site=p.object('earth',x,z,w,d,h,{h,inscription})
  if(!inscription)return
  p.plot(site,w+22,d+28)
  p.object('marker',x+6,z+d*.5+4.1,3.6,.93,1.07,{inscription})
}

// Frames consist of a thick reveal, a dark folded information panel and,
// at Xuanzheng, a bronze leaf sloping towards the visitor. Their oblique
// edges, aperture and sill are inferred jointly from three photo views.
function viewingFrame(p,x,z,inscription,angle=0){
  const tower=inscription==='wangxian',opening=tower?.87:1.484
  const width=tower?2.28:3.624,height=2.92
  const offset=tower?1.24:.74,lift=tower?.16:.08
  p.pave(x-sin(angle)*offset,z+cos(angle)*offset,width+3.17,tower?4.8:4,'brick',lift+.002,angle)
  const s=p.object('viewer',x,z,width,tower?.33:.332,height,{
    angle,inscription,tower,opening,height,y:p.data.land(x,z)+lift,
    sill:tower?.68:.505,bevel:tower?.26:.321,head:tower?2.845:2.815,panels:[]
  })
  function panel(dx,dz,side){
    const turn=Math.atan2(dz,dx)
    const [u,v]=p.point(s,(s.w+dx*.5)*side+.062*sin(turn),s.d+side*dz*.5-.062*cos(turn))
    const leaf={x:u,y:s.y,z:v,w:Math.hypot(dx,dz)*.5,d:.062,angle:angle+turn,side}
    s.panels.push(leaf)
    p.block(leaf,0,0,2*leaf.w,2*leaf.d,height)
    p.plot(leaf,2*leaf.w+.22,.42)
  }
  panel(tower?.88:1.13,tower?.32:.56,-1)
  if(!tower)panel(.71,.302,1)
}

// A boardwalk surrounds the slightly higher stone bed. The north and
// south returns of the stairs leave the perimeter walk uninterrupted.
function zichen(p){
  const x=1511.2,z=-3631,deck=p.data.land(x,z)+1.58,y=deck+.9
  const s=p.slab(x,z,53.4,34.8,deck,.34,'plank',{stage:true})
  p.plot(s,127,85)
  for(let i=0;i<16;i++){
    const v=z-27+i*4.1,u=x-41+5*sin(i)
    if(Math.abs(v-z-15.5)>2.9)p.tree(u,v,12.6+4.34*cos(i*.79),i%2?'poplar':'scholar')
    p.tree(u-8,v-4,10.73+1.73*sin(i),'plane')
  }
  grasses(p,x+61,z+50,64,61,41)
  grasses(p,x-24,z+37,29,27,24)
  // Open meadow between Zichen East Road and the lakeside walk in
  // the June view. Suppress generic park groves between the paths.
  const meadow=p.site('meadow',1587.5,-3734,122,125)
  p.plot(meadow,132,146)
  p.slab(x,z,7.2,21.92,y,.9,'stone')
  for(const k of sides){
    p.slab(x+k*13.42,z,19.64,27.26,y,.9,'stone')
    p.flight(x,z+k*13.63,z+k*10.96,7.2,deck,y)
    const foot=z+(k<0?-31.6:28.5),base=p.data.land(x,foot)+(k<0?.12:.148)
    const edge=z+k*17.4,u=x+k*45.7,a=x+k*26.7
    const low=p.data.land(u,z+15.5)+.12
    p.flight(x,foot,edge,6.72,base,deck,'incline').boardwalk=true
    p.run([u,z+15.5],[a,z+15.5],3,low,deck,'incline').boardwalk=true
    p.rail(a,z-17.3,a,z+14,deck,'plank')
    for(const j of sides){
      p.rail(a,z+j*17.3,x+k*3.36,z+j*17.3,deck,'plank')
      p.rail(x+j*3.36,foot,x+j*3.36,edge,base,'plank',deck-base)
      const b=z+15.5+j*1.5
      p.rail(u,b,a,b,low,'plank',deck-low)
    }
  }

  // Only the northwest diagonal continues up to the ridge. The separate
  // stub above the northeast corner is visible through the Wangxian frame.
  const frame=p.site('outline',x,z,44.86,22.06,{
    y,angle:PI,ridge:6.72,peak:19.3,upper:12.72,lower:6.33,
    core:5.17,bay:5.95,tie:10.27,posts:[],beds:[]
  })
  const {w,d,ridge,peak,upper,lower,core,bay,tie}=frame
  function post(u,v,h,red=false){
    frame.posts.push({u,v,h,red})
    p.block(frame,u,v,.91,.91,h)
  }
  for(const k of sides){
    for(let i=-2;i<=2;i++)post(k*w,i*d/2,i===2*k?upper:lower)
    for(const j of sides){
      for(let i=1;i<=3;i++)post(k*i*w/4,j*d,k<0&&j>0&&i===3?upper+1.12:lower)
      post(k*core,j*bay,tie,true)
    }
    post(k*core,0,tie,true)
    post(k*ridge,0,peak)
  }
  // The trees root in protective fill above the archaeological surface.
  for(const [u,v,h,kind] of [
    [-15.63,-5.5,15.43,'poplar'],[-18.84,3.35,16.48,'poplar'],
    [-10.22,5.15,10.76,'scholar'],[10.27,-6.02,13.22,'poplar'],
    [16.16,-3.4,8.81,'scholar']
  ]){
    frame.beds.push([u,v])
    p.block(frame,u,v,2.64,2.64,.43)
    const [a,b]=p.point(frame,u,v)
    p.trees.push({x:a,z:b,y:y+.31,h,kind,width:.84,tint:[.57,.71,.91]})
  }
  p.object('sign',x+6.2,-3603,2.8,.27,2.36,{inscription:'zichen'})
  p.visitors([1490,z+14.7],[1533,z+14.7])
}

function linde(p){
  const x=960.6,y=p.data.land(x,-3977)+2.1
  p.slab(x,-3981,82,136,y,3.5,'brick')
  p.flight(x,-3924.5,-3929,6,y,y+.95)
  for(const [foot,edge] of [[-3905,-3913],[-4060,-4049]]){
    p.pave(x,foot+Math.sign(foot-edge),7,2,'brick',.1)
    p.flight(x,foot,edge,7,p.data.land(x,foot)+.1,y)
  }
  for(const z of [-3942,-3981,-4020]){
    p.slab(x,z,60,26,y+.95,.95,'brick',{bases:[9,4]})
    p.flight(x,z-17.5,z-13,6,y,y+.95)
    if(z!==-3942)p.flight(x,z+17.5,z+13,6,y,y+.95)
  }
  for(const side of sides){
    for(const z of [-3951,-4033])p.slab(x+side*46,z,10,9,y,3.5,'brick')
    p.slab(x+side*51,-3992,20,31.5,y,3.5,'brick',{bases:[3,5]})
    p.visitors([x+side*35,-3920],[x+side*35,-4038],13)
  }
  p.object('sign',970,-3907,3,.35,2.36,{inscription:'linde'})
}

// The mapped shoulder and the exposed remnant above it are distinct.
// The two glass-window views and the long-lens view suggest roughly
// 5 m above today's lawn at the shoulders and 8 m at the centre.
function wangxian(p){
  const x=1625.4,z=-3547,h=5
  const bank=p.object('wangxian',x,z,23.3,24,h,{h})
  p.plot(bank,45,52)
  // Mown lawn from the eastern footpath to the foot of the mound.
  p.plot({x:1638,z:-3510,angle:0},55,110)
  p.site('meadow',1641,-3504,37,55,{mown:true})
  const crest=p.block(bank,-.98,.46,11,9.76,h+2.64)
  crest.roofY=(u,v)=>{
    const r=Math.hypot((u-x+.98)/5.5,(v-z-.46)/4.88)
    return bank.y+h+Math.max(0,2.64-1.48*r**3)
  }
  for(let i=0;i<19;i++){
    const u=x-1+3.23*cos(i),v=z+.46+2.75*sin(i)
    p.tree(u,v,.81+.46*cos(3.16*i),'shrub',bank.y+h+2.01)
  }
  p.object('marker',x+6,z+16.1,3.6,.93,1.07,{inscription:'wangxian'})
  p.object('camera',1611.68,-3487.4,.22,.22,6.11)
  for(const [u,v] of [[1622.2,-3522.16],[1632.77,-3517.21]])p.object('groundLight',u,v,.77,.56,.91)

  const y=p.data.land(1605,-3531.5)+.91
  p.slab(1605.1,-3531.5,24.2,4.51,y,.29,'plank',{observation:true})
  const foot=p.data.land(1588,-3531.5)+.14
  p.run([1588,-3531.5],[1593,-3531.5],4.51,foot,y,'plank')
  for(const k of sides){
    const v=-3531.5+k*2.17
    p.rail(1588,v,1593,v,foot,'plank',y-foot)
    p.rail(1593,v,1617.12,v,y,'rope')
  }
  p.rail(1617.12,-3533.67,1617.12,-3529.33,y,'rope')
  p.visitors([1594,-3531.5],[1615,-3531.5],11)
}

export function courts(p){
  p.tintLawns=tintLawns
  museum(p)
  miniature(p)
  // The historic avenue still cuts between these two banks.
  remains(p,1819.55,-3094,27.6,58,4.2)
  remains(p,1850.47,-3094,21.22,58,4.2)
  remains(p,1176,-3442,29.8,50.1,3.35,'guangshun')
  remains(p,1839.5,-3448,33,54.3,3.16,'chongming')
  for(const [a,b,z] of [[1199,1318,-3442],[1323,1327,-3442],[1332,1341,-3442],
    [1678,1811,-3445],[1865,1908,-3446]]){
    remains(p,(a+b)/2,z,b-a,5.6,2.64)
  }
  remains(p,1512.3,-3453,64.6,38.3,3.32,'xuanzheng')
  wangxian(p)
  p.plot({x:1513,z:-3470,angle:0},195,277)
  p.pave(1513,-3346,4.1,15,'plank',.14)
  p.pave(1512,-3385,84,4,'plank')
  p.pave(1470,-3446,4,122,'plank',.166)
  p.pave(1490.6,-3507,45.2,4,'plank')
  p.pave(1511,-3555.5,4.4,94,'plank',.148)
  p.site('meadow',1556,-3359,41,43,{mown:true})
  grasses(p,1494,-3417,33,22,23)
  grasses(p,1532,-3407,32,21,29)
  grasses(p,1619,-3522,42,19,31)
  grasses(p,1594,-3548,14,26,17)
  for(const x of [1619,1635]){
    const z=-3531+sin(x)*2.6
    p.object('lamp',x,z,.21,.21,5.41)
  }
  p.pave(1585,-3535,6.1,28,'plank',.14)
  p.pave(1571.8,-3519.8,32.5,4.6,'plank',.176)
  for(const k of sides){
    const u=1585+k*3,z=-3522
    const y=p.data.land(u,z)+.14
    const to=k<0?-3549:-3529.33
    p.rail(u,z,u,to,y,'plank',p.data.land(u,to)+.14-y)
    if(k>0){
      const start=p.data.land(u,-3533.67)+.14
      p.rail(u,-3533.67,u,-3549,start,'plank',p.data.land(u,-3549)+.19-start)
    }
  }
  // The two eyes fitted to the frame fall beside OSM footway
  // 292406138. A low brick pad meets the higher aggregate path.
  // At grade the printed hall would float above the distant shoulder.
  p.pave(1594.59,-3329.985,139.74,7.68,'aggregate',.17,-.00179)
  // Facing northwest from the museum footpath. On the central axis
  // the Zichen ridge would be hidden behind the Xuanzheng print.
  viewingFrame(p,1560.1,-3335.12,'xuanzheng',-.35)
  // Looking northwest from the path east of the mound puts the distant
  // steel ridge immediately inside the left edge of the glass.
  viewingFrame(p,1652.8,-3473,'wangxian',-.319)
  p.visitors([1470,-3392],[1470,-3504],14)
  p.visitors([1511,-3512],[1511,-3599],12)
  for(const z of [-3406,-3444,-3483,-3525,-3574]){
    p.object('lamp',z> -3500?1466:1507,z,.25,.25,5.5)
  }
  for(const side of sides){
    for(const v of [-3530,-3560,-3590,-3620]){
      remains(p,1402+side*27,v,14.6,19.5,2.44)
    }
    remains(p,1402,-3578+side*31,32,21.4,2.61,'yanying')
  }
  zichen(p)
  linde(p)
}

export function lakeside(p){
  p.pave(1511,-3717.8,5.4,110.4,'stone')
  p.pave(1511,-3805.1,4.4,64.2,'stone')
  p.pave(1495,-3839.5,32,4.8,'stone',.135,.16)
  p.visitors([1511,-3668],[1511,-3770],12)
  for(const side of sides)for(let i=0;i<14;i++){
    const z=-3680-11.8*i
    if(side<0||i>=2)p.tree(1511+side*(11+2*sin(i)),z,9.3+2.1*cos(i),'scholar')
    if(i%3===0)p.object('lamp',1511+side*4,z,.25,.25,5.5)
  }
  // Connect to the shore from the north side of the surveyed lakeside path.
  const x=1434,z=-3900,y=p.data.water(x,z)+1.18,top=p.data.land(x,-3881)+.11
  p.flight(x,-3892,-3881,4.8,y,top,'plank')
  p.slab(x,z,22,16,y,.38,'plank',{pier:true})
  p.rail(x-11,z-8,x+11,z-8,y,'plank')
  for(const side of sides){
    p.rail(x+side*11,z-8,x+side*11,z+8,y,'plank')
    p.rail(x+side*11,z+8,x+side*2.4,z+8,y,'plank')
    p.rail(x+side*2.4,z+8,x+side*2.4,-3881,y,'plank',top-y)
    p.object('bench',x+side*7,z+3,3.12,.74,.94,{angle:PI,y})
    p.object('lamp',x+side*9,z+6,.28,.28,5.5,{y})
  }
  p.visitors([1425,-3905],[1443,-3905],6)
  p.object('sign',1439,-3876,2.8,.3,2.36,{inscription:'taiye'})
  const {shore}=p.data
  for(const x of [1382,1403,1416,1448,1478,1502,1519]){
    const z=-3872+4*sin(x)
    if(shore.signed(x,z)>1.36)p.tree(x,z,9+sin(x),'willow')
  }
  // Clumps emerge from the shallow margin. Use the same signed water
  // boundary as the swimmer, leaving the timber landing entirely open.
  for(let i=0;i<47;i++){
    const x=1340+4.86*i
    if(Math.abs(x-1434)<13||i%7>4)continue
    for(let z=-3867;z> -3920;z-=1.5){
      const distance=shore.signed(x,z)
      if(distance>-.38||distance< -2.16)continue
      p.site('sedges',x,z,4.83,1.74,{y:shore.level(x,z),angle:.42*sin(i),wet:true})
      break
    }
  }
}
