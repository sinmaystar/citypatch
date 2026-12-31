import {paint,lightKind,inscription} from '../heritage/finishes.js'
import {sculpture} from '../heritage/gilding.js'

const {cos,sin,PI}=Math
const pale=paint(0xc8c6bb,.537,3,.149,lightKind.granite)
const stone=paint(0xababa3,.464,3,.098,lightKind.granite)
const iron=paint(0x443e33,.23,0,.392,lightKind.bronze)
const patina=paint(0x545447,.237,3,.593,lightKind.bronze)
const rim=paint(0x796846,.326,0,.659,lightKind.bronze)
const dark=paint(0x302e29,.127,3,.104)
const ash=paint(0x898278,.37,3,.054)
const vermilion=paint(0x8c3323,.428,3,.128)
const tiers=[[2.061,.936,.298],[2.482,.672,.249]]
const sides=6
const point=(i,r,y)=>[sin(i*2*PI/sides)*r,y,cos(i*2*PI/sides)*r]

function stoneSeat(batch,site){
  const g=batch.facade(site)
  g.box(0,-.129,0,2.24,.228,2.24,stone)
  g.box(0,.093,0,2.07,.268,2.07,stone)
  g.box(0,.328,0,2.188,.072,2.188,pale)
  if(g.level<1)return
  for(const y of [.102,.297])g.box(0,y,0,2.139,.029,2.139,pale)
  if(g.level<2)return
  for(let side=0;side<4;side++){
    const {curve,oval}=sculpture(batch.facade(site,side),0,.211,1.036)
    for(const s of [-1,1]){
      const coil=path=>curve(path.map(([x,y,r])=>[x*s,y,.003,r]),pale,4)
      coil([[.901,.049,.001],[.846,.021,.007],[.771,.048,.012],[.612,.011,.019],
        [.547,-.026,.021],[.393,-.032,.024],[.331,.017,.024],[.213,.031,.023],[.138,.004,.017]])
      coil([[.368,-.001,.013],[.41,.047,.009],[.465,.059,.004]])
      coil([[.584,.017,.011],[.616,-.049,.006],[.701,-.017,.001]])
      coil([[.819,-.016,.001],[.927,-.042,.009],[.967,.016,.012],[.921,.018,.005]])
      oval(.164*s,.016,.013,.057,.028,.031,pale,6)
    }
    oval(0,0,.005,.065,.057,.035,pale,7)
  }
}

function paw(g,angle){
  const {curve,oval,near}=sculpture(g,0,.4,0)
  const at=(u,h,r,w)=>[u*cos(angle)+r*sin(angle),h,r*cos(angle)-u*sin(angle),w]
  const bead=(u,h,r,w,t,p)=>oval(...at(u,h,r).slice(0,3),w,t,w,p,near?8:6)
  curve([at(0,.032,.571,.112),at(0,.097,.596,.139),at(0,.164,.529,.084),
    at(0,.304,.493,.071),at(0,.404,.531,.112),at(0,.593,.436,.137)],iron,near?13:7)
  bead(0,.481,.551,.126,.132,patina)
  if(!near)return
  for(const s of [-1,1]){
    bead(.106*s,.561,.557,.056,.063,rim)
    bead(.053*s,.515,.653,.036,.051,dark)
    bead(.052*s,.506,.681,.021,.021,rim)
    curve([at(.086*s,.538,.664,.012),at(.052*s,.553,.681,.025),at(.017*s,.534,.69,.014)],patina)
    curve([at(.006*s,.409,.689,.023),at(.058*s,.422,.671,.021),
      at(.084*s,.457,.651,.017),at(.058*s,.474,.63,.009)],rim)
  }
  bead(0,.467,.686,.04,.029,iron)
  for(let k=-1;k<=1;k++)bead(.073*k,.046,.719-.027*k*k,.039,.046,patina)
}

function basin(g){
  const {form,oval,curve,near}=sculpture(g,0,0,0)
  const n=near?30:16
  const lathe=(rows,p)=>form(rows.map(([y,r])=>[y,0,0,r,r]),p,n)
  lathe([[.817,0],[.83,.357],[.87,.489],[.973,.59],[1.136,.717],
    [1.244,.73],[1.327,.69],[1.382,.655],[1.429,.664],[1.454,.756],
    [1.517,.764],[1.518,.648],[1.399,.607],[1.318,0]],iron)
  lathe([[1.401,.624],[1.403,0]],ash)
  for(const [h,r] of [[.981,.604],[1.366,.683],[1.486,.771]]){
    lathe([[h-.013,r-.006],[h,r+.006],[h+.019,r]],rim)
  }
  for(const s of [-1,1]){
    curve([[s*.642,1.134,0,.054],[s*.781,1.16,0,.058],[s*.948,1.386,0,.061],
      [s*.942,1.585,0,.044],[s*.857,1.611,0,.056],[s*.755,1.483,0,.042]],patina,near?12:6)
    if(near){
      oval(s*.889,1.62,0,.085,.057,.069,rim)
      curve([[s*.875,1.629,.009,.041],[s*.811,1.7,.033,.028],[s*.784,1.727,.026,.001]],iron)
    }
  }
  if(g.level<1)return
  const face=[[1.038,.664,-.695],[1.136,.729,-.508],[1.244,.742,.139],[1.328,.702,.551]]
  for(let i=-5;i<5;i++){
    const point=(k,j)=>{
      const [y,r]=face[j],a=k*.118
      return [sin(a)*r,y,cos(a)*r]
    }
    const normal=(k,j)=>{
      const pitch=face[j][2],a=k*.118
      return [sin(a)*cos(pitch),sin(pitch),cos(a)*cos(pitch)]
    }
    const uv=k=>(k+5)/10
    for(let j=0;j<face.length-1;j++){
      g.quad(inscription,point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),
        [uv(i),j/3,uv(i+1),(j+1)/3],null,
        [normal(i,j),normal(i+1,j),normal(i+1,j+1),normal(i,j+1)])
    }
  }
  if(!near)return
  for(let k=3;k<24;k++){
    const a=k*PI/13
    const relief=(u,y,r,d)=>[r*sin(a+u),y,r*cos(a+u),d]
    curve([relief(-.049,1.187,.723,.014),relief(0,1.237,.746,.021),
      relief(.071,1.188,.727,.016),relief(0,1.118,.715,.016),relief(-.049,1.187,.723,.014)],patina)
  }
  for(let k=0;k<16;k++){
    const a=2.4*k,r=.514-.017*(k%6)
    const p=(y,d)=>[(r+y*.041)*sin(a),1.396+y,(r+y*.031)*cos(a),d]
    const h=.131+.156*sin(2.78*k)**2
    curve([p(0,.006),p(h,.004)],k%2?vermilion:iron,4)
    curve([p(h,.005),p(h+.019,.004)],pale,4)
  }
}

function canopy(g,y,r,h,start){
  const scale=r/tiers[0][1]
  const {curve,form,near}=sculpture(g,0,0,0)
  const m=near?8:2
  for(let i=0;i<sides;i++){
    const leg=point(i,.459*scale,start),head=point(i,.498*scale,y+.122*h)
    g.rod(leg,head,.046*scale,patina,near?9:6,.041*scale)
    let low,mid,top
    for(let j=0;j<=m;j++){
      const t=j/m
      const ridge=(2*t-1)**2
      const at=(span,v)=>{
        const l=point(i,span*r,v),b=point(i+1,span*r,v)
        return [l[0]+(b[0]-l[0])*t,v,l[2]+(b[2]-l[2])*t]
      }
      const lo=at(1,y+h*.449*ridge)
      const bend=at(.653,y+h*(.302+.188*ridge)),neck=at(.304,y+h)
      if(j){
        g.quad(patina,low,lo,bend,mid)
        g.quad(iron,mid,bend,neck,top)
        g.rod(low,lo,.023*scale,rim,5,.023*scale,false)
      }
      if(near)curve([[...lo,.016*scale],[...bend,.015*scale],[...neck,.011*scale]],j?patina:rim,4)
      low=lo;mid=bend;top=neck
    }
    if(!near)continue
    const rise=(k,v,d)=>[...point(i,k*r,y+v*scale),d*scale]
    curve([rise(.581,.152,.03),rise(.839,.138,.028),rise(.992,.182,.036),
      rise(1.064,.236,.031),rise(1.045,.293,.023),rise(1.078,.321,.007)],rim)
    curve([rise(.876,.123,.008),rise(.876,.005,.009)],iron,4)
    const [x,,z]=point(i,.876*r,y)
    form([[-.107,.069],[-.086,.055],[-.021,.045],[.006,.021],[.014,0]].map(
      ([t,k])=>[y+t*scale,x,z,k*scale,k*scale]),patina,7)
    curve([rise(.876,-.089,.014),rise(.876,-.148,.02)],rim,4)
  }
  const rows=[[.219,-.162],[.394,-.121],[.476,-.085],[.483,-.048],[.586,-.035],[.627,.075]]
  form(rows.map(([k,v])=>[y+scale*v,0,0,k*r,k*r]),iron,12)
  form([[y+h-.012,0,0,r*.316,r*.316],[y+h+.014,0,0,r*.193,r*.193],
    [y+h+.017,0,0,0,0]],patina,12)
}

export function censer(batch,site){
  const g=batch.facade(site)
  stoneSeat(batch,site)
  if(g.level<0){
    g.rod([0,.4,0],[0,1.418,0],.422,iron,8,.764)
    g.rod([0,1.41,0],[0,2.32,0],.478,patina)
    g.rod([0,2.07,0],[0,2.771,0],.892,iron,6,.163)
    g.rod([0,2.768,0],[0,site.h,0],.143,patina,5,.03)
    return
  }
  for(let i=0;i<3;i++)paw(g,i*2*PI/3)
  basin(g)
  for(const [i,[y,r,h]] of tiers.entries())canopy(g,y,r,h,i?2.267:1.396)
  const {form}=sculpture(g,0,0,0)
  form([[2.696,.138],[2.841,.154],[2.874,.263],[2.931,.195],[2.968,.091],
    [3.028,.097],[3.12,.135],[3.202,.086],[3.244,.039],[3.263,.077],
    [3.321,.044],[site.h,0]].map(([y,r])=>[y,0,0,r,r]),rim,g.level===2?13:7)
}
