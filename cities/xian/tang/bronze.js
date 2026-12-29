import {P} from './material.js'
const {cos,sin,PI}=Math

// Horizontal sections of a wax model. Relief follows robe folds down to
// the hem. Sections can move sideways to shift weight onto one foot.
function casting(batch,site,x,y,z,scale,angle,p){
  const [a,b]=batch.district.point(site,x,z)
  const g=batch.facade({x:a,y:site.y+y,z:b,angle:angle+site.angle})
  const fine=batch.level===2,large=fine&&scale>=2
  const point=([u,v,w])=>[u*scale,v*scale,w*scale]
  function strand(path,r,material=p,end=r,n=5){
    for(let i=1;i<path.length;i++){
      g.rod(point(path[i-1]),point(path[i]),r*scale,material,n,scale*(i===path.length-1?end:r),false)
    }
  }
  function cast(rows,paint=p,n=fine?8:5,fold=0){
    let a
    for(let j=0;j<=n;j++){
      const t=j*2*PI/n
      const ring=rows.map(([v,u,w,rx,rz])=>{
        const k=1+fold*cos(7*t-v)
        return point([u+rx*k*sin(t),v,w+rz*k*cos(t)])
      })
      if(j)for(let i=1;i<rows.length;i++)g.quad(paint,a[i-1],ring[i-1],ring[i],a[i])
      a=ring
    }
  }
  function oval(x,y,z,w,h,d,paint=p,n){
    cast([[y-h,x,z,0,0],[y-.48*h,x,z,.87*w,.87*d],
      [y+.48*h,x,z,.87*w,.87*d],[y+h,x,z,0,0]],paint,n)
  }
  return {fine,large,strand,cast,oval}
}

function courtier(model,y,dress,role){
  const {fine,large,cast,strand,oval}=model
  const lady=role==='lady',horn=role==='horn',book=role==='book',ride=role==='ride'
  const king=role==='emperor',poet=role==='poet',shift=horn?-.18:ride?.08:poet?.054:0
  const shoulder=y+.53
  cast([[y-.04,0,0,.176,.107],[y+.17,0,0,.15,.127],
    [shoulder,-.007,shift,king?.285:.227,.126],[y+.608,0,shift,.096,.091]],dress)
  const face=y+.752
  if(large){
    cast([[face-.143,0,shift+.059,.045,.062],[face-.092,0,shift+.049,.102,.092],
      [face+.043,0,shift+.031,.123,.127],[face+.131,0,shift+.022,.092,.081]],P.bronze,14)
    for(const s of [-1,1]){
      oval(s*.118,face-.014,shift+.012,.027,.048,.029,P.bronze,6)
      strand([[s*.021,face+.028,shift+.162],[s*.081,face+.044,shift+.128]],.013,P.patina,.007)
      strand([[s*.024,face+.005,shift+.157],[s*.071,face+.006,shift+.137]],.009,P.ink,.004)
      strand([[s*.006,face-.049,shift+.153],[s*.061,face-.068,shift+.126]],.013,P.patina,.007)
    }
  }else oval(0,face,shift+.026,.116,.153,.121,P.bronze)
  if(fine){
    strand([[0,face-.091,shift+.105],[0,face+.01,shift+.162],[0,face+.06,shift+.108]],.022,P.bronze)
    if(!lady&&!horn)strand([[0,face-.09,shift+.106],[0,face-.26,shift+.142]],.062,P.patina,.011)
    cast([[y+.178,0,0,.169,.139],[y+.22,0,0,.169,.139]],P.gilding)
    strand([[-.097,y+.583,shift+.07],[.066,y+.345,shift*.5+.117],[.104,y+.22,.111]],.014,P.gilding)
  }
  if(lady){
    oval(.021,face+.125,shift-.06,.144,.121,.149,P.patina)
    oval(-.017,face+.253,shift-.056,.085,.078,.11,P.patina)
  }else{
    cast([[face+.051,0,shift,.137,.147],[face+.176,0,shift-.061,.134,.09],
      [face+.244,0,shift-.078,.082,.058],[face+.25,0,shift-.076,0,0]],P.patina)
    if(fine&&!horn)strand([[-.26,face+.127,shift-.08],[.26,face+.127,shift-.08]],.016,P.patina)
  }
  for(const s of [-1,1]){
    const a=[s*(king?.244:.187),shoulder-.026,shift-.009]
    const b=[s*(horn?.195:king?.341:.252),y+(ride||book?.283:horn?.48:.21),shift+.128]
    const c=horn?[s*.053,y+(s<0?.932:1.18),shift+(s<0?.308:.526)]:
      [s*(book?.149:ride?.12:.052),y+(book?.496:ride?.272:.356),shift+(ride?.42:.247)]
    strand([a,b],.097,dress,.131)
    if(!poet)strand([b,c],.135,dress,.071)
    if(fine&&!poet)oval(...c,.044,.052,.056,P.bronze,5)
    if(poet){
      const d=[s*.166,y+.351,shift+.321]
      strand([b,d],.122,dress,.061)
      strand([d,[s*.186,y+.373,shift+.352]],.055,P.bronze,.049)
    }
    if(king)strand([[.145*s,face+.106,shift],[.181*s,face+.048,shift-.125],[.198*s,face-.064,shift-.151]],.032,P.patina,.021)
    if(ride)strand([[.112*s,y,.014],[.364*s,y-.298,.197],[.328*s,y-.691,.008]],.106,dress,.058)
  }
  if(horn){
    const tip=[0,y+1.846,shift+1.096]
    strand([[0,face-.033,shift+.132],tip],.048,P.bronze,.119,7)
    strand([[0,y+1.566,shift+.855],tip],.087,P.gilding,.17,9)
    strand([tip,[0,y+1.885,shift+1.128]],.179,P.patina,.172,9)
  }
  if(poet){
    for(const s of [-1,1])strand([[s*.194,y+.347,shift+.292],[s*.194,y+.252,shift+.49]],.028,P.gilding)
    for(let k=0;k<6;k++){
      const v=.139+.046*k
      strand([[-.19,y+.45-.5*v,shift+v+.137],[.19,y+.45-.5*v,shift+v+.137]],.034,P.gilding)
    }
  }
  if(book)strand([[-.189,y+.56,.241],[.19,y+.56,.241]],.058,P.gilding)
}

// Static procession figures in metres before enlargement.
export function figure(batch,site,x,y,z,scale,angle,role='official'){
  const dress=role==='lady'||role==='horn'?P.bronze:P.patina
  const model=casting(batch,site,x,y,z,scale,angle,dress)
  if(!model.fine&&scale<2){
    model.cast([[0,0,0,.28,.22],[.91,0,0,.16,.13],[1.34,0,0,.29,.17],[1.58,0,0,.07,.047]],dress,4)
    model.oval(0,1.61,0,.119,.161,.146,P.bronze,4)
    if(role==='horn')model.strand([[0,1.56,0],[0,2.65,.96]],.039,P.gilding,.166,4)
    return
  }
  model.cast([[.013,0,-.052,.278,.211],[.13,0,-.041,.292,.19],
    [.69,0,-.03,.18,.154],[.951,0,0,.156,.122]],dress,model.fine?15:6,.071)
  if(model.large){
    for(let k=-3;k<=3;k++){
      const x=k*.063
      const z=.17-.013*k*k
      model.strand([[x*.76,.82,.119-.008*k*k],[x,.411,z-.024],
        [x+.018,.179,z-.016],[x,.094,z]],.016,P.patina,.028,4)
    }
  }
  courtier(model,.829,dress,role)
}

export function horse(batch,site,x,y,z,scale,angle,royal=false,glaze){
  const coat=glaze?.coat??P.patina,accent=glaze?.accent??P.bronze,tack=glaze?.tack??P.gilding
  const model=casting(batch,site,x,y,z,scale,angle,coat)
  const {fine,strand,oval,cast}=model
  const cuts=fine&&royal?14:8
  cast([[.839,0,.018,.061,.371],[.937,0,.009,.233,.704],[1.176,0,0,.309,.91],
    [1.408,0,-.012,.278,.862],[1.522,0,.025,.113,.723],[1.541,0,0,0,.47]],
    coat,cuts)
  cast([[1.047,0,.596,.253,.219],[1.375,0,.642,.291,.32],[1.659,0,.797,.205,.258],
    [1.97,0,.937,.141,.171],[2.02,0,.951,.098,.093]],coat,cuts)
  cast([[1.588,0,1.362,.059,.077],[1.664,0,1.299,.098,.158],[1.848,0,1.091,.141,.21],
    [1.983,0,1.063,.128,.173],[2.066,0,1.018,.076,.107],[2.074,0,1.002,0,0]],accent,cuts)
  for(const s of [-1,1]){
    const v=s*.19
    const leg=s>0?.221:-.104
    oval(v,1.212,-.553,.142,.34,.263,coat)
    strand([[v,1.242,-.543],[v,.828,-.389],[v,.484,-.716+leg]],.139,coat,.074)
    strand([[v,.506,-.716+leg],[v,.101,-.65+leg],[v,.023,-.579+leg]],.052,coat,.084)
    const raised=s>0
    const bend=[v,raised?.747:.496,raised?1.09:.52]
    strand([[v,1.219,.635],[v,.914,.65],bend],.093,accent,.061)
    const joint=[v,raised?.465:.093,raised?.78:.57]
    strand([bend,joint],.048,accent)
    strand([joint,[v,joint[1]-.087,joint[2]+.068]],.068,coat,.084)
    strand([[s*.064,2,1.028],[s*.13,2.213,1.011]],.066,coat,.011)
    if(fine){
      oval(.122*s,1.916,1.123,.03,.031,.037,P.ink,6)
      strand([[.11*s,2.023,1.041],[.145*s,1.935,.968],[.106*s,1.675,1.25],
        [.082*s,1.689,1.399]],.016,tack)
      strand([[.124*s,1.737,1.223],[.198*s,1.525,.788],[.107*s,1.746,.336]],.012,accent)
      strand([[.208*s,1.504,.072],[.341*s,1.392,-.242],[.329*s,1.104,-.304],
        [.331*s,1.122,.271]],.036,tack)
      strand([[.299*s,1.362,.456],[.292*s,1.113,.727],[.144*s,1.073,.861]],.023,tack)
    }
  }
  strand([[0,1.337,-.702],[.038,1.149,-.962],[.053,.586,-1.284]],.112,coat,.029)
  if(royal&&fine){
    for(let k=0;k<8;k++){
      const x=(k-4)*.018
      strand([[0,1.448+k*.068,.39+.041*k],[x,1.4+k*.065,.232+.044*k],
        [x+.056,1.32+k*.066,.145+.043*k]],.038,accent,.009)
      strand([[x,1.198,-.885],[2*x,.884,-1.123],[3*x,.436,-1.294]],.024,accent,.009)
    }
  }
  oval(0,1.475,-.006,.256,.145,.328,accent)
  if(!glaze)courtier(model,1.513,accent,'ride')
}
