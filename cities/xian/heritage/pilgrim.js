import {M,paint} from './finishes.js'
import {pedestal} from './stone-seat.js'
import {curl} from '../render/carve.js'

const {PI,sin,cos,pow,abs,sign,min}=Math
const tau=PI*2
const casting=paint(0x515457,1.32,3,.523,6)
const brow=paint(0x393f4d,1.104,3,.253,6)
const habit=paint(0x424952,1.04,3,.48,6)
const edge=paint(0x5b5e5c,1.04,3,.69,6)
const patina=paint(0x353935,.84,3,.52,6)
const iron=paint(0x32332d,.94,3,.87,6)

function point(a,b,t){
 return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
}

// A section gives height, centre, radii and the phase of the folds.
function profile(r,a,relief,square=1,hem=false){
 const [y,x,z,w,d,phase=0]=r
 const u=sin(a),v=cos(a)
 let tuck=relief*(.54*sin(11*a+phase)+.32*cos(7*a-phase*.55)+.14*sin(16*a+phase))
 if(hem&&y<1.26){
  const drape=Math.exp(-3.64*(u+.54)**2-3.71*(v-.823)**2-6.836*(y-.215)**2)
  const high=20.51*y+11.643*u+1.275*v+.671*cos(8.17*y+3.521*u)
  tuck+=drape*(.049*sin(high)+.018*sin(high*1.843)+.013*cos(19.18*a))
 }
 const sx=square===1?u:sign(u)*pow(abs(u),square)
 const sz=square===1?v:sign(v)*pow(abs(v),square)
 return {v:[x+w*sx*(1+tuck),y,z+d*sz*(1+tuck)],shade:min(1,.94+.83*tuck)}
}

// A centred difference across adjacent sections rounds each shoulder and fold.
function castingNormal(prev,next,down,up){
 const x=next[0]-prev[0],z=next[2]-prev[2]
 const dy=up[1]-down[1]
 const u=-z*dy,v=z*(up[0]-down[0])-x*(up[2]-down[2]),w=x*dy
 const r=Math.hypot(u,v,w)||1
 return [u/r,v/r,w/r]
}

function cast(g,p,n,rows,relief=0,square=1,hem=false){
 const rings=rows.map(row=>Array.from({length:n},(_,j)=>profile(row,tau*j/n,relief,square,hem)))
 const smooth=g.level===2
 if(smooth)for(let i=0;i<rings.length;i++){
  const ring=rings[i]
  for(let j=0;j<n;j++){
   ring[j].normal=castingNormal(ring[(j+n-1)%n].v,ring[(j+1)%n].v,
    (rings[i-1]||ring)[j].v,(rings[i+1]||ring)[j].v)
  }
 }
 let below
 for(const cur of rings){
  if(below)for(let j=0;j<n;j++){
   const k=(j+1)%n
   const a=below[j],b=below[k],c=cur[k],d=cur[j]
   const u=j/n*1.4,v=k/n*1.4
   g.quad(p,a.v,b.v,c.v,d.v,[u,a.v[1]*.68,v,c.v[1]*.68],[a.shade,b.shade,c.shade,d.shade],
    smooth?[a.normal,b.normal,c.normal,d.normal]:undefined)
  }
  below=cur
 }
}

function oval(g,p,x,y,z,w,h,d,n=8){
 const rows=[]
 for(let i=0;i<=n/2;i++){
  const a=tau*i/n
  rows.push([y-h*cos(a),x,z,w*sin(a),d*sin(a)])
 }
 cast(g,p,n,rows)
}

function wire(g,p,r,points,n=5){
 for(let k=1;k<points.length;k++){
  g.rod(points[k-1],points[k],r,p,n,r,false)
 }
}

function skull(g){
 if(g.level<2){
  oval(g,brow,0,4.827,.08,.263,.366,.294,g.level===1?12:8)
  g.rod([0,4.15,0],[0,4.67,.08],.248,habit,8,.166,false)
  return
 }
 cast(g,brow,28,[
  [4.22,0,.019,.234,.257],[4.425,0,.025,.212,.222],[4.521,0,.021,.2,.206],
  [4.566,0,.027,.184,.254],[4.596,0,.046,.184,.273],[4.62,0,.055,.19,.277],[4.68,0,.051,.204,.269],
  [4.766,0,.049,.241,.271],[4.849,0,.041,.253,.275],[4.922,0,.043,.256,.293],
  [5.001,0,.036,.263,.3],[5.069,0,.026,.242,.281],[5.126,0,.019,.203,.246],
  [5.17,0,.018,.134,.166],[5.195,0,.014,.062,.077],[5.2,0,.01,0,0]
 ],0,.885)
 for(const side of [-1,1]){
  oval(g,brow,side*.238,4.772,.028,.057,.141,.066,10)
  oval(g,patina,side*.277,4.788,.059,.012,.079,.034,8)
  const f=(x,y,z)=>[side*x,y,z]
  wire(g,patina,.009,[f(.033,4.889,.334),f(.103,4.912,.316),f(.163,4.904,.281),f(.209,4.877,.231)])
  wire(g,brow,.016,[f(.045,4.835,.315),f(.105,4.853,.307),f(.165,4.849,.262),f(.185,4.843,.239)])
  wire(g,patina,.008,[f(.045,4.83,.322),f(.105,4.834,.314),f(.16,4.837,.27)])
  wire(g,brow,.009,[f(.047,4.822,.322),f(.102,4.816,.31),f(.154,4.824,.272)])
  oval(g,brow,side*.035,4.756,.342,.031,.019,.028)
  oval(g,patina,side*.028,4.743,.357,.014,.006,.014)
 }
 cast(g,brow,12,[[4.739,0,.326,.008,.017],[4.756,0,.341,.042,.065],
  [4.796,0,.338,.036,.047],[4.845,0,.318,.033,.042],[4.931,0,.295,.044,.036]])
 oval(g,brow,0,4.689,.32,.064,.014,.018,10)
 oval(g,brow,0,4.666,.322,.06,.016,.016,10)
 wire(g,patina,.006,[[-.064,4.675,.316],[0,4.676,.34],[.064,4.675,.316]])
}

function collar(g,body){
 const at=(angle,h,lift)=>{
  const i=body.findIndex(row=>row[0]>=h)
  const section=j=>profile(body[j],angle,.105).v
  const v=point(section(i-1),section(i),(h-body[i-1][0])/(body[i][0]-body[i-1][0]))
  return [v[0]+lift*sin(angle),h,v[2]+lift*cos(angle)]
 }
 for(const side of [-1,1])for(const t of [.031,.077]){
  const line=Array.from({length:17},(_,i)=>{
   const a=(i-1)*.09
   return at(side*a,4.054+.253*sin(min(1.57,abs(a)*1.54))+t,.014)
  })
  curl(g,line.map(p=>[...p,.022]),casting)
 }
 const fold=(a,k)=>{
  const t=(.791-a)/2.086
  return at(a,4.353-.696*t-.192*t*t-k,.034)
 }
 for(let j=0;j<28;j++){
  const a=.791-j*.075,b=a-.075
  g.quad(casting,fold(a,.269),fold(b,.269),fold(b,0),fold(a,0),undefined,[.73,.73,.98,.98])
  for(const k of [0,.267])g.rod(fold(a,k),fold(b,k),.017,edge,5,.017,false)
 }
 for(const x of [.233,.286,.334]){
  wire(g,casting,.021,[[.19,3.984,.491],[x,4.1,.456],[x+.06,4.078,.439],[.222,3.975,.498]])
 }
}

function robes(g){
 const near=g.level===2,medium=g.level===1
 const n=near?56:medium?20:10
 const body=[
  [0,.028,0,.687,.507,-.21],[.16,.046,.018,.678,.532,.54],[.49,.026,.021,.675,.528,2.06],
  [.83,.042,.033,.68,.549,3.11],[1.26,.03,.026,.709,.554,3.72],
  [1.98,.008,.009,.783,.578,4.41],[2.73,0,.019,.781,.539,5.32],
  [3.32,0,.018,.743,.509,5.84],[3.75,0,.015,.722,.448,5.01],
  [4.022,0,.024,.699,.436,5.21],[4.197,0,.022,.631,.38,5.7],
  [4.29,0,0,.436,.319,5.87],[4.424,0,0,.211,.207,6.03]
 ]
 const folds=near?body.flatMap((r,j)=>{
  if(j>=4)return [r]
  const count=Math.ceil((body[j+1][0]-r[0])/.058)
  return Array.from({length:count},(_,i)=>r.map((a,k)=>a+(body[j+1][k]-a)*i/count))
 }):body.filter((_,i)=>[0,4,6,8,10,12].includes(i))
 cast(g,habit,n,folds,near?.105:.054,1,near)
 // The heavy sleeves hang nearly to the ankles. The left forearm is lifted.
 const left=[
  [.826,.295,.424,.025,.024,1],[.882,.394,.342,.218,.228,1.119],
  [.96,.531,.293,.378,.345,1.37],[1.14,.582,.186,.444,.454,1.448],
  [1.397,.624,.169,.475,.507,1.67],[1.87,.595,.183,.49,.523,1.923],
  [2.354,.572,.193,.467,.525,2.267],[2.791,.528,.189,.437,.53,2.578],
  [3.028,.489,.221,.377,.484,2.921],[3.199,.491,.215,.357,.427,3.342],
  [3.329,.587,.178,.367,.467,3.576],[3.551,.674,.045,.273,.365,3.9],
  [4.024,.572,.004,.211,.28,4.58],[4.18,.517,.012,.13,.188,4.98],
  [4.229,.393,.009,.092,.135,5.58]
 ]
 const right=[
  [.899,-.656,.07,.034,.011,0],[.991,-.704,.073,.127,.247,.2],
  [1.142,-.772,.08,.153,.309,.26],[1.804,-.797,.11,.182,.371,.28],
  [2.737,-.798,.115,.193,.465,.35],[3.183,-.733,.026,.242,.413,.57],
  [3.54,-.679,.011,.25,.358,1.68],[4.058,-.562,.004,.208,.279,2.91],
  [4.207,-.476,.004,.09,.174,3.24],[4.246,-.397,.01,.04,.062,3.5]
 ]
 for(const sleeve of [left,right]){
  cast(g,habit,near?40:medium?16:8,sleeve.filter((_,i)=>near||i%2===0||i===sleeve.length-1),near?.141:.078)
 }
 if(g.level<=0)return
 cast(g,casting,near?32:12,[
  [3.005,.627,.194,.143,.212,0],[3.103,.591,.269,.274,.281,.27],
  [3.167,.56,.3,.379,.318,.41],[3.287,.555,.392,.427,.349,.61],
  [3.385,.511,.438,.439,.359,.824],[3.486,.437,.451,.409,.344,1.12],
  [3.582,.401,.484,.367,.308,1.528],[3.643,.297,.533,.239,.239,1.977],
  [3.704,.247,.553,.165,.181,2.188],[3.762,.191,.56,.079,.132,2.368]
 ],.097)
 if(near){
  collar(g,body)
  for(let j=0;j<4;j++){
   const x=.171+j*.134
   curl(g,[[x,3.602,.753-.031*j,.022],[x+.061,3.486,.801-.016*j,.033],
    [x+.11,3.352,.779-.021*j,.036],[x+.147,3.258,.725-.027*j,.023],
    [x+.154,3.205,.615-.044*j,.008]],j%2?habit:casting)
  }
  curl(g,[[-.76,2.902,.492,.083],[-.789,2.555,.52,.064],[-.849,1.918,.457,.048],
   [-.815,1.551,.403,.042],[-.742,1.137,.295,.019]],habit)
 }
 // The broad doubled edge falls forward from the elbow. It tapers
 // independently of the inner sleeve and breaks above the lower hem.
 const lip=[
  [.99,.411,.528,.036,.036,.5],[1.033,.347,.573,.158,.088,.63],
  [1.229,.304,.614,.185,.112,.8],[1.59,.273,.654,.17,.113,.9],
  [2.218,.248,.671,.151,.124,1.168],[2.744,.203,.696,.127,.119,1.633],
  [3.172,.173,.741,.104,.096,2.073],[3.487,.172,.727,.086,.104,2.36],
  [3.568,.134,.699,.052,.097,2.823]
 ]
 cast(g,habit,near?24:10,lip,.095)
 if(near)for(const a of [-1.174,-.77,.128]){
  const line=lip.map(r=>[...profile(r,a,.095).v,.023])
  curl(g,line,a===-.77?patina:casting)
 }
}

function staff(g){
 const base=[-.619,-.018,.054],top=[-1.029,4.214,.865]
 const near=g.level===2,medium=g.level===1
 g.rod(base,top,.028,iron,near?10:5,.039,false)
 const head=point(base,top,.892)
 if(g.level<0){
  g.rod(head,top,.099,casting,5,.076)
  return
 }
 const loop=(x,y,z,w,h,a,n,r)=>{
  const pts=Array.from({length:n+1},(_,j)=>{
   const b=j*tau/n
   return [x+sin(b)*w*cos(a)-.118*h*cos(b),y+h*cos(b),z+sin(b)*w*sin(a)+.133*h*cos(b)]
  })
  wire(g,iron,r,pts,near?6:4)
 }
 loop(-.985,3.89,.803,.246,.386,1.074,near?24:12,.022)
 if(near){
  for(let i=0;i<6;i++){
   const a=i*tau/6
   loop(-.937+.079*cos(a),3.511+.078*sin(a),.736+.174*sin(a),.115,.117,.6+.44*sin(a),14,.012)
  }
  for(const t of [.813,.861,.896,.943,.966,.994]){
   const p=point(base,top,t)
   oval(g,edge,...p,.062,.046,.059)
  }
 }
 oval(g,casting,-1.035,4.298,.872,.052,.076,.05)
 // Staff hand and the raised hand wrapped round a scroll.
 const hands=[point(base,top,.652),[.074,3.594,.739]]
 for(let i=0;i<2;i++){
  const [x,y,z]=hands[i]
  oval(g,casting,x,y,z-.045,.133,.141,.125,near?12:6)
  if(!i)oval(g,habit,x,y+.061,z-.182,.179,.195,.243,near?12:6)
  if(near){
   for(let j=0;j<4;j++){
    const h=y+.087-j*.057
    oval(g,casting,x-.014,h,z+.056,.083-.006*j,.029,.043)
   }
   const u=i?.09:-.09
   wire(g,casting,.038,[[x+u,y+.02,z+.045],[x+u*.47,y+.115,z+.067],[x,y+.124,z+.058]])
  }
 }
 const scroll=[[.107,3.495,.728],[-.061,4.054,.775]]
 g.rod(...scroll,.05,edge,near?12:6)
 if(!near)return
 for(const a of [.47,.91,.962]){
  g.rod(point(...scroll,a),point(...scroll,a+.031),.056,iron,10,.056,false)
 }
 const bead=a=>[-.102+.112*sin(a)+.056*cos(a),3.164+.384*cos(a),.756+.055*sin(a)-.042*cos(a)]
 wire(g,iron,.012,Array.from({length:29},(_,i)=>bead(i*tau/28)),4)
 for(let i=0;i<32;i++){
  const target=i/32*tau
  const a=target+.206*sin(2*target)
  oval(g,casting,...bead(a),.028,.029,.028,6)
 }
 wire(g,iron,.024,[bead(0),[.027,3.605,.804],[.078,3.563,.808]])
}

function border(g){
 const n=g.level===2?38:12
 const {beds}=g.frame.site
 const needles=M.cedar,spruce=M.cypress
 const planter=paint(0xa69b8c,.42,3)
 const mulch=paint(0x483021,.14,3)
 const petals=[paint(0xb22a2d,.49,3),paint(0xe8b247,.45,3),paint(0xda6069,.38,3)]
 let value=2897
 function random(){
  value=(value*16807)%2147483647
  return value/2147483647
 }
 for(const [x,z,w,d] of beds){
  g.box(x,-.24,z,w+.06,.55,d+.06,planter)
  g.box(x,.305,z,w-.16,.032,d-.16,mulch)
  g.box(x,.334,z,w-.33,.21,d-.37,spruce)
  if(g.level<=0)continue
  for(let i=0;i<n;i++){
   const t=(i+.5)/n-.5
   const u=x+t*(w-.74),v=z+.33*cos(t*17)+.16*random()
   const h=(z<0?1.36:.65)+.42*random()
   const leaf=random()>.5?needles:spruce
   if(g.level===2){
    const r=z<0?.39:.318
    cast(g,leaf,7,[[.51,u,v,r*.43,r],[h*.54+.235,u,v,r,r*1.21],
     [h*.74+.099,u,v,r*.89,r],[h-.056,u+.039,v,r*.37,r*.42],[h,u+.03,v-.09,0,0]],.181)
   }else g.rod([u,.44,v],[u,h,v],.51,leaf,4,.156,false)
  }
  if(g.level===2)for(let i=0;i<Math.floor(w*d*7);i++){
   const u=x+(random()-.5)*(w-.33),v=z+(random()-.5)*(d-.41)
   const y=.586+.127*random()
   const p=petals[abs(v-z)>d*.29?1:i%2?0:2]
   g.rod([u,.516,v],[u,y,v],.093,needles,4,.154,false)
   for(let j=0;j<4;j++){
    const a=tau*j/4+u,e=u+.098*cos(a),f=v+.098*sin(a)
    const r=.065*cos(a),s=.065*sin(a)
    g.quad(p,[u,y-.018,v],[e-s,y+.011,f+r],[e+r,y+.086,f+s],[e+s,y+.041,f-r])
   }
  }
 }
}

export function pilgrim(batch,site){
 const g=batch.facade(site)
 pedestal(g)
 border(g)
 const bronze=batch.facade({...site,y:site.y+site.plinth})
 robes(bronze)
 skull(bronze)
 staff(bronze)
}
