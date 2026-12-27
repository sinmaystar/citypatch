// Letterpress, gift tins and tea bar are built in the same metre-based
// coordinate frame as the shop. These meshes remain on the counters
// between visits. Hidden parts are re-used for subsequent orders.
import * as T from 'three'
import {hold} from './market-grip.js'
import {teaTap} from './market-brewer.js'

export const postcardPlacement={x:-.181,y:.082,z:-.163,tableHeight:.721}
const {sin,cos,PI,min,max,hypot,abs,atan2}=Math
export function arrange(stage,site,finishes){
 const {frame:M,table,fittings}=site
 const {Fit,brass,bronze,teak,cane,mahogany,metal,china,woven,stone,grain,screen,opal,cup,teapot,tumbler,contactBatch}=fittings
 const shop={...finishes,fittings}
 const dark=0x30231e,red=0x983d31,green=0x2d5a4f,ivory=0xf6dfb8,beech=grain(0xbf894e)
 const smooth=x=>(x=max(0,min(1,x)),x*x*(3-2*x))
 const lerp=(a,b,t)=>a+t*(b-a)
 const pigments=[0xa53429,0x336257,0xce8b37]
 function add(parent,x,y,z,name){
  const node=new T.Group()
  node.position.set(x,y,z);node.name='Pagoda House • '+name;parent.add(node)
  return node
 }
 function part(shop,parent,name,build){
  const k=new Fit(),ink=shop.folio()
  build(k,ink)
  const mesh=k.build(parent,shop.material,'Pagoda House • '+name,false)
  ink.put(parent,name+' • print')
  return mesh
 }
 function ribbon(k,c){
  // Two bands turn over the lip of the lid. Separate folds of silk
  // sweep back towards the cloth knot instead of a card silhouette.
  const at=(sx,sz,run=.088,w=.024,h=.0018)=>{
     k.box(c,0,.148,0,sx?w:.391,h,sz?w:.279)
  }
  at(true,false)
  k.box(c,0,.15,0,.391,.002,.024)
  for(const s of [-1,1]){
     k.box(c,s*.195,.08,0,.003,.131,.024)
     k.box(c,0,.08,s*.14,.024,.131,.003)
  }
 }
 function bow(k,c){
  for(const side of [-1,1]){
     const p=(f,s)=>{
        const u=f*PI
        return [side*(.009+.084*sin(u)+s*.011*sin(2*u)),.157+.031*sin(u*1.248)+.014*sin(2*u)-s*.0068*cos(u),.018*sin(u*1.667)+.012*s]
     }
     for(let i=0;i<15;i++){
        k.face(c,p(i/15,-1),p(i/15,1),p((i+1)/15,1),p((i+1)/15,-1),.891+.11*cos(.42*i))
     }
     const q=(t,s)=>[side*(.012+.078*t+.011*s),.155+.008*sin(t*PI)-.003*t,-.091*t+side*.009*s]
     for(let j=0;j<5;j++)k.face(c,q(j/5,-1),q(j/5,1),q((j+1)/5,1),q((j+1)/5,-1))
  }
  k.wrap(c,0,.166,0,.028,.043,.039,.009,5)
  k.wrap(brass,0,.179,0,.015,.047,.014,.005,4)
 }
 function tin(shop,root,i){
  const bin=add(root,0,0,0,'pair '+i)
  const c=china(pigments[i])
  part(shop,bin,'hand-packed caddy '+i,(k,ink)=>{
    k.lathe(c,0,0,0,[[.002,.064],[.008,.069],[.094,.069],[.106,.063]],28)
    k.lathe(brass,0,0,0,[[.004,.067],[.009,.07],[.013,.07]],26)
    k.lathe(brass,0,0,0,[[.089,.071],[.096,.071],[.101,.069],[.107,.068],[.11,.063]],26)
    k.lathe(c,0,0,0,[[.109,.059],[.111,.059],[.112,.054]],26)
    k.lathe(china(ivory),0,0,0,[[.112,.042],[.113,.04]],25)
    ink.plaque('tag'+(i+2),0,.114,0,.059,.029,PI,PI/2)
    const p=(a,y)=>[sin(a)*.0694,y,-cos(a)*.0694]
    for(let q=0;q<6;q++){
       const a=-.385+.77*q/6,b=a+.77/6
       const h=1-q/6,H=h-1/6
       ink.polygon('label'+i,[p(a,.014),p(b,.014),p(b,.089),p(a,.089)],[[h,0],[H,0],[H,1],[h,1]])
    }
  })
  return bin
 }
 function giftSet(shop,root){
  const base=add(root,2.718,.993,6.249,'tea pairing')
  const tray=add(base,0,0,0,'folding box')
  part(shop,tray,'lacquered case',(k,ink)=>{
    k.wrap(bronze,0,.005,0,.373,.257,.009,.011)
    k.wrap(mahogany,0,.013,0,.379,.261,.01,.008)
    k.wrap(woven(0xac8050),0,.021,0,.369,.249,.009,.008)
    for(const j of [-1,1]){
       k.box(red,j*.183,.067,0,.009,.113,.256)
       k.box(red,0,.067,j*.126,.373,.113,.008)
       k.box(ivory,j*.179,.074,0,.006,.098,.239)
       k.box(ivory,0,.074,j*.119,.361,.098,.007)
       k.box(brass,0,.114,j*.132,.381,.005,.003)
       k.box(brass,0,.024,j*.132,.381,.005,.003)
       k.box(brass,j*.19,.114,0,.003,.005,.263)
       k.box(brass,j*.19,.024,0,.003,.005,.263)
       const x=j*.087
       k.rod(brass,[x-.031,.128,.133],[x+.031,.128,.133],.005,.005,11)
       k.lathe(dark,x,.023,0,[[0,.08],[.002,.076]],21)
    }
    k.box(woven(0xc49857),0,.059,0,.007,.071,.233)
    k.box(brass,0,.107,-.135,.046,.023,.006)
    ink.plaque('tag1',-.081,.069,-.1315,.121,.059)
  })
  const shade=contactBatch()
  shade.lay(0,0,0,.372,.256,.032,.652)
  shade.put(tray)
  const lid=add(tray,0,.128,.134,'hinged lid')
  part(shop,lid,'silk board',(k,ink)=>{
     k.wrap(brass,0,.005,-.134,.386,.272,.016,.008)
     k.wrap(red,0,.007,-.134,.389,.277,.011,.008)
     k.wrap(china(0xb55135),0,.015,-.134,.383,.268,.007,.006)
     k.wrap(woven(0xd9b17c),0,-.003,-.134,.367,.252,.006,.005)
     for(const s of [-1,1]){
        k.box(brass,.174*s,.019,-.134,.003,.001,.237)
        k.box(brass,0,.019,-.134+.116*s,.351,.001,.003)
        k.box(mahogany,s*.185,.004,-.134,.004,.021,.268)
     }
     k.box(brass,0,0,-.274,.034,.022,.007)
     ink.plaque('tag0',0,.019,-.134,.248,.092,PI,PI/2)
     // Signs face the customer when the lid is propped open.
     ink.polygon('gifts',[
        [.172,-.0069,-.038],[-.172,-.0069,-.038],[-.172,-.0069,-.231],[.172,-.0069,-.231]
     ],[[0,0],[1,0],[1,1],[0,1]])
  })
  const grips=[hold(shop,tray,.07,1),hold(shop,tray,.07,-1)]
  const ribbons=[],bows=[],tins=[]
  for(let i=0;i<3;i++){
     ribbons.push(part(shop,tray,'woven ribbon '+i,k=>ribbon(k,woven(pigments[i]))))
     bows.push(part(shop,tray,'bow '+i,k=>bow(k,woven(pigments[i]))))
     tins.push([tin(shop,tray,i),tin(shop,tray,i)])
  }
  // Three skeins and a little bamboo tape dispenser alongside the runner.
  part(shop,base,'binding materials',(k,ink)=>{
    for(let i=0;i<3;i++){
       const x=.267+.072*i,z=.177
       k.lathe(teak,x,-.014,z,[[0,.034],[.005,.035],[.007,.031]],11)
       k.lathe(woven(pigments[i]),x,-.014,z,[[.006,.032],[.082,.032]],13)
       k.lathe(cane,x,-.014,z,[[.081,.037],[.087,.038],[.09,.033]],13)
       k.lathe(teak,x,-.014,z,[[.089,.014],[.092,.014]],12)
    }
    k.wrap(mahogany,.411,.001,-.038,.167,.204,.032,.016)
    k.wrap(woven(0xf0d7a3),.417,.028,-.037,.151,.184,.022,.014)
    ink.plaque('label1',.416,.04,-.038,.096,.169,PI,PI/2)
    k.rod(bronze,[.323,.022,-.124],[.296,.011,.056],.0046)
    k.rod(red,[.324,.023,-.116],[.316,.019,-.084],.0058)
  })
  return v=>{
    const fold=v?.fold??0
    lid.rotation.x=(1-fold)*1.862
    tray.position.z=-.104*(v?.hand||0)
    const choosing=v?.stage==='choose'
    const packing=v?.stage==='pack'
    const order=v&&v.stage!=='pick'?v.tea:v?.order??[0,1]
    for(const grip of grips)grip(0,0,0,0)
    for(let i=0;i<3;i++){
       for(let j=0;j<2;j++){
          const e=tins[i][j]
          const highlight=choosing&&j===(order[0]===-1?0:1)
          const hold=packing&&j===(order[1]===-1?0:1)
          e.visible=(highlight?v.choice:order[j])===i
          if(!e.visible)continue
          const sign=j?-1:1,enter=highlight?1-smooth(v.age/.31):0
          const t=highlight?1:hold?1-v.insert:0
          const z=-.051*t-.052*enter
          const y=.026+t*.153+.033*sin(PI*t)+(highlight?.003*sin(v.time*2.781):0)
          e.position.set(sign*(.086+.019*t+.227*enter),y,z)
          e.rotation.x=-t*.092
          if(highlight||hold){
             const approach=highlight?1:1-smooth((v.insert-.423)/.358)
             grips[j](e.position.x,y+.078,z-.005*t,approach,0,e.rotation.x,-sign*.098*t)
          }
       }
       const t=v?.band===i?v.seal:0
       ribbons[i].visible=t>.002
       ribbons[i].scale.x=max(.001,t)
       ribbons[i].scale.z=max(.001,t)
       const bow=v?.band===i?v.knot:0
       bows[i].visible=bow>.006
       bows[i].scale.x=bows[i].scale.z=max(.01,bow)
       bows[i].scale.y=.877+.123*bow
    }
  }
 }
 function letterpress(shop,root){
  const base=add(root,4.514,.883,11.133,'postcard press')
  const cradle=add(base,0,.056,0,'guided carriage')
  const platen=add(base,0,.078,.105,'hinged chase')
  part(shop,base,'timber plinth',(k,ink)=>{
    k.wrap(mahogany,0,.021,0,.559,.333,.042,.018)
    k.wrap(cane,0,.041,0,.551,.332,.014,.017)
    k.wrap(bronze,0,.048,.009,.467,.275,.014,.012)
    k.wrap(0x212c29,0,.054,.009,.454,.276,.012,.011)
    for(const s of [-1,1]){
       const x=s*.235
       k.box(brass,x,.052,.005,.016,.013,.281)
       k.box(dark,x,.06,0,.002,.002,.26)
       k.box(metal,x,.052,-.087,.046,.015,.031)
       k.box(bronze,x,.062,-.087,.036,.007,.019)
       k.box(brass,x,.055,.087,.039,.018,.023)
       for(let i=-6;i<=6;i++){
          k.box(dark,x,.061,.016*i,i%3?.009:.013,.0013,.0016)
       }
       const u=.177*s
       k.box(green,u,.071,.111,.041,.044,.061)
       k.rod(metal,[u-.023,.078,.105],[u+.023,.078,.105],.012,.012,18)
       k.rod(brass,[u-.019,.078,.105],[u+.02,.078,.105],.016,.016,18)
    }
    for(let i=-12;i<=12;i++)k.box(i?teak:red,.015*i,.05,-.149,i?.002:.006,.003,i%3?.008:.017)
    ink.plaque('tag0',0,.024,-.167,.116,.041)
  })
  part(shop,cradle,'paper guides',(k,ink)=>{
     k.wrap(brass,0,.006,0,.359,.244,.006,.007)
     k.wrap(0x4e4538,0,.009,0,.348,.238,.006,.006)
     k.wrap(0xf3dfb6,0,.014,0,.321,.221,.007,.006)
     for(const sx of [-1,1]){
        k.box(brass,sx*.164,.016,0,.005,.006,.224)
        k.box(red,sx*.151,.019,-.114,.015,.002,.006)
        k.box(red,sx*.17,.018,0,.008,.002,.005)
     }
  })
  part(shop,platen,'platen and hand grip',(k,ink)=>{
     k.wrap(china(0x274937),0,.012,-.103,.355,.237,.024,.011)
     k.wrap(brass,0,.022,-.104,.346,.218,.01,.01)
     k.wrap(green,0,.029,-.104,.327,.201,.014,.007)
     k.wrap(0x282b21,0,-.002,-.105,.303,.209,.003,.007)
     for(const s of [-1,1]){
        k.box(brass,.102*s,.04,-.201,.041,.036,.027)
        k.rod(metal,[s*.101,.04,-.201],[s*.101,.053,-.26],.01,.009,12)
        k.rod(brass,[s*.109,.053,-.26],[s*.091,.053,-.26],.018,.017,12)
        k.box(green,s*.123,.001,.002,.043,.021,.029)
     }
     k.rod(mahogany,[-.092,.053,-.26],[.092,.053,-.26],.016,.016,18)
     ink.plaque('cards',0,.037,-.094,.209,.131,PI,PI/2)
  })
  const impressions=[],samples=[]
  const grasp=hold(shop,base,.016)
  for(let i=0;i<3;i++){
     const ink=shop.folio()
     ink.plaque('print'+i,0,.018,0,.299,.205,PI,PI/2)
     const card=ink.put(cradle,'impression '+i)
     impressions.push(card)
     const rev=shop.folio()
     rev.polygon('print'+i,[
        [.147,-.0044,-.005],[-.147,-.0044,-.005],[-.147,-.0044,-.207],[.147,-.0044,-.207]
     ],[[0,0],[1,0],[1,1],[0,1]])
     samples.push(rev.put(platen,'printing block '+i))
  }
  return v=>{
     const i=v?.index??0,lift=v?.lift??0,press=v?.press??0
     const dx=.028*(v?.offsetX||0),dz=.018*(v?.offsetZ||0)
     const rewind=v?.stage==='slide'?smooth(v.age/.143):1
     const advance=v?.stage==='roll'?smooth(v.age/.172):1
     platen.rotation.x=1.433*(1-press)
     const hand=v?.stage==='roll'?smooth((v.age-.104)/.266):v?.stage==='stamp'?1-smooth((v.age-.951)/.247):0
     const f=platen.rotation.x
     grasp(-.025,.078+.053*cos(f)+.26*sin(f),.105+.053*sin(f)-.26*cos(f),hand,0,.098+.451*press,0,.289)
     cradle.position.set(dx*rewind,.056+.034*lift,-.096*lift+dz*advance)
     cradle.rotation.x=.234*lift
     for(let j=0;j<3;j++){
        impressions[j].visible=(v?v.stamp:true)&&i===j
        impressions[j].position.set(-dx*.312,0,-dz*.302)
        samples[j].visible=i===j
     }
  }
 }
 function cafe(shop,root){
  const [x,z]=table
  const p=add(root,x,postcardPlacement.tableHeight,z,'tasting table')
  const mug=add(p,0,0,0,'tasting cup')
  const fingers=hold(shop,p,.054)
  const keep=add(p,0,0,0,'pressed keepsakes')
  part(shop,p,'table setting',(k,ink)=>{
     k.lathe(woven(0xad825b),.158,0,-.071,[[0,.097],[.004,.097],[.005,.094]],24)
     teapot(k,-.132,0,.064,0x466454,.185,40)
     k.wrap(teak,-.167,.012,-.161,.068,.22,.023,.009)
     k.wrap(brass,-.159,.025,-.162,.026,.199,.005,.005)
     ink.plaque('tag1',.108,.003,.157,.097,.05,-PI/2,PI/2)
  })
  part(shop,mug,'cup and glaze',k=>{
     cup(k,0,0,0,0x769887,.116,42,false)
     k.lathe(brass,0,0,0,[[.109,.0566],[.111,.0566]],41,false)
  })
  const cards=[]
  for(let j=0;j<3;j++){
     const a=shop.folio()
     const {x,y,z}=postcardPlacement
     a.plaque('print'+j,x,y,z,.169,.116,-PI/2,.398)
     cards.push(a.put(keep,'saved card '+j))
  }
  return v=>{
     const t=v?.up||0,a=v?v.viewYaw-M.angle:-PI/2,b=v?.viewPitch||0
     const d=.168+.045*cos(b)
     mug.position.set(lerp(.158,.648+sin(a)*d,t),lerp(.005,.316+.22*sin(b),t)+.042*t*(1-t),lerp(-.071,-cos(a)*d,t))
     const turn=a-PI
     mug.rotation.set(-.421*t,-turn,.026*t,'YXZ')
     const hand=v?.stage==='sip'?smooth(v.age/.326)*(1-smooth((v.age-1.819)/.356)):0
     fingers(mug.position.x+sin(turn)*.019*t,mug.position.y+.047,mug.position.z-cos(turn)*.019*t,hand,turn,-.287*t,0,.127)
     for(let i=0;i<3;i++)cards[i].visible=v?v.album&&v.index===i:i===2
  }
 }
 const root=new T.Group()
 root.name='Pagoda House • counter workshops'
 root.position.set(M.x,M.y,M.z)
 root.rotation.y=-M.angle
 stage.add(root)
 const stations={gift:giftSet(shop,root),press:letterpress(shop,root),bar:teaTap(shop,root,add,part),seat:cafe(shop,root)}
 let last
 return (v,visible)=>{
   root.visible=visible
   if(!visible)return
   if(v||last!==v){
     for(const id in stations){
       if(v?.id===id)stations[id](v)
       else if(last?.id===id||last===undefined)stations[id](null)
     }
   }
   last=v
 }
}
