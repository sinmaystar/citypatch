import {paint} from '../../heritage/finishes.js'
import {guangji,west,paper} from '../print.js'

const maroon=paint(0x712b21,.183,0,.285)
const red=paint(0x9b3d29,.193,0,.247)
const dark=paint(0x262329,.112,0,.179)
const steel=paint(0xb2b4ae,.215,0,.73)
const ash=paint(0x747576,.151,0,.487)
const gold=paint(0xc79b56,.357,0,.635)
const lamp=paint(0xffefdb,3.1,0,.113,1)
const heat=paint(0xef6731,2.61,0,.169,1)
const meat=paint(0xd2833c,.755,west.stucco,.441,1)
const skin=paint(0xae531e,.723,west.stucco,.42,1)
const shutter=paint(0x989188,.153,paper.shutter,.37,2)

function spit(g,x,y,i){
  const d=.723
  g.rod([x-.553,y,d],[x+.553,y,d],.018,steel,6,.018,false)
  for(const s of [-1,1]){
    const p=x+s*.24,t=i%2?.022:-.022
    const a=[p-.153,y+t,d],b=[p-.064,y-.009,d],c=[p+.071,y-t,d]
    const e=[p+.149,y-t-.014,d]
    g.rod(a,b,.063,skin,8,.138)
    g.rod(b,c,.138,meat,8,.126,false)
    g.rod(c,e,.126,skin,8,.052)
    for(const sign of [-1,1]){
      const v=d+sign*.101
      const limb=[p+.113,y-.064,v]
      g.rod([p+.049,y-.039,v],limb,.073,meat,7,.061)
      g.rod(limb,[p+.19,y+.05,v+.007],.061,skin,7,.019)
      g.rod([p-.076,y+.073,v],[p+.057,y+.061,v],.051,skin,6,.024)
    }
  }
}

function rotisserie(g){
  const x=-.961
  g.box(x,.98,.424,1.287,1.203,.191,dark)
  for(const y of [1.034,1.381,1.756,2.103])g.box(x,y,.527,1.176,.034,.042,heat)
  for(const [i,y] of [1.223,1.602,1.979].entries())spit(g,x,y,i)
  g.box(x-.527,1.356,.997,.045,.431,.048,steel)
  for(const y of [1.388,1.754])g.box(x-.528,y,.957,.033,.045,.115,dark)
  g.box(x,1.024,.969,1.287,.041,.058,ash)
  for(const y of [2.199,2.257,2.291])g.wall(x-.577,y,x+.423,y+.013,1.038,dark)
  for(const u of [x-.641,x+.641])g.box(u,.977,.637,.093,1.224,.611,ash)
  g.box(x,2.177,.692,1.411,.164,.679,steel)
  g.box(x,1.005,.701,1.417,.045,.701,steel)
  g.box(x+.64,1.021,.965,.101,1.148,.089,dark)
  for(const y of [1.371,1.543,1.792])g.rod([x+.64,y,1.023],[x+.64,y,1.061],.031,red,7)
}

export function roast(batch,site,lights,detail){
  const {x,y,z,w,d,h}=site
  const g=batch.facade(site)
  const sign=guangji.boards.get('roast')
  const print=paint(0xffffff,1.033,sign.layer,.275,4)
  g.box(0,-.14,d-.421,w*2,1.077,.842,red)
  g.box(0,.924,d-.421,w*2+.119,.072,.897,steel)
  g.box(0,-.14,-d+.063,w*2,1.194,.151,maroon)
  for(const sign of [-1,1])g.box(sign*(w-.048),-.138,0,.111,1.13,d*2,maroon)
  g.box(0,.991,-d+.083,w*2,1.551,.149,maroon)
  g.box(0,2.535,.045,w*2+.144,h-2.535,d*2+.16,maroon)
  g.wall(-w,2.579,w,h-.153,d+.19,print,sign.uv)
  if(batch.level===0)return
  const {layer,uv}=guangji.boards.get('order')
  const plaque=paint(0xffffff,.956,layer,.239,1)
  g.box(0,.029,d+.013,w*2-.031,.084,.058,ash)
  g.box(0,.764,d+.022,w*2-.051,.038,.067,gold)
  g.box(0,.146,d+.011,w*2-.035,.031,.062,gold)
  for(const u of [-1.762,-.272,1.743])g.box(u,.123,d+.023,.063,.695,.049,maroon)
  g.wall(.031,.229,1.49,.706,d+.041,plaque,uv)
  g.wall(-1.647,.199,-.393,.749,d+.032,maroon)
  g.wall(-1.492,.325,-.546,.607,d+.047,dark)
  for(let i=0;i<6;i++)g.wall(-1.481,.331+.046*i,-.556,.352+.046*i,d+.059,ash)
  g.box(0,h,0,w*2+.363,.068,d*2+.391,steel)
  g.box(0,h-.128,.037,w*2+.201,.134,d*2+.292,gold)
  for(const side of [-1,1]){
    const u=w*side
    g.box(u,1.007,d-.062,.124,1.529,.128,maroon)
    g.box(u,.95,-.614,.107,1.617,.899,maroon)
    g.box(u,.986,.313,.062,1.613,.06,steel)
    g.box(u,.104,0,.046,.051,2*d,gold)
    const f=batch.facade(site,side===1?3:1)
    f.wall(-d+.06,2.629,d-.06,h-.236,w+.096,print,sign.uv)
    f.wall(-d+.066,.991,d-.169,2.566,w+.072,shutter)
  }
  const back=batch.facade(site,2)
  back.wall(-w+.061,.577,w-.065,2.389,d+.011,ash)
  back.wall(-.382,.041,.403,2.174,d+.028,dark)
  back.wall(-.336,.071,.361,2.119,d+.045,ash)
  g.box(0,2.447,d-.14,w*1.65,.069,.177,lamp)
  g.wall(-w+.021,.987,w-.02,2.549,d+.081,shutter)
  if(!detail)return
  const near=detail(x,z).facade(site)
  near.box(0,2.476,-.329,.784,.102,1.551,steel)
  const bag=paint(0xcdad86,.4,paper.canvas,.13,1)
  near.box(.284,1.095,-d+.201,2.389,.722,.113,ash)
  near.box(.299,1.807,-d+.351,2.415,.056,.431,steel)
  for(let i=0;i<5;i++){
    const u=.583+i*.189
    near.box(u,1.866,-.672,.159,.315+i%2*.067,.229,bag)
    near.wall(u-.059,1.922,u+.06,2.048,-.549,red)
  }
  for(const side of [-1,1]){
    const u=side*(w-.062)
    near.box(u,1.069,d-.057,.028,1.475,.236,gold)
    near.box(u,.115,0,.043,.043,2*d-.018,steel)
  }
  rotisserie(near)
  near.rod([.316,1.004,.651],[.316,1.118,.651],.326,paint(0xaa7944,.215),14)
  near.box(.228,1.114,.636,.278,.021,.079,steel)
  near.box(.462,1.124,.636,.211,.042,.042,dark)
  near.box(1.214,.995,.736,.516,.128,.331,ash)
  near.box(1.214,1.123,.741,.593,.024,.386,steel)
  near.box(1.443,1.147,.582,.044,.326,.046,steel)
  near.box(1.351,1.471,.614,.307,.106,.077,dark)
  near.wall(1.221,1.516,1.446,1.55,.667,heat)
  lights.push({x,y,z:z+d,r:5.04,k:2,gain:.72})
}
