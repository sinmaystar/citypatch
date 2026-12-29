import {P,letters,lettering} from './finishes.js'

const {abs,sin,cos,PI,round}=Math
const sides=[-1,1]

function band(g,x,y,z,w,h){
  const count=round(w/(h*1.27))
  g.wall(x-w/2,y,x+w/2,y+h,z,P.border,[0,0,count,1])
}

export function screen(batch,site){
  const g=batch.facade(site),{w,d,h,name}=site
  const fill=['silk','tang','qin','treasures'].includes(name)?P.velvet:P.indigo
  g.box(0,0,0,w,h,d,P.panel)
  for(const i of [0,2]){
    const face=batch.facade(site,i),v=d/2
    face.wall(.112-w/2,.23,w/2-.112,h-.21,v+.012,fill)
    face.wall(.12-w/2,h-.24,w/2-.12,h-.217,v+.02,P.light)
    band(face,0,.47,v+.027,w-.32,.25)
    lettering(face,name,0,2.37,v+.063,w*.63,1.31)
    for(const s of sides){
      const x=s*(w*.5-.66)
      face.box(x,.74,v,.067,h-.98,.075,P.relief)
      face.box(x-s*.58,1.03,v,.56,h-1.64,.19,P.panel)
      face.wall(x-.139-s*.58,1.34,x+.139-s*.58,h-.84,v+.11,P.screen,[0,0,3,21])
    }
  }
}

export function panorama(batch,site){
  const g=batch.facade(site),{w,h,d}=site
  const a=w/2,b=d/2,river=site.name==='river'
  g.box(0,0,0,w,h,d,P.panel)
  g.wall(.23-a,.29,a-.23,h-.32,b+.015,river?P.lacquer:P.indigo)
  g.wall(.22-a,h-.29,a-.22,h-.235,b+.02,P.light)
  if(batch.level<2)return
  // Original layered metal relief. The ridges recede from the gilded river.
  for(let j=0;j<4;j++){
    const p=[P.relief,P.velvet,P.indigo,P.panel][j]
    const height=x=>h*(.56-.104*j+sin(x*.72+j*1.94)*.066+.043*cos(2.19*x-.8*j))
    const z=b+.03+j*.022
    for(let i=0;i<75;i++){
      const x=(w-.59)*(i/75-.5),u=x+(w-.59)/75
      g.quad(p,[x,.4,z],[u,.4,z],[u,height(u),z],[x,height(x),z])
      g.quad(P.relief,[x,height(x),z+.006],[u,height(u),z+.006],
        [u,height(u)+.036,z+.006],[x,height(x)+.036,z+.006])
    }
  }
  if(river){
    g.rod([-w*.27,h*.76,b],[-w*.27,h*.76,b+.18],h*.093,P.brass,40)
    const point=(t,s)=>[w*(.21*t+.117*sin(t*13.1)+s*(.085*t+.006)),h*(.522-.423*t),b+.135]
    for(let i=0;i<55;i++){
      const a=i/55,c=(i+1)/55
      g.quad(P.relief,point(a,1),point(a,-1),point(c,-1),point(c,1))
    }
  }else{
    const base=1.37
    for(let i=-6;i<=6;i++){
      const x=i*1.28,y=base+.043*sin(i*5)-abs(i)*.031
      g.box(x,y,b+.21,1.27,.66,.19,P.relief)
      const tiers=i===0?3:abs(i)===5?2:0
      for(let j=0;j<tiers;j++){
        const z=b+.441,a=.9-j*.11,v=y+.56+j*.36
        g.box(x,v,b+.282,a*1.38,.34,.13,P.lacquer)
        g.quad(P.brass,[x-a,v+.32,z],[x+a,v+.32,z],[x+a*.63,v+.54,z],[x-a*.63,v+.54,z])
      }
    }
  }
  band(g,0,.33,b+.14,w-.47,.31)
  lettering(g,river?'huaxia':'capital',0,h*.651,b+.21,w*.52,h*.21,P.fleck)
  for(const s of sides){
    g.box(s*(a-.14),.12,b,.24,h-.21,.27,P.brass)
    g.box(s*(a-.39),.48,b,.07,h-.92,.16,P.relief)
  }
}

// Flush map under the central skylight. Keep north aligned with world
// north, including Zhuque Avenue between the east and west markets.
export function capital(batch,site){
  const g=batch.facade(site,1)
  const panel=(x,z,w,d,y,p)=>g.floor(x-w/2,z-d/2,x+w/2,z+d/2,y,p)
  const label=(name,x,z,w,d)=>panel(x,z,w,d,.042,letters(name,P.fleck))
  const n=72
  for(let i=0;i<n;i++){
    const a=i*2*PI/n,b=(i+1)*2*PI/n
    const pt=(t,r)=>[cos(t)*r,.014,sin(t)*r]
    for(const [r,d,p] of [[0,9.71,P.indigo],[9.71,9.8,P.brass],[9.8,10.43,P.ink],[10.43,10.48,P.relief]]){
      g.quad(p,pt(a,d),pt(b,d),pt(b,r),pt(a,r))
    }
    if(i%3===0)g.quad(P.brass,pt(a,9.93),pt(a+.012,9.93),pt(a+.012,10.31),pt(a,10.31))
  }
  panel(0,0,13.24,11.36,.018,P.brass)
  panel(0,0,13.03,11.16,.02,P.panel)
  for(let i=0;i<12;i++)for(let j=0;j<11;j++){
    const x=(i-5.5)*1.076,z=(j-5)*.985
    if(j<4&&abs(x)<2.12||j>=4&&j<=5&&abs(x)>2.22&&abs(x)<4.25)continue
    if(i>=10&&j>8)continue
    panel(x,z,.953,.868,.023,P.relief)
    panel(x,z,.89,.81,.026,P.velvet)
    if(batch.level===2){
      panel(x,z,.034,.81,.029,P.relief)
      panel(x,z,.89,.034,.029,P.relief)
    }
  }
  panel(0,-3.46,4.17,3.767,.026,P.brass)
  panel(0,-3.46,3.91,3.56,.029,P.lacquer)
  panel(0,-3.49,3.78,.21,.032,P.ink)
  label('palace',0,-4.12,2.3,.55)
  for(const s of sides){
    panel(3.228*s,-.493,2.04,1.84,.026,P.relief)
    panel(3.228*s,-.493,1.783,1.6,.029,P.indigo)
    label(s<0?'westMarket':'eastMarket',3.228*s,-.493,1,.42)
  }
  panel(0,1.99,.147,7.23,.034,P.brass)
  label('avenue',0,3,1.77,.368)
  label('changAn',0,6.81,4.68,.73)
}

export function counter(batch,site){
  const g=batch.facade(site),{w,h,d,name}=site
  g.box(0,0,0,w,h,d,P.panel)
  g.box(0,h,0,w+.112,.09,d+.12,P.sandstone)
  g.box(0,.918,0,w+.045,.04,d+.04,P.linear)
  for(const s of sides){
    g.box(s*2.41,h+.09,0,.136,.357,.142,P.ink)
    g.box(s*2.41,h+.265,0,.737,.43,.11,P.panel)
    g.wall(s*2.41-.32,h+.3,s*2.41+.32,h+.663,.066,P.indigo)
  }
  lettering(g,name,0,.32,d/2+.012,w*.6,.46)
}

export function bench(batch,site){
  const g=batch.facade(site),{w,d}=site
  for(const s of sides)g.box(w*s*.38,0,0,.21,.44,d*.78,P.panel)
  g.box(0,.41,0,w,.14,d,P.velvet)
  for(const v of [-.24,0,.24])g.box(0,.55,v,w,.04,d*.282,P.relief)
}
