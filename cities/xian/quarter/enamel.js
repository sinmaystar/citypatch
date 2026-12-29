import {paint} from '../heritage/finishes.js'
import {board,outline} from './patterns.js'

const metal=paint(0x474449,.15,0,.68)
const dark=paint(0x302926,.06,0,.11)
const cap=paint(0x473425,.12,0,.42)
const gilt=paint(0xbd985f,.54,0,.77)
const red=paint(0x792e24,.17,0,.27)
const stone=paint(0x9a9690,.12,0,.23)
const copper=paint(0x765343,.08,0,.45)
const light=paint(0xffedba,3.94,0,.13,1)
const enamel=[2.61,1.59,1.05,.61,.94,1.37,2.45,.56,2.23,1.17,2.03,1.54]

// A folded metal return joins the two lettered faces. Keeping the cut edge
// in the mesh gives the shield, stepped and arched signs distinct shadows.
function cut(g,s,trim){
  const {x,y,l,a,b}=s.flag
  const width=b-a+.03,mid=(a+b)*.5+.08
  const skin=paint(0xffffff,enamel[board(s.title)],s.title+1,.17,4)
  const contour=outline(s.title)
  const corner=(d,t,u)=>[x+d*.075,y+l*t,mid+(.5-u)*width*d]
  const uv=(u,t)=>[(2.23+97.43*u)/320,(-317.96+243.78*t)/320]
  const across=(t,u)=>[[x-.075,y+l*t,mid+(.5-u)*width],[x+.075,y+l*t,mid+(.5-u)*width]]
  for(let i=1;i<contour.length;i++){
    const [t,u]=contour[i-1],[h,v]=contour[i]
    for(const d of [-1,1]){
      if(h>t)g.quad(skin,corner(d,t,u),corner(d,t,1-u),corner(d,h,1-v),corner(d,h,v),
        [...uv(u,t),...uv(1-u,t),...uv(1-v,h),...uv(v,h)])
      const [a,b]=across(t,d<0?u:1-u)
      const [c,e]=across(h,d<0?v:1-v)
      g.quad(trim,a,b,e,c)
    }
  }
  for(const [t,u] of [contour[0],contour.at(-1)]){
    const [a,b]=across(t,u),[c,d]=across(t,1-u)
    g.quad(trim,a,b,d,c)
  }
}

export function sign(g,s,near){
  const {seed,post}=s
  const {x,y,l,a,b}=s.flag
  const id=board(s.title)
  const steel=id===6||id===7||id===11
  const tile=id===1||id===9||id===2
  const postFinish=steel?metal:id===5?red:seed%2?dark:cap
  const trim=id===0||id===8||id===5?gilt:steel?metal:copper
  const z=(a+b)/2+.08,t=y+l
  if(post){
    g.box(x,-.14,a,.143,post.y-s.y+.23,.143,postFinish)
    g.box(x,-.11,a,.287,.35,.287,stone)
  }else g.box(x,y-.095,a-.123,.143,l+.312,.247,postFinish)
  const v=(a+b)/2
  g.box(x,t+.075,v,.136,.115,b-a+.51,postFinish)
  cut(g,s,trim)
  if(tile)g.box(x,t+.19,z,.298,.06,b-a+.33,cap)
  if(g.level!==2)return
  if(tile){
    const left=a-.167,right=b+.332
    for(const d of [-1,1]){
      const p=(u,h)=>[x+d*u,t+h,left],q=(u,h)=>[x+d*u,t+h,right]
      near.quad(metal,p(.002,.344),q(.002,.344),q(.192,.23),p(.192,.23))
      near.rod(p(.189,.226),q(.189,.226),.026,trim,6)
    }
    near.rod([x,t+.341,left-.049],[x,t+.341,right+.049],.035,dark,5)
  }
  for(const r of [-1,1]){
    const u=z+r*(b-a)*.219
    const top=t-(id===3||id===2?.086:0)
    near.rod([x,top,u],[x,t+.106,u],.018,metal,5)
    near.box(x,t+.032,u,.114,.04,.102,trim)
  }
  if(!post)return
  for(const h of [.187,.25])near.box(x,h,a,.203,.042,.203,trim)
  if(steel||seed%4===1){
    near.rod([x,y-.71,a],[x,y-.012,b-.286],.024,postFinish,4,.024,false)
    near.box(x,1.75,a-.132,.226,.389,.142,metal)
    near.box(x,1.771,a-.208,.199,.324,.017,stone)
    near.rod([x,2.07,a-.209],[x,t+.121,a-.133],.011,dark,4)
  }else{
    near.box(x,t+.02,a,.183,.208,.182,trim)
    near.rod([x-.101,t+.06,a],[x+.101,t+.06,a],.042,metal,6)
    near.rod([x,y-.04,a],[x,t+.083,a-.28],.019,metal,5)
  }
  if(id===0||id===8||id===10){
    for(const d of [-1,1]){
      const p=[x+d*.226,t+.119,b-.017]
      near.rod([x,t+.135,b-.017],p,.026,metal,5)
      near.box(p[0],p[1]-.04,p[2],.109,.05,.26,metal)
      near.box(p[0],p[1]-.053,p[2],.096,.013,.247,light)
    }
  }
}
