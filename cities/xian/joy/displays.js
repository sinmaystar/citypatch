import {frame} from '../zhonglou/architecture.js'
import {M,room} from '../mall/material.js'
import {display} from '../mall/retail.js'
import {poster} from '../mall/art.js'
import {wood} from './surfaces.js'

const {round,min}=Math
const racks=[room(0x916138,.183,6),room(0x835b3c,.153,7)]
const shades=[M.ivory,M.teak,M.lacquer,M.champagne,M.column,wood,M.steel]

export function shopfront(m,clear,x,width,h,i,item,exterior=false){
  const w=width/2,a=x-w,b=x+w
  const g=clear&&frame(clear,m.frame.site.x,m.frame.site.y,m.frame.site.z,m.frame.site.angle)
  const depth=min(2.091,.38*width)
  const style=shades[i%shades.length]
  const side=shades[(i+3)%shades.length]
  const {index,ad,stock,type}=item
  const lit=i%2?M.cove:M.white
  const s=exterior?.016:-.026
  const d=-depth
  const blind=exterior?M.stone:M.base
  m.wall(a,.022,b,h,d,style,undefined,[.637,.637,.963,.963])
  for(const [p,k] of [[a,1],[b,-1]]){
    m.quad(side,[p,.02,d],[p,.02,.02],[p,h,.02],[p,h,d])
    m.wall(p,.08,p+.106*k,h,s+.047,M.edge)
    m.wall(p+k*.055,.26,p+k*.079,h-.14,s+.052,lit)
  }
  m.floor(a,d,b,.027,h-.015,M.ceiling)
  m.floor(a,d,b,.077,.038,blind)
  m.wall(a,-.096,b,.126,.082,blind)
  m.wall(a,h-.12,b,h,s+.034,M.brass)
  if(g)g.wall(a,.126,b,h,.068,M.glass,[0,0,round(width/1.57),1])
  const rack=width<3.7||i%4===0||type==='books'
  if(rack||!g){
    if(type==='books')m.wall(a+.17,.361,b-.17,h-.22,d+.06,racks[i%2],[0,0,round(width/.17),5])
    else m.wall(a+.17,.361,b-.17,h-.22,d+.06,poster(stock,.851),[0,0,Math.max(1,round(width/3.1)),1])
  }else{
    const split=i%2?-.44:.39
    const u=x+w*split
    m.wall(u-w*.388,.41,u+w*.388,h-.274,d+.043,poster(ad,1.32))
    const p=x-w*split
    m.wall(p-w*.391,.4,p+w*.391,h-.254,d+.044,poster(stock,.854))
  }
  if(!g||width<3.3)return
  m.wall(a+.17,h-.175,b-.17,h-.129,-.672,lit)
  const shop={f:{i:index},dining:index===9}
  if(type==='books'){
    m.box(x,.12,d*.54,width*.57,.725,.67,M.teak)
    for(let j=-2;j<=2;j++){
      m.box(x+j*.47,.843,d*.54,.37,.093,.321,shades[(i+j+7)%7])
      m.box(x+j*.47,.94,d*.54,.36,.063,.319,M.ivory)
    }
  }else display(m,x+.07,d*.57,width*.56,depth*.452,.86+.049*(i%4),shop,false,i)
  if(width>6){
    const u=x+w*(i%2?-.782:.782)
    m.box(u,.046,d*.56,.87,.87,.716,M.column)
    m.box(u,.912,d*.56,.946,.091,.811,M.champagne)
    m.wall(u-.377,1.002,u+.377,2.11,d*.56,poster(ad,1.17))
    for(const s of [-1,1])m.wall(u+s*.563,.168,u+s*.563+.044,h-.119,.081,M.steel)
  }
}
