const {PI,sin,cos}=Math

function stacks(d){
  const x=3313.14
  const y=d.grade(x,1292)+.92
  const north=d.mass('north',x,1312.63,110.38,22.14,17.4,{n:36,angle:PI,y})
  d.mass('stacks',x,1342.09,13.19,36.78,18.93,{n:5})
  d.mass('link',x,1352.66,41.44,13.06,16.78,{n:10,base:4.29})
  d.mass('stacks',x,1369.54,13.19,18.12,16.68,{n:5})
  d.mass('archive',x,1384.05,66.92,10.92,13.24,{n:19})
  // The stacks connect above the covered service lane at z=1396.75.
  d.mass('link',x,1396.35,12.36,13.68,12.41,{base:5.63,n:4})
  const landing=d.add('porch',x,1299.86,{w:31.68,d:3.4,y})
  d.slab(landing,landing.w,landing.d)
  d.block(north,0,11.58,25.16,1.01,17.4)
  d.steps(x,1296.18,31.68,3.96,y,7,PI)
  for(const sign of [-1,1]){
    d.mass('archive',x+sign*54.34,1329.21,12.37,23.87,16.56,{n:4})
    d.mass('archive',x+sign*40.13,1389.99,18.45,10.78,13.16,{angle:-sign*.61,n:6})
    d.mass('alumni',x+sign*11.02,1299.29,2.52,1.76,4.7,{y,angle:PI,torch:sign>0})
    d.tree(x+sign*17.74,1295,9.32,'pine')
    d.bikeStand(x+sign*29.16,1296.7,12)
    d.lamp(x+sign*16.42,1293.98)
    d.route([x+sign*8,1293.47],[x+sign*61,1293.47])
  }
  d.court(x,1296.76,131.02,9.21)
}

function library(d){
  const x=3312.62,y=d.grade(x,1449.68)+.62
  // Between receding pairs of reading rooms the clock block stays on axis.
  const tower=d.add('library',x,1415.08,{w:69.44,d:23.08,y})
  d.plot(tower,tower.w,tower.d)
  for(const [w,top,base] of [[46.05,11.6,0],[55.38,18.83,11.6],
    [41.4,29.62,18.83],[28.2,40.44,29.62],[18.92,45.04,40.44]]){
    d.block(tower,0,0,w,top>40.44?25.74:22.61,top,base)
  }
  d.block(tower,0,10.81,5.19,4.19,45.91,45.04)
  d.block(tower,0,10.81,3.84,3.84,49.75,45.91)
  for(const sign of [-1,1]){
    d.block(tower,sign*28.87,7,11.65,8.6,11.6)
    d.block(tower,sign*28.87,-4.3,11.65,14,11.6,5.12)
  }
  d.mass('archive',x,1429.93,22.3,6.65,11.31,{n:7,y})
  d.hall('library',x,1438.77,32.6,11.02,11.17,y,3.84)
  d.steps(x,1446.15,22,3.74,y,4)
  for(const sign of [-1,1]){
    d.mass('wing',x+sign*20.68,1438.78,8.72,10.82,9.45,{y})
    d.tree(x+sign*25.86,1447.02,6.69,'pine')
    d.tree(x+sign*22.52,1447.69,5.46,'pine')
    d.hedge(x+sign*16.34,1447.7,8.71,1.83)
    d.bikeStand(x+sign*28.4,1438.67,8,PI/2)
    d.lamp(x+sign*11.51,1447.8)
  }
  d.court(x,1447.19,51.43,6.71)
}

function inventions(d){
  const x=3312.23,z=1489.64
  d.court(x,1493.26,132.14,73.16)
  const stone=d.add('centenary',x,z)
  d.block(stone,0,0,2.86,2.86,2.84)
  const base=d.round(stone,4.14,.468)
  base.platform=true
  base.roofY=(u,v)=>{
    const step=Math.ceil((4.14-Math.hypot(u-x,v-z))/.34)
    return step>0?stone.y+.078*Math.min(6,step):-Infinity
  }
  d.plot({...stone,kind:'step'},8.28,8.28,base.roofY)
  const pole=d.mass('pole',x,1461.55,.23,.23,23.11)
  d.round(pole,.48,.55)
  for(const sign of [-1,1]){
    d.block(stone,sign*6.05,0,3.33,1.68,.32)
    d.block(stone,sign*6.05,0,2.68,.33,.98)
    d.hedge(x+sign*8.93,1464.92,4.17,10.26)
    d.hedge(x+sign*19.67,1466.52,11.24,13.46)
    d.hedge(x+sign*27.04,1510,8.41,39.03)
    for(let i=0;i<6;i++){
      const u=x+sign*(15.6+6.31*i)
      d.tree(u,1465+4.36*sin(2.7*i),6.77+2.41*cos(4*i),'pine')
      d.tree(x+sign*(43+2.94*sin(i)),1470.12+10.42*i,15.44+2.24*cos(i))
      if(i%2)d.lamp(x+sign*35,1460.12+10.42*i)
    }
    d.bikeStand(x+sign*53.27,1488.73,11,PI/2)
    d.route([x+sign*14,1481.43],[x+sign*15,1528],5.4)
    d.route([x+sign*32,1461],[x+sign*32,1524],7)
    for(const i of [-1,1]){
      d.mass('invention',x+sign*48,z+i*25.72,3.32,3.34,4.29,{angle:sign*PI/2,i})
    }
  }
  d.route([3258,1478.76],[3353,1478.76])
  d.route([3293,1503.7],[3333,1503.7])
}

function mainBuilding(d){
  d.plot({x:3311,z:1620.875,angle:0},147,4.56)
  const x=3311.57,y=d.grade(x,1530.25)+6.26
  d.court(x,1542.1,132.34,24.42)
  const stair=d.steps(x,1540.51,22.02,20.5,y,38,PI,'cascade')
  d.block(stair,0,0,4.11,20.48,.31,-6.44)
  stair.cheeks=[
    {w:1.02,v:3.26,d:7.86,top:-2.34},
    {w:1.52,v:-5.46,d:9.58,top:.89}
  ]
  for(const {w,v,d:depth,top} of stair.cheeks){
    for(const side of [-1,1])d.block({...stair,y:y-7},side*(stair.w-w)/2,v,w,depth,top+7)
  }
  // Wenzhi Road and two campus paths continue underneath the podium.
  for(const [z,w,depth] of [[1564.38,20.16,27.24],[1597,38.12,38],[1620.5,23.33,9]]){
    const deck=d.add('deck',x,z,{w,d:depth,y})
    d.slab(deck,w,depth,.89)
    if(z<1600){
      for(const sign of [-1,1]){
        d.block({...deck,y:y-1},sign*(w/2-.17),0,.34,depth,2,1)
        for(const u of [-1,1]){
          const v=z<1570?(u<0?-12.27:5.57):u*14.16
          d.block(deck,sign*8.31,v,1.51,1.51,-.78,-7.34)
        }
      }
    }
  }
  d.mass('main',x,1641.26,39.72,32.27,86.46,{y,base:-6.71})
  for(const sign of [-1,1]){
    d.mass('faculty',x+sign*37,1594.23,34.43,47.72,28.96,{angle:PI,n:9})
    d.route([x+sign*6,1551.61],[x+sign*6,1622.62],6.6)
    for(let i=0;i<5;i++){
      d.tree(x+sign*(14.77+1.76*cos(i)),1532.5+4.29*i,15.71+2.44*sin(i*2.6),i%2?'pine':'plane')
      d.tree(x+sign*60.88,1570+i*11.51,11.7+1.34*sin(2.43*i),'scholar')
    }
    d.tree(x+sign*15.23,1565,12,'ginkgo')
    d.bikeStand(x+sign*38,1565.65,14)
  }
}

export function southCampus(d){
  stacks(d)
  library(d)
  inventions(d)
  mainBuilding(d)
}
