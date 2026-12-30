import {profile} from './market.js'
import {p} from './palette.js'

// Both ends sit on fittings. For a shallow drop the parabolic approximation
// keeps each strand's length and sag independent of the camera.
function cable(g,a,b,sag,r,steps=6){
  let last=a
  for(let j=1;j<=steps;j++){
    const t=j/steps
    const next=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])-4*sag*t*(1-t),a[2]+t*(b[2]-a[2])]
    g.rod(last,next,r,p.cable,4,r,false)
    last=next
  }
}

function coil(g,x,y,z){
  let prev=[x,y,z]
  for(let i=1;i<=13;i++){
    const t=i*Math.PI*.154
    const next=[x+.215*Math.sin(t),y-.226*(1-Math.cos(t)),z+.046*Math.sin(t)]
    g.rod(prev,next,.026,p.cable,4,.026,false)
    prev=next
  }
}

// The lower service run projects beyond the cornice. It turns up at
// the clamp, leaving the space directly in front of each sign clear.
function dropWire(g,s,end,z){
  const h=4.269
  for(const dir of [-1,1]){
    const x=end(dir)
    g.box(x,h-.109,z+.379,.055,.063,.791,p.rust)
    g.box(x,h-.168,z+.034,.147,.31,.079,p.steel)
    g.rod([x,h+.371,z+.061],[x,h-.082,z+.683],.019,p.lead,4,.019,false)
    for(const v of [.526,.731]){
      g.rod([x,h-.057,z+v],[x,h+.059,z+v],.046,p.tile,5)
      g.rod([x,h+.018,z+v],[x,h+.042,z+v],.058,p.lead,5)
      if(dir<0&&s.feed!=null&&s.trade!=='barber')cable(g,[x,h,z+v],[x-.236,h+s.feed,z+v],.017,.021,2)
    }
  }
  const run=(v,w,sag,r)=>cable(g,[end(-1),h,z+v],[end(1),h,z+w],sag,r,8)
  run(.724,.722,.489,.028)
  run(.746,.747,.549,.014)
  run(.71,.736,.631,.016)
  run(.541,.529,.308,.018)
  run(.52,.552,.427,.012)
  const x=end(-1)
  cable(g,[x,h,z+.73],[x,5.239,z+.314],.159,.017,4)
  coil(g,x,h-.041,z+.726)
}

export function feeder(g,s){
  if(g.level<2)return
  const a=s.w*.5,z=s.d*.5
  const {seed,street}=s
  const h=street?5.29:4.865
  const end=dir=>dir*(a-.118)
  for(const dir of [-1,1]){
    const x=end(dir)
    g.box(x,h-.147,z+.183,.064,.071,.452,p.lead)
    g.box(x,h-.143,z+.312,.066,.379,.102,p.rust)
    g.box(x,h-.186,z+.051,.142,.284,.127,p.steel)
    if(street)g.rod([x,h-.475,z],[x,h-.088,z+.318],.023,p.lead,4,.023,false)
    if(dir<0&&s.feed!=null)cable(g,[x,h,z+.336],[x-.236,h+s.feed,z+.336],.028,.036,2)
    if(!street)continue
    g.rod([x,h-.095,z+.347],[x,h+.085,z+.347],.047,p.tile,6)
    for(const y of [h-.046,h+.027]){
      g.rod([x,y,z+.347],[x,y+.013,z+.347],.064,p.plaster,6)
    }
  }
  if(street&&['rooms','breakfast','phone','market','dumplings','barber'].includes(s.trade)){
    dropWire(g,s,end,z)
  }
  const sag=.098+s.w*(.029+.0051*(seed%7))
  const input=[end(-1),h,z+.351]
  cable(g,input,[end(1),h,z+.351],sag,.036)
  cable(g,[end(-1),h+.121,z+.285],[end(1),h+.148,z+.285],sag*(seed%3?.91:1.53),.019)
  if(street){
    cable(g,[end(-1),h-.051,z+.26],[end(1),h-.039,z+.26],sag*1.347,.024)
    cable(g,[end(-1),h+.024,z+.243],[end(1),h+.048,z+.243],sag*.82,.012)
    cable(g,[end(-1),h,z+.303],[end(1),h,z+.316],sag*1.621,.014)
    if(seed%3){
      g.box(end(1)-.118,h-.052,z+.304,.286,.042,.057,p.lead)
      coil(g,end(1)-.255,h-.029,z+.296)
    }
  }
  if(seed%4===1)return
  const x=end(-1)+.321
  cable(g,input,[x,h-.78,z+.098],.18,.019,4)
  g.box(x,h-1.162,z+.07,.273,.406,.159,p.lead)
  g.wall(x-.113,h-1.074,x+.111,h-.798,z+.155,p.stone)
  g.box(x,h-.905,z+.161,.126,.072,.016,p.glass)
  g.rod([x,h-1.16,z+.04],[end(-1),3.38,z-.016],.026,p.steel,5,.026,false)
}

export function span(batch,s){
  if(batch.level<1)return
  const g=batch.facade(s),a=s.w/2
  for(const x of [-a,a]){
    g.box(x,s.h-.135,0,.271,.332,.176,p.steel)
    g.box(x,s.h-.032,.04,.475,.077,.145,p.lead)
  }
  cable(g,[-a,s.h,0],[a,s.h,0],s.sag,.025,9)
  if(batch.level<2)return
  cable(g,[-a,s.h+.09,.041],[a,s.h+.12,.039],s.sag*.78,.014,10)
  if(s.drop){
    const mid=[0,s.h-s.sag,0]
    g.box(0,mid[1]-.086,0,.16,.161,.14,p.lead)
    cable(g,mid,[.05,profile(0)-.032,0],.072,.021,4)
  }
}
