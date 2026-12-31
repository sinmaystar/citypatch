import {paint} from '../heritage/finishes.js'
import {face,position} from '../heritage/layout.js'
import {trolley} from './sajinqiao.js'
import {serving,lightbox} from './serving.js'
import {arcade} from './arcade.js'
import {sign} from './enamel.js'
import trading from './trades.json' with {type:'json'}
import {upperStorey} from './storey.js'
import {frontage} from './guangji/gallery.js'
import {kitchen} from './guangji/kitchen.js'
import {service,hatch} from './west/services.js'
import {paper,west,guangji} from './print.js'

const {min}=Math
const iron=paint(0x393833,.09,0,.55),steel=paint(0x969b96,.39,0,.83)
const frame=paint(0x4a3025,.16,0,.15),red=paint(0x7c2618,.28,0,.16)
const lamp=paint(0xffdfb5,3.2,0,.12),tube=paint(0xfff4d8,2.34,0,.09,1)
const screen=paint(0xffffff,.58,paper.carving,.15),wood=paint(0xdbd1c5,.27,paper.sill,.17)
const shutter=paint(0xbcbcb2,.27,paper.shutter,.19)
const afterHours=paint(0x8e918d,.23,paper.shutter,.24,2)
const canvas=[0x893223,0x657d72,0x483932,0x765b46,0x3a4960,0xa6563c,0xb99a68,0x515861]
const rib=paint(0x534c44,.32,paper.eave,.34)
const mainStreet=s=>s.id==='beiyuan'||s.id==='yang'||s.id==='sajin'
const title=[.007,-.217,.993,-.008],label=[.327,-.476,.989,-.232],menu=[.327,-.99,.989,-.497]

function boardPrint(s){
  if(s.id==='damai')return west.boards.get(s.name)
  if(s.id==='guangji'&&s.street)return guangji.boards.get(s.name)??west.boards.get(s.name)
}

function canopy(g,s,y,near=g){
  const {w,shade,seed}=s
  const cap=!s.marquee&&seed%6===2
  const tint=s.juice?0xcfc0bd:s.marquee?0xfee5dc:canvas[(seed>>>7)%canvas.length]
  const fabric=cap?rib:paint(tint,.28,paper.canvas,.05)
  const height=cap?.22:.23+seed%11*.018
  // The two canvas blinds are fixed above their original signs. The
  // lower drink and cake lightboxes hang from the counter frames.
  const start=s.blindTop??y+.03
  const end=s.marquee?s.juice?y-.075:s.h-.264:y-height
  const sag=cap?0:.035+seed%11*.007
  const point=(x,t)=>[x,start-(start-end)*t-sag*t*(1-t)*4,.06+(shade-.06)*t]
  const n=g.level===2?3:1
  for(let i=0;i<n;i++){
    const t=i/n,a=(i+1)/n
    const u=cap?w*.62:1
    g.quad(fabric,point(-w,t),point(w,t),point(w,a),point(-w,a),[0,t,u,a])
  }
  const trim=cap?iron:fabric
  const hem=s.juice?.292:.142
  g.wall(-w,end-hem,w,end+.015,shade,trim)
  if(g.level<2)return
  g=near
  if(s.juice){
    g.wall(-w,end-hem-.002,w,end+.012,shade+.006,paint(0xffffff,.334,west.counter,.05),[.009,-.808,.991,-.699])
  }
  if(!cap&&(s.marquee||seed%3===0)){
    const count=Math.round(w*(s.marquee?8:5))
    for(let j=0;j<count;j++){
      const a=(2*j/count-1)*w,b=a+2*w/count
      g.quad(trim,[a,end-hem+.01,shade],[a+.068,end-hem-.06,shade+.01],
        [b-.068,end-hem-.06,shade+.01],[b,end-hem+.01,shade])
    }
  }
  if(s.marquee){
    g.rod([-w-.029,end+.009,shade],[w+.029,end+.009,shade],.029,steel,6,.029)
    for(const x of [-w+.094,w-.094]){
      g.rod([x,start-.049,.115],[x,end,shade],.021,steel,4,.021,false)
    }
  }
  for(const x of [-w+.13,w-.13])g.rod([x,start-.61,.09],[x,end-.08,shade-.01],.026,iron,4,.025,false)
  g.box(0,end-.12,shade-.18,w*1.65,.047,.062,seed%2?lamp:tube)
}

function scrolls(g,s,l,r,y){
  const {work,seed}=s
  const n=Math.max(1,Math.floor((r-l)/.92))
  const step=(r-l)/n,w=min(step*.454,.531)
  const z=.314,t=min(y-.181,2.427)
  const colors=work==='batik'?[0x9fc1ff,0xffe2da,0xd1eee1]:[0xfff5ef,0xfed49e,0xffedd7]
  const batten=paint(0x865028,.52)
  for(let i=0;i<n;i++){
    const p=paint(colors[(i+seed)%3],.92,paper[work],.14)
    const x=l+step*(i+.5)
    const b=t-min(t-.81,work==='batik'?1.59:2.58*w)
    g.box(x,t,z,w*2+.076,.036,.049,batten)
    g.box(x,b-.029,z,w*2+.076,.029,.049,batten)
    const one=work==='opera'||work==='cutout'&&(i+seed)%2
    const u=i%2*.5,v=(i>>1)%2*.5
    const uv=one?[u+.006,v+.006,u+.494,v+.494]:[.004,.004,.996,.996]
    if(work!=='batik')g.wall(x-w,b,x+w,t,z,p,uv)
    else for(let j=0;j<6;j++){
      const a=x-w+j*w/3
      const pt=(k,y)=>[a+k*w/3,y,z+((k+j)%2?-.034:.028)]
      g.quad(p,pt(0,b),pt(1,b),pt(1,t),pt(0,t),[j/6,0,(j+1)/6,1])
    }
    for(const side of [-1,1]){
      const u=x+side*w*.822
      g.box(u,t+.014,.266,.037,.033,.158,iron)
      if(!((i+seed)%2))continue
      g.rod([u,b-.03,z],[u,b-.091,z],.013,batten,4,.016,false)
      g.rod([u,b-.091,z],[u,b-.193,z],.014,red,6,.045,false)
    }
  }
}

function display(g,s,y,near=g){
  if(s.window)return frontage(g,s,y,near)
  if(s.kitchen)return kitchen(g,s,y,near)
  if(s.service)return service(g,s,y,near)
  const {w,kind,seed,dish}=s
  const slats=kind==='craft'||kind==='tea'
  const cooking=mainStreet(s)&&!slats&&kind!=='house'
  if(cooking&&w>1.29){
    if(kind==='fruit')return frontage(g,{...s,window:dish===27?'dried':'fruit'},y,near)
    if(kind==='juice'&&!s.counter&&seed%2===0)return frontage(g,{...s,window:'drinks'},y,near)
  }
  const trim=slats?frame:seed%3?iron:red
  const cook=kind==='steam'?paper.steam:kind==='grill'?paper.kitchen:kind==='soup'||kind==='noodle'?paper.store:0
  const layer=s.marquee?paper.kitchen:cook&&seed%4?cook:paper.window+((seed>>>8)%2)
  const part=slats?screen:cooking?paint(0xf6f3ed,.812,cook||paper.store,.21,1):paint(0xfff7de,1.49,layer,.47)
  g.wall(-w,-.13,w,y,cooking?.049:.175,part,[.01,.01,cooking?.99:slats?3:cook?1.38:2,1],[.4,.53,.87,.83])
  const opening=seed%2?1:-1
  const a=opening>0?-w:w,b=a+opening*min(1.5,w*.74)
  if(g.level<2)return
  g=near
  for(const x of [a,b,-a])g.box(x,-.1,.215,.103,y+.14,.108,trim)
  g.box(0,y-.38,.218,w*2,.074,.104,trim)
  g.box(0,-.09,.209,w*2,.18,.14,paint(0x5b5751,.23))
  g.wall(a,.071,b,y-.42,.203,cooking?paint(0xaab4bd,.39,west.glazing,.592):paint(0x805d43,.62,paper.window+2,.71))
  g.box(b-opening*.137,.92,.294,.033,.49,.056,steel)
  if(w>1.54&&!s.counter&&!((s.id==='damai'||s.street)&&s.kind==='house')){
    const mid=b+opening*.458
    g.wall(mid-.333,1.18,mid+.333,1.976,.324,paint(0xffffff,.7,dish+1,.06),menu)
    g.box(mid-.04,2.02,.317,.68,.023,.062,lamp)
  }
  const l=opening>0?b:-w,r=opening>0?w:b
  if(cooking)return serving(g,s,l,r,opening,y)
  g.wall(l,.011,r,.69,.222,wood,[0,0,2,1])
  g.box((l+r)*.5,.7,.26,r-l,.062,.205,trim)
  if(s.id==='damai'||s.street)hatch(g,s,l,r,opening)
  if(s.work&&r-l>1.39)scrolls(g,s,opening>0?l+.924:l+.053,opening>0?r-.053:r-.924,y)
  else g.box((l+r)*.5,1.72,.259,r-l,.058,.12,trim)
}

function counter(g,s,near=g){
  const {u,d,half:w}=s.counter
  const print=boardPrint(s)
  const m=paint(0xffffff,1.12,print?.layer??s.title+1,.07,1)
  const f=s.seed%2?frame:steel
  g.box(u,.07,d-.42,2*w,.876,.84,f)
  if(!s.portalEnd)g.wall(u-w+.06,.14,u+w-.06,.86,d+.012,m,print?.uv??(s.seed%3===1?title:label))
  g.box(u,.91,d-.42,2*w+.056,.08,.88,steel)
  if(g.level<2)return
  g=near
  for(const a of [u-w+.11,u+w-.11]){
    g.box(a,-.09,d-.12,.113,.21,.132,iron)
    g.box(a,-.09,d-.72,.113,.21,.132,iron)
  }
  const sign=u+.743*w
  for(const x of [u-w+.024,u+w-.024]){
    g.box(x,.076,d+.019,.056,.825,.038,steel)
    g.box(x,.071,d-.807,.056,.804,.056,iron)
  }
  g.box(u,.84,d-.011,2*w,.031,.069,iron)
  g.box(u,.973,d+.01,2*w,.035,.055,steel)
  if(s.kind==='steam'||s.kind==='noodle'||s.kind==='grill'||s.kind==='soup'){
    const z=d-.79
    g.box(u,1.005,z,2*w-.08,.081,.058,steel)
    g.box(u,1.086,z,2*w-.08,.027,.075,iron)
    for(const a of [-.39,-.26,-.13,0,.13,.26,.39])g.box(u+a,.891,d+.022,.093,.019,.017,iron)
  }
  g.box(sign,.978,d-.073,.4,.33,.055,frame)
  // A packed fascia contains other shops on the lower rows. The small
  // menu always comes from the original plate for this stall's dish.
  const card=print?paint(0xffffff,1.12,s.title+1,.07,1):m
  g.wall(sign-.19,1,sign+.19,1.292,d-.031,card,menu)
}

export function showcase(batch,s,lights,detail){
  const {y,w,h,seed,id,hours=trading}=s
  const g=batch.facade(s),near=detail?.facade(s)
  const broad=mainStreet(s)
  const top=id==='damai'||s.street?h:min(h+.177,3.8+seed%7*.063)
  const sill=s.lintel
  const print=boardPrint(s)
  const ink=paint(0xffffff,broad?1.29:1.04,print?.layer??s.title+1,.21,s.window==='wc'?0:1)
  const board=seed%2?frame:iron
  if(g.level===2)g.box(0,sill-.04,.16,w*2,top-sill+.085,.279,board)
  if(print){
    // Angled light boxes clear the folded canvas and face pedestrians.
    g.quad(ink,[-w,sill,.311],[w,sill,.311],[w,top,.491],[-w,top,.491],print.uv)
    if(g.level>0)for(const x of [-w,w]){
      g.quad(board,[x,sill,.299],[x,sill,.311],[x,top,.491],[x,top,.299])
    }
  }else g.wall(-w+.014,sill,w-.014,top,.311,ink,title)
  if(broad&&s.upper)upperStorey(g,s,top,near)
  if(g.level<1)return
  const closed=seed%14===9&&!s.street&&!s.counter&&!s.post&&!s.service
  if(closed)g.wall(-w,-.1,w,sill,.169,shutter)
  else{
    display(g,s,sill,near)
    if(s.kind!=='house'||s.service||s.street&&!['wc','hotel'].includes(s.window))g.wall(-w,-.11,w,sill-.051,.35,afterHours)
  }
  if(s.counter)counter(g,s,near)
  if(s.portalEnd&&s.counter)arcade(g,s,near)
  else if(s.shade>.32)canopy(g,s,sill,near)
  if(s.flag)sign(g,s,near)
  if(g.level===2){
    if(s.counter&&!s.kitchen&&!s.portalEnd&&s.shade>1.02){
      const lit=broad&&s.kind!=='craft'&&s.kind!=='tea'&&s.kind!=='fruit'&&(seed>>>8)%3!==1
      if(lit)lightbox(near,s,label)
      else{
        const {d,u,half}=s.counter
        const roof=broad?Math.max(2.271,sill-.396):sill-.46
        for(const x of [u-half+.044,u+half-.044]){
          near.rod([x,.99,d-.21],[x,roof,d-.21],.021,steel,4,.021,false)
          near.rod([x,roof-.108,d-.21],[x,sill-.11,.1],.023,steel,4,.023,false)
        }
        const v=d-.21
        near.box(u,roof-.22,v,half*2,.245,.063,frame)
        if(seed%3===0)near.wall(u-half+.023,roof-.2,u+half-.023,roof+.021,v+.036,ink,print?.uv??title)
        near.box(u,roof-.241,v,half*1.88,.036,.058,tube)
      }
    }
    if(seed%4!==1){
      const a=top+.031
      near.box(0,a,.312,w*2+.089,.111,.532,board)
      if(seed%3===1){
        near.quad(rib,[-w,a+.103,.623],[w,a+.103,.623],[w,a+.31,.03],[-w,a+.31,.03],[0,0,w*.73,.41])
      }
    }
  }
  const [u,v]=position(face(s,0),0,s.shade||.68)
  lights.push({x:u,y,z:v,r:broad?5.9:4.4,k:2,gain:closed?.15:broad?.92:.6,hours})
  if(broad&&!closed){
    // A cooler pool from the strip above the pavement reaches past
    // the warmer light directly under the counter awning.
    const [x,z]=position(face(s,0),0,s.shade+.77)
    lights.push({x,y,z,r:min(12.6,s.depth+2.61),k:1,gain:.31+.053*(seed%4),hours})
  }
}

export function cable(batch,{a,b,seed,strands=seed%4?2:3}){
  const g=batch.facade({x:a.x,y:a.y,z:a.z,angle:0})
  const length=Math.hypot(b.x-a.x,b.z-a.z)
  const count=Math.ceil(length/1.45)
  for(let j=0;j<strands;j++){
    const dip=(.26+j*.14+.1*(seed%4))*Math.min(1,length/8)
    let previous
    for(let i=0;i<=count;i++){
      const t=i/count,d=t*(1-t)*4
      const pt=[(b.x-a.x)*t+.066*j*d,(b.y-a.y)*t-d*dip,(b.z-a.z)*t+.08*j*d]
      if(previous)g.rod(previous,pt,j?.012:.021,iron,3,j?.012:.021,false)
      previous=pt
    }
  }
}

function umbrella(g,y,fabric,p){
  const hem=paint(0xeee4be,.41,paper.canvas,.039)
  const rim=(a,h=0)=>[1.685*Math.cos(a),y+h,1.064+1.604*Math.sin(a)]
  const peak=[0,y+.586,1.064]
  for(let j=0;j<10;j++){
    const a=(j-.5)*Math.PI/5,b=(j+.5)*Math.PI/5
    const sky=j%2?hem:fabric
    g.quad(sky,rim(a),rim(b),peak,peak,[0,0,1,0,.5,1,.5,1])
    g.quad(sky,rim(a,-.163),rim(b,-.163),rim(b),rim(a))
    if(g.level===2)g.rod(rim(a,-.022),peak,.019,frame,4,.019,false)
  }
  g.rod([-1.143,-.073,.975],[-1.143,y-.132,.975],.053,steel)
  g.rod([-1.143,y-.132,.975],peak,.047,steel,5,.042,false)
  g.box(0,1.923,.326,1.989,.407,.057,frame)
  g.wall(-.961,1.941,.961,2.31,.361,p,title)
  g.box(0,2.324,.341,1.984,.034,.049,tube)
}

export function pitch(batch,s,lights){
  const {seed,w}=s
  const g=batch.facade(s)
  if(s.casters){
    trolley(g,s)
    if(g.level===2)lights.push({x:s.x,y:s.y,z:s.z,r:4.921,k:1,gain:.628,hours:s.hours})
    return
  }
  const drape=paint(canvas[(seed>>>7)%canvas.length],.31,paper.canvas,.05)
  const y=2.589+seed%9*.037
  const a=-.216,b=2.339
  const tip=[seed%4*.076,y+.579,1.031]
  const corners=[[-w,y,b],[w,y,b],[w,y,a],[-w,y,a]]
  const p=paint(0xffffff,1.438,s.title+1,.27,1)
  const round=s.kind==='fruit'||s.kind==='juice'||seed%7===5
  if(round)umbrella(g,y,drape,p)
  else for(let j=0;j<4;j++){
    const u=corners[j],v=corners[(j+1)%4]
    g.quad(drape,u,v,tip,tip,[0,0,1,0,.5,1,.5,1])
    g.quad(drape,[u[0],y-.252,u[2]],[v[0],y-.252,v[2]],v,u)
  }
  if(!round)g.wall(-w+.017,y-.315,w-.017,y-.016,b+.016,p,title)
  const h=round?2.357:y
  g.wall(-w*.793,.001,w*.793,h-.08,.037,drape)
  if(!round)g.wall(-1.257,.981,1.257,y-.218,2.111,paint(drape.rgb,.27,paper.canvas,.05,2))
  for(const x of [-w+.348,w-.348])for(const z of [.071,1.913]){
    if(round&&z>1)continue
    g.rod([x,-.058,z],[x,h,z],.043,steel,5,.043,false)
    if(g.level===2&&!round)g.rod([x,y-.529,z],[x*.628,y,z],.021,steel,4,.021,false)
  }
  counter(g,s)
  if(g.level<2)return
  if(!round)g.box(0,y-.25,1.97,1.921,.063,.074,tube)
  for(const x of [-.76,.238,.827]){
    g.box(x,.42,.329,.81,.46,.394,frame)
    g.wall(x-.363,.883,x+.363,1.97,.123,paint(0xfff7d7,.697,paper.window+(seed%2),.35))
  }
  g.wall(.171,1.194,.991,1.914,.15,p,menu)
  if(round){
    const crate=paint(0x3c6753,.41)
    g.box(.828,-.058,.849,.776,.427,.594,crate)
    g.box(.828,.372,.849,.819,.038,.637,steel)
    for(let j=0;j<4;j++)g.box(.828,.041+.087*j,1.15,.721,.026,.014,iron)
  }else if(seed%3===1){
    g.quad(drape,[w-.121,.417,.121],[w-.121,.411,2.2],[w-.121,y,2.2],[w-.121,y,.121])
  }
  if(!round&&s.kind==='steam'){
    for(const z of [1.245,1.943])g.box(0,1.457,z,2.469,.046,.081,steel)
    for(const x of [-1.191,1.191])for(const z of [1.245,1.943])g.box(x,.993,z,.048,.501,.049,steel)
    g.box(0,1.487,1.614,2.491,.041,.782,steel)
  }
  lights.push({x:s.x,y:s.y,z:s.z,r:5.152,k:2,gain:.698,hours:s.hours??trading})
}

export function cloth(batch,s){
  const g=batch.facade(s)
  const {seed,ties,w}=s
  const fabric=paint(canvas[(seed>>>4)%canvas.length],.24,paper.canvas,.092)
  const stripe=paint(0xdfc9aa,.42,paper.canvas,.13)
  const point=(a,b,drop=0)=>{
    const back=ties[0]+(ties[2]-ties[0])*a,front=ties[1]+(ties[3]-ties[1])*a
    const sag=.284*Math.sin(b*Math.PI)+.116*Math.sin(a*Math.PI)
    return [w*(a*2-1),3.072-sag-drop,b*(front+back)-back]
  }
  const count=g.level===2?10:4
  for(let i=0;i<count;i++){
    const a=i/count,b=(i+1)/count
    for(let j=0;j<4;j++){
      const f=j*.25,t=f+.25
      const tint=seed%3&&i%3===2?stripe:fabric
      g.quad(tint,point(a,f),point(b,f),point(b,t),point(a,t),[a,f,b,t],[1,.92,.87,.97])
      if(i>0)continue
      for(const u of [0,1]){
        g.rod(point(u,f),point(u,t),.024,iron,4,.024,false)
        g.quad(fabric,point(u,f),point(u,t),point(u,t,.122),point(u,f,.122))
      }
    }
  }
  if(g.level<2)return
  for(const u of [0,1])for(const v of [0,1]){
    const [x,y,z]=point(u,v)
    g.box(x,y-.077,z,.079,.155,.39,frame)
    g.rod([x,y,z],[x,y+.119,z+.134*(v?-1:1)],.018,iron,4,.018,false)
  }
}
