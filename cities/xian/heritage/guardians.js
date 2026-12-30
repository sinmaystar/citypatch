import {paint,lightKind} from './finishes.js'
import {carve,curl,lobe} from '../render/carve.js'

const {sin,cos,PI}=Math
const dressed=(rgb,light,gloss)=>paint(rgb,light,3,gloss,lightKind.granite)
const weathered=dressed(0x918f85,.33,.125)
const pale=dressed(0xbcb8ad,.48,.158)
const ash=dressed(0x7f7b70,.27,.112)
const shade=dressed(0x605b50,.187,.124)
const edge=dressed(0xa6a192,.45,.153)
const hollow=dressed(0x45413a,.096,.125)

function plinth(g,s,stone){
 const block=(h,w,d,t,m)=>g.box(0,h*s,0,w*s,t*s,d*s,m)
 block(-.108,1.074,1.264,.243,weathered)
 block(.135,.946,1.119,.581,stone)
 block(.703,1.018,1.179,.124,edge)
 if(g.level<1)return
 block(.182,1.02,1.197,.097,edge)
 block(.279,.983,1.146,.048,ash)
 block(.599,.991,1.158,.065,weathered)
 block(.655,1.046,1.209,.059,stone)
 for(const j of [-1,1]){
  const z=.563*j*s
  g.wall(-.375*s,.359*s,.375*s,.564*s,z,ash)
  g.wall(-.337*s,.372*s,.337*s,.544*s,z*1.007,stone)
  if(g.level<2)continue
  for(let k=-3;k<=3;k++){
   const x=.106*k*s
   lobe(g,x,.651*s,.575*s*j,.061*s,.069*s,.045*s,stone,6)
  }
  for(const v of [-1,1])g.box(.437*s*j,.308*s,.516*s*v,.112*s,.317*s,.127*s,edge)
 }
}

// Seated haunches, a turned chest and one raised forepaw. Follow the
// traditional east and west pairing for the brocade ball and lion cub.
function guardian(batch,site){
 const g=batch.facade(site)
 const {s,side,outer}=site
 const stone=outer?weathered:pale
 plinth(g,s,stone)
 const v=(x,y,z)=>[s*x,s*(y+.822),s*z]
 const form=(rows,p=stone,n=10)=>carve(g,rows.map(([y,x,z,w,d])=>[(y+.822)*s,x*s,z*s,w*s,d*s]),p,g.level===2?n:6)
 const lump=(x,y,z,w,h,d,p=stone,n=6)=>lobe(g,...v(x,y,z),s*w,s*h,s*d,p,g.level===2?n:Math.min(n,6))
 const line=(rows,p=stone,n=6)=>curl(g,rows.map(([x,y,z,r])=>[...v(x,y,z),r*s]),p,n)
 form([[0,0,-.113,.321,.391],[.18,0,-.125,.362,.41],[.589,0,-.068,.27,.314],
  [.816,0,-.016,.335,.301],[1.045,0,.037,.304,.264],[1.1,0,.034,.162,.198]],stone,12)
 form([[.86,0,.131,.163,.108],[.971,0,.124,.319,.26],[1.23,-.012*side,.068,.369,.332],
  [1.405,0,.087,.306,.251],[1.513,0,.073,.159,.119],[1.547,0,.051,0,0]],stone,14)
 if(g.level<-1)return
 for(const a of [-1,1]){
  const x=.224*a,lift=a!==side?.211:0,z=lift?.359:.298
  lump(.233*a,.313,-.217,.201,.321,.288,stone,8)
  lump(.237*a,.066,-.099,.169,.091,.232,stone,8)
  form([[.112+lift,x,z,.081,.11],[.194+lift,x,z,.107,.096],[.428+lift,x,.193,.083,.122],
   [.631+lift*.53,x,.157,.131,.162],[.811,x,.129,.102,.094]],stone,8)
  const y=lift?.257:0
  form([[y,x,z+.054,.13,.141],[y+.039,x,z+.051,.138,.169],
    [y+.134,x,z+.036,.136,.149],[y+.187,x,z+.009,.08,.087]],stone,10)
  if(g.level===2)for(let j=-1;j<=1;j++){
   const u=x+.084*j,d=z+.148-j*j*.013
   form([[y-.001,u,d,.047,.057],[y+.065,u,d,.052,.082],
    [y+.114,u,d-.013,.044,.071],[y+.139,u,d-.037,.008,.012]],stone,8)
  }
 }
 if(side>0){
  lump(-.246,.142,.391,.16,.16,.16,edge,10)
  if(g.level===2)ball(line,lump)
 }else{
  cub(line,lump,stone,.189,.386,1,g.level)
  if(!outer)cub(line,lump,stone,.045,.436,-1,g.level)
 }
 if(g.level<1){
  lump(0,1.13,.367,.234,.146,.166,stone)
  return
 }
 face(g,site,lump,line,stone)
 if(g.level===2)hindquarters(site,line,lump)
}

function cub(line,lump,stone,x,z,k,level){
 const f=x+(k>0?.129:-.09)
 lump(x,.107,z,.147,.127,.121,stone,10)
 lump(f,.163,z+.045,.108,.107,.109,stone,10)
 if(level<1)return
 for(const dir of [-1,1]){
  lump(f+.067*dir,.224,z+.024,.047,.054,.052,stone)
  lump(f+.046*dir,.169,z+.139,.025,.026,.018,shade)
  lump(x+.082*dir,.031,z+.074,.055,.068,.079,stone,8)
 }
 lump(f,.13,z+.138,.073,.047,.047,edge)
 lump(f,.147,z+.174,.032,.019,.019,ash)
 if(k<0)return
 line([[x-.095*k,.07,z,.039],[x-.154*k,.144,z-.04,.026],
  [x-.183*k,.193,z,.021],[x-.16*k,.196,z+.032,.031]])
}

function ball(line,lump){
 for(const dir of [-1,1])for(let j=0;j<5;j++){
  const points=[]
  for(let i=0;i<=10;i++){
   const t=.056+i*.303,a=j*PI*.4+dir*t
   points.push([-.246+.16*cos(a)*sin(t),.142+.16*cos(t),.391+.16*sin(a)*sin(t),.008])
  }
  line(points,ash,4)
 }
 lump(-.246,.124,.548,.042,.043,.017,pale)
}

function face(g,site,lump,line,stone){
 const near=g.level===2,a=site.side*-.014
 const arc=(side,pts,p,n)=>line(pts.map(([x,y,z,r])=>[a+side*x,y,z,r]),p,n)
 // The brows and lips curve back round the face. Narrow the mouth
 // opening at each corner, behind the cheek and away from the fangs.
 lump(a,1.069,.367,.232,.128,.126,hollow,14)
 lump(a,.986,.373,.219,.097,.141,stone,12)
 lump(a,1.113,.395,.107,.056,.102,ash,10)
 for(const dir of [-1,1]){
  lump(.259*dir,1.411,-.038,.116,.133,.113,stone,10)
  if(near)arc(dir,[[.15,1.332,-.032,.051],[.229,1.494,-.086,.069],
   [.284,1.501,-.094,.063],[.318,1.45,-.076,.049],[.351,1.399,.009,.043]],stone,8)
  lump(.307*dir,1.169,.237,.093,.128,.116,stone,10)
  lump(.165*dir+a,1.257,.378,.10,.092,.073,shade,10)
  lump(.165*dir+a,1.248,.411,.075,.071,.064,edge,10)
  arc(dir,[[.054,1.282,.426,.044],[.133,1.336,.396,.067],[.208,1.352,.359,.058],
   [.272,1.341,.306,.038],[.31,1.383,.219,.014]],stone,8)
  lump(a+.104*dir,1.159,.449,.119,.079,.105,stone,12)
  arc(dir,[[-.008,1.124,.484,.037],[.096,1.123,.503,.043],[.163,1.125,.474,.041],
   [.225,1.148,.422,.054],[.253,1.179,.351,.057],[.259,1.239,.29,.028]],stone,8)
  arc(dir,[[-.004,.983,.489,.039],[.099,.993,.479,.043],[.164,1.009,.449,.044],
   [.234,1.057,.397,.053],[.253,1.119,.325,.038]],stone,8)
 }
 lump(a,1.238,.447,.111,.071,.107,ash,12)
 mane(lump,line,stone,near)
 if(!near)return
 for(const d of [-1,1]){
  const x=a+d*.069
  lump(x,1.218,.523,.037,.024,.028,hollow,8)
  arc(d,[[.027,1.202,.535,.021],[.051,1.248,.534,.021],[.093,1.247,.522,.02],[.117,1.197,.498,.019]])
  lump(a+.154*d,1.244,.473,.029,.033,.011,shade,8)
  arc(d,[[.069,1.251,.433,.013],[.135,1.296,.453,.023],[.198,1.293,.413,.019],
   [.266,1.294,.36,.018],[.288,1.336,.308,.011]],edge)
  arc(d,[[.113,1.187,.456,.02],[.206,1.183,.424,.024],[.252,1.213,.354,.018],[.286,1.254,.341,.009]],ash)
  arc(d,[[.165,1.116,.473,.033],[.153,1.058,.486,.027],[.132,1.023,.49,.014],[.116,1.008,.489,.002]],edge,8)
  for(const i of [1,2]){
   lump(a+(.043*i-.02)*d,1.088,.486,.024,.024,.022,weathered)
   lump(a+(.041*i-.019)*d,1.023,.481,.023,.022,.019,weathered)
  }
 }
}

function mane(lump,line,stone,near){
 locks(lump,line,stone,near)
 if(!near)return
 for(const d of [-1,1]){
  for(let i=0;i<3;i++){
   const x=d*(.116+.048*i)
   line([[x*.97,1.031,.318,.047],[x,.951,.354,.043],[x*1.14,.912,.333,.031],
    [x*1.084,.869-i*.019,.348,.019],[x*.856,.872-i*.024,.363,.005]])
  }
  line([[.262*d,.682,.056,.045],[.222*d,.751,.164,.036],[.112*d,.704,.286,.031],
   [0,.696,.301,.028]],ash)
 }
 for(let i=-5;i<=5;i++){
  const k=i*.251
  lump(.295*sin(k),.847-.125*cos(k),.032+.278*cos(k),.048,.051,.056,ash,7)
 }
 lump(0,.627,.286,.086,.089,.076,edge,10)
 line([[-.074,.623,.315,.014],[0,.601,.362,.013],[.075,.62,.314,.016]],ash)
}

export function* guardians(batch,site){
 for(const guardianSite of site.portal.guardians){
  if(batch.level===2)yield
  guardian(batch,guardianSite)
 }
}

function locks(lump,line,stone,near){
 for(let i=0;i<(near?2:1);i++)for(let j=0;j<10;j++){
  const a=(j+i*.32)*.478-.573,r=.073+.024*sin(j*2.7)**2
  const x=.327*cos(a),y=1.184+.294*sin(a),z=.191-.175*i
  const lateral=cos(a)*.72,front=Math.sqrt(1-lateral*lateral)
  lump(x,y,z,.103,.116,.124,i?ash:stone,near?10:6)
  if(!near)continue
  const rows=[]
  for(let k=0;k<=12;k++){
   const f=k/12,t=a-f*PI*2.36,d=(1.045-.978*f)*r
   const offset=.063+.053*sin(f*1.73)
   const u=d*cos(t)
   rows.push([x+front*u+lateral*offset,y+d*sin(t),z+front*offset-lateral*u,.02+.011*sin(f*PI)])
  }
  line(rows,i?stone:edge,5)
 }
}

function hindquarters({side},line,lump){
 for(const d of [-1,1]){
  for(let k=0;k<3;k++){
   const x=.055+.098*k
   const z=-.273+.067*k
   line([[x*d,1.428,z+.14,.058],[x*d,1.28,z,.082],[x*1.24*d,1.147,z-.038,.069],
    [x*1.22*d,1.078-k*.022,z-.041,.064],[x*.937*d,1.047-k*.045,z-.024,.058],
    [x*.781*d,1.087-k*.053,z+.018,.042],[x*.78*d,1.129-k*.052,z+.023,.009]])
  }
 }
 const trail=[[0,.473,-.32,.078],[.082,.405,-.448,.074],[.173,.28,-.479,.061],
  [.232,.204,-.489,.059],[.291,.173,-.455,.059],[.337,.177,-.422,.06],
  [.382,.211,-.372,.061],[.41,.254,-.322,.075],[.419,.297,-.278,.083],
  [.43,.359,-.215,.088],[.416,.432,-.184,.079],[.389,.483,-.168,.072],
  [.362,.525,-.197,.062],[.335,.533,-.237,.042],[.32,.511,-.289,.007]]
 for(const i of [-1,0,1]){
  line(trail.map(([x,y,z,r],j)=>[side*x,y+i*.031,z+(j>4?i*.044:0),r*(i?.61:1)]),i?edge:weathered,7)
 }
 lump(.405*side,.359,-.195,.047,.114,.039,ash,10)
}
