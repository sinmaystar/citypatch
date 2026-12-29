const axis=699.1875

export function historyMuseum(m){
  const floor=m.data.grade(axis,3941)+1.03
  const hall=m.add('hall',axis,3914.3125,{y:floor})
  m.plot(hall,167,193)
  m.floor(hall,0,0,76.875,35.875)
  m.room(hall,0,0,76.875,35.875,13.2)
  m.floor(hall,0,21.125,33.625,6.375,'granite')
  m.steps(hall,0,25.8125,33.625,6,.5)
  m.gate(hall,0,17.9,33.625,9.1,8)
  m.solid('wall',hall,0,-17.68,41,.52,13.25,{},2)
  for(const s of [-1,1]){
    m.solid('wall',hall,s*27.625,17.68,21.625,.52,13.25)
    m.solid('wall',hall,s*33.72,-17.68,9.44,.52,13.25,{},2)
    m.block(hall,s*24.75,-17.68,8.5,.5,13.25,5.6)
    for(const u of [4.84,10.36,15.88])m.solid('pillar',hall,s*u,23.04,.75,.75,8.8)
    for(const v of [-12,12])m.solid('pillar',hall,s*19.44,v,.84,.84,13.2)
    m.solid('counter',hall,s*22.4,8.2,8,1.36,1.15,{name:s<0?'guide':'audio'},-s)
    m.route(hall,s*12,-1,s*35,-1,5.8)
    m.route(hall,s*24.75,-6,s*24.75,-29,5.1)
    wing(m,hall,s)
  }
  m.solid('panorama',hall,0,-14.9,33.54,1.3,11.32,{name:'river'})
  m.solid('lion',hall,0,-6.34,6.34,6.35,5.45)
  m.route(hall,0,22,0,3,4.7)
  m.route(hall,-28,3.1,28,3.1,6.3)
  treasury(m,hall)
  mainCourt(m,hall)
  street(m,hall)
}

// The four taller end pavilions stand at the corners of two long galleries.
function wing(m,hall,s){
  const a=m.piece('wing',hall,59.4375*s,0,{s})
  m.floor(a,0,0,42,143.125,'slate')
  m.room(a,0,0,42,143.125,7.2)
  m.solid('wall',a,s*20.7,0,101.75,.6,7.8,{},-s)
  m.block(a,-s*20.7,0,35.875,.6,7.8,5.9)
  for(const k of [-1,1]){
    const side=k>0?0:2
    m.solid('wall',a,0,k*71.28,33.3,.64,13.9,{},side)
    m.solid('wall',a,0,k*73,26.45,3.24,13.9,{},side)
    for(const edge of [-1,1]){
      m.solid('wall',a,16.39*edge,k*61.16,20.78,.58,13.9,{},-edge)
      m.solid('wall',a,18.64*edge,k*50.75,4.72,.64,7.8,{},side)
    }
    m.solid('wall',a,-s*20.7,k*29.85,41.94,.6,7.8,{},s)
    m.solid('screen',a,0,14.4*k,23,.87,5.6,{name:s===1?k===1?'tang':'silk':k===1?'qin':'zhou'},k===1?2:0)
    m.solid('screen',a,5*s,44*k,19.28,.87,5.6,{name:s===1?'treasures':'bronzes'},k===1?2:0)
    m.solid('bench',a,-3*s,35*k,4,.8,.55)
    m.route(a,14*s,0,14*s,40*k,6.1)
    m.route(a,-11*s,23*k,-11*s,63*k,6.7)
  }
  const exhibits=s<0?
    ['tripod','warrior','tiger','chimes','cavalry','bottles','tiles','lotus','warrior']:
    ['flask','camel','agate','horse','lotus','bottles','pagoda','tiles','stele']
  const layout=[[0,0,2.9],[0,9,4.6],[-5,-9,2.1],[0,-22,5.9],[1,25,6.3],
    [-3,51,4.4],[2,-52,3.9],[-2,-64,3.5],[1,62,3.8]]
  for(const [i,[x,z,w]] of layout.entries()){
    m.display(a,s*x,z,exhibits[i],w,2.1,z>0?2:0)
  }
}

function treasury(m,hall){
  const a=m.piece('treasury',hall,0,-50.9375)
  m.floor(a,0,0,66.36,66,'slate')
  m.room(a,0,0,66.36,66,7.4)
  m.solid('wall',a,0,-32.68,66.36,.64,7.84,{},2)
  m.solid('screen',a,0,-22,31.6,1.08,6.26,{name:'treasures'})
  for(const s of [-1,1]){
    m.solid('wall',a,s*32.88,0,66,.6,7.84,{},-s)
    m.solid('screen',a,s*16.7,3,17,.88,5.78,{name:s<0?'han':'tang'},-s)
    m.solid('annex',a,s*30,-46.5,34.25,21.25,8.56)
    m.solid('annex',a,s*7.14,-38.5,19,11.3,5.11)
    m.route(a,23*s,20,23*s,-20,6.1)
    m.display(a,19.5*s,-16,s<0?'lotus':'flask',3.2,2.2)
    m.display(a,12.7*s,18,s<0?'tiger':'agate',3.5,2.2,2)
    const gate=m.add('booth',axis+8.69*s,3781.875,{w:6,d:7.75,sign:'north',angle:Math.PI})
    m.block(gate,0,0,6,7.75,4.4)
  }
  m.route(a,-26,24,26,24,6.4)
  m.display(a,0,-9,'chimes',7,2.8)
  m.display(a,0,5,'tree',3,3)
}

function mainCourt(m,hall){
  const court=m.court(axis,3957,77,50)
  const gate=m.add('entry',axis,3990.1875,{y:m.data.grade(axis,3990)+.56})
  m.floor(gate,0,0,26.875,17.875,'granite')
  m.room(gate,0,0,26.875,17.875,6.8)
  m.steps(gate,0,9.6875,26.875,3,.5)
  m.steps(gate,0,-9.6875,26.875,3,.5,2)
  for(const k of [-1,1]){
    m.gate(gate,0,4.85*k,19.8,6.95,5.06,k<0?2:0)
    for(const s of [-1,1]){
      for(const u of [2.35,6.92,10.57])m.solid('pillar',gate,s*u,7.4*k,.55,.55,6.8)
      m.solid('wall',gate,s*11.66,4.85*k,3.6,.53,6.92,{recess:true},k<0?2:0)
    }
  }
  for(const s of [-1,1]){
    m.solid('wall',gate,s*13.14,0,17.875,.59,6.81,{},-s)
    m.solid('link',gate,s*22.37,-.95,17.875,10.75,4.93)
    m.solid('link',gate,s*28.06,-13.5,6.36,15.4,4.93)
    m.solid('link',gate,s*34.88,-16.6,7.23,11.5,4.93)
    m.solid('link',gate,s*36.6,-40.05,3.67,35.8,4.93)
    for(const x of [15.5,24])m.garden(axis+s*x,3970,6.2,5.5,8.4,x===15.5?'pine':'ginkgo')
    m.garden(axis+s*22.4,3950,10.2,8.2,10.9,'pine')
    for(const z of [3946,3962,3976]){
      const x=axis+s*11.25
      const a=m.add('lantern',x,z,{y:court.height(x,z)})
      m.block(a,0,0,.76,.76,2.12)
    }
    m.route(hall,s*4.45,63,s*4.45,30,5.8,false)
  }
  m.route(gate,0,-6.7,0,6.7,4.8)
}

function street(m,hall){
  const x=axis
  // Leave the loop road and the two service lanes either side of the pool.
  m.court(x,4001.15,109,2.3)
  m.court(x,4016.1,27,14.2)
  for(const s of [-1,1]){
    m.court(x+s*11.75,4034.1,3.5,21.8)
    m.court(x+s*29.6,4027,26,36)
    const ticket=m.add('ticket',x+s*33.81,4036.83,{s})
    m.block(ticket,0,0,15.25,7.55,4.47)
    m.block(ticket,s*4.38,-10.72,7.63,14.07,4.47)
    const row=m.add('shelter',s<0?614.94:758.125,4043.06,{w:s<0?117.375:66.75})
    m.block(row,0,0,row.w,3.12,3.72,2.96)
    for(let i=0;i<Math.floor(row.w/5);i++){
      const u=2.5+i*5-row.w*.5
      m.block(row,u,-1.02,.18,.18,3.1)
    }
    for(const u of [49,63,77])m.garden(x+s*u,4016,8,5,10.5,'ginkgo')
    for(const z of [4012,4023]){
      const a=m.add('lantern',x+s*9.7,z)
      m.block(a,0,0,.87,.87,2.48)
    }
    m.route(hall,s*12,129,s*12,96,5.14,false)
  }
  m.court(x,4045.2,20,1.6)
  const pool=m.add('pool',x,4033.8,{w:20,d:21.2})
  m.plot(pool,20,21.2)
  m.block(pool,0,0,20,21.2,.31)
  m.block(pool,0,-7.25,8.97,.97,2.48)
  m.block(pool,0,-8.52,.21,.21,18.3)
}
