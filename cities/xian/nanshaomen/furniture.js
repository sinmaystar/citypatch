import {P,label} from './finish.js'

export function planter(batch,s){
  const g=batch.facade(s),{w,d}=s
  g.box(0,-.14,0,w,.61,d,P.stone)
  g.box(0,.441,0,w+.088,.071,d+.094,P.granite)
  g.floor(-w/2+.062,-d/2+.062,w/2-.062,d/2-.062,.52,P.walnut)
  if(g.level<2)return
  for(const side of [-1,1])g.box(0,.373,side*d*.5,w-.12,.029,.055,P.bronze)
}

export function table(batch,s){
  const g=batch.facade(s)
  g.rod([0,-.049,0],[0,.716,0],.074,P.iron,7)
  g.rod([0,.005,0],[0,.086,0],.227,P.dark,10)
  g.rod([0,.691,0],[0,.753,0],.393,P.oak,12)
  for(const side of [-1,1]){
    const x=side*.68
    g.box(x,.421,0,.446,.068,.413,P.bronze)
    g.box(side*.87,.452,0,.072,.42,.413,P.oak)
    for(const z of [-.166,.166]){
      g.box(x,-.027,z,.274,.469,.041,P.iron)
      if(g.level>1)g.box(side*.878,.348,z,.046,.52,.038,P.iron)
    }
  }
  if(g.level===2){
    g.box(0,.752,-.144,.14,.091,.071,P.paper)
    g.rod([-.205,.753,.021],[-.205,.846,.021],.046,P.cream,7)
    g.rod([.178,.753,.117],[.178,.859,.117],.043,P.cream,7)
  }
}

export function bench(batch,s){
  const g=batch.facade(s)
  for(const dir of [-1,1]){
    g.box(dir*.882,-.083,0,.185,.471,.557,P.stone)
    g.box(dir*.971,.351,-.262,.059,.548,.072,P.iron)
  }
  if(g.level<2){
    g.box(0,.383,0,2.54,.087,.61,P.oak)
    g.box(0,.497,-.257,2.54,.377,.084,P.walnut)
    return
  }
  for(let i=0;i<4;i++){
    g.box(0,.38,-.225+i*.15,2.54,.073,.131,P.oak)
    g.box(0,.492+i*.105,-.203,2.54,.086,.077,P.walnut)
  }
  for(const dir of [-1,1]){
    g.box(dir*1.18,.437,.183,.058,.193,.063,P.iron)
    g.box(dir*1.18,.603,0,.057,.045,.441,P.iron)
  }
}

export function bin(batch,s){
  const g=batch.facade(s)
  g.box(0,-.105,0,s.w,.917,s.d,P.iron)
  g.box(0,.789,0,s.w,.292,.441,P.dark)
  g.box(0,1.046,0,1.18,.089,.583,P.zinc)
  for(const d of [-1,1]){
    const x=d*.279
    g.box(x,.123,.244,.478,.643,.063,P.zinc)
    g.wall(x-.23,.612,x+.23,.742,.283,d<0?P.navy:P.jade)
    if(g.level===2)label(g,d<0?'recycle':'trash',x,.628,.293,.443,.102,P.letter)
    g.box(d*.527,.719,0,.081,.395,.536,P.iron)
  }
}

export function bollard(batch,s){
  const g=batch.facade(s)
  g.rod([0,-.111,0],[0,.78,0],.113,P.iron,8)
  if(g.level<2)return
  g.rod([0,-.087,0],[0,.078,0],.146,P.silver,8)
  g.rod([0,.607,0],[0,.684,0],.12,P.amber,8)
  g.rod([0,.737,0],[0,.799,0],.124,P.silver,8,.094)
}

export function directory(batch,s){
  const g=batch.facade(s)
  g.box(0,-.127,0,1.12,2.206,.262,P.iron)
  g.box(0,.175,.131,1.03,1.846,.039,P.slate)
  const medical=s.name==='hospital'
  label(g,medical?'hospital':'mall',0,1.753,.164,.945,.239)
  label(g,medical?'medicalEn':'mallEn',0,1.654,.164,.81,.115,P.emerald)
  g.box(0,1.578,.14,.828,.024,.051,P.emerald)
  const destinations=medical?['hospitalBlock','care','emergency']:['toFood','toMall','zone']
  for(const [i,name] of destinations.entries()){
    const y=1.3-.309*i
    label(g,name,0,y,.166,.95,.155,P.letter)
    g.wall(-.436,y-.047,.436,y-.037,.164,P.cream)
  }
  label(g,medical?'emergencyEn':'hours',0,.34,.164,.867,.132,P.letter)
  g.box(0,2.036,.051,1.163,.038,.37,P.zinc)
}

export function booth(batch,s){
  const g=batch.facade(s)
  const panel=s.name==='teaHouse'?P.tea:s.name==='sweets'?P.wine:P.navy
  for(const side of [-1,1]){
    g.box(0,-.096,side*.877,s.w,1.061,.536,P.oak)
    g.box(0,.949,side*.877,s.w+.099,.096,.657,P.cream)
    g.box(0,.06,side*1.148,s.w,.164,.033,P.walnut)
    g.box(0,.804,side*1.148,s.w,.039,.032,P.gold)
    for(const x of [-1.507,1.507])g.box(x,.942,side*.889,.121,1.879,.121,P.bronze)
  }
  g.box(0,2.31,0,3.65,.648,2.76,panel)
  g.box(0,2.93,0,3.73,.116,2.84,P.bronze)
  g.box(0,2.282,1.371,3.69,.048,.061,P.light)
  label(g,s.name,0,2.346,1.404,3.29,.543)
  if(g.level<2)return
  for(let j=-8;j<=8;j++)g.box(j*.173,.219,1.151,.033,.575,.047,P.walnut)
  for(let j=0;j<6;j++){
    const x=.449+j*.135
    g.rod([x,1.041,.943],[x,1.214,.943],.049,j%2?P.cream:panel,6,.063)
  }
  g.box(-.97,1.049,.88,.523,.267,.162,P.dark)
  g.wall(-1.15,1.107,-.79,1.262,.983,P.ocean)
  g.box(.819,1.048,-.872,1.07,.573,.4,P.silver)
  g.box(.819,1.641,-.872,1.03,.057,.521,P.dark)
  for(const dir of [-1,1]){
    g.rod([dir*.916,2.032,.989],[dir*.916,2.337,.989],.024,P.dark,5)
    g.rod([dir*.916,1.938,.989],[dir*.916,2.078,.989],.168,P.light,9,.071)
  }
}
