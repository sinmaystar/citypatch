import {paint} from '../../heritage/finishes.js'
import {position} from '../../heritage/layout.js'
import {guangji,west,paper} from '../print.js'

const {min}=Math
const stone=paint(0xaaa59c,.18,west.stucco,.18)
const iron=paint(0x393537,.143,0,.37)
const wood=paint(0x613429,.219,0,.196)
const brass=paint(0xaf905b,.244,0,.62)
const silver=paint(0xc1bfb7,.252,0,.69)
const pane=paint(0x2c3131,.147,0,.815)
const shutter=paint(0xa3a29b,.214,paper.shutter,.23,2)
const tube=paint(0xfff3d5,2.46,0,.13,1)
const green=paint(0x385641,.417,0,.476,1)
const steel=paint(0x747375,.165,0,.613)
const dark=paint(0x27272a,.163,0,.204)
const drab=paint(0x97816a,.135,west.stucco,.093)
const carton=paint(0xbf9166,.36,paper.plank,.12)
const trim=paint(0xe9d9c3,.257,0,.175,1)

function stair(g,near,w){
  g.wall(-w,-.22,w,3.92,.08,stone,[0,0,1.74,1.31])
  g.wall(-1.06,-.16,1.06,2.741,.118,iron)
  g.wall(-.974,.051,.974,2.627,.151,pane)
  g.box(0,2.733,.456,2.864,.178,1.046,paint(0xe1dcd1,.223))
  if(!near)return
  const notice=paint(0xf8efdc,.586,guangji.tools,.288)
  near.box(-1.899,1.014,.157,1.272,1.195,.126,steel)
  near.wall(-2.516,1.047,-1.281,2.175,.231,notice,[.505,-.496,.996,-.003])
  near.box(1.917,.869,.147,.729,1.086,.151,steel)
  for(const u of [1.745,2.077]){
    near.rod([u,1.936,.163],[u,3.526,.163],.024,steel,5,.024,false)
    for(const v of [1.011,1.32,1.636]){
      near.wall(u-.139,v,u+.139,v+.225,.235,silver)
      near.wall(u-.098,v+.084,u+.074,v+.166,.245,dark)
      near.wall(u+.078,v+.153,u+.111,v+.178,.251,trim)
    }
  }
  for(const x of [-.935,0,.935])near.box(x,-.13,.204,.089,2.81,.09,steel)
  for(const y of [.208,1.1,2.163])near.wall(-.979,y,.984,y+.098,.237,steel)
  for(let i=-6;i<=6;i++)near.wall(.14*i-.012,.32,.14*i+.012,2.157,.229,steel)
  near.box(.131,.821,.262,.057,.448,.066,silver)
  near.box(1.18,1.332,.211,.178,.294,.082,iron)
  near.box(1.922,3.489,.149,.582,.144,.189,steel)
  near.rod([1.633,3.551,.162],[-w,3.551,.162],.023,iron,5,.023,false)
  near.box(0,2.674,.386,.607,.065,.119,tube)
}

const bolts=[0x667a88,0xb78684,0xbdab7d,0x748e74,0xd9d0b4,0x595b73,0xa24743].map(rgb=>paint(rgb,.372,paper.canvas,.135,1))
function cloth(g,a,b,phase){
  const count=Math.round((b-a)/.36)
  const pitch=(b-a)/count
  g.box((a+b)*.5,2.117,-.381,b-a,.052,.073,brass)
  g.box((a+b)*.5,.348,-.389,b-a,.109,.503,wood)
  for(let i=0;i<count;i++){
    const x=a+pitch*(i+.5),j=(phase+3*i)%7
    const h=1.48+.061*((j+2*i)%7),v=-.37-.036*(i%3)
    g.rod([x,.456,v],[x,h,v],pitch*.404,bolts[j],7)
    g.rod([x,h,v],[x,h+.055,v],.051,carton,6)
    g.wall(x-.048,.786,x+.048,.941,v+pitch*.431,trim)
  }
}

const batik=paint(0xffffff,.52,paper.batik,.204,1)
function scarves(g,a,b,phase){
  const n=Math.round((b-a)/.71),pitch=(b-a)/n
  const x=(a+b)*.5
  g.box(x,.339,-.457,b-a,.23,.601,wood)
  g.rod([a,2.192,-.491],[b,2.192,-.491],.036,brass,6)
  for(let i=0;i<n;i++){
    const x=a+(i+.5)*pitch,r=pitch*.452
    const j=(phase+i*5)%7,p=i%3===1?batik:bolts[j]
    const hem=1.016+j*.042
    const u=[x-r,hem,-.419],v=[x-r,2.219,-.491]
    const w=[x+r,hem+.045,-.437],t=[x+r,2.219,-.491]
    const c=[x-.029,hem-.028,-.284],d=[x,2.219,-.472]
    g.quad(p,u,c,d,v,[0,-1,.53,0],[.65,1,1,.86])
    g.quad(p,c,w,t,d,[.53,-1,1,0],[.814,.62,.71,.88])
    for(let k=0;k<3+j%3;k++){
      const y=.57+k*.081
      g.box(x+.019*(k%3),y,-.401,r*1.83,.078,.459,bolts[(k+j)%7])
    }
  }
}

function confectionery(g,a,b,phase){
  const n=Math.round((b-a)/.384),pitch=(b-a)/n
  g.box((a+b)/2,.307,-.41,b-a,.491,.514,wood)
  g.box((a+b)/2,.797,-.41,b-a,.062,.551,brass)
  for(let i=0;i<n;i++){
    const x=a+(i+.5)*pitch,trays=1+(i+phase+(a>0?1:0))%3
    for(let j=0;j<trays;j++){
      const y=.861+j*.115
      const paintBox=paint((j+i)%3?0xa52d22:0xe1af54,.517,0,.334,1)
      g.box(x,y,-.392,pitch-.012,.114,.34,paintBox)
      g.wall(x-pitch*.464,y+.097,x+pitch*.464,y+.107,-.216,trim)
      g.wall(x-.057,y+.019,x+.057,y+.08,-.215,brass)
    }
  }
}

function hardware(g,a,b){
  const pipe=paint(0xb04825,.536,0,.206)
  const x=(a+b)*.5
  g.box(x,.196,-.482,.89,.416,.429,carton)
  for(let i=0;i<5;i++){
    const u=x+(i-2)*.159
    g.rod([u,.606,-.351],[u+.106,1.942-.138*(i%3),-.48],.046,i%2?pipe:silver,6)
  }
  for(const side of [-1,1]){
    const u=side>0?b-.59:a+.59
    g.box(u,.153,-.433,.873,.651,.547,carton)
    g.box(u,.813,-.428,.932,.037,.564,steel)
    for(let i=-1;i<=1;i++){
      const p=u+i*.279,top=1.08+.137*(i+1)
      g.rod([p,.85,-.313],[p,top,-.313],.033,silver,6)
      g.rod([p,top,-.313],[p,top,-.178],.035,brass,6)
      g.box(p,top+.05,-.313,.177,.042,.047,pipe)
    }
  }
}

function cobbler(g,a,b){
  const x=(a+b)/2
  g.box(x,.092,-.437,b-a,.681,.576,wood)
  g.box(x,.773,-.396,b-a+.041,.079,.716,brass)
  // Cast-iron arm, balance wheel, needle and treadle belt.
  const u=x-.479
  g.box(u,.852,-.346,.593,.047,.298,iron)
  g.box(u+.18,.889,-.346,.138,.227,.131,iron)
  g.box(u,1.107,-.346,.477,.102,.136,iron)
  g.rod([u-.191,.958,-.346],[u-.191,1.214,-.346],.061,iron,7)
  g.rod([u-.191,.899,-.346],[u-.191,.958,-.346],.007,steel,4)
  for(const sign of [-1,1]){
    const z=-.346+sign*.143
    g.rod([u+.29,.847,z],[u+.29,1.116,z],.007,dark,4)
  }
  g.rod([u+.247,1.116,-.346],[u+.315,1.116,-.346],.148,steel,13)
  for(let i=0;i<4;i++){
    const p=x+.18+i*.303,q=-.324
    const hide=i%2?wood:iron
    g.box(p,.852,q,.14,.047,.294,dark)
    g.box(p,.887,q,.132,.098,.257,hide)
    g.box(p,.985,q-.048,.129,.091,.158,hide)
  }
}

function tins(g,a,b){
  const red=paint(0x8d3027,.417,0,.427,1)
  const n=Math.round((b-a)/.309),pitch=(b-a)/n
  g.box((a+b)/2,.353,-.386,b-a,.478,.445,wood)
  g.box((a+b)/2,.826,-.35,b-a+.016,.047,.538,brass)
  for(let i=0;i<n;i++){
    const x=a+(i+.5)*pitch,h=i%4?.318:.457
    g.rod([x,.875,-.332],[x,.875+h,-.332],.122,i%4?green:red,8)
    g.rod([x,.874+h,-.332],[x,.912+h,-.332],.128,brass,8)
    g.wall(x-.043,.927,x+.043,.868+h,-.203,trim)
  }
}

function alcove(g,a,b,t,style,s){
  const {name,seed}=s
  const gift=name==='pastry',silk=name==='cloth'||name==='tailor'
  const workshop=name==='hardware'||name==='repair'
  const room=gift||silk||workshop?paper.window+2:paper.window+(name==='fruit'?1:0)
  const card=paint(name==='pharmacy'?0xf8ffff:0xfff2d8,1.08,room,.369,1)
  const height=workshop?1.968:t-.475
  const plinth=workshop?.088:.341
  const x=(a+b)/2,w=b-a
  const repeat=w/(silk?3.13:2.816)
  g.wall(a,.023,b,t,-1.025,card,[seed%5*.2,-1,seed%5*.2+repeat,0],[.312,.378,.811,.737])
  if(workshop){
    const tools=paint(0xfff2dc,.751,guangji.tools,.227,1)
    const u=name==='hardware'?0:.979
    g.wall(a,.738,b,2.471,-.983,tools,[u,-.996,1-u,-.505],[.62,.67,1,.92])
  }
  g.box(x,plinth-.294,-.531,w,.304,1.015,drab)
  g.box(x,t-.098,-.53,w,.108,1.071,trim)
  for(const u of [a,b]){
    g.quad(drab,[u,.01,.06],[u,.01,-1.054],[u,t,-1.054],[u,t,.06],undefined,[.732,.364,.551,.963])
  }
  g.box(x,t-.16,-.193,w*.817,.051,.085,tube)
  if(name==='pharmacy'){
    g.box(x,.352,-.401,w-.054,.522,.508,stone)
    g.box(x,.855,-.366,w-.04,.056,.626,silver)
    for(let i=0;i<9;i++){
      const u=a+(i+.5)*w/9
      for(let j=0;j<2+(i%3);j++)g.box(u,.912+j*.089,-.363,w*.102,.081,.149,j%3?trim:green)
    }
  }
  g.wall(a,height,b,height+.062,.038,style)
  const n=Math.max(1,Math.round(w/1.408))
  for(let j=1;j<n;j++){
    const u=a+j*w/n
    g.wall(u-.028,plinth,u+.028,t,.052,style)
  }
  g.box(x,-.16,.026,w,plinth+.169,.145,style)
  if(silk){
    if(name==='cloth'&&x>0)scarves(g,a+.083,b-.083,seed)
    else cloth(g,a+.083,b-.083,seed)
  }
  if(gift)confectionery(g,a+.068,b-.068,seed)
  if(name==='tea')tins(g,a+.061,b-.061)
  if(name==='hardware')hardware(g,a+.054,b-.054)
  if(name==='repair')cobbler(g,a+.054,b-.054)
}

export function shop(batch,s,lights,detail){
  const {x,y,z,w,h,seed,name}=s
  const g=batch.facade(s),near=detail?.(x,z).facade(s)
  if(name==='door')return stair(g,near,w)
  const {layer,uv}=guangji.boards.get(name)
  const board=paint(0xffffff,1.054,layer,.267,4)
  const t=h-.648,b=t-(w>4?1.197:1.031),post=seed%2?iron:wood
  const half=min(2.967,.962*w)
  g.box(0,b-.047,.174,2*w,t-b+.116,.336,post)
  g.wall(-half,b,half,t,.358,board,uv)
  if(batch.level<2){
    g.wall(-w,-.16,w,b,.07,pane)
    return
  }
  const pair=w>4,r=pair?.926:.564
  const u=pair?0:seed%2?w-.989:-w+.989
  g.wall(-w,-.15,w,b,-1.088,dark)
  g.wall(u-r,-.125,u+r,b,.047,pane)
  for(const a of [-w,u-r,u+r,w])g.box(a,-.156,.078,.129,b+.206,.268,post)
  if(pair)g.box(u,-.115,.134,.072,b+.165,.099,post)
  g.box(u,b-.503,.126,2*r,.076,.133,post)
  g.box(u,-.068,.105,2*r,.114,.316,steel)
  g.wall(-w,-.14,w,b-.043,.304,shutter)
  if(!near)return
  for(const [a,c] of [[-w,u-r],[u+r,w]]){
    if(c-a<.61){
      near.wall(a,-.14,c,b,.041,post)
      continue
    }
    alcove(near,a+.047,c-.047,b,post,s)
  }
  for(const x of pair?[u-.129,u+.129]:[u+r-.136]){
    near.box(x,.728,.215,.044,.784,.071,silver)
    for(const y of [.816,1.401])near.box(x,y,.164,.034,.046,.116,steel)
  }
  near.box(0,t+.034,.201,2*w+.05,.089,.513,brass)
  near.box(u,b-.097,.244,r*1.878,.053,.143,tube)
  const [p,q]=position(g.frame,u,.892)
  lights.push({x:p,y,z:q,r:5.73,k:2,gain:.648})
}
