const {min,floor,abs}=Math
const pitch=42
const tint=0x929998

function pole(k,at,t,s,zoom,raised){
  const edge=s*2.047
  const p=(x,h)=>at(t,x,h)
  const base=p(edge,.41)
  k.rod(tint,base,p(edge,7.46),.109,.093,zoom?8:5)
  k.rod(0x555c5c,p(edge,raised?.34:-.23),p(edge,.96),.161,.145)
  if(!raised)k.rod(0xa29e96,p(edge,-.31),p(edge,.285),.34,.294)
  k.rod(tint,p(edge,6.94),p(-s*.304,6.61),.063)
  k.rod(0x7b8480,p(edge,5.58),p(.028*s,6.646),.055)
  k.rod(0x565e5b,p(edge,5.57),p(.26*s,5.57),.043)
  k.rod(0x383e3f,p(.473*s,5.57),p(0,5.32),.036)
  k.rod(0x3e4848,p(0,6.66),p(0,6.36),.047)
  if(!zoom)return
  for(let j=0;j<6;j++){
    const v=s*(1.51+j*.066)
    const mark=(x,y,slope)=>k.rod(0x483d36,p(x,y),p(x+.035*s,y+slope),.086,.082,7)
    mark(v,6.652+.14*abs(v),.005)
    mark(v,6.658-.531*abs(v),-.019)
  }
  for(const h of [1.02,4.37,5.53,6.91]){
    k.rod(0x595f5c,p(edge,h),p(edge,h+.067),.124,.124,7)
  }
}

export function catenary(k,f,span,edges,level,offset,station,raised){
  if(!level)return
  const {a,b,at,phase}=span
  function h(t){
    const u=(offset+t)/pitch
    const x=u-floor(u)
    return 6.36-1.38*x*(1-x)*min(1,(offset+t)/8,(f.wireLength-offset-t)/8)
  }
  k.wires.span(at(a,0,5.32),at(b,0,5.32),.043)
  k.wires.span(at(a,0,h(a)),at(b,0,h(b)),.033)
  if(level===2){
    k.wires.span(at(a,.086,5.32),at(b,.086,5.32),.027)
    for(let t=phase(pitch/6);t<b;t+=pitch/6){
      k.wires.span(at(t,0,5.32),at(t,0,h(t)),.021)
    }
  }
  if(station||!edges||!f.name)return
  for(let t=phase(pitch);t<b;t+=pitch){
    if(offset+t<1.2||f.wireLength-offset-t<2.23)continue
    pole(k.iron,at,t,edges&1?-1:1,level===2,raised)
  }
}
