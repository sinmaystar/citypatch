import {P} from './finishes.js'
import {sign} from './halls.js'
import {roof} from './roofs.js'

const {cos,sin,PI}=Math

function opening(f,base,width,door){
  const r=door?.727:.366,trim=door?.231:.133
  const sill=door?base:base+.255,head=door?base+2.039:base+.975
  const at=(x,y,v)=>[x,y,width-.041*(y-base)+v]
  const dyes=[.61,.76,.85,.81]
  const band=(a,b,z,y,h,p)=>f.quad(p,at(a,y,z),at(b,y,z),at(b,h,z),at(a,h,z),
    [a,y,b,h],dyes)
  band(-r,r,.018,sill,head,P.shade)
  if(f.level<0)return
  for(const k of [-1,1]){
    const a=k*r,b=k*(r+trim)
    band(a,b,.036,sill,head,P.marl)
    f.quad(P.wall,at(a,sill,.018),at(a,sill,.136),at(a,head,.136),at(a,head,.018))
    band(a,b,.136,sill,head,P.brick)
  }
  const n=f.level?11:7
  const arc=(i,r,v)=>at(r*cos(i*PI/n),head+r*sin(i*PI/n),v)
  for(let i=0;i<n;i++){
    const m=i+1
    const centre=at(0,head,.018)
    f.quad(P.shade,centre,arc(i,r,.018),arc(m,r,.018),centre)
    f.quad(P.marl,arc(i,r,.018),arc(m,r,.018),arc(m,r,.136),arc(i,r,.136))
    const h=r+trim
    f.quad(i%3?P.brick:P.marl,arc(i,r,.136),arc(i,h,.136),arc(m,h,.136),
      arc(m,r,.136),[0,0,trim,.179],dyes)
  }
  if(f.level<1)return
  if(door){
    band(-r*.95,r*.95,.042,sill,head-.026,P.larch)
    for(let j=-4;j<=4;j++)band(j*.154-.019,j*.154+.019,.06,sill,head-.061,P.dark)
    for(const k of [-1,1])for(const y of [sill+.204,head-.39]){
      band(.041*k,.695*k,.068,y,y+.136,P.dark)
    }
  }else{
    band(-r-trim,r+trim,.14,sill-.051,sill+.023,P.sill)
    for(const x of [-.148,.148])f.rod(at(x,sill,.046),at(x,head+r-.022,.046),.026,P.dark,4)
  }
}

// Seven square storeys within the reported 23 m envelope. Taper,
// corbel courses, apertures and finial are estimates.
export function pagoda(batch,site){
  const floors=[.86,5.91,8.56,11.08,13.56,15.96,18.28,20.53]
  const widths=[6.93,6.28,5.89,5.41,4.97,4.47,3.98]
  for(let i=0;i<4;i++){
    const f=batch.facade(site,i)
    f.wall(-4.215,0,4.215,.86,4.215,P.wall,[-4.215,0,4.215,.86])
    for(let j=0;j<7;j++){
      const y=floors[j],top=floors[j+1],w=widths[j]*.5
      const head=top-.639,a=w-.041*(head-y)
      function ring(l,h,b,t,p,shade){
        f.quad(p,[-b,l,b],[b,l,b],[t,h,t],[-t,h,t],[-b,l,b,l,t,h,-t,h],shade)
      }
      ring(y,head,w,a,P.brick,[.82,.8,.55,.58])
      if(j||i===0)opening(f,y,w,!j)
      const layers=f.level<0?[0,.429,.46]:[0,.072,.143,.183,.278,.341,.423,.461]
      for(let k=1;k<layers.length;k++){
        const b=a+layers[k-1],t=a+layers[k]
        const l=head+(k-1)*.538/(layers.length-1),h=head+k*.538/(layers.length-1)
        ring(l,h,b,t,k%2?P.marl:P.brick,[.53,.51,.76,.72])
      }
      ring(top-.101,top,a+.461,a+.461,P.sill)
      ring(top,top+.081,a+.461,a-.24,P.lead)
      if(f.level===2){
        for(let k=-1;k<=1;k+=2){
          const u=(w-.18)*k,v=(a-.18)*k
          f.quad(P.marl,[u-.117,y,w+.025],[u+.117,y,w+.025],
            [v+.117,head,a+.025],[v-.117,head,a+.025],[0,y,.234,head])
        }
      }
    }
  }
  const f=batch.facade(site)
  f.box(0,.836,0,8.64,.051,8.64,P.stone)
  if(f.level>0){
    f.box(0,0,0,8.62,.14,8.62,P.sill)
    f.box(0,.713,0,8.52,.131,8.52,P.sill)
  }
  const cap=20.53
  for(let i=0;i<6;i++){
    const w=3.62-.412*i
    f.box(0,cap+.142*i,0,w,.152,w,P.marl)
  }
  f.rod([0,21.368,0],[0,21.89,0],.523,P.sill,8,.32)
  f.rod([0,21.89,0],[0,23,0],.221,P.bronze,8,.037)
}

export function timberGate(batch,site){
  const f=batch.facade(site)
  for(const k of [-1,1]){
    const x=k*2.19
    f.box(x,0,0,1.37,3.59,2.41,P.rust)
    f.box(x,0,0,1.414,.44,2.47,P.stone)
    for(const v of [-1.17,1.17]){
      f.rod([k*1.58,.142,v],[k*1.58,3.57,v],.163,P.scarlet,8)
      f.box(k*1.58,0,v,.396,.187,.392,P.sill)
      f.box(x,2.94,v,1.72,.28,.371,P.larch)
      if(f.level>0){
        f.rod([k*2.739,.186,v],[k*2.739,3.57,v],.146,P.rust,8)
        f.box(k*2.739,0,v,.342,.223,.342,P.sill)
        f.box(x,.497,v,1.347,.117,.276,P.oxblood)
        f.box(x,2.8,v,1.414,.141,.299,P.oxblood)
        for(let j=-2;j<=2;j++)f.box(x+j*.237,.624,v,.047,2.172,.147,P.oxblood)
      }
    }
  }
  f.box(0,2.7,0,3.14,.88,2.41,P.oxblood)
  if(f.level>=0){
    for(const k of [-1,1])f.wall(-2.83,3.22,2.83,3.512,k*1.223,P.frieze,[0,0,3,1])
    if(f.level===2){
      for(const v of [-1.387,1.387]){
        f.box(0,3.418,v,6.36,.138,.184,P.rust)
        for(let i=-8;i<=8;i++)f.box(i*.347,3.336,v,.119,.114,.391,P.larch)
      }
    }
    sign(f,'shengshou',2.01,.611,2.697,1.316)
  }
  for(const k of [1,3]){
    const g=batch.facade(site,k)
    g.quad(P.rust,[-1.22,3.59,2.875],[1.22,3.59,2.875],[0,4.632,2.875],[0,4.632,2.875])
  }
  roof(batch,site,6.78,3.79,3.59,1.04,'plain')
}
