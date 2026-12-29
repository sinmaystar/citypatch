import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {turned} from './carpentry.js'

const {PI,max,min,sin,cos,round}=Math
const tiles=paint(0x40454d,.123,2,.438,29)
const seam=paint(0x646871,.113,9,.248)
const halfround=paint(0x393d42,.111,9,.219)
const light=paint(0xffd088,2.21,3,.123)
const dim=paint(0xefe2b4,.783,0,.146)
const copper=paint(0xa07138,.57,8,.627)
const gilt=paint(0xb48c48,1.361,0,.638)
const cedar=paint(0x6d3022,.692,10,.286)
const teal=paint(0x34685c,.489,10,.173)
const crimson=paint(0x8b3529,1.269,10,.206)
const blue=paint(0x334350,.861,10,.189)

// Each ridge shoe has an open rear curl, with a raised line running up
// both faces. At the corners, the finials sit astride the hip rolls.
function curl(g,x,y,scale,metal){
  const profile=[
    [-.641,-.078,.579],[.283,.239,.491],[.405,.592,.458],
    [.369,.961,.349],[.153,1.189,.276],[-.247,1.236,.179],[-.559,1.034,.039]
  ]
  let last
  for(let i=0;i<profile.length;i++){
    const [u,v,r]=profile[i]
    const a=PI*(.913*i/(profile.length-1))
    const point=(s,d)=>[x+(u+s*r*cos(a))*scale,y+(v+s*r*sin(a))*scale,d*r*.521*scale]
    const q=[point(-1,-1),point(-1,1),point(1,1),point(1,-1)]
    if(last){
      for(let j=0;j<4;j++){
        const k=(j+1)%4
        g.quad(j===2?gilt:metal,last[j],last[k],q[k],q[j])
      }
      if(g.level>=1)for(const j of [1,2])g.rod(last[j],q[j],.052*scale,gilt,5,.047*scale,false)
    }
    last=q
  }
  g.quad(gilt,...last)
  if(g.level===2)g.rod([x+.31*scale,y+.518*scale,-.234*scale],
    [x+.31*scale,y+.518*scale,.234*scale],.181*scale,gilt,10)
}

function crest(batch,p,w,y){
  const g=batch.facade(p)
  const n=g.level===2?12:g.level===1?6:3
  const pt=(t,h=0,z=0)=>[w*t,y+.358*t**6+h,z]
  for(let i=0;i<n;i++){
    const u=i*2/n-1,v=(i+1)*2/n-1
    g.rod(pt(u,.223),pt(v,.223),.274,seam,6,.274,false)
    for(const s of [-1,1]){
      g.quad(halfround,pt(u,-.117,s*.176),pt(v,-.117,s*.176),pt(v,.311,s*.176),pt(u,.311,s*.176))
      if(g.level>=0)g.quad(dim,pt(u,.239,s*.283),pt(v,.239,s*.283),pt(v,.323,s*.283),pt(u,.323,s*.283))
    }
  }
  if(g.level<0)return
  for(const i of [0,2])curl(batch.facade(p,i),w-.265,y+.502,1.135,copper)
}

// Each side is a patch from the same eave corners to the same hip
// endpoints. Truncating the upper rectangle leaves room for a balcony.
export function roofcraft(batch,p,w,d,low,high,upperW,upperD,lift){
  const fine=batch.level===2
  const n=fine?18:batch.level===1?10:6
  const rows=fine?6:batch.level===1?4:2
  const rise=high-low
  const crowned=upperD<.02
  for(let i=0;i<4;i++){
    const g=batch.facade(p,i)
    const width=i%2?d:w,depth=i%2?w:d
    const amount=width-(i%2?upperD:upperW)
    const slope=depth-(i%2?upperW:upperD)
    const point=(u,v,h=0,project=0)=>[
      u*(width-v*amount),low+rise*v*(.372+.628*v)+lift*u**8*(1-v)**2+h,depth-v*slope+project
    ]
    for(let j=0;j<n;j++){
      const a=j*2/n-1,b=(j+1)*2/n-1
      for(let k=0;k<rows;k++){
        const u=k/rows,v=(k+1)/rows
        const l=point(a,u),r=point(b,u),s=point(a,v),t=point(b,v)
        const uv=[l[0]*3.93,u*slope*3.87,r[0]*3.93,u*slope*3.87,
          t[0]*3.93,v*slope*3.87,s[0]*3.93,v*slope*3.87]
        g.quad(tiles,l,r,t,s,uv,[1-u*.18,1-u*.18,1-v*.18,1-v*.18])
        if(g.level<0||u*slope>3.76)continue
        const under=(x,z)=>point(x,z,-.516)
        g.quad(cedar,under(a,u),under(b,u),under(b,v),under(a,v),[0,0,2,3],
          k?[.623,.621,.382,.381]:[.96,.96,.6,.6])
      }
      const band=(material,y0,y1,z0,z1,uv)=>{
        g.quad(material,point(a,0,y0,z0),point(b,0,y0,z0),
          point(b,0,y1,z1),point(a,0,y1,z1),uv)
      }
      band(cedar,-.518,-.05,0,.042)
      if(g.level<0)continue
      const base=a*width*3.93,right=b*width*3.93
      band(P.roofEnd,-.268,.028,.084,.118,[base,0,right,1])
      band(light,-.394,-.328,.056,.046,[base,0,right,1])
      if(g.level<1)continue
      band(gilt,-.518,-.487,.014,.019)
      band(halfround,-.117,.043,.121,.123)
      if(!fine)continue
      const count=max(2,round(width*2/n/.472))
      const e=min(.24,2.08/slope)
      for(let m=0;m<count;m++){
        const t=a+(b-a)*(m+.5)/count
        const s=.077/width
        const l=point(t-s,0,-.582,-.114),r=point(t+s,0,-.582,-.114)
        const back=(u,h)=>point(u,e,h)
        g.quad(crimson,l,r,back(t+s,-.627),back(t-s,-.627))
        g.quad(teal,l,point(t-s,0,-.472,-.114),point(t+s,0,-.472,-.114),r)
      }
    }
    for(let k=0;k<rows;k++){
      const a=k/rows,b=(k+1)/rows
      g.rod(point(1,a,.068),point(1,b,.068),.187,seam,fine?8:4,.184,false)
      if(g.level>=0)g.rod(point(1,a,.207),point(1,b,.207),.078,dim,5,.076,false)
    }
    if(g.level<1)continue
    const end=point(1,0)
    turned(g,end[0],end[1]-.186,end[2],
      [[0,.169],[.273,.259],[.361,.122],[.631,.17],[.916,.042]],copper,7)
    if(!fine||!crowned)continue
    for(let m=1;m<=4;m++){
      const [u,y,z]=point(1,m*.054,.228)
      turned(g,u,y,z,[[0,.12],[.131,.162],[.281,.073],[.364,.029]],seam,5)
    }
  }
  if(crowned)crest(batch,p,upperW,high)
}

// Nested cross arms step out from the post to carry the purlin. Keep
// the centres of the drums tied to the same grid as the collision posts.
export function bearingRow(g,width,z,ceiling,n){
  const y=ceiling-1.131,pitch=width/n
  g.box(0,y,z,width,.571,.548,crimson)
  g.box(0,y+.571,z+.113,width+.32,.189,.633,teal)
  g.box(0,y+1.153,z+.439,width+.923,.289,.741,cedar)
  if(g.level<0)return
  g.wall(-width*.5,y+.123,width*.5,y+.417,z+.281,P.bloom,[0,0,n*7,1])
  g.wall(-width*.5,y+.483,width*.5,y+.518,z+.289,gilt)
  for(let j=0;j<=n;j++){
    const u=j*pitch-width*.5
    g.box(u,y+.389,z,.806,.498,.838,blue)
    if(g.level<1)continue
    g.box(u,y+.818,z+.29,1.384,.232,1.126,cedar)
    g.box(u,y+1.028,z+.21,.421,.331,1.823,crimson)
    if(g.level!==2)continue
    for(const s of [-1,1]){
      const x=u+s*.573
      g.box(x,y+1.042,z+.529,.321,.321,.63,teal)
      g.box(x,y+1.263,z+.586,.849,.199,.843,crimson)
      g.beam(u+.209*s,y+.878,u+s*1.049,y+1.384,z+.314,.176,.214,crimson)
      g.wall(x-.128,y+1.092,x+.128,y+1.229,z+.862,gilt)
    }
    g.box(u,y+.477,z+.52,.278,.327,1.023,crimson)
    g.wall(u-.109,y+.538,u+.109,y+.739,z+1.041,gilt)
  }
}
