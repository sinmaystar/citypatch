import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {layers as L,trade} from './prints.js'
import {sides,band} from './timber.js'

const aged=paint(0x976250,.51,L.lacquer,.18)
const frame=paint(0x595556,.41,L.mottle,.52)
const celadon=paint(0x668d83,.77,0,.315,1)
const porcelain=paint(0xe6d8bf,.711,0,.307,1)
const glaze=[celadon,paint(0x92784a,.416,0,.616),porcelain,
  paint(0xa4422d,.71,0,.34),paint(0x3d6756,.59,0,.264)]

// The fronts remain open between the corner mouldings. The dark backing,
// shelves and polished edges reflect light behind the objects.
function cabinet(g,x,z,k){
  const metal=paint(0xbeb9ab,.48,L.mottle,.71)
  g.box(x,.016,z,.736,.257,.42,M.deep)
  g.box(x,2.249,z,.738,.085,.416,frame)
  g.box(x,.239,z-.18,.727,2.02,.049,M.glass)
  for(const a of sides){
    g.box(x+.356*a,.245,z+.197,.023,2.029,.021,metal)
    g.box(x+.356*a,.216,z-.196,.023,2.029,.021,frame)
    g.box(x+.352*a,.213,z,.019,.03,.429,frame)
  }
  for(let j=0;j<6;j++){
    const y=.268+j*.326
    g.box(x,y,z,.704,.018,.417,frame)
    g.wall(x-.35,y+.009,x+.35,y+.023,z+.213,metal)
    const n=(j+k)%3===1?4:3
    for(let i=0;i<n;i++){
      const u=x+(i-(n-1)*.5)*.696/n
      const p=glaze[(3*i+j+k)%glaze.length]
      if((j+i+k)%4===0){
        band(g,u,z,y+.018,[.068,.031,.071,.081,.033,.038,.056,.02,.024],p,7)
        g.rod([u,y+.184,z],[u,y+.236,z],.036,porcelain,7,.039)
        g.rod([u,y+.22,z],[u,y+.266,z],.044,M.brown,7,.013)
        for(const a of sides)g.rod([u+a*.043,y+.155,z],[u+a*.042,y+.124,z+.049],.021,p,6)
      }else if(n===4){
        band(g,u,z+.037,y+.018,[.044,.024,.057,.077,.048,.037,.021,.018,.036],p,7)
        g.rod([u,y+.172,z+.037],[u+.013,y+.204,z+.037],.031,M.bronze,6,.024)
      }else{
        band(g,u,z,y+.018,[.043,.053,.065,.061,.066,.044,.021,.051,.032],p,7)
        g.rod([u,y+.227,z],[u,y+.241,z],.034,M.latch,7,.036)
      }
    }
  }
  g.box(x,2.213,z+.139,.612,.033,.055,M.led)
  for(let j=0;j<6;j++){
    const u=x-.264+j*.102
    const y=.833+(j%3)*.034
    g.rod([u,.946,z+.251],[u,y,z+.251],.007,M.latch,4,.007,false)
    band(g,u,z+.251,y-.119,[.023,.067,.013,.014,.027,.037,.009],j%2?M.cedar:M.latch,5)
  }
}

function framed(g,x,y,z,w,h,layer){
  g.box(x,y,z,w,h,.064,M.brown)
  g.wall(x-w*.47,y+.024,x+w*.47,y+h-.024,z+.038,M.cloth)
  g.wall(x-w*.409,y+h*.12,x+w*.409,y+h*.889,z+.046,paint(0xffffff,.84,layer,.117,1))
}

export function studio(g,s){
  const {w,d,cases,counter,counterZ}=s
  g.box(.12,0,d-.121,.325,3.014,.298,aged)
  g.wall(-.042,.012,.282,3,d+.033,aged,[0,0,0,.28,2.07,.28,2.07,0])
  g.box(.12,1.264,d+.072,.365,1.267,.117,M.deep)
  trade(g,s,.12,1.294,d+.138,.317,1.197)
  for(const [k,x] of cases.entries())cabinet(g,x,d-.133,k)
  const u=.673-w
  g.box(u,.013,d-.212,.481,2.989,.241,aged)
  g.box(u,.011,d-.164,.516,.824,.266,M.beam)
  for(const [j,art] of [L.ink+1,L.rubbing+1,L.ink+2].entries())framed(g,u,.736+j*.58,d-.059,.497,.57,art)
  g.box(u+.539,0,d-.227,.55,2.376,.132,aged)
  framed(g,u+.539,.532,d-.122,.539,.894,L.ink)
  framed(g,u+.539,1.552,d-.111,.531,.762,L.ink+3)
  g.box(0,2.491,d-.096,w*2-.476,.521,.209,M.deep)
  g.wall(-w+.246,2.535,w-.246,2.831,d+.024,M.fret,[0,0,6,1])
  g.box(0,2.862,d+.021,w*2-.453,.147,.193,aged)
  // Narrow frames, binding tapes and an unfinished mounting on the table.
  const z=counterZ
  g.box(counter,.909,z,1.628,.044,.698,M.pine)
  g.floor(counter-.598,z-.188,counter+.462,z+.184,.959,M.vellum)
  g.floor(counter-.472,z-.171,counter+.346,z+.168,.964,paint(0xffffff,.88,L.ink+2,.08,1))
  g.box(counter+.556,.956,z,.06,.039,.473,M.bronze)
  for(const a of sides){
    const x=counter-.061+a*.523
    g.rod([x,.982,z-.231],[x,.982,z+.231],.022,M.wood,6)
    g.rod([counter-.718,.958,z+.137*a],[counter-.718,1.032,z+.137*a],.073,M.vellum,10)
    g.rod([counter-.718,1.033,z+.137*a],[counter-.718,1.04,z+.137*a],.049,M.brown,10)
  }
  g.box(counter,.126,z+.432,1.483,.566,.092,M.brown)
  for(let j=0;j<5;j++){
    const y=.146+j*.105
    g.box(counter,y,z+.487,1.439,.089,.033,aged)
    for(const a of sides)g.box(counter+a*.446,y+.041,z+.519,.093,.021,.04,M.bronze)
  }
}
