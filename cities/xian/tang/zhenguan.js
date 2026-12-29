import {paint} from '../heritage/finishes.js'
import {P,board} from './material.js'
import {metal as M} from './cast.js'
import {base,ashlar} from './pedestal.js'
import {figure,horse} from './bronze.js'
import {spill} from './carpentry.js'

const {cos,sin,PI}=Math
const sides=[-1,1]
const pale=paint(0xd1b6ae,1.047,9,.155,18)
const rim=paint(0xbca599,.369,9,.16)
const rail=paint(0x956948,.352,10,.14)
const drum=paint(0x9d3321,.67,10,.128)
const skin=paint(0xd9bc94,.32,9,.125)
const root=2.116
const crown=9.997

function medallion(g,z){
  const h=6.1
  const depth=y=>z-.126*(y-2.656)/(8.87-2.656)
  const glyph=(l,y,r,extrude,p,uv)=>g.quad(p,[l,y,depth(y)+extrude],[r,y,depth(y)+extrude],
    [r,y+.811,depth(y+.811)+extrude],[l,y+.811,depth(y+.811)+extrude],uv)
  const sign={...board('reign',1.061,1),rgb:0xcf8f51}
  for(let k=0;k<4;k++){
    const y=h+.789*(1-k)
    const u=k*.25,v=(k+1)*.25
    glyph(-.377,y,.384,.017,{...sign,rgb:0x3e251a},[u,0,v,1])
    glyph(-.392,y+.023,.372,.046,sign,[u,0,v,1])
  }
  const count=g.level===2?27:12
  for(const s of sides){
    const point=(a,offset=0,d=.06)=>{
      const x=.989-.106*cos(2*a)+.044*sin(5*a)
      const height=h+.41+(2.151+offset)*cos(a)
      return [s*(x+offset)*sin(a),height,depth(height)+d]
    }
    for(let j=0;j<count;j++){
      const a=j*PI/count,b=(j+1)*PI/count
      const u=point(a,-.036),v=point(b,-.036)
      g.quad(M.edge,u,v,point(b,.037,.098),point(a,.037,.098))
      if(g.level<2)continue
      g.quad(M.coat,point(a,-.012,.109),point(b,-.012,.109),point(b,.081),point(a,.081))
      if(j%2||Math.abs(a-PI*.5)<.374)continue
      for(const k of sides){
        const q=k<0?.23:-.064,r=.254*k
        const at=(f,u,d)=>point(a+.063+f*.214+q,u*r,d)
        const blade=[at(-.6,.04,.046),at(-.231,.7,.082),at(.469,1.176,.103),at(.109,.41,.1)]
        g.quad(M.edge,...blade)
        g.rod(blade[0],blade[2],.028,M.edge,4,.012,false)
      }
    }
    if(g.level<2)continue
    for(const k of sides){
      const y=h+.41+k*1.866
      const coil=(t,r)=>{
        const a=t*7.04
        return [s*(.42+(.33-.231*t+r)*sin(a)),y+k*(.374-.27*t+r)*cos(a),depth(y)+.12+.074*t]
      }
      for(let i=0;i<12;i++){
        const a=i/12,b=(i+1)/12
        g.quad(M.edge,coil(a,-.041),coil(b,-.039),coil(b,.034),coil(a,.034))
        g.rod(coil(a,.034),coil(b,.034),.022,M.coat,4,.024,false)
      }
    }
  }
}

function column(batch,site){
  ashlar(batch,site,5.98,6.61,root,2.264,rim,.047)
  ashlar(batch,site,5.87,6.5,2.264,2.516,rim,.218)
  ashlar(batch,site,5.414,6.018,2.516,2.656,P.dark,.059)
  ashlar(batch,site,5.23,5.884,2.656,8.87,pale,.126)
  ashlar(batch,site,5.051,5.701,8.87,8.956,rim,-.127)
  ashlar(batch,site,5.303,5.954,8.956,9.184,rim,-.123)
  ashlar(batch,site,5.552,6.201,9.184,9.264,pale,-.06)
  ashlar(batch,site,5.68,6.34,9.264,9.381,rim,.033)
  ashlar(batch,site,5.611,6.271,9.381,crown,pale,.052)
  if(batch.level<0)return
  for(let i=0;i<4;i++){
    const g=batch.facade(site,i)
    const r=i%2?3.02:2.685,z=i%2?2.616:2.942
    if(i%2===0)medallion(g,z)
    // Projecting cover and a recessed red strip below the cap.
    g.wall(-r,9.256,r,9.306,z+.257,P.red)
    if(batch.level<1)continue
    for(const s of sides){
      g.box(s*r*.66,2.281,z+.376,.396,.171,.287,M.old)
      g.wall(s*r*.66-.126,2.357,s*r*.66+.126,2.45,z+.529,P.red)
      spill(g,s*r*.64,z+.73,6.61,.62)
    }
  }
}

function banners(g,x,z,s){
  // A narrow train of silk standards, each suspended from a through rail.
  for(let i=0;i<3;i++){
    const u=x-s*i*.569,y=4.983-i*.23,v=z-.731
    g.box(u-.261*s,root,v,.062,y-root,.061,rail)
    g.rod([u-.39,y,v],[u+.39,y,v],.043,rail,5,.043,false)
    g.rod([u+.319*s,y,v],[u+.476*s,y+.05,v],.071,M.edge,6,.028)
    const d=i*.097
    g.wall(u-.243,root+.251+d,u+.243,y-.034,v,drum)
    g.wall(u-.19,root+.423+d,u+.19,y-.21,v+.016,P.bloom,[0,0,1,4])
    if(g.level===2){
      for(let j=-2;j<=2;j++){
        const a=u+j*.073
        g.rod([a,root+.326+d,v],[a,root+.089+d,v],.013,M.edge,3,.018,false)
      }
    }
  }
}

function drumStand(g,x,z){
  const y=3.482,r=.694
  const n=g.level===2?20:10
  for(const s of sides){
    const a=x+s*.64
    g.rod([a,root,z+.315],[x+s*.396,y,z+.137],.073,rail,6,.058)
    g.rod([a,root,z-.375],[x+s*.403,y,z+.024],.065,rail,6,.069)
    g.box(a,root,z,.147,.076,.84,rail)
    g.box(x,2.536,z+.249*s,1.176,.102,.092,rail)
    g.rod([x,y,z],[x,y,z+.421*s],r,drum,n,r*.883,false)
    g.rod([x,y,z+.416*s],[x,y,z+.487*s],r*.93,M.edge,n,r*.926,false)
    g.rod([x,y,z+.476*s],[x,y,z+.496*s],r*.882,skin,n,r*.878)
  }
  if(g.level<2)return
  const pt=(a,d,v)=>[x+d*sin(a),y+d*cos(a),z+v]
  for(let i=0;i<n;i++){
    const a=i*2*PI/n,b=(i+1)*2*PI/n
    g.rod(pt(a,.594,.497),pt(a,.594,.522),.024,M.green,4,.018)
    g.rod(pt(a,.619,.419),pt(b,.693,.031),.012,M.edge,3,.012,false)
    g.rod(pt(b,.693,.031),pt(a,.621,-.417),.012,M.edge,3,.012,false)
    for(const d of [.491,.141])g.rod(pt(a,d,.501),pt(b,d,.501),.013,M.green,3,.013,false)
    const corner=pt((a+b)*.5,.292,.503)
    g.rod(pt(a,.129,.502),corner,.015,M.old,3,.017,false)
    g.rod(corner,pt(b,.129,.502),.017,M.old,3,.013,false)
  }
}

export function rider(batch,site){
  base(batch,site,root)
  column(batch,site)
  if(batch.level<0)return
  // A slight turn leaves the rider visible from either side of the approach.
  horse(batch,site,0,crown,.22,2.743,PI-.114,true)
  if(batch.level===0)return
  for(const s of sides){
    for(const v of site.saddles){
      const a=PI+s*(.073+.116*sin(v*1.9))
      horse(batch,site,s*4.381,root,v,1.594+.05*sin(3*v),a)
    }
  }
  for(const j of [0,2]){
    const g=batch.facade(site,j)
    for(const s of sides){
      drumStand(g,s*2.42,9.674)
      banners(g,s*2.23,9.487,s)
    }
    for(let i=-2.5;i<=2.5;i++){
      const angle=(j?PI:0)+.107*cos(i*1.84+.624)-.037*i
      const size=1.46+.056*sin(3.08*i)
      figure(batch,site,i*1.834,1.523,(j?-1:1)*(12.711-.157*cos(i*3)),size,angle,'horn')
    }
  }
}
