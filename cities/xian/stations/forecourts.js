import {ground,signs,street,channel,banks,bankBase,pool} from './plan.js'

function plant(s,x,z,w=5,d=5,h=8){
  const y=ground(s,x,z)
  s.block(x,z,w,d,0,y+.54)
  s.part('planter',x,z,{w,d,y})
  function tree(u,v,kind,h){
    const [x,z]=s.world(u,v)
    s.table.trees.push({x,z,y:s.y+y+.45,kind,h})
  }
  const n=Math.ceil(w/1.45),m=Math.ceil(d/1.55)
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const a=x+w*((i+.5)/n-.5),b=z+d*((j+.5)/m-.5)
    tree(a,b,'shrub',.7+.13*Math.sin(a+2*b))
  }
  if(h)tree(x,z,d>w?'ginkgo':'scholar',h+.85*Math.cos(z))
}

function light(s,x,z,tall=false){
  const y=ground(s,x,z)
  s.part('light',x,z,{y,tall})
  s.block(x,z,.48,.48,0,y+(tall?15:5.3))
}
function kiosk(s,x,z,side,bus=false){
  const y=ground(s,x,z)
  s.block(x,z,6.2,2.5,0,y+3.16)
  s.part('kiosk',x,z,{y,side,bus})
}

function rank(s,x,z,n,side,bus=true){
  const w=bus?12:4.72,d=bus?2.53:1.87
  s.part('rank',x,z,{n,side,bus})
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)*.5)*(w+1.34)
    s.block(u,z,w-.05,d,0,ground(s,u,z)+(bus?3.2:1.54))
  }
}

function directions(s,z,side){
  const old=s.id==='old'
  const offset=old?18.56:side>0?25.5:16.25,post=z+side*(old?7:1)
  const lane=old&&side<0?10.1:7.7
  const walkTo=old?(side>0?203:-284):side>0?589:-390
  const door=side>0?s.south:-s.north
  for(const sign of signs)s.block(sign*offset,post,.22,.22,0,4.48)
  const guides=signs.map(sign=>{
    const u=sign*lane,end=door-side*12
    if(!old&&side>0&&sign<0){
      return [[u,walkTo],[u,407],[-20,407],[-20,352],[-28,352],[-28,278],[u,278],[u,end]]
    }
    return [[u,walkTo],[u,end]]
  })
  s.part('guidance',0,z,{side,offset,post,guides,door})
  for(const points of guides)for(let i=1;i<points.length;i++){
    const [x,v]=points[i]
    const end=i===points.length-1?door+side*2:v
    s.path(...points[i-1],x,end,null,old&&side>0?3.32:4.7)
  }
}

function riverwalk(s){
  const {west,east,near,far,turn,landing}=channel
  const xs=[-113,west,east,113],zs=[s.south,near,far,219.6]
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    if(i===1&&j===1)continue
    const w=xs[i+1]-xs[i],d=zs[j+1]-zs[j]
    s.plaza(xs[i]+w/2,zs[j]+d/2,w,d,street,true)
  }
  s.plaza((west+turn)/2,(landing+far)/2,turn-west,far-landing,street,true)
  for(const [x,z,w,d] of banks){
    // A camera at water level must hit the retaining wall as well.
    const wall=s.block(x+w/2,z+d/2,w||.52,d||.52,0,1.26)
    wall.baseY+=bankBase
    wall.h-=bankBase
  }
  s.part('balustrade',(west+east)/2,(near+far)/2)
  for(const u of [-57.5,-38,-20]){
    const y=ground(s,u,200.4)
    s.block(u,200.4,3.86,.72,0,y+.46)
    s.part('bench',u,200.4,{y})
  }
  s.path(-60,202,-23,202,null,4.97)
}

function jiefang(s){
  riverwalk(s)
  s.plaza(-105.5,152.25,69,3.5)
  s.plaza(-126.5,157.25,27,6.5)
  s.plaza(108,152.25,74,3.5)
  s.plaza(130,183,34,58)
  s.plaza(188,192.25,65,44.5)
  s.plaza(-164,177.5,65,14)
  s.plaza(-169,209.3,70,11)
  // Continue the footway east of the station footbridge, ending
  // before the bus turnaround at v=166.9.
  s.plaza(194,159.5,94,9)
  s.plaza(261,125,13,56)
  for(const sign of signs){
    light(s,sign*60,191,true)
    light(s,sign*97,172)
    light(s,sign*21,176)
    for(const x of [32,46,75,86])plant(s,sign*x,171,8.2,4.5,x===32?5:8.2)
    for(const x of [28,48,76,87]){
      const bank=sign<0&&x<64
      plant(s,sign*x,bank?199.45:206,8,bank?3.7:6)
    }
    kiosk(s,sign*68,181,1)
    for(const x of [2.76,4.9,6.32,9.52,10.91,12.3,14.53]){
      s.block(sign*x,167.75,.24,.24,0,.98)
      s.part('bollard',sign*x,167.75)
    }
  }
  for(const z of [187,196])s.path(-90,z,90,z,null,3.8)
  s.path(0,213,90,213,null,3.8)
  s.path(74,161,239,161,null,5.1)
  rank(s,-166,175,4,-1)
  rank(s,-166,210,4,1)
  rank(s,189,182,4,1)
  rank(s,189,194,7,-1,false)
  rank(s,189,202,7,-1,false)
  kiosk(s,133,171,1,true)
  light(s,162,186)
  light(s,214,186)
  light(s,-153,180)
  for(const x of [170,185,200,215,237,249])plant(s,x,x<230?158:151,4,4,7.2)
  directions(s,196,1)
  s.plaza(144.5,134.5,6,37)
}

function danfeng(s){
  const depth=290-s.north
  s.plaza(154,-290+depth/2,376,depth)
  s.plaza(-94,-290+depth/2,120,depth,.036)
  s.plaza(128,-140.5,36,35)
  // Canopies stand over the two long strips in the survey.
  for(const x of [-26,305]){
    s.part('arcade',x,-214)
    s.block(x,-214,12,78,4.6,5.21)
    for(const a of signs)for(let i=0;i<=7;i++){
      s.block(x+4.8*a,-249+i*10,.47,.47,0,4.74)
    }
  }
  for(const z of [-186,-227,-251]){
    // Set the two western lamps back from the 6.4 m exit lane
    // where its centreline bends at (−55, −254).
    const west=z===-186?-178:z===-251?-248:z
    light(s,-110,west,z===-227)
    light(s,z===-251?-56:-54,west,z===-227)
    for(const x of [54,103,174,235,281])light(s,x,z,z===-227)
    s.path(-90,z+5,279,z+5,null,6)
  }
  for(const x of [-92,-76,73,89,172,189,224,242,266]){
    for(const z of [-198,-213,-240])plant(s,x,z,9,6,7.25)
  }
  for(const x of [133,151])s.path(x,-174,x,-284,null,4.9)
  directions(s,-226,-1)
  kiosk(s,-57,-170.5,-1)
  kiosk(s,56,-170.5,-1)
}

// OSM ways 288251201 and 288251207 run below the path at v=565 and
// 574. Leave the two ramp mouths clear at u=85 and −93. The planted
// walks between the buildings on square 418051107 are estimates.
function yuanshuo(s){
  s.plaza(0,464.5,24,105)
  s.plaza(-51,518,78,6)
  s.plaza(34.5,521,93,8)
  s.plaza(0,543.5,24,37)
  s.plaza(-85,541.5,8,41)
  s.plaza(77,543.5,8,37)
  s.plaza(0,569,178,14)
  // The park footpath 1414616242 meets sidewalk 1414616244 at (−2,590).
  s.plaza(0,583,24,14)
  s.plaza(-85,581.5,8,11)
  s.plaza(65,585,8,18)
  // Link the two groups of outbuildings back to the main forecourt.
  s.plaza(-44,471,64,6)
  s.plaza(-69,440,8,56)
  s.plaza(42,467.5,60,6)
  s.plaza(68,438.25,8,52.5)
  for(const sign of signs){
    const x=10.36*sign
    for(const z of [420,439,459,485,503,534,553])plant(s,x,z,2.92,6.2,7.8)
    for(const z of [429,450,476,495,511,543])light(s,x,z)
    for(const u of [24,41,58,72]){
      const z=sign>0?573:565
      plant(s,sign*u,z,6.4,4.32,8.2)
      light(s,sign*u,sign>0?565:573)
    }
  }
  for(const z of [518,569])s.path(-85,z,77,z,null,9)
  s.path(-85,518,-85,586,null,9)
  s.path(77,518,77,569,null,9)
  s.path(65,569,65,593,null,9)
}

// The flower bed in South Square follows way 1414616237. The planting,
// jet heights and walks around the two features are estimates.
function gardens(s){
  const ring=[
    [5.28,298.80],[2.90,295.84],[0.40,294.29],[-1.32,295.68],[-1.61,294.92],
    [0.25,290.91],[-2.67,287.20],[-7.48,289.47],[-8.30,291.69],[-9.14,291.40],
    [-10.31,288.82],[-15.88,287.28],[-17.88,292.67],[-17.39,294.11],[-15.76,295.00],
    [-16.55,296.20],[-18.37,295.50],[-22.85,300.35],[-20.06,302.31],[-17.43,303.52],
    [-15.49,303.60],[-15.06,304.31],[-16.79,305.54],[-15.24,311.26],[-8.84,310.10],
    [-8.16,308.13],[-7.53,308.07],[-6.50,311.21],[-2.12,311.67],[-0.04,306.12],
    [-0.45,304.03],[-1.79,303.64],[-1.36,302.49],[0.78,303.48]
  ]
  const beds=[[-.07,299.1],[-4.11,306.52],[-11.96,306.68],[-16.57,299.9],
    [-13.13,292.1],[-4.57,292.47],[-8.57,299.4]]
  const wall=s.data.obstacle(ring.flatMap(p=>s.world(...p)),s.y,street+.49)
  wall.roofY=(a,b)=>{
    const u=s.across(a,b),v=s.along(a,b)
    let r=Infinity
    for(const [x,z] of beds)r=Math.min(r,Math.hypot(u-x,v-z))
    return s.y+street+.49+Math.max(0,Math.min(.58-.14*r,.81-.25*r))
  }
  s.part('flowerbed',-8.57,299.4,{ring,beds})
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9
    const [x,z]=s.world(-8.57+4.08*Math.cos(a),299.4+4.08*Math.sin(a))
    s.table.trees.push({x,z,y:s.y+street+.38,kind:'shrub',h:.58+.1*Math.cos(i*3)})
  }
  const {x,z,w,d,rim,water}=pool
  const basin=s.block(x,z,w,d,0,rim)
  basin.roofY=(a,b)=>{
    const edge=Math.min(w/2-Math.abs(s.across(a,b)-x),d/2-Math.abs(s.along(a,b)-z))
    return s.y+(edge<.44?rim:water)
  }
  s.part('fountain',x,z,pool)

  const yaw=Math.atan2(s.s,s.c)
  s.path(-15,380,-3,380,null,2.31).waiting=yaw+Math.PI
  s.path(-19,315,-4,315,null,2.78).waiting=yaw
  s.path(-3.1,582,-.2,416,null,7.3,true)
  s.path(4,410,12.5,324,null,6.3,true)
  s.path(11.7,316,2.4,258,null,5.2,true)
  s.path(-20.3,343,-6.8,323,null,5.6,true)
  s.path(145,315.6,284,315.6,null,5.7,true)
}

function express(s){
  yuanshuo(s)
  gardens(s)
  // End the flat section where the station grade starts to blend out.
  for(const [x,w] of [[0,318],[223,128]]){
    s.plaza(x,322.5,w,145)
    s.plaza(x,403.5,w,17)
  }
  s.plaza(0,-333.5,274,157)
  s.plaza(213,-343.5,152,137)
  s.plaza(175,-221.5,100,33)
  for(const side of signs){
    for(const sign of signs){
      light(s,sign*49,side*290,true)
      light(s,sign*93,side*323,true)
      light(s,sign*122,side*379,true)
      for(const z of [287,335,367,397]){
        const x=side>0&&z===335?29.8:25
        light(s,sign*x,side*z)
      }
      for(const z of [312,329,346,363,380,397]){
        // Open a gap in each row where the mapped elliptical walk
        // and its northwestern spur cut through the tree grid.
        for(const x of [35,72,110]){
          if(side<0&&sign>0&&(x===72&&z===363||x===110&&z===346))continue
          plant(s,x*sign,z*side,7,9,9)
        }
      }
      kiosk(s,sign*42,side<0?-286:277,side)
      s.path(sign*55,side*301,sign*55,side*393,null,7)
    }
    for(const z of [282,side>0?319:303,354])s.path(-121,z*side,side>0?156:207,z*side,null,6)
    directions(s,329*side,side)
    for(const z of [310,348,374,398]){
      light(s,232,z*side)
      plant(s,279,z*side,9,5,8)
    }
    for(const z of [320,339,358,390])rank(s,248,z*side,4,side,z!==390)
    kiosk(s,215,side*369,side,true)
    kiosk(s,215,side*310,side,true)
  }
  // The surveyed switchback path runs from u=149 to 170.
  for(const x of [134,180])plant(s,x,-397,9,4,6)
  for(const x of [102,137,174]){
    s.path(x+1.84,-292,x+1.84,-379,null,5)
    light(s,x,x===102?-298:-301)
    light(s,x,-367)
  }
  s.part('ellipse',146,-333)
  for(const z of [301,322,342,363,380,398])rank(s,186,z,6,1,false)
  rank(s,166,-233,5,-1,false)
  s.path(125,-237,225,-237,null,5.4)
}

export function forecourts(s){
  if(s.id==='north')express(s)
  else{
    jiefang(s)
    danfeng(s)
  }
}
