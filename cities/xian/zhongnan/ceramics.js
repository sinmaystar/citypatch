import {paint} from '../heritage/finishes.js'
import {random,spotSeed} from '../../../src/engine/sampling.js'
import {P,tablet} from './finishes.js'

const {cos,sin,PI}=Math
const water=paint(0x44503b,.02,0,.84)
const white=paint(0xeeeae0,.07,0,.61)
const china=paint(0xffffff,.061,16,.67)
const leaves=[0x557130,0x859449,0x637b34,0x55603d,0x939a58].map(rgb=>paint(rgb,.04,1,.28))
const letters=tablet('zizhulin')

export function marker(f){
  f.rod([0,0,0],[0,.261,0],.734,P.stone,7,.597)
  const r=.477,base=.237,top=1.553,z=.158
  const t=(top-base)/(top+r-base)
  f.wall(-r,base,r,top,z,letters,[0,0,1,t])
  f.wall(r,base,-r,top,-z,P.chalk)
  for(const u of [-r,r])f.quad(P.chalk,[u,base,z],[u,base,-z],[u,top,-z],[u,top,z])
  const n=f.level<1?6:16
  const arch=(i,s)=>[r*cos(PI*i/n),top+r*sin(PI*i/n),s*z]
  const uv=([x,y])=>[.5+x/(r*2),(y-base)/(top+r-base)]
  for(let i=0;i<n;i++){
    const a=arch(i,1),b=arch(i+1,1),u=arch(i,-1),v=arch(i+1,-1)
    const centre=[0,top,z],back=[0,top,-z]
    f.quad(letters,centre,a,b,centre,[.5,t,...uv(a),...uv(b),.5,t])
    f.quad(P.chalk,back,v,u,back)
    f.quad(P.chalk,a,u,v,b)
  }
}

function lilyPads(f,rng){
  for(let j=0;j<17;j++){
    const angle=j*2.4,phase=2*PI*rng(),bend=rng()-.5
    const d=.307*Math.sqrt(j/17)
    const x=d*cos(angle),z=d*sin(angle),y=.997+.061*rng()
    const centre=[x,y,z],size=.061+rng()*.063
    const dye=leaves[j%leaves.length]
    function rim(i){
      const a=phase+.172+i*.491
      return [x+size*cos(a),y+size*(.183+.13*cos(3*a)+bend*cos(a-phase)),z+size*sin(a)]
    }
    for(let i=0;i<12;i++)f.quad(dye,centre,rim(i+1),rim(i),centre,undefined,[.61,.92,.81,.61])
    f.rod([x,.978,z],centre,.007,dye,3,.007,false)
  }
}

export function basin(f,site){
  const offset=random(spotSeed(site.x,site.z))()
  const stand=[.473,.456,.449,.454]
  for(let i=0;i<stand.length;i++){
    const y=.091*i
    f.rod([0,y,0],[0,y+.088,0],stand[i],i===3?P.stone:P.sill,8,stand[i]-.007)
  }
  const n=f.level===2?32:f.level?18:10
  const ring=(i,r,y)=>[r*cos(i*2*PI/n),y,-r*sin(i*2*PI/n)]
  const profile=[[.274,.361],[.31,.407],[.366,.474],[.422,.613],
    [.459,.777],[.462,.931],[.448,.991]]
  for(let i=0;i<n;i++){
    for(let j=1;j<profile.length;j++){
      const [r1,y1]=profile[j-1],[r2,y2]=profile[j]
      f.quad(china,ring(i,r1,y1),ring(i+1,r1,y1),ring(i+1,r2,y2),ring(i,r2,y2),
        [offset+3*i/n,(y1-.361)/.63,offset+3*(i+1)/n,(y2-.361)/.63],[.77,.82,.96,.97])
    }
  }
  f.rod([0,.986,0],[0,1.016,0],.448,white,n,.481,false)
  f.rod([0,1.016,0],[0,1.036,0],.481,white,n,.464,false)
  f.rod([0,1.036,0],[0,1.033,0],.464,white,n,.42,false)
  f.rod([0,1.033,0],[0,.979,0],.42,P.stone,n,.418,false)
  f.rod([0,.969,0],[0,.987,0],.42,water,n)
  if(f.level>0)lilyPads(f,random(spotSeed(site.x,site.z)))
}
