import {P,letters} from './material.js'

function shop(g,x,y,z,w,word,trim){
  const r=w/2
  g.box(x,y-.076,z+.031,w,3.98,.106,P.ivory)
  g.wall(x-r+.11,y,x+r-.11,y+2.807,z+.106,P.upperBand,[0,0,6,3])
  g.box(x,y+2.808,z+.163,w,.942,.346,P[trim])
  letters(g,word,x,y+2.964,z+.366,Math.min(w-.68,4.31),.618,trim==='limestone'?P.ink:P.light)
  if(g.level<1)return
  g.box(x,y+2.74,z+.287,w-.24,.073,.149,P.light)
  g.wall(x-.982,y,x+.982,y+2.598,z+.218,P.entryGlass,[0,0,2,1])
  g.box(x,y+2.567,z+.184,2.209,.121,.178,P.steel)
  for(const side of [-1,1]){
    g.box(x+side*1.037,y,z+.167,.11,2.579,.17,P.steel)
    g.box(x+side*.484,y+.956,z+.227,.94,.136,.018,P.paper)
    g.box(x+side*.096,y+.961,z+.276,.036,.563,.067,P.silver)
    g.box(x+side*(r-.15),y,z+.141,.143,2.719,.156,P.limestone)
  }
}

export function unionShop(g,s){
  shop(g,0,0,s.d/2,s.w-.01,s.business,s.trim)
}

function windows(g,a,b,z,level){
  const w=b-a,c=(a+b)/2
  if(w<1.243)return
  const n=Math.max(2,Math.round(w/1.143))
  const low=level||-.521
  g.wall(a,low,b,11.109,z+.044,P.cobalt,[0,0,n,level?8:13])
  if(g.level<0)return
  g.box(c,11.095,z+.157,w+.39,.199,.314,P.limestone)
  for(const x of [a,b])g.box(x,low,z+.166,.317,11.109-low,.332,P.limestone)
  if(!level)g.wall(a,.01,b,3.999,z+.071,P.entryGlass,[0,0,n,4])
  for(const y of [4.29,7.708])g.box(c,y,z+.039,w,.09,.107,P.frame)
  if(g.level<1)return
  for(let i=1;i<n;i+=4)g.box(a+w*i/n,low,z+.061,.039,11.109-low,.048,P.frame)
}

export function unionWing(g,s){
  for(const i of s.faces){
    const h=g.batch.facade(s,i)
    const {w,d}=h.frame,v=d/2
    const a=-w/2+(i===2&&s.jamb===1?3.61:.626)
    const b=w/2-(i===2&&s.jamb===-1?3.61:.626)
    windows(h,a,b,v,s.level)
    if(h.level<0)continue
    h.box(0,11.867,v-.16,w,.106,.41,P.facing)
    for(const [side,x,word,trim,y] of s.signs??[]){
      if(i===side)shop(h,x,y,v+.128,8.542,word,trim)
    }
  }
}

// Follow the individual chords of the circular service wing. Its rear
// wall abuts the long western wing and has no external window bays.
export function studentServices(g,s){
  const hub=[0,11.889,0]
  const p=i=>s.curve[i%s.curve.length]
  for(let i=0;i<s.curve.length;i++){
    const [x,z]=p(i),[u,v]=p(i+1)
    const w=Math.hypot(u-x,v-z),angle=Math.atan2(v-z,u-x)
    const h=g.batch.facade({x:(x+u)*.5,z:(z+v)*.5,y:s.y,w,d:0,angle})
    g.quad(P.cement,hub,[x-s.x,11.889,z-s.z],[u-s.x,11.889,v-s.z],hub)
    h.wall(-w/2,-1.77,w/2,11.89,0,P.limestone)
    if(i===s.curve.length-1)continue
    for(const y of [4.41,7.976]){
      h.wall(.218-w/2,y,w/2-.218,y+2.66,.034,P.upperBand,[0,0,Math.round(w/1.16),3])
      if(h.level>=0)h.box(0,y-.169,.116,w+.05,.174,.262,P.cream)
    }
    if(h.level<0)continue
    h.box(0,11.736,-.111,w+.341,.212,.742,P.cream)
    const count=Math.round(w/1.16)
    for(let j=1;j<count;j++){
      const x=(w-.436)*(j/count-.5)
      for(const y of [4.41,7.976])h.box(x,y,.041,.053,2.669,.061,P.frame)
    }
    if(i===3)shop(h,0,-.89,.05,w-.389,'studentServices','limestone')
    else h.wall(.218-w/2,.04,w/2-.218,3.427,.048,P.entryGlass,[0,0,Math.round(w/1.16),3])
  }
}

function cardReader(g,x){
  g.box(x,1.024,.219,.264,.112,.277,P.silver)
  g.box(x,1.136,.178,.17,.011,.16,P.ink)
  g.box(x,1.039,.359,.17,.023,.019,P.iron)
  g.box(x,1.084,.359,.041,.026,.018,P.jade)
  g.box(x+.52,1.025,-.041,.381,.033,.246,P.frame)
  g.box(x+.52,1.048,-.041,.088,.266,.068,P.steel)
  g.box(x+.52,1.235,-.041,.519,.354,.073,P.black)
  g.box(x+.52,1.261,.003,.461,.302,.021,P.screen)
  g.box(x+.52,1.438,.016,.414,.087,.009,P.indigo)
  for(let j=0;j<3;j++)g.box(x+.475,1.294+j*.044,.016,.293,.012,.01,P.ink)
  g.box(x-.437,1.026,-.082,.389,.036,.447,P.paper)
  g.box(x-.293,1.063,-.033,.016,.023,.188,P.ink)
}

export function cardTerminal(g){
  g.box(0,.041,0,1.312,.073,1.059,P.frame)
  g.box(0,1.976,.039,1.296,.217,1.054,P.silver)
  g.wall(-.563,.284,.572,1.942,.514,P.sage)
  g.wall(-.494,.991,.136,1.794,.538,P.ink)
  g.wall(-.443,1.133,.077,1.731,.554,P.screen)
  g.box(-.191,.932,.548,.61,.065,.149,P.steel)
  g.box(.376,.041,.512,.268,1.878,.143,P.amber)
  g.box(.366,1.362,.597,.163,.112,.079,P.iron)
  g.box(.622,.107,.119,.093,1.825,.721,P.amber)
  letters(g,'payCard',-.171,1.996,.581,.606,.167,P.ink)
}

export function cardOffice(g){
  letters(g,'cardOffice',0,2.813,.263,2.315,.472,P.ink)
  g.box(0,2.652,.08,5.81,.057,.141,P.light)
  g.box(0,3.39,-.031,5.963,.26,.234,P.ivory)
  g.box(0,1.025,0,.06,1.68,.314,P.ivory)
  if(g.level<1)return
  for(const side of [-1,1]){
    const x=side*1.31
    cardReader(g,x)
    g.box(x,2.257,.111,1.077,.462,.161,P.cream)
    letters(g,side<0?'replaceCard':'payCard',x,2.333,.214,.724,.291,P.indigo)
    g.box(x,.892,-1.68,2.238,1.721,.077,P.cream)
    g.box(x,2.071,-1.639,2.191,.457,.039,P.indigo)
    for(let j=0;j<6;j++)g.box(x-.29,1.94-j*.149,-1.641,1.414,.048,.048,P.steel)
  }
}
