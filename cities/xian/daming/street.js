import {M,label} from './finishes.js'
import {paint} from '../heritage/finishes.js'

// The indoor display about relocation retains a fragment of a lane.
// A barred gate and a concrete balcony stand behind the brick extension.
const old=paint(0xbd8874,.52,2,.06,29),bleached=paint(0xb7a393,.46,2,.04,29)
const grime=paint(0x5a5145,.18,1),pane=paint(0x414846,.22,0,.42)

function window(f,x,y,z,w,h,trim,bars=false){
  f.box(x,y,z,w,h,.065,pane)
  for(const k of [-1,1]){
    f.box(x+k*w*.5,y,z+.037,.046,h,.073,trim)
    f.box(x,y+(k+1)*h*.5-.022,z+.037,w+.072,.044,.078,trim)
  }
  f.box(x,y,z+.05,.037,h,.053,trim)
  f.box(x,y+h*.66,z+.05,w,.027,.047,trim)
  if(bars&&f.level>1)for(let i=-4;i<=4;i++)f.box(x+i*w*.1,y,z+.071,.014,h,.022,M.iron)
}

function tin(f,x,y,z,w,d){
  f.quad(M.ash,[x-w,y,z+d],[x+w,y,z+d],[x+w,y+.19,z-d],[x-w,y+.19,z-d])
  if(f.level>1)for(let u=-w;u<w;u+=.127)f.rod([x+u,y,z+d],[x+u,y+.19,z-d],.019,M.steel,4,.019,false)
}

// The doorway faces the side of the extension. Looking down the lane,
// the notice is on the short return and the balcony is behind the pole.
function doorway(f){
  f.box(-.939,.184,2.369,.649,1.682,.059,M.wood)
  f.box(-.939,.981,2.401,.354,.697,.023,M.iron)
  f.box(-.71,.94,2.417,.057,.143,.031,M.black)
  f.rod([-.71,1.032,2.453],[-.611,1.031,2.462],.026,M.iron,7)
  f.box(-.939,.0,2.372,.721,.184,.102,M.ash)
  window(f,-.086,1.021,2.37,.747,.823,M.wood)
  f.box(.121,1.124,2.448,.219,.106,.012,M.gold)
  f.box(-.464,1.854,2.418,2.022,.125,.198,grime)
  for(const x of [-1.316,.367])f.box(x,0,2.398,.059,1.862,.103,grime)
  f.box(-1.57,1.532,2.422,.132,.203,.146,M.iron)
  f.box(-1.57,1.593,2.5,.074,.101,.017,M.paper)
}

function balcony(f){
  f.box(-.98,1.988,2.031,1.842,.067,.419,M.ash)
  f.box(-.98,2.618,2.202,1.842,.062,.085,M.ash)
  f.box(-.092,2.618,1.567,.073,.062,1.26,M.ash)
  for(let i=0;i<21;i++){
    const x=i<=12?-1.85+.146*i:-.092,z=i<=12?2.202:2.202-(i-12)*.151
    const mid=[x+(i<=12?0:.036),2.314,z+(i<=12?.037:0)]
    f.rod([x,2.041,z],mid,.044,M.truss,4,.056,false)
    f.rod(mid,[x,2.643,z],.056,M.truss,4,.044,false)
  }
  f.box(-1.208,2.056,.195,1.912,1.298,2.887,old)
  tin(f,-1.208,3.324,.195,1.043,1.52)
  f.box(-.712,.006,2.069,.691,1.766,.096,M.black)
  f.box(-.712,.038,2.123,.642,1.736,.059,M.iron)
  window(f,-.712,.514,2.169,.619,1.192,M.iron,true)
  window(f,-1.463,.794,2.082,.453,.882,M.wood,true)
  f.box(-.564,.937,2.261,.139,.087,.017,M.gold)
  if(f.level<2)return
  for(const k of [-1,1]){
    for(let i=0;i<3;i++){
      const x=-.913+.196*i
      f.beam(x-.095*k,.136,x+.095*k,.517,2.168,.016,.027,M.truss)
    }
  }
  f.box(-1.87,0,2.052,.146,1.981,.148,grime)
  f.box(-.187,0,2.052,.156,1.981,.158,grime)
}

export function street(f,s){
  for(const [x,z,w,d,h,finish] of s.houses){
    f.box(x,0,z,w,h,d,finish==='old'?old:bleached)
  }
  tin(f,1.537,2.134,.32,.933,1.701)
  if(f.level<1)return
  f.box(1.119,2.346,-.718,4.088,1.306,1.147,old)
  for(const x of [-.587,.76,2.338]){
    window(f,x,2.576,-.105,.782,.915,x<0?M.iron:M.paper,x<0)
    f.box(x,2.488,-.103,.935,.073,.219,M.ash)
  }
  balcony(f)
  doorway(f.batch.facade(s,3))
  f.box(1.478,1.348,1.919,.689,.459,.084,grime)
  f.box(1.478,1.379,1.97,.623,.39,.022,M.paper)
  for(let i=0;i<6;i++)f.box(1.461,1.412+.052*i,1.985,.354,.009,.008,M.ash)
  // The receding rows on the front wall and the corrugated roof end
  // where the two shorter returns meet the brickwork.
  for(const k of [-1,1]){
    f.box(1.537+k*.762,0,1.902,.104,2.134,.046,bleached)
    f.box(1.537+k*.762,1.847,1.94,.124,.117,.097,grime)
  }
  f.rod([.596,0,1.879],[.855,3.46,1.879],.088,M.truss,8,.061)
  f.box(.803,2.968,1.879,.59,.067,.085,M.iron)
  for(const k of [-1,1]){
    const x=.803+k*.225
    f.rod([x,3.031,1.88],[x,3.098,1.88],.036,M.steel)
    const end=k<0?-.027:2.941
    f.box(end,2.742,-.138,.104,.149,.162,M.iron)
    const point=t=>[x+(end-x)*t,3.085-.29*t-.59*t*(1-t),1.88-1.97*t]
    for(let j=0;j<7;j++)f.rod(point(j/7),point((j+1)/7),.009,M.black,4,.009,false)
  }
  for(const k of [-1,1])f.box(1.498+k*.217,0,2.189,.046,.667,.076,M.black)
  f.box(1.498,0,2.189,.604,.036,.19,M.black)
  // End the crossbar below the tilted label, including its low edge.
  f.box(1.498,.65,2.189,.693,.031,.063,M.iron)
  f.wall(1.144,.611,1.852,.635,2.358,M.iron)
  f.wall(1.144,.753,1.852,.777,2.024,M.iron)
  for(const x of [1.144,1.852]){
    f.quad(M.iron,[x,.611,2.358],[x,.635,2.358],[x,.777,2.024],[x,.753,2.024])
  }
  f.quad(M.iron,[1.144,.611,2.358],[1.852,.611,2.358],[1.852,.753,2.024],[1.144,.753,2.024])
  f.quad(M.iron,[1.144,.635,2.358],[1.852,.635,2.358],[1.852,.777,2.024],[1.144,.777,2.024])
  f.quad(label('conserve'),[1.166,.646,2.346],[1.83,.646,2.346],[1.83,.777,2.037],[1.166,.777,2.037])
}
