// BMAT supplies material classes, not paint specifications. Keep wear
// and tint variations even within a cohort of identically clad blocks.
const hues=[
  null,
  [0xc9917a,0xb77e69,0xb49989,0xbda296,0xcba396,0x9f8980],
  [0xb7b3ab,0xa9aca9,0xa09891,0xb2b1ac,0xc0beb6],
  [0x7692a0,0x8fa6aa,0x75929b,0x82929f,0x676d70],
  [0xb6c2c3,0x8e9ca5,0xa5aaab,0x949997,0xa5a9af],
  [0xdfcfb6,0xc9b9a3,0xabaaa1,0xc6bba9,0xd7cfc4],
  [0xd0c7ba,0xe3dfd5,0xcebaaa,0xccc7c2,0xc7bbae],
  [0xe3dfd8,0xc1c7c2,0xe8ddcf,0xd4c9c3,0xe2dad5],
  [0x9a6a4a,0x855749,0xa06f53,0x925e42]
]

export const housingColors={
  tower:[0xc0b9b0,0xd9c4b0,0xb3aba1,0xd3d0c8,0xcdb299,0xe5dccb,0xb5b3b1,0xc2b297],
  brick:[0xcd925e,0xc7a180,0xe4b9a9,0xe3c6b7,0xd7bbab],
  slab:[0xebe4da,0xf7ebe3,0xd8dedc,0xe6d9c9,0xd4c8b5,0xc2b6aa]
}
export const deck=[0xada69a,0x99988f,0xa7a59d,0xb2ab9e,0x97928b,0xa09a91]

const {min,round,floor}=Math
function tint(color,target,fraction){
  const mix=(a,b)=>round(a+(b-a)*fraction)
  return (mix(color>>16,target>>16)<<16)|(mix(color>>8&255,target>>8&255)<<8)|mix(color&255,target&255)
}

export function facadeTone(f,color,seed){
  if(f.wallTone!==undefined)return f.wallTone
  const code=(f.profile>>>16)&15
  const options=hues[code]
  if(!options)return color
  const target=options[floor(seed*options.length)]
  return tint(color,target,code===3?.76:code===1?.64:.53)
}

export function roofTone(f,palette,color){
  const sample=palette?.[(f.profile>>>20&31)-1]
  if(!sample)return color
  // Retain a local material component. A 10 m Sentinel cell includes
  // shadows, roof furniture, trees and pavement along the perimeter.
  const channel=x=>min(243,round(1.12*x+14))
  const rgb=(channel(sample[0])<<16)|(channel(sample[1])<<8)|channel(sample[2])
  return tint(color,rgb,.77)
}

// Timber (bay 8) never takes cladding. Its packed slot can therefore
// identify a blank wall with the same finish as the neighbouring bays.
export function solid(m){
  return 48+((m.finish||1)-1)*16+8
}

export function clad(m,kind){
  if(!m.finish||kind>=16||kind===8)return kind
  return 48+(m.finish-1)*16+kind
}

export const joints=/* glsl */`
  float masonry(vec2 p,vec2 pitch,vec2 width,float bond){
    vec2 q=p/pitch;
    vec2 pixel=max(vec2(.0001),fwidth(q));
    q.x+=mod(floor(q.y),2.)*.5*bond;
    vec2 joint=abs(fract(q+.5)-.5);
    vec2 line=1.-smoothstep(width-pixel*.47,width+pixel*.47,joint);
    line*=1.-smoothstep(vec2(.22),vec2(.78),pixel);
    return max(line.x,line.y);
  }
`

export const courses=/* glsl */`
  if(clad>0&&glass<.998){
    float visible=1.-smoothstep(26.,78.,length(xaPoint-cameraPosition));
    float clearWall=1.-glass;
    float age=clamp(mottling+rock.r*.4,-.29,.32);
    float horizontal=abs(fract(uv.y+.13)-.5);
    float sill=1.-smoothstep(.04,.27,horizontal);
    float streak=smoothstep(.04,.21,rock.g+age*.34);
    weather*=1.-clearWall*(.061*streak+.105*sill*streak)*visible;
    if(clad==3||clad==4){
      float joint=masonry(p,vec2(1.23,.824),vec2(.006,.009),0.);
      base*=1.-joint*.39*clearWall;
      float sheen=pow(1.-min(1.,abs(dot(n,ray))),3.);
      totalEmissiveRadiance+=clearWall*sgAir*sgDay*(.013+.071*sheen);
    }else if(clad==1||clad==5||clad==7){
      vec2 pitch=clad==1?vec2(.25,.065):clad==5?vec2(.79,.446):vec2(.21,.082);
      vec2 width=clad==1?vec2(.023,.07):clad==5?vec2(.006,.011):vec2(.013,.035);
      float line=masonry(p,pitch,width,clad==1?1.:0.);
      float bond=clad==1?.5:0.;
      vec2 id=floor(p/pitch+vec2(bond*mod(floor(p.y/pitch.y),2.),.0));
      float variance=sampleBay(mod(id,317.))-.5;
      vec2 footprint=fwidth(p)/pitch;
      float distanceFade=1.-smoothstep(.18,.93,max(footprint.x,footprint.y));
      if(clad==1){
        float firing=sampleBay(mod(id+vec2(17.,2.),287.))-.5;
        base*=1.+clearWall*distanceFade*(variance*.79+firing*vec3(.18,-.17,-.32));
        base=mix(base,vec3(.124,.097,.077),line*.63*clearWall);
      }else{
        base*=1.+clearWall*(variance*.092*distanceFade-line*(clad==7?.26:.39));
      }
    }else if(clad==2){
      float seam=masonry(p,vec2(2.44,1.22),vec2(.003,.007),0.);
      weather*=1.+clearWall*(age*.21-.152*seam);
    }else if(clad==8){
      float grain=sin(p.x*88.+age*12.);
      weather*=1.+clearWall*grain*.038*visible*(1.-smoothstep(.014,.063,fwidth(p.x)));
    }
  }
`

const iron=[0x8293a5,0x7390a6,0x6589aa,0x939c9d,0x868d8c,0x9a7368]
const tiles=[0x91918c,0xa5a4a2,0x898a87,0x797a7e,0x8f8b85,0x7a7c7a]

export function roofFinish(f,m){
  const shed=m.style==='shed'||m.style==='cover'
  const tile=m.style==='court'||m.rise>0&&!m.plant
  const options=shed?iron:tile?tiles:deck
  return m.school?.roof??roofTone(f,m.palette,options[floor(m.r*options.length)])
}
