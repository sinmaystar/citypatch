import {paint} from '../heritage/finishes.js'
import {random,spotSeed} from '../../../src/engine/sampling.js'
import {P,tablet} from './finishes.js'

const {cos,sin,PI}=Math
const water=paint(0x394930,.02,0,.91)
const blocks=[0x93887a,0x9a8e82,0xb3a491,0xc0b6a9].map(c=>paint(c,.06,1))
const white=paint(0xeeeae0,.07,0,.61)
const china=paint(0xffffff,.061,16,.67)
const leaves=[0x557130,0x859449,0x637b34,0x55603d,0x939a58].map(rgb=>paint(rgb,.04,1,.28))
const letters=tablet('zizhulin')

export function marker(f){
  const base=.191,top=1.59,r=.437,z=.158
  const n=f.level<1?6:18
  const border=[[-.496,base],[.493,base],[.48,.396],[.472,.836],[.446,1.274]]
  for(let i=0;i<=n;i++){
    const a=PI*i/n
    border.push([r*cos(a)-.017,top+r*sin(a)])
  }
  border.push([-.449,1.471],[-.477,1.074],[-.472,.74])
  const centre=[0,1,z],back=[0,1,-z]
  const uv=([x,y])=>[.5+x,(y-base)/(top+r-base)]
  function extent(i){
    const [x,y]=border[i%border.length]
    const width=.958+.012*sin(i%border.length*4.57)
    return [[x*width,1+(y-1)*width,z],[x,y,z-.024],[x,y,-z]]
  }
  for(let i=0;i<border.length;i++){
    const [a,b,c]=extent(i),[u,v,w]=extent(i+1)
    f.quad(letters,centre,a,u,centre,[...uv(centre),...uv(a),...uv(u),...uv(centre)])
    f.quad(P.chalk,a,b,v,u)
    f.quad(P.chalk,b,c,w,v)
    f.quad(P.chalk,back,w,c,back)
  }
  const edge=i=>{
    const a=2*PI*i/11
    return [[.739*cos(a),0,.457*sin(a)],[.574*cos(a),.237+.042*cos(a*3),.298*sin(a)]]
  }
  const foot=[0,.264,0]
  for(let i=0;i<11;i++){
    const [a,b]=edge(i),[u,v]=edge(i+1)
    f.quad(P.stone,a,b,v,u)
    f.quad(P.stone,foot,v,b,foot)
  }
}

function lilyPads(f,rng){
  for(let j=0;j<23;j++){
    const angle=j*2.4,phase=2*PI*rng(),bend=rng()-.5
    const d=.326*Math.sqrt(j/23)
    const x=d*cos(angle),z=d*sin(angle),y=.997+.061*rng()
    const centre=[x,y,z],size=.057+rng()*.053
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
    f.rod([0,y,0],[0,y+.091,0],stand[i],blocks[i],8,stand[i]-.007)
  }
  const n=f.level===2?56:f.level?24:10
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
