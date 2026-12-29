import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {lantern,spill,turned} from './carpentry.js'

const {cos,sin,PI}=Math
const sides=[-1,1]
const pole=paint(0x29332e,.244,8,.319)
const bronze=paint(0x8d6b3e,.76,8,.46)
const rubies=paint(0xad2d14,1.626,7,.19)
const lampGlass=paint(0xfff4d7,5.14,0,.099,2)
const amber=paint(0xfaba49,2.491)
const chalk=paint(0xb4a89c,.187,9,.118)
const bark=paint(0x563628,.123,10,.21)
const leaf=paint(0x506b39,.31,0,.113,20)

function fan(g,x){
  const n=g.level===2?9:5
  const arc=(i,r,z)=>{
    const a=(i/n-.5)*1.031
    return [x+r*sin(a),5.77+r*cos(a),z]
  }
  function band(lo,hi,z,p,count=n){
    for(let j=0;j<n;j++){
      g.quad(p,arc(j,lo,z),arc(j+1,lo,z),arc(j+1,hi,z),arc(j,hi,z),
        [count*j/n,0,count*(j+1)/n,1])
    }
  }
  for(const s of sides){
    band(1.263,2.037,.074*s,rubies)
    band(1.443,1.8,.082*s,P.bloom,7)
    band(1.34,1.424,.089*s,amber)
    band(1.953,2.009,.091*s,amber)
  }
  for(let j=0;j<n;j++){
    for(const d of [1.263,2.037])g.quad(bronze,arc(j,d,.078),arc(j,d,-.078),
      arc(j+1,d,-.078),arc(j+1,d,.078))
    if(g.level===2){
      const c=arc(j+.5,1.89,0)
      g.rod([c[0],c[1],-.096],[c[0],c[1],.096],.043,amber,4,.043)
    }
  }
  g.rod([0,6.67,0],[x*.73,6.812,0],.072,bronze,5,.058,false)
  g.rod([x*.73,6.812,0],[x,7.154,0],.061,bronze,5,.064,false)
  g.box(x,6.807,0,.466,.214,.41,pole)
  g.box(x,6.761,0,.377,.131,.333,lampGlass)
}

export function lamp(batch,site){
  if(batch.level<0)return
  const g=batch.facade(site)
  g.rod([0,.357,0],[0,8.31,0],.161,pole,batch.level===2?8:5,.103,false)
  g.box(0,-.116,0,.716,.714,.716,P.dark)
  g.rod([0,7.969,0],[0,8.453,0],.216,lampGlass,6,.312)
  if(batch.level<1)return
  const bulb=(dx,y,dz,color,r)=>{
    const [x,z]=batch.district.point(site,dx,dz)
    batch.crowns.halo(color,[x,site.y+y,z],r)
  }
  bulb(0,8.239,0,0xffdb97,site.festival?4.873:2.61)
  if(site.festival){
    for(const s of sides){
      bulb(.56*s,8.073,0,0xfff6da,2.161)
      bulb(1.286*s,6.872,0,0xffa045,1.72)
    }
    if(batch.level===2){
      // Hooded lamps attached to an outrigger above the central crown.
      g.rod([0,7.889,0],[0,8.787,0],.062,pole,6,.093)
      for(const s of sides){
        const a=[0,8.73,.127*s],b=[0,8.557,.61*s]
        g.rod([0,8.741,0],a,.084,bronze,5,.088,false)
        g.rod(a,b,.206,pole,7,.23)
        g.rod(b,[0,8.538,.648*s],.172,P.light,7,.188)
        bulb(0,8.538,.648*s,0xffdb86,2.193)
      }
    }
  }
  spill(g,0,0,17.96,1.597,1)
  if(batch.level===2){
    turned(g,0,.598,0,[[0,.299],[.093,.316],[.214,.225],[.588,.194],[.694,.15]],bronze,8)
    turned(g,0,6.44,0,[[0,.116],[.121,.184],[.741,.18],[.882,.344],[1.019,.314]],bronze,8)
    g.rod([0,8.387,0],[0,8.638,0],.353,pole,6,.027)
    for(const h of [.699,1.27,5.39,6.754,7.341]){
      g.rod([0,h,0],[0,h+.109,0],h>6?.256:.203,bronze,7)
    }
  }
  for(const s of sides){
    fan(g,s*1.286)
    g.rod([0,7.21,0],[s*.473,7.601,0],.064,bronze,5,.052,false)
    g.rod([s*.473,7.601,0],[s*.538,7.931,0],.057,pole,5,.153,false)
    g.rod([s*.538,7.916,0],[s*.586,8.227,0],.146,lampGlass,6,.197)
    if(batch.level===2){
      g.rod([0,5.386,0],[0,5.743,.483*s],.073,pole,5,.051,false)
      g.rod([0,5.676,.442*s],[0,6.074,.478*s],.151,lampGlass,5,.176)
      g.rod([0,6.046,.478*s],[0,6.178,.478*s],.21,bronze,5,.047)
      for(const a of sides)g.rod([.127*a,5.658,.426*s],[.147*a,6.069,.463*s],.019,pole,4,.018,false)
    }
  }
}

function planting(g,site){
  g.floor(-1.24,-1.437,1.24,1.437,.534,bark)
  for(let i=0;i<4;i++){
    const f=g.batch.facade(site,i),d=(i%2?1.4:1.6),r=(i%2?1.6:1.4)
    f.box(0,.439,d-.089,2*r-.071,.122,.237,chalk)
    f.wall(-r+.068,.304,r-.068,.357,d+.017,P.gold)
    if(g.level<2)continue
    f.wall(-r+.093,.061,r-.09,.109,d+.014,P.dark)
    f.wall(-r+.141,.531,r-.141,.953,d-.216,leaf,[0,0,16,1])
    f.wall(-r+.216,.554,r-.216,1.09,d-.25,P.peony,[site.seed,0,site.seed+13,1])
    for(const h of [0,1]){
      const z=d-.277-h*.511
      f.quad(leaf,[-r+.19,.529,z-.368],[r-.19,.529,z-.368],
        [r-.236,.973,z],[-r+.236,.973,z],[0,0,17,1])
    }
  }
}

export function tree(batch,site){
  if(batch.level<0)return
  const g=batch.facade(site)
  g.box(0,-.167,0,2.8,.647,3.2,P.dark)
  if(batch.level===0)return
  planting(g,site)
  spill(g,0,0,8.34,.81)
  for(let i=0;i<6;i++){
    const a=i*PI/3,c=cos(a),s=sin(a)
    const y=2.93+.4*cos(3*a)
    g.quad(P.strings,[.225*c,.57,.225*s],[.225*s,.57,-.225*c],
      [.206*s,y,-.206*c],[.206*c,y,.206*s],[0,0,2,19])
  }
  if(batch.level<2)return
  for(let i=0;i<8;i++){
    const a=i*PI*.25+site.seed,c=cos(a),s=sin(a),r=1.72+.53*sin(11*a)
    const x=r*c,z=r*s,y=3.016+.61*sin(a*3+4),h=y+1.354+.62*cos(a)
    const tint=i%3===0?P.strings:P.stars
    g.rod([0,3.119,0],[x,h,z],.011,pole,3,.009,false)
    g.rod([x,h,z],[x,y,z],.009,pole,3,.008,false)
    g.quad(tint,[x-.087*s,y,z+.087*c],[x+.087*s,y,z-.087*c],
      [x+.087*s,h,z-.087*c],[x-.087*s,h,z+.087*c],[0,0,1,11])
    if(i%3===0)lantern(g,x,y-.17,z,.215)
  }
}
