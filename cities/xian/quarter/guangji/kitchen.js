import {paint} from '../../heritage/finishes.js'
import {paper,west} from '../print.js'

const {min,max}=Math
const dark=paint(0x302c2a,.129,0,.313)
const green=paint(0x224737,.313,0,.38)
const steel=paint(0xa5a8a3,.276,0,.751)
const trim=paint(0xe6e4d2,.639,0,.625)
const wood=paint(0x813523,.184,0,.214)
const brass=paint(0xbf8b4b,.333,0,.597)
const ceramic=paint(0xe4dcd2,.619,0,.28,1)
const white=paint(0xece6dc,.591,west.tile,.246,1)
const glazed=paint(0x849398,.283,west.glazing,.47)
const bricks=paint(0xe2c5b6,.392,west.brick,.173)
const red=paint(0xa53924,.566,0,.123,1)
const yellow=paint(0xf2cf65,.688,0,.11,1)
const chilli=paint(0xae260c,.568,0,.447,1)
const sesame=paint(0xd29854,.648,0,.279,1)
const tube=paint(0xfff4dd,2.814,0,.274,1)

// The longer fronts have a pair of steel stools and a table behind
// the window. Keep the shutter track and tiled upstand at the sill.
function seats(g,near,s,l,r,t,frame){
  const w=r-l,x=(r+l)*.5,back=-2.687
  g.floor(l,back,r,.057,0,dark)
  g.floor(l,back,r,.029,t,trim)
  g.wall(l,0,r,t,back,white,[0,-.921,w/2.7,0],[.522,.523,.762,.779])
  g.wall(l,0,r,.921,back+.013,green)
  g.wall(l,-.145,r,.479,.138,frame)
  g.box(x,.436,.182,w,.079,.136,steel)
  g.box(x,t-.075,.096,w,.094,.126,frame)
  for(const u of [l,r]){
    g.quad(white,[u,0,.07],[u,0,back],[u,t,back],[u,t,.07],undefined,[.9,.58,.646,.96])
  }
  if(g.level<2)return
  const count=w>3.81?2:1
  const menu=paint(0xffffff,.694,s.dish+1,.032,1)
  for(let i=0;i<count;i++){
    const u=l+(i+.5)*w/count,v=-1.104
    near.box(u,t-.093,v,1.004,.058,.122,tube)
    near.wall(u-.519,1.215,u+.519,1.989,back+.029,menu,[.328,-.989,.99,-.497])
    near.box(u,.696,v,.957,.065,.708,brass)
    near.box(u,.762,v,.972,.024,.731,trim)
    for(const k of [-1,1]){
      const a=u+k*.614
      near.box(a,.394,v,.337,.068,.338,red)
      for(const j of [-1,1]){
        near.box(a+.109*j,0,v,.051,.395,.234,steel)
        near.box(u+.361*k,0,v+j*.255,.053,.697,.047,dark)
      }
      near.rod([u+k*.221,.791,v],[u+k*.221,.899,v],.065,ceramic,8,.131)
    }
    near.rod([u,.79,v+.2],[u,.921,v+.2],.069,chilli,9)
    near.rod([u,.921,v+.2],[u,.951,v+.2],.072,red,9)
    near.box(u+.116,.789,v+.16,.123,.147,.102,green)
    for(let k=0;k<7;k++)near.rod([u+.106,.916,v+.169],[u+.062+k*.017,1.046-.014*(k%2),v+.163],.006,brass,4,.006,false)
  }
  for(let j=1,n=Math.ceil(w/1.625);j<n;j++){
    near.box(l+w*j/n,.478,.158,.061,t-.543,.066,frame)
  }
}

// Keep the working aisle behind the serving table, between the shop
// door and the loading shelf. The back wall sits inside the mapped building.
export function kitchen(g,s,h,near){
  const {counter:{u,half},w,kind,seed}=s
  const frame=seed%3===0?wood:seed%3===1?green:steel
  const side=(u>0?-1:1)*(s.seats?-1:1)
  const heat=kind==='noodle'||kind==='soup'||kind==='grill'||kind==='steam'
  const left=u-half,right=u+half,t=min(h-.296,2.352)
  const back=-1.78
  g.wall(left,-.18,right,t,back,heat?white:bricks,[0,-1.21,half*.83,0],[.473,.47,.831,.831])
  g.floor(left,back,right,.067,0,dark)
  g.floor(left,back,right,.123,t,frame)
  for(const a of [left,right]){
    g.quad(white,[a,-.09,.12],[a,-.09,back],[a,t,back],[a,t,.12],undefined,[.894,.41,.52,.781])
  }
  g.wall(-w,t,w,h,.136,glazed,[0,.091,1,.428])
  if(s.seats&&side>0)seats(g,near,s,-w,left,t,frame)
  else g.wall(-w,-.137,left,t,.091,glazed,[0,.5,1,1])
  if(s.seats&&side<0)seats(g,near,s,right,w,t,frame)
  else g.wall(right,-.137,w,t,.091,glazed,[0,0,1,.5])
  g.box(u,t-.046,.14,2*half,.139,.187,frame)
  g.box(u,t-.061,-.394,1.78,.042,.19,tube)
  for(const a of [-w,left,right,w])g.box(a,-.158,.129,.102,h+.151,.144,frame)
  if(g.level!==2)return
  // One side has a hinged glass door. The other holds crockery or
  // packages, visible through the fixed portion of the window.
  const a=u+side*(half+.041),b=a+side*min(1.083,w-Math.abs(u+side*half)-.161)
  near.box(b,-.16,.127,.084,t+.151,.131,frame)
  near.box((a+b)/2,-.1,.129,Math.abs(a-b),.277,.132,frame)
  near.box(a+.129*side,.832,.234,.038,.572,.039,steel)
  for(const y of [.85,1.367])near.rod([a+.129*side,y,.131],[a+.129*side,y,.237],.013,steel,5)
  const rack=(l,r)=>{
    if(r-l<.54)return
    if(r-l>1.63){
      const a=l+.133,b=l+1.187
      near.wall(a,.699,b,2.051,.118,paint(0xffffff,.789,s.dish+1,.05,1),[.33,-.991,.985,-.496])
      l+=1.344
    }
    const span=r-l,mid=(l+r)/2
    near.wall(l,.074,r,t,.124,dark)
    near.wall(l,.029,r,.675,.221,heat?steel:wood)
    const count=max(1,Math.floor(span/.257)),step=span/count
    for(const [j,y] of [.685,1.072,1.454,1.826].entries()){
      near.box(mid,y,.211,span,.047,.207,heat?steel:brass)
      for(let i=0;i<count;i++){
        const v=l+step*(i+.5)
        if(heat){
          const bowl=(i+seed+2*j)%3!==2
          const glaze=bowl?ceramic:(i+seed)%2?sesame:chilli
          const height=bowl?.167:.232
          near.rod([v,y+.045,.226],[v,y+.045+height,.226],.071,glaze,6,bowl?.092:.071)
          near.rod([v,y+height+.037,.226],[v,y+height+.066,.226],.082,bowl?trim:red,6)
        }else{
          const c=(i+seed+j)%4===1?yellow:j===3?green:red
          near.box(v,y+.046,.221,.772*step,.269,.164,c)
          near.wall(v-step*.291,y+.152,v+step*.291,y+.233,.308,c===red?yellow:red)
        }
      }
    }
    for(const v of [l,r])near.box(v,.263,.227,.049,t-.254,.187,frame)
  }
  if(side>0){
    if(!s.seats)rack(-w+.07,left-.062)
    rack(b+.066,w-.066)
  }else{
    if(!s.seats)rack(right+.062,w-.066)
    rack(-w+.066,b-.066)
  }
  near.box(u,.019,-1.681,2*half,.813,.174,steel)
  near.box(u,.814,-1.662,2*half,.049,.235,trim)
  near.box(u,1.456,-1.64,2*half,.043,.242,steel)
  for(let i=0;i<7;i++){
    const a=u+(i-3)*.282
    near.rod([a,1.499,-1.651],[a,1.716,-1.651],.083,i%3?ceramic:red,6)
    near.rod([a,1.716,-1.651],[a,1.749,-1.651],.084,heat?steel:yellow,6)
  }
  if(heat){
    near.box(u,2.071,-1.528,half*1.897,.104,.483,steel)
    near.quad(steel,[left+.076,2.169,-1.283],[right-.076,2.169,-1.283],
      [right-.37,t-.028,-1.617],[left+.37,t-.028,-1.617])
  }
  near.wall(u-half*.652,1.827,u+half*.652,2.036,-1.742,paint(0xeeeeff,.39,paper.shutter,.48))
}
