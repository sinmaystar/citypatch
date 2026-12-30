import {frieze} from './frieze.js'
import {paint} from '../heritage/finishes.js'

const grey=paint(0xaaa7a3,.49,1,.13)
const wet=paint(0x7f7c72,.32,1,.131)
const base=paint(0x827c71,.36,3,.21)
const ash=paint(0x777673,.26,4,.133)
const lead=paint(0x57534e,.22,3,.167)
const eave=paint(0xb7b2a5,.59,9,.21)

export function enclosure(batch,site){
  if(site.panel!=null)return frieze(batch,site)
  const {a,b,h,w}=site
  const span=w+.024
  for(let i=0;i<4;i+=2){
    const g=batch.facade(site,i)
    const point=(x,y,z)=>[x*span,y+((x<0)!==!!i?a:b),z]
    const sweep=(z,l,v,t,p,uv,k)=>{
      g.quad(p,point(-1,l,z),point(1,l,z),point(1,t,v),point(-1,t,v),uv,k)
    }
    const bottom=batch.level>=0?.493:-.66
    sweep(.24,bottom,.24,h-.34,grey,[-w*.582,bottom*.68,w*.582,(h-.34)*.68],[.88,.88,.68,.68])
    sweep(.407,h-.18,0,h,ash,[-w*.598,0,w*.598,.26])
    if(batch.level<0){
      sweep(.256,h-.342,.256,h-.18,lead)
      continue
    }
    sweep(.265,-.64,.265,.454,wet,[-w*.473,-.48,w*.473,.31])
    sweep(.293,.446,.293,.526,base)
    sweep(.293,.526,.239,.536,base)
    sweep(.241,h-.353,.364,h-.235,lead)
    sweep(.406,h-.237,.408,h-.177,eave,[0,0,span*2.51,1])
    sweep(.405,h-.241,.227,h-.271,base)
    if(batch.level>0){
      sweep(.269,h-.532,.269,h-.386,lead)
      sweep(.269,h-.385,.232,h-.357,wet)
      sweep(.085,h-.039,.085,h+.086,lead)
      sweep(.085,h+.086,0,h+.127,base)
    }
  }
  if(batch.level<0)return
  for(const i of [1,3]){
    if(i===1&&!site.west||i===3&&!site.east)continue
    const g=batch.facade(site,i),y=i===1?a:b
    g.wall(-.243,y-.41,.243,y+h-.248,span,grey,[-.144,-.25,.144,h*.64])
    g.quad(ash,[-.41,y+h-.241,span],[.41,y+h-.241,span],[0,y+h,span],[0,y+h,span])
  }
}
