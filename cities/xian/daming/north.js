const sides=[-1,1]

const {sin,cos,PI}=Math

function museum(p){
  // Low exhibition pavilions behind the paired stair exits.
  for(const [x,z,w,d] of [[1470,-3175,48.8,21.2],[1585.5,-3192,13.6,33.5]]){
    const g=p.site('gallery',x,z,w,d)
    p.plot(g,w,d)
    p.roof(g,0,0,w,d,4.24,3.77)
    for(const sign of sides){
      p.block(g,sign*(g.w-.18),0,.36,d,4)
      for(const j of sides)p.block(g,sign*(g.w*.5+1.2),j*(g.d-.21),g.w-2.4,.42,4)
      p.block(g,sign*(g.w*.5+.4),0,g.w-4.8,4,1.12)
    }
    p.pave(x,z,w,d,'museum')
    p.visitors([x,z+g.d-1],[x,z-g.d+1],5.4)
  }
  p.pave(1490,-3191,50,5,'stone')
  p.pave(1515,-3250,10,178,'stone')
  p.visitors([1515,-3172],[1515,-3336],9)
  for(const side of sides){
    for(let i=0;i<11;i++){
      const v=-3186-i*13
      if(v< -3190&&v> -3216)continue
      p.tree(1515+side*(43+cos(i)),v,9+2.4*sin(i),'pine')
      p.tree(1515+side*(52+sin(i)),v-5,8+cos(i),'scholar')
      if(i%3===1)p.object('lamp',1515+side*6,v,.32,.32,5.5)
    }
  }
}

function miniature(p){
  // Model courtyards border the real footpaths around the small east pond.
  p.object('sign',1686,-3293,3.4,.25,2.36,{inscription:'model'})
  for(const [x,z,n,m] of [[1709,-3263,5,5],[1766,-3263,5,5],[1685,-3336,2,4],
    [1742,-3306,3,1],[1738,-3370,2,2],[1712,-3380,2,1],[1781,-3365,2,3]]){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const u=x+(i-(n-1)*.5)*10,v=z+(j-(m-1)*.5)*11.5
      const h=i===2&&j===2?2.25:.84+.29*cos(i+j*2)
      p.object('model',u,v,9,10,h,{h,y:p.data.land(u,v)+.17})
    }
  }
  p.visitors([1688,-3297.6],[1779,-3297.6])
  p.visitors([1738,-3295],[1738,-3227],7)
}

function grasses(p,x,z,width,depth,count){
  for(let i=0;i<count;i++){
    const a=x+sin(i*2.71)*.5*width,b=z+cos(i*3.87)*.5*depth
    for(let j=0;j<6;j++){
      const u=a+sin(j*2+1)*.61+j*.51,v=b+cos(j)*.57
      p.tree(u,v,.47+.26*sin(i*3+j),'grass')
    }
  }
}

function remains(p,x,z,w,d,h,inscription){
  const site=p.object('earth',x,z,w,d,h,{h,inscription})
  if(!inscription)return
  p.plot(site,w+22,d+28)
  p.object('marker',x+6,z+d*.5+4.1,3.6,.93,1.07,{inscription})
}

function viewingFrame(p,x,z,inscription,angle=0){
  p.pave(x,z+2.1,7.3,5.8,'stone',.174)
  p.object('viewer',x,z,4.82,.42,2.95,{angle,inscription})
}

function zichen(p){
  const x=1511.2,z=-3631,y=p.data.land(x,z)+1.58
  const s=p.slab(x,z,53.4,34.8,y,.34,'plank',{stage:true})
  p.plot(s,127,85)
  for(let i=0;i<16;i++){
    const v=z-31+i*4.1,u=x-41+5*sin(i)
    p.tree(u,v,12.6+4.34*cos(i*.79),i%2?'poplar':'scholar')
    p.tree(u-8,v-4,10.73+1.73*sin(i),'plane')
  }
  grasses(p,x+61,z+50,64,61,41)
  grasses(p,x-24,z+37,29,27,24)
  for(const side of sides){
    const edge=z+side*17.4,foot=edge+side*10.4
    p.flight(x,foot,edge,8,p.data.land(x,foot)+.11,y,'plank')
    p.rail(x+side*26.6,z-17.3,x+side*26.6,z+17.3,y,'plank')
    for(const dir of sides)p.rail(x+side*26.6,z+dir*17.3,x+side*4,z+dir*17.3,y,'plank')
  }
  const frame=p.site('outline',x,z,49.2,28,{y,posts:[]})
  for(const i of [-4,-3,-2,-1,1,2,3,4]){
    for(const side of sides){
      const u=i*5.64,v=side*11.3,h=Math.abs(i)===1?10.8:6.5
      frame.posts.push({u,v,h})
      p.block(frame,u,v,.66,.66,h)
    }
  }
  for(const side of sides){
    for(const u of [side*6.7,side*22.56]){
      const h=Math.abs(u)<10?18:13
      frame.posts.push({u,v:0,h})
      p.block(frame,u,0,.8,.8,h)
    }
  }
  p.object('sign',x+6.2,-3603,2.8,.27,2.36,{inscription:'zichen'})
  p.visitors([1490,z+14.7],[1533,z+14.7])
}

function linde(p){
  const x=960.6,y=p.data.land(x,-3977)+2.1
  p.slab(x,-3981,82,136,y,3.5,'brick')
  p.flight(x,-3924.5,-3929,6,y,y+.95)
  p.flight(x,-3905,-3913,7,p.data.land(x,-3905)+.1,y)
  p.flight(x,-4060,-4049,7,p.data.land(x,-4060)+.1,y)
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

export function courts(p){
  museum(p)
  miniature(p)
  remains(p,1833,-3094,55.3,58,4.2)
  remains(p,1176,-3442,29.8,50.1,3.35,'guangshun')
  remains(p,1839.5,-3448,33,54.3,3.16,'chongming')
  for(const [a,b,z] of [[1199,1318,-3442],[1323,1327,-3442],[1332,1341,-3442],
    [1678,1811,-3445],[1865,1908,-3446]]){
    remains(p,(a+b)/2,z,b-a,5.6,2.64)
  }
  remains(p,1512.3,-3453,64.6,38.3,3.32,'xuanzheng')
  remains(p,1625.4,-3547,23.3,24,3.87,'wangxian')
  p.plot({x:1513,z:-3470,angle:0},195,277)
  p.pave(1513,-3346,4.1,15,'plank',.14)
  p.pave(1512,-3385,84,4,'plank')
  p.pave(1470,-3446,4,122,'plank',.166)
  p.pave(1490.6,-3507,45.2,4,'plank')
  p.pave(1511,-3555.5,4.4,94,'plank',.148)
  grasses(p,1494,-3417,33,22,23)
  grasses(p,1532,-3407,32,21,29)
  grasses(p,1619,-3522,42,19,31)
  grasses(p,1594,-3548,14,26,17)
  for(const x of [1598,1619,1635]){
    const z=-3531+sin(x)*2.6
    p.object('lamp',x,z,.21,.21,5.41)
  }
  p.pave(1585,-3535,6.1,28,'plank',.193)
  p.pave(1571.8,-3519.8,32.5,4.6,'plank',.176)
  for(const k of sides){
    const u=1585+k*3,z=-3522
    const y=p.data.land(u,z)+.19
    p.rail(u,z,u,-3549,y,'plank',p.data.land(u,-3549)+.19-y)
  }
  viewingFrame(p,1512.3,-3388.4,'xuanzheng')
  viewingFrame(p,1555,-3504,'wangxian',1.02)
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
    p.tree(1511+side*(11+2*sin(i)),z,9.3+2.1*cos(i),'scholar')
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
  for(const x of [1382,1403,1416,1448,1478,1502,1519]){
    p.tree(x,-3872+4*sin(x),9+sin(x),'willow')
  }
}
