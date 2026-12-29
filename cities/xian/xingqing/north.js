const {PI,sin,cos}=Math

// The arch at OSM node 1703824040 is set back from Xianning West Road.
// Its sliding grille is retracted so both the street and side walks stay open.
function gate(d){
  const x=3310.875,z=963.85
  const s=d.add('gate',x,z,{w:28,d:6,angle:PI})
  d.plot(s,150,22)
  d.block(s,0,0,.52,.95,5.25)
  d.block(s,0,0,1.81,1.44,5.25,3.51)
  for(let i=-7;i<7;i++){
    const u=(i+.5)*2
    d.block(s,u,.0147*u*u,2.02,5.76,7.41,5.25)
  }
  for(const sign of [-1,1]){
    d.block(s,sign*14,.11,8,6.8,5.42)
    d.block(s,sign*8.76,-.38,2.31,.53,1.74)
    d.block(s,sign*7.68,1.24,.3,.3,1.08)
    d.block(s,sign*6,2,.48,.48,.66)
    d.mass('fence',x+sign*30,959.61,23.96,.35,1.86)
    d.route([x+sign*4.8,954],[x+sign*4.8,981],5.2)
    for(let i=0;i<4;i++)d.tree(x+sign*(12.62+i*8.65),972.67+.7*sin(i),16.6+sin(3.7*i))
  }
  d.mass('booth',3300.82,977.85,9.7,5.1,3.36)
  d.mass('shop',3270,964.84,49.9,5.87,4.25,{angle:PI,n:8})
  d.mass('shop',3342.3,964.17,26.32,5.87,4.25,{angle:PI,n:4})
  d.mass('post',3368.6,966.16,25.94,10.67,7.86,{angle:PI})
  d.mass('booth',3367.03,958.34,11.24,4.96,3.22)
  d.mass('class',3225.63,967.18,38.2,22.65,12.2,{angle:PI,n:10})
  d.mass('class',3401.45,963.66,39.25,16.93,12.2,{angle:PI,n:10})
  d.court(3270.22,957.5,48.9,8.46,'sidewalk')
  d.court(3344.93,957.13,30.2,7.9,'sidewalk')
  d.bikeStand(3285,956.13,10)
  d.bikeStand(3341,957.1,8)
  d.lamp(3293.1,956.9)
  d.lamp(3330.49,955.9)
}

function central(d){
  const x=3314.8,y=d.grade(x,1034.7)+.82
  d.mass('class',x,1054.89,127.4,19.98,12.41,{y,n:32,angle:PI})
  const hall=d.hall('central',x,1041.06,18.12,7.68,4.28,y,4.32,PI)
  d.mass('portico',x,1041.06,18.12,7.68,14.16,{y,base:4.28,angle:PI})
  const porch=d.add('porch',x,1035.84,{y,w:18.12,d:2.76})
  d.slab(porch,porch.w,porch.d)
  for(const u of [-7.55,-4.47,4.47,7.55])d.block(hall,u,4.93,.67,.67,8.99)
  d.steps(x,1033.32,17.82,2.28,y,6,PI)
  d.mass('link',3314.16,1079.7,9.14,29.64,10.91,{base:4.56})
  d.mass('class',3314.91,1106.15,88.66,16.54,12.41,{n:24})
  for(const sign of [-1,1]){
    const x=sign<0?3233.16:3395.45
    d.mass('class',x,1054.16,77.88,sign<0?12.82:16.2,12.41,{n:20,angle:sign*PI/2})
    const centre=sign<0?3199.66:3429.08
    for(const z of [1023.55,1085.05]){
      d.mass('class',centre,z,52.4,z<1050?16.3:15.51,12.41,{n:13,angle:z<1050?PI:0})
    }
    for(let i=0;i<6;i++){
      const u=3311.14+sign*(17.7+i*8.63)
      d.tree(u,1031.3+1.77*sin(i),11+2*cos(3*i),'scholar')
      if(i%2&&i<5)d.bikeStand(u-.24,1037.88,8)
      d.tree(u,996+5.6*sin(i*2),14+cos(3*i))
    }
    const a=3311.1+sign*6.68
    d.hedge(a,1003.1,1.32,25.8)
    for(let i=0;i<3;i++)d.tree(a,994.37+i*9.89,14.31+cos(2.3*i),'plane')
    d.route([a-sign*3.11,990],[a-sign*3.11,1014],6)
    const b=sign<0?3248.34:3384.42
    d.plot({x:b,z:1063,angle:0},4.95,79)
    d.route([b,1025],[b,1101])
    d.route([3314.7+sign*12,1041.17],[3314.7+sign*61,1041.17])
    d.lamp(3311+sign*14.8,1011.64)
    d.lamp(3311+sign*17,1029.67)
  }
  d.court(3315,1036.61,132.5,16.21,'sidewalk')
  d.court(3311,1005.18,15.78,34.27)
  const fountain=d.add('siyuan',3311,1009)
  d.round(fountain,2.89,.51)
  d.round(fountain,.79,1.64)
  d.block(fountain,0,0,.66,.66,4)
  d.tree(3309.14,1019.62,16.7,'pine')
  d.tree(3308,1016.4,4.6,'pine')
  d.tree(3316,1015,5,'pine')
}

function gardens(d){
  const x=3311.86,z=1206
  // The source has a generic tall extrusion over the open tower forecourt.
  d.court(x,1152.94,10.96,46.9)
  for(const sign of [-1,1])d.court(x+sign*12.55,1152.94,14.14,46.9,'asphalt')
  const y=d.grade(x,1176.39)+1.04
  d.steps(x,1177.76,28,2.74,y,7,PI)
  const terrace=d.add('terrace',x,1188.61,{w:29.5,d:18.96,y})
  d.slab(terrace,29.5,18.96)
  const tower=d.add('tengfei',x,z,{w:14.64,d:16.42,y})
  d.slab(tower,tower.w,tower.d)
  d.block(tower,0,0,3.45,5.01,9.1)
  d.block(tower,0,0,2.1,2.72,21.8,9.1)
  d.block(tower,0,0,1.32,1.54,26.8,21.8)
  d.block(tower,0,0,5.76,7.63,.33)
  d.block(tower,0,-3.56,1.56,1.78,3.9)
  for(const sign of [-1,1]){
    d.block(tower,sign*3.58,-3.35,.94,.98,2.53)
    d.block(tower,sign*6.32,-5.97,1.29,1.14,1.1)
    d.route([x+sign*5,1181],[x+sign*5,1211])
    const u=sign<0?3244.09:3380.39
    for(let i=0;i<17;i++){
      const z=1134.4+i*9.04+.51*sin(i*4.35)
      for(const side of [-1,1]){
        const a=u+side*3.84+.47*cos(i*2.76+side)
        d.tree(a,z,13.6+2.12*sin(3.42*i+.3*side),'plane')
      }
      if(i%4===0)d.lamp(u+3.19,z+1.02)
    }
    d.route([u,1132],[u,1280],8)
    const bank=sign<0?3295.63:3328.18
    const side=x+sign*17.4
    d.court(bank,1230.34,sign<0?10.22:8.2,77.92,'lawn')
    d.court(sign<0?3300.86:3323.96,1230.93,.24,68.44,'granite')
    d.court(sign<0?3288.62:3334.18,1231,3.8,103.14,'sidewalk')
    for(let i=0;i<8;i++){
      const a=side+cos(i*1.55),b=1198+i*9.77
      d.tree(a,b,13.4+2.23*cos(i*2),'willow',d.grade(a,b))
    }
    for(let i=0;i<8;i++){
      const a=x+sign*45.77+11.05*cos(i*.786)
      const b=1222.94+11.25*sin(i*.786)
      d.tree(a,b,8.64+1.52*sin(i*1.73),'scholar')
    }
    d.route([x+sign*6,1133],[x+sign*6,1175],7.14)
    d.hedge(x+sign*10.57,1153.36,1.83,38.44)
    d.bikeStand(x+sign*8.59,1151.72,8,PI/2)
    for(let i=0;i<4;i++){
      d.lamp(x+sign*8.23,1135.38+i*11.79)
      d.tree(x+sign*15.53,1134.14+i*11.69,10.73+sin(i*2.41),'ginkgo')
      d.hedge(x+sign*14.36,1206.1+i*15.64,1.7,15.33)
    }
  }
}

export function northCampus(d){
  gate(d)
  central(d)
  gardens(d)
}
