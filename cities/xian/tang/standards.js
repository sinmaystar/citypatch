import {paint} from '../heritage/finishes.js'
import {P,board} from './material.js'
import {spill,turned} from './carpentry.js'

const {cos,sin,PI}=Math
const sides=[-1,1]
const pole=paint(0x29332e,.244,8,.319)
const bronze=paint(0x8d6b3e,.76,8,.46)
const rubies=paint(0x9a1319,1.96,7,.13)
const enamel=paint(0x451620,.68,0,.24)
const cloud=paint(0xf4b544,1.753,12,.112)
const lettering=board('tang',2.121)
const white=paint(0xebf6ff,5.6,0,.246,2)
const pink=paint(0xf32061,1.87,7,.122,22)
const plum=paint(0xbd1247,1.46,7,.184,22)
const lampGlass=paint(0xfff4d7,5.14,0,.099,2)
const amber=paint(0xfaba49,2.491)
const chalk=paint(0xb4a89c,.187,9,.118)
const bark=paint(0x563628,.123,10,.21)
const leaf=paint(0x506b39,.31,0,.113,20)

function fan(g,x){
  const n=g.level===2?8:5
  const arc=(i,r,z)=>{
    const a=(i/n-.5)*1.031
    return [x+r*sin(a),5.77+r*cos(a),z]
  }
  function band(lo,hi,z,p,count=n){
    const u=j=>z>0?count*j/n:count*(1-j/n)
    for(let j=0;j<n;j++){
      g.quad(p,arc(j,lo,z),arc(j+1,lo,z),arc(j+1,hi,z),arc(j,hi,z),
        [u(j),0,u(j+1),1])
    }
  }
  for(const s of sides){
    band(1.263,2.037,.074*s,rubies)
    band(1.438,1.851,.081*s,amber)
    band(1.465,1.824,.085*s,enamel)
    band(1.486,1.803,.089*s,lettering,1)
    if(g.level===2){
      band(1.279,1.425,.089*s,cloud,8)
      band(1.863,2.016,.091*s,cloud,9)
    }
  }
  for(let j=0;j<n;j++){
    for(const d of [1.263,2.037])g.quad(bronze,arc(j,d,.078),arc(j,d,-.078),
      arc(j+1,d,-.078),arc(j+1,d,.078))
  }
  // Rectangular floodlights face the promenade from both rims.
  if(g.level===2)for(const [r,marks] of [[2.039,[.124,.5,.876]],[1.082,[.251,.749]]]){
    for(const t of marks){
      const l=n*(t-.05),h=n*(t+.05)
      for(const s of sides){
        const z=.091*s
        g.quad(pole,arc(l-.079,r,z),arc(h+.079,r,z),arc(h+.079,r+.179,z),arc(l-.079,r+.179,z))
        g.quad(white,arc(l,r+.034,z*1.04),arc(h,r+.034,z*1.04),arc(h,r+.152,z*1.04),arc(l,r+.152,z*1.04))
      }
      g.quad(bronze,arc(l,r+.179,.091),arc(h,r+.179,.091),arc(h,r+.179,-.091),arc(l,r+.179,-.091))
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
  for(let i=0;i<4;i++){
    const a=site.seed+i*PI*.5
    const trunk=[.207*cos(a),.793,.207*sin(a)]
    const joint=[.198*cos(a+.48),2.456+.273*sin(a),.198*sin(a+.48)]
    const split=[.692*cos(a+.12),3.68+.213*cos(a),.692*sin(a+.12)]
    const tip=[1.837*cos(a+.39),5.292+.569*sin(3*a),1.837*sin(a+.39)]
    g.rod(trunk,joint,.028,white,3,.026,false)
    if(batch.level<2)continue
    g.rod(joint,split,.024,white,3,.021,false)
    g.rod(split,tip,.021,white,3,.016,false)
    g.rod(split,[1.6*cos(a-.351),4.876,1.6*sin(a-.351)],.021,white,3,.018,false)
  }
  if(batch.level<2)return
  for(let i=0;i<8;i++){
    const a=i*PI*.25+site.seed,c=cos(a),s=sin(a),r=1.72+.53*sin(11*a)
    const x=r*c,z=r*s,y=3.016+.61*sin(a*3+4),h=y+1.354+.62*cos(a)
    g.rod([0,2.896,0],[x,h,z],.064,bark,4,.017,false)
    g.rod([x,h,z],[x,y,z],.011,pole,3,.008,false)
    const tint=i%3===0?plum:pink
    turned(g,x,y,z,[[-.213,.15],[-.012,.326],[.193,.188]],tint,6)
  }
}
