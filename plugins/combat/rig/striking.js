import {MathUtils,Vector3} from 'three'
const {smoothstep:smooth,clamp}=MathUtils
const {sin,cos,PI}=Math

// All the channels use the same normalized clock as the contact sweep.
// Each peak has independent lead and drag. No integration, so a hit stop
// holds exactly the same knuckles, edge and support foot at any frame rate.
function pulse(p,a,b,c,d){
  return smooth(p,a,b)*(1-smooth(p,c,d))
}
export function strikePose(p,blade,combo,heavy=false,block=null){
  const back=combo===1,finish=combo===2,kick=finish&&!blade
  const side=back?-1:1
  const brace=pulse(p,0,.164,.65,1)
  const load=pulse(p,0,finish?.202:.146,finish?.238:.165,finish?.366:.332)
  const hip=pulse(p,finish?.169:.122,finish?.361:.313,.51,.865)
  const drive=pulse(p,finish?.216:.163,finish?.419:.379,.497,.865)
  const snap=pulse(p,heavy&&kick?.376:finish?.269:.219,heavy?.449:finish?.435:back?.413:.392,finish?.53:.471,finish?.727:.708)
  const carry=pulse(p,.366,.574,.603,.903)
  const settle=pulse(p,.502,.677,.782,1)
  const lift=kick?pulse(p,heavy?.382:.221,heavy?.414:.306,.703,.887):0
  // A short compression before the drive and an overlap on recovery.
  // Pulse envelopes fade completely at the first and last sample. These
  // are visual channels only, on the existing contact clock.
  const coil=pulse(p,.022,finish?.181:.112,finish?.214:.15,finish?.314:.266)
  const uncoil=pulse(p,finish?.274:.218,finish?.383:.34,.411,.521)
  const rebound=pulse(p,.509,.635,.689,.865)
  const pose={p,back,kick,finish,blade,side,brace,load,drive,snap,carry,settle,lift,coil,uncoil,rebound}
  if(blade){
    const cut=smooth(p,finish?.259:back?.247:.232,finish?.61:.647)
    const arc=side*(2*cut-1)*brace
    // Let the shoulder unwind ahead of the wrist. Leave the edge across
    // the opposite hip until the wrist rolls out of the cut.
    pose.arc=arc
    pose.cut=cut
    pose.hips=side*(-.228*load+.284*hip+.086*carry)
    pose.turn=side*(-(finish?.31:.56)*load+(finish?.098:.371)*drive+(finish?.165:.345)*carry)+.09*drive
    pose.lean=.069*load-(finish?.346:.198)*drive-(finish?.158:.063)*carry-.111*settle
    pose.roll=-.092*side*load+.133*side*drive+.077*side*carry
    pose.drop=.107*load+.064*drive+(finish?.122:.051)*carry+.044*settle
    pose.thrust=-.049*load+.079*hip+.031*drive+.031*carry
    pose.shift=side*(.038*load-.047*drive-.052*carry)
  }else if(kick){
    // Chamber, drive the hip, unfold the knee, then fold the shin back
    // before lowering the thigh. Balance over the other ankle.
    pose.hips=-.134*load+.262*hip+.068*carry
    pose.turn=.193*load+.292*drive+.082*carry
    pose.lean=-.124*load+.168*lift+.22*snap-.095*settle
    pose.roll=.183*lift+.08*snap
    pose.drop=.099*load+.028*lift+.079*settle
    pose.thrust=-.037*load+.064*hip+.102*snap
    pose.shift=-.069*brace-.029*lift
  }else{
    pose.hips=side*(-.19*load+.34*hip+.067*carry)
    pose.turn=side*(-(back?.41:.307)*load+(back?.765:.554)*drive+(back?.307:.114)*carry)
    pose.lean=-.026*load-(back?.141:.211)*drive-.05*carry-.066*settle
    pose.roll=side*(-.105*load+.073*drive+.066*carry)
    pose.drop=(back?.123:.095)*load+.071*drive+.029*carry+.038*settle
    pose.thrust=-.044*load+.083*hip+.037*drive+.018*carry
    pose.shift=side*(.056*load-.058*drive-.033*carry)
    if(block){
      // A raised guard arrests the shoulder before it rolls past the
      // wrist. At point-blank range the elbow needs more room to fold.
      const hold=block.weight*(1-smooth(block.distance,1.25,1.85))
      pose.turn*=1-hold
      pose.lean*=1-hold
      pose.thrust*=1-hold
    }
  }
  const mass=heavy?1.27:1
  const windSide=kick?-1:side
  pose.hips+=windSide*(-.099*coil+.053*uncoil-.041*rebound)
  pose.turn+=windSide*(-.094*coil+.058*rebound)
  pose.roll-=windSide*(.039*coil+.043*rebound)
  pose.lean+=mass*(.051*coil-.031*uncoil+.051*rebound)
  pose.drop+=mass*(.039*coil+.027*rebound)
  pose.shift+=windSide*(.021*coil-.013*rebound)
  return pose
}

// The leg IK is evaluated in the rotating hip frame. First choose two
// actual floor marks in actor space, then undo the hip translation and
// yaw. The pelvis may lower to reach a mark but the sole may never lift
// to compensate for a straightened leg.
export function stance(side,hipX,pose,lead,travel,distance,cs,sn,pelvis){
  const {p,kick,brace,lift,snap,settle}=pose
  const front=side===lead,raised=kick&&!front
  const q=pose.advance??smooth(p,.012,pose.finish?.395:.36)
  const land=pose.advance!=null?.468:.566
  const advance=smooth(q,front?0:land,front?land:1)
  const recover=smooth(p,front?kick?.886:.788:.593,front?1:.788)
  const spread=advance-recover
  const clear=sin(PI*advance)+sin(PI*recover)
  let x=hipX+side*(.068+.058*spread)
  const reach=smooth(distance,.2,.81)
  const stride=front?(kick?.047:.136)-.086*reach:.081
  let z=travel-distance*advance-(front?1:-1)*(.094+stride*spread)
  // Roll the pushing boot about its toe and catch a long step on the
  // leading heel. This preserves leg lengths without dropping the hips.
  const pitch=front?.421*reach*pulse(q,.13,.446,.561,.862):
    -(.247+.514*reach)*pulse(q,0,.453,.648,.956)
  const pivot=front?.086:-.238
  z+=pivot*(1-cos(pitch))+.12*sin(pitch)
  let y=.119+.097*clear, angle=pitch-.126*clear
  if(raised){
    // Match the grounded starting boot, including its approach to the
    // step, then arc the ankle forwards without sweeping along the floor.
    x+=(.08+.036*brace-.068*snap-x)*lift
    z+=(-.187-.729*snap+.043*settle-z)*lift
    y+=(.568+.628*snap-y)*lift
    angle+=(-.537+1.443*snap-angle)*lift
  }
  x-=pelvis.x
  z-=pelvis.z
  const target=new Vector3(cs*x-sn*z-hipX,y,sn*x+cs*z)
  // Turn the heel during load, then return on the recovery step.
  const yaw=-side*(.065+(front?kick?.383:.062:.24)*spread+(front?.047:.121)*(pose.coil||0))
  return {target,yaw,angle,chamber:raised?lift:0}
}

// The first frame already shows a recoil. The head and struck shoulder
// react quickly, the knees absorb the load later. Keep a short rebound
// before easing back to guard. Local +X is the actor's right shoulder.
export function reaction(state,scale){
  const p=clamp(1-state.hit,0,1),power=clamp(state.hitPower??1,.6,1.5)*scale
  const side=clamp(state.hitSide??0,-1,1)
  const high=smooth(state.hitHigh??.6,.655,.873)
  const low=1-smooth(state.hitHigh??.6,.353,.565)
  const x=sin(state.hitAngle||0),z=cos(state.hitAngle||0)
  const shock=power*(.79+.21*smooth(p,0,.087))*(1-smooth(p,.107,.469))
  const push=power*(.54+.46*smooth(p,0,.206))*(1-smooth(p,.21,.697))
  const knees=power*pulse(p,.036,.317,.35,1)
  const release=power*pulse(p,.383,.653,.674,.992)
  return {
    shock,side,high,
    lean:z*((.32+.022*high-.486*low)*push-.094*release),
    roll:(.328*x+.146*side)*push-.065*side*release,
    turn:(.241*x-.287*side*z)*push+.066*side*release,
    drop:(.093+.055*low)*knees,
    face:z*((.427*high-.193*low)*shock-.117*knees),
    glance:(.189*x-.239*side*z)*shock*(.45+high),
    tilt:(.143*x+.193*side)*shock*(.39+high),
    arms:power*pulse(p,.011,.223,.346,.842),
    shift:(.046*side+.068*x)*knees,back:z*.065*knees
  }
}
