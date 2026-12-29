import {metal as M} from './cast.js'

const {cos,sin}=Math
const sides=[-1,1]

// Lengths are for a roughly 15-hand horse, before enlarging the casting.
// Shoulders, knees, hocks and hoof walls have separate outlines. The raised
// leg folds back at the fetlock, with the point of the hoof turned down.
function legs(m,p,lead){
  const {upright,shell,fine,close}=m
  const n=close?10:fine?6:4
  function hoof(x,y,z,raised){
    if(!fine)return
    upright([
      [x,y,z,.073,.086,.46],
      [x,y+.014,z,.077,.091,.69],
      [x,y+.075,z+(raised?.024:-.029),.063,.053,.89],
      [x,y+.116,z+(raised?.051:-.042),.038,.047,.59]
    ],p.accent,n)
  }
  for(const s of sides){
    const x=s*.179
    const near=s===lead
    const step=near?.107:-.201
    const ankle=-.586+step
    if(fine){
      shell([
        [s*.127,1.424,-.476,.061,.098,.78],
        [s*.16,1.311,-.541,.156,.289],
        [s*.179,1.092,-.584,.149,.246],
        [s*.18,.933,-.523,.127,.231,.83],
        [x,.809,-.519,.099,.149,.66],
        [x,.612,-.646+.56*step,.062,.088,.7],
        [x,.53,-.726+.76*step,.064,.089,.91],
        [x,.463,-.719+.82*step,.053,.061],
        [x,.214,ankle-.05,.037,.044],
        [x,.159,ankle-.046,.049,.051],
        [x,.078,ankle-.017,.043,.044,.66]
      ],p.coat,n)
      hoof(x,0,ankle,false)
    }else{
      shell([[x,1.33,-.531,.147,.226],[x,.819,-.453,.126,.164],
        [x,.51,ankle-.126,.064],[x,.081,ankle-.041,.043],[x,0,ankle,.074]],p.coat,n)
    }
    const fore=s*.194
    const bend=near?[fore,.856,.922]:[fore,.547,.538]
    const fetlock=near?[fore,.51,.889]:[fore,.154,.543]
    if(fine){
      shell([
        [s*.127,1.48,.382,.09,.12,.71],
        [s*.164,1.347,.465,.143,.217,.93],
        [fore,1.219,.517,.145,.191],
        [fore,1.069,.48,.137,.164,.79],
        [fore,.984,near?.54:.449,.091,.128,.79],
        [fore,near?.938:.765,near?.702:.456,.085,.103],
        [fore,near?.88:.611,near?.867:.513,.051,.064],
        [...bend,.071,.078],
        [fore,bend[1]-.061,bend[2],.055,.059,.87],
        [fore,fetlock[1]+.054,fetlock[2],.036,.043],
        [...fetlock,.048,.046],
        [fore,fetlock[1]-.079,fetlock[2]+(near?-.064:.032),.044,.039]
      ],p.coat,n)
      if(near){
        shell([[fore,.473,.862,.044],[fore,.416,.782,.057],
          [fore,.378,.743,.076,.077],[fore,.357,.729,.073,.083],
          [fore,.349,.721,0,0,.47]],p.accent,n)
      }else hoof(fore,0,.595,false)
      if(close){
        m.line([[fore+s*.052,.531,near?.921:.586],
          [fore+s*.043,fetlock[1],fetlock[2]+.012]],.012,p.accent,.008)
        m.line([[x+s*.057,.51,ankle-.084],[x+s*.041,.194,ankle-.061]],.011,p.accent,.007)
      }
    }else{
      shell([[fore,1.31,.536,.133],[fore,.965,.47,.112],[...bend,.066],
        [...fetlock,.044],[fore,near?.35:0,near?.75:.61,.076]],p.coat,n)
    }
  }
}

// The leading hand carries both reins when the other is raised.
export function reinGrip(royal,s){
  return [royal?.071:s*.071,1.813,.367]
}

function face(m,p,pose,rider){
  const {upright,shell,line,loop,oval,fine,close,cuts}=m
  const k=pose*.042
  upright([
    [k,1.581,1.192,.041,.064,.53],[k,1.608,1.207,.093,.144],
    [k,1.656,1.215,.119,.142],[k,1.713,1.173,.105,.128],
    [k*.81,1.792,1.102,.104,.176,.89],[k*.63,1.863,1.048,.151,.196],
    [k*.5,1.94,1.036,.156,.183],[k*.4,2.018,1.017,.137,.164],
    [0,2.071,.987,.111,.122],[0,2.119,.961,.062,.078],[0,2.135,.961,0,0]
  ],p.coat,cuts)
  for(const s of sides){
    const r=s*.066
    upright([[r,2.018,.973,.053,.061],[r*1.35,2.101,1.005,.056,.069],
      [r*1.68,2.187,.986,.033,.048],[r*1.76,2.24+.016*s,.968,0,0]],p.accent,close?8:5)
    if(!fine)continue
    oval(k*.56+s*.093,1.864,1.033,.074,.103,.117,p.coat,close?9:5)
    oval(k*.61+s*.127,1.936,1.119,.029,.026,.037,M.shade,close?7:4)
    oval(k+s*.083,1.678,1.301,.028,.019,.031,M.shade,close?7:4,.01)
    const cheek=s*.146
    const bit=[k+s*.107,1.673,1.19]
    line([[r*.92,2.061,.929],[cheek,1.968,.982],[cheek,1.901,1.022],
      [s*.126+k*.79,1.781,1.104],bit],.016,p.tack,.013)
    line([[k,1.742,1.304],[k+.089*s,1.728,1.251],bit],.014,p.tack)
    if(rider)line([bit,[s*.231,1.541,.846],[s*.219,1.538,.628],
      [s*.187,1.668,.45],[s*.118,1.738,.372],reinGrip(m.hero,s)],.011,p.tack)
    if(!close)continue
    line([[s*.132,1.942,1.153],[s*.161,1.963,1.125],
      [s*.166,1.964,1.099],[s*.139,1.952,1.073]],.013,p.accent,.006)
    line([[s*.143,1.919,1.151],[s*.167,1.922,1.118],[s*.153,1.927,1.09]],.007,p.coat,.003)
    line([[k+s*.063,1.678,1.324],[k+s*.097,1.704,1.321],
      [k+s*.113,1.689,1.298],[k+s*.106,1.661,1.283]],.011,p.accent,.005)
    line([[k,1.622,1.363],[k+s*.071,1.615,1.33],[k+s*.097,1.624,1.264]],.006,M.joint)
    shell([[r*1.35,2.102,1.057,.021,.016],[r*1.52,2.159,1.051,.029,.012],
      [r*1.74,2.213,1.009,.005,.004]],M.shade,6)
    loop(bit,[0,.029,0],[0,0,.034],.006,p.tack,10)
    for(const [x,y,z] of [[cheek,1.968,.98],[s*.126+k*.79,1.778,1.11],
      [s*.119,2.015,1.087],[s*.057,2.002,1.17]]){
      oval(x,y,z,.017,.021,.021,p.tack,6)
    }
    line([[.144*s,2.038,1.033],[.101*s,2.01,1.143],[0,1.994,1.187]],.016,p.tack)
  }
}

function harness(m,p){
  const {oval,line,loop,close}=m
  oval(0,1.462,-.069,.308,.125,.412,p.accent,m.fine?9:5)
  if(!m.fine)return
  for(const s of sides){
    const x=s*.336
    // A bordered saddle blanket hangs over the barrel, behind the stirrup.
    const at=(u,v,offset=0)=>[(.194+.148*sin(v*1.249)+offset)*s,1.506-.396*v,
      -.461+.806*u+.086*v-.042*cos(u*6.283)*v]
    for(let j=0;j<4;j++)for(let k=0;k<3;k++){
      const a=j*.25,b=(j+1)*.25,h=k/3,t=(k+1)/3
      m.g.quad(p.accent,...[at(a,h),at(b,h),at(b,t),at(a,t)].map(q=>m.point(...q)),
        undefined,[.71,.75,.89,.93])
    }
    line([at(0,0),at(0,.63),at(0,1),at(.5,1),at(1,1),at(1,.63),at(1,0)],.023,p.tack)
    line([[s*.212,1.467,.405],[s*.298,1.275,.499],[s*.254,1.142,.684],
      [s*.184,1.118,.789],[0,1.086,.82]],.026,p.accent)
    line([[x,1.309,.026],[s*.31,1.057,.069],[s*.207,.919,.047],[0,.852,.026]],.026,p.accent)
    if(!close)continue
    for(let i=0;i<7;i++){
      const [u,v,w]=at((i+.5)/7,1,.009)
      oval(u,v,w,.021,.021,.032,p.tack,5)
      line([[u,v-.014,w],[u+.009*s,v-.084,w-.029]],.009,p.accent,.017,4)
    }
    loop([s*.341,1.241,-.18],[0,.089,0],[0,0,.092],.011,p.tack)
    for(const [u,v,w] of [[s*.302,1.275,.499],[s*.261,1.142,.687],[s*.146,1.109,.804]]){
      oval(u,v,w,.049,.054,.058,p.tack,7)
      line([[u,v-.046,w],[u+.012*s,v-.164,w-.021]],.011,p.accent,.026)
    }
  }
}

function hair(m,p,pose){
  const {upright,close,fine,shell}=m
  upright([[0,1.29,.274,.041,.061],[0,1.58,.406,.084,.107],
    [0,1.816,.543,.083,.1],[0,2.046,.757,.081,.121],
    [0,2.117,.88,.046,.149],[0,2.139,.939,.021,.031]],p.accent,close?8:5)
  shell([[0,1.352,-.68,.048],[0,1.362,-.857,.083],
    [pose*.089,1.178,-1.014,.102],[pose*.16,.797,-1.046,.147],
    [pose*.21,.506,-1.178,.093],[pose*.269,.388,-1.254,0]],p.accent,close?10:6)
  if(!fine)return
  for(let i=0;i<(close?10:5);i++){
    const a=i/(close?9:4)
    const x=sin(5.61*i),z=.261+a*.444,y=1.428+.627*a
    m.line([[x*.022,y,z+.146],[x*.077,y+.017,z+.065],
      [x*.097,y-.022,z+.012],[x*.079,y-.118,z-.051]],.029,p.accent,.004,4)
    if(!close)continue
    const dx=.106*cos(i*2.11),dz=.127*sin(i*2.11)
    m.line([[dx*.66,1.336,-.861+dz*.41],[dx+.114*pose,1.11,-1.004+dz],
      [dx*1.26+.174*pose,.767,-1.047+dz],[dx+.217*pose,.534,-1.151+dz*.77],
      [dx+.314*pose,.407+.078*x,-1.301+dz]],.026,p.accent,.003,4)
  }
}

export function mount(m,glaze,pose){
  const p=glaze??{coat:M.coat,accent:M.old,tack:M.edge}
  const {shell,upright,cuts,fine}=m
  shell([
    [0,1.271,-.873,0,0],[0,1.212,-.801,.224,.201],[0,1.208,-.648,.308,.316],
    [0,1.215,-.476,.324,.332],[0,1.221,-.308,.284,.287],
    [0,1.176,-.046,.318,.325],[0,1.175,.164,.329,.356],
    [0,1.204,.396,.313,.339],[0,1.212,.58,.3,.311],
    [0,1.205,.77,.212,.172],[0,1.236,.827,0,0]
  ],p.coat,cuts)
  upright([
    [0,1.014,.527,.131,.207],[0,1.203,.574,.306,.274],
    [0,1.411,.565,.273,.341],[0,1.602,.618,.223,.312],
    [0,1.743,.676,.184,.264],[0,1.907,.767,.163,.227],
    [0,2.022,.853,.142,.183],[0,2.107,.884,.101,.153],
    [0,2.116,.936,.024,.071]
  ],p.coat,cuts)
  legs(m,p,pose)
  face(m,p,pose,!glaze)
  hair(m,p,pose)
  harness(m,p)
  if(!fine)return
  for(const s of sides){
    m.line([[.126*s,1.893,.822],[.196*s,1.66,.669],
      [.214*s,1.546,.537],[.237*s,1.447,.428]],.022,p.coat,.004)
  }
}
