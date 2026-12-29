import {M,paint} from '../heritage/finishes.js'
import {roof} from '../heritage/roof.js'
import {aged,column,bracket,beam,plaque,wood,clay,ochre,sage} from './timber.js'
import text from './trades.json' with {type:'json'}

const {PI,sin,cos}=Math
const soil=paint(0x70604c,.18,3,.03),water=paint(0x385858,.38,3,.82)
const inscription=paint(0x675a4b,.53,3,.31),weathered=paint(0xb2a48e,.65,3,.24)

export function wall(batch,s){
  const {w,d,kind}=s,g=batch.facade(s)
  const screen=kind==='screen',tall=screen&&w>5.4
  const h=tall?4.612:screen?3.327:2.832
  g.box(0,-.68,0,w*2,h+.68,d*2,M.coping)
  if(g.level<0)return
  for(const i of [0,2]){
    const f=batch.facade(s,i)
    f.wall(-w,-.655,w,h,d+.017,M.brick,[0,0,w*.73,1.74])
    f.wall(-w,-.655,w,.67,d+.042,M.dark,[0,0,w*.73,1])
    if(screen){
      f.wall(-w+.38,.74,w-.38,h-.34,d+.032,M.ash,[0,0,w,2])
      f.wall(-w+.491,.878,w-.491,h-.49,d+.05,M.border,[0,0,w,.75])
      f.wall(-w+.6,.942,w-.6,h-.55,d+.065,M.lime,[0,0,w*.4,.86])
      if(tall)f.wall(-1.45,1.079,1.45,3.93,d+.081,M.brocade)
      for(const x of [-w+.2,w-.2])f.box(x,-.121,d+.017,.515,h+.127,.423,M.coping)
    }else{
      const n=Math.ceil(w/2.59)
      for(let j=0;j<=n;j++)f.box(w*(j*2/n-1),-.362,d+.02,.385,h+.414,.164,aged)
    }
    f.quad(M.slate,[-w,h,d+.23],[w,h,d+.23],[w,h+.26,0],[-w,h+.26,0],[0,0,w,.3])
  }
  g.box(0,h-.163,0,w*2+.14,.161,d*2+.232,aged)
  g.box(0,h+.23,0,w*2+.17,.139,.208,aged)
}

export function frame(batch,letters,s){
  const {kind,posts}=s,g=batch.facade(s)
  const timber=kind==='wood',h=timber?6.821:4.73
  const p=timber?wood:weathered
  for(const x of posts){
    const inner=Math.abs(x)<3
    const high=inner?h:h-.89
    g.box(x,-.28,0,.493,high+.83,.51,p)
    g.box(x,-.18,0,.69,1.224,1.18,aged)
    for(const side of [-1,1])g.rod([x,.131,side*1.012],[x,1.86,0],.145,p,5,.111,false)
    if(timber){
      bracket(g,x,high-.51,0)
      if(inner)for(const s of [-1,1])bracket(g,x,high-.48,.32*s)
    }else{
      g.box(x,high+.3,0,.66,.191,.68,aged)
      g.rod([x,high+.49,0],[x,high+1.041,0],.323,weathered,8,.132)
      g.rod([x,high+1.034,0],[x,high+1.322,0],.239,aged,8,.042)
    }
  }
  for(const i of [0,2]){
    const f=batch.facade(s,i)
    if(timber)beam(f,5.23,4.761,.173,p)
    else{
      f.box(0,3.252,.139,10.732,.366,.417,aged)
      f.wall(-5.153,3.313,5.153,3.558,.356,M.border,[0,0,7,1])
      f.box(0,3.211,.176,10.891,.057,.429,weathered)
      f.box(0,4.485,.149,4.81,.123,.433,weathered)
    }
    if(timber)beam(f,2.301,h-.344,.173,clay)
    else plaque(f,letters.facade(s,i),0,3.516,.227,3.373,.82,text.arch)
    if(g.level<0)continue
    if(timber){
      f.wall(-2.064,4.716,2.064,5.722,.151,M.brocade,[0,0,4,1])
      f.wall(-2.064,3.952,2.064,4.306,.141,M.fret,[0,0,6,1])
      for(const x of [-1.31,0,1.31])bracket(f,x,h-.467,.373)
    }
    for(const sign of [-1,1]){
      const x=sign*3.594
      const y=timber?4.731:3.617
      f.wall(x-1.272,y,x+1.272,y+(timber?.694:.331),.204,timber?M.beam:M.border)
      f.box(x,y+.541,.148,2.945,.264,.283,p)
      f.wall(x-1.221,y-.96,x+1.221,y-.412,.142,M.fret,[0,0,4,1])
      for(const dir of [-1,1]){
        const u=x+dir*1.27
        f.beam(u,y-1.36,u-dir*.68,y-.51,.197,.17,.17,p)
      }
    }
  }
  if(!timber)return
  roof(batch,s,{w:3.029,d:1.982,eave:h,rise:.946,run:1.12,kick:.58,peak:8.436,glazed:true})
  for(const side of [-1,1]){
    const delta=side*3.947
    roof(batch,{...s,x:s.x+g.frame.c*delta,z:s.z+g.frame.s*delta},
      {w:1.991,d:1.355,eave:h-.951,rise:.846,run:1.332,kick:.415,glazed:true})
  }
}

export function lamp(g){
  g.box(0,.041,0,.508,.337,.473,M.stone)
  g.rod([0,.341,0],[0,1.261,0],.055,M.metal)
  for(const r of [.65,.501]){
    for(let i=0;i<16;i++){
      const point=k=>[r*cos(k*PI/8),1.127+r*sin(k*PI/8),0]
      g.rod(point(i),point(i+1),.024,M.metal,4,.024,false)
      if(g.level<2)continue
      const [x,y]=point(i)
      g.rod([x,y,-.018],[x,y,.076],.038,M.bronze,5,.046,false)
      if(i%2===0)g.rod([0,1.127,0],point(i),.013,M.metal,3,.013,false)
    }
  }
}

function stele(g,x,k){
  const y=.573
  g.box(x,-.18,0,k*1.581,y+.18,.826,M.stone)
  g.box(x,y,0,k*1.197,2.614*k,.396,aged)
  g.box(x,y+2.564*k,0,k*1.412,.242,.489,weathered)
  g.rod([x,y+2.769*k,0],[x,y+3.474*k,0],.579*k,aged,7,.278*k)
  if(g.level===2){
    const w=.488*k
    g.wall(x-w,y+.186,x+w,y+2.373*k,.213,inscription)
    g.wall(x-w+.025,y+.212,x+w-.025,y+2.352*k,.22,aged)
    for(let j=-4;j<=4;j++)g.box(x+k*j*.096,y+.566,.224,.022,1.643*k,.017,inscription)
  }
}

function pool(g){
  const n=g.level===2?40:16
  const point=(i,y,delta=0)=>{
    const a=i*2*PI/n,r=2.352+.334*cos(4*a)+delta
    return [r*sin(a),y,r*cos(a)]
  }
  for(let j=0;j<n;j++){
    g.quad(aged,point(j,-.218),point(j+1,-.218),point(j+1,.484),point(j,.484))
    g.quad(M.stone,point(j,.49,-.25),point(j+1,.49,-.25),point(j+1,.49),point(j,.49))
    g.quad(aged,point(j,.28,-.25),point(j+1,.28,-.25),point(j+1,.49,-.25),point(j,.49,-.25))
    g.quad(water,[0,.291,0],point(j,.291,-.211),point(j+1,.291,-.211),[0,.291,0])
  }
  for(let i=0;i<18;i++){
    const x=.741*sin(i*4.51),z=.913*cos(i*5.64)
    const h=.746+1.713*(1-i/18)**2
    g.rod([x,.292,z],[x-.377*sin(i),h,z+.229*cos(i)],.563,i%3?aged:soil,5,.184)
  }
}

export function garden(batch,s){
  const g=batch.facade(s)
  const {w,d}=s
  if(s.kind==='stele')stele(g,0,1)
  else if(s.kind==='pool')pool(g)
  else if(s.kind==='garden'){
    g.box(0,-.284,0,w*2,.473,d*2,soil)
    for(const side of [-1,1]){
      g.box(0,-.175,d*side,w*2,.492,.213,M.coping)
      g.box(w*side,-.175,0,.213,.492,d*2,M.coping)
    }
  }else{
    roof(batch,s,{w:2.573,d:2.573,eave:4.07,rise:1.841,run:2.572,kick:.51})
    for(const side of [-1,1]){
      stele(g,side*.789,.741)
      for(const x of [-w,w])column(g,x,side*d,.18,3.917,.136)
    }
    g.box(0,-.211,0,w*2,.431,d*2,M.stone)
    for(let i=0;i<4;i++){
      const f=batch.facade(s,i)
      beam(f,w,3.816,d,sage)
      f.box(0,.978,d,2*w,.134,.137,ochre)
      f.wall(-w,.211,w,.98,d,M.fret,[0,0,3,1])
    }
  }
}
