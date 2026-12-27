import {Euler,MathUtils,Matrix4,Quaternion,Vector3} from 'three'
import {readyMotion} from './ready.js'
import {reaction,stance,strikePose} from './striking.js'

const {sin,cos,PI:pi,max}=Math
const {clamp,smoothstep:smooth,damp}=MathUtils
const atRest=strikePose(0,false,0)
const v=(x,y,z)=>new Vector3(x,y,z)

export function weaponArticulation(kind,gear,collapse){
  const hero=kind==='hero',boss=kind==='boss'
  const foottip=v(),axis=v(),handSpace=new Quaternion(),barrel=new Quaternion(),footDir=new Euler()
  let ads=0,transition,last={}
  function frame(state,{dt,rolling,seat,swim,active,casual,occupied,braced,transferring}){
    last=state
    const {weapon:selection,attack=0,combo=0,aim=false,reload=0,wind=0,hit=0}=state
    const busy=!!(attack||aim||state.block||reload)
    const weapon=occupied?null:casual&&!busy?5:hero?selection??0:kind==='brute'?3:0
    const armed=weapon===0||weapon===1, blade=weapon===2, fist=weapon===3
    const progress=kind==='brute'?wind>0?.449*wind:1-.551*attack:1-attack
    const cross=combo===1?-1:1
    const loading=armed?sin(pi*clamp(reload/(weapon===1?1.65:1.22),0,1)):0
    const shooting=armed&&!loading&&(aim||attack>.01||!hero)
    ads=damp(ads,shooting?1:0,14,Math.min(dt,.12))
    // Shoulder either weapon as a single contact chain. The recoil
    // pulse reaches the butt before the shoulder then the head.
    const rifle=hero&&armed&&!rolling&&!seat&&!swim,heavyRound=weapon===1
    const mount=rifle?smooth(ads,.056,.987)*(1-loading):0
    const age=1-attack
    const stock=!rifle||!attack?0:heavyRound?
       (.29+.71*smooth(age,0,.084))*(1-smooth(age,.089,.42))-.111*sin(pi*smooth(age,.35,.69))+.018*sin(pi*smooth(age,.689,.993)):
       (.415+.588*smooth(age,0,.171))*(1-smooth(age,.173,.759))-.065*sin(pi*smooth(age,.65,.99))
    const absorb=!rifle||!attack?0:heavyRound?smooth(age,0,.121)*(1-smooth(age,.123,.522)):
       .338*smooth(age,0,.237)*(1-smooth(age,.24,.817))
    // Opening slash, low backhand and overhead chop share an attack clock
    // with the damage sweep. Keep the point extended through contact.
    const finish=combo===2, cutting=blade&&attack>0&&!rolling&&!seat&&!swim
    const boxing=fist&&(attack>0||wind>0)&&!rolling&&!seat&&!swim
    const kicking=boxing&&finish
    const strike=cutting||boxing?strikePose(progress,blade,combo,!hero,state.intercept):null
    let marks
    const braceGuard=hero&&state.block>0&&!rolling&&!seat?
      smooth(.345-state.block,0,.058)*smooth(state.block,0,state.clash?.084:.114):0
    const guardImpact=braceGuard*smooth(state.clash||0,.27,.43)
    const response=hit>0&&!seat&&!swim&&!rolling?reaction(state,hero?.66:boss?.46:state.intercept?.release??1):null
    let changing,pick=0
    const fullBody=state.fall>0&&collapse?.(state.fall,state.hitAngle,response?.shock,({tool,gripR,floorToBody})=>{
      tool.position.copy(gripR)
      // Keep the barrel tangent to the deck as the shoulder rolls over.
      barrel.setFromEuler(footDir.set(0,-.368,-1.426,'YXZ')).premultiply(floorToBody)
      tool.quaternion.slerp(barrel,smooth(state.fall,.054,.354))
    })
    return {
      fullBody,
      gazeWeight:1-ads, engaged:!!attack, aiming:aim, busy,
      lockFeet:!!state.strikeStep, twistScale:fist||blade?null:1-.61*ads,
      pitchOffset:rifle?.058*absorb-.091*mount:armed?attack*.069:0,
      neckTilt:-(strike?.brace||0)*.071, response,
      ground(speed){
        const planted=!active&&(blade||fist)&&(speed<.4||strike&&(state.strikeStep||!hero))
        marks=planted?(strike||atRest):null
        return marks?.hips
      },
      begin(arms,tool){
        if(!hero)return
        transition??=readyMotion(arms,tool)
        changing=transition(weapon,dt,!active&&!attack&&!aim&&!reload&&!state.block&&!braced&&!state.strikeStep&&!transferring,seat)
      },
      posture({pelvis,body,breath,land}){
        if(marks){
          pelvis.position.y=.876+.004*breath-.104*land-marks.drop-.052*braceGuard-.037*guardImpact
          const ready=1-marks.brace
          body.rotation.set(marks.lean-.071*ready,marks.turn+(blade?.136:-.163)*ready,marks.roll-.017*ready)
        }else if(strike){
          body.rotation.set(body.rotation.x+strike.lean,strike.turn,body.rotation.z+strike.roll)
        }
      },
      pelvisOffset(){
        return {
          x:(marks?.shift||0)-(marks&&response?response.shift:0)-(marks?.028*braceGuard:0),
          z:-(strike?.thrust||0)+(marks&&response?response.back:0)+.022*braceGuard+.034*guardImpact
        }
      },
      feet({position,scale,cs,sn,pelvis}){
        let travel=0,distance=0
        if(hero&&state.strikeStep){
          const step=state.strikeStep
          travel=clamp(axis.subVectors(position,step.origin).dot(step.direction),0,step.distance)
          // A wall can shorten the animated stride just as it shortens the lunge.
          distance=step.distance-max(0,(step.advanced??travel)-travel)
        }else if(!hero&&strike){
          distance=(state.lunge||0)/scale
          const u=1-clamp((state.windRemaining||0)/.216,0,1)
          travel=distance*(.5-.5*cos(pi*u))
          if(state.windRemaining!=null)marks.advance=.5-.5*cos(pi*u)
        }
        return (side,x)=>stance(side,x,marks,blade?1:-1,travel,distance,cs,sn,pelvis)
      },
      leg(side){
        if(!kicking||side<0)return
        const lift=.08+strike.lift*1.753+strike.snap*.206
        const knee=-.16-strike.lift*1.892+strike.snap*1.876
        return {lift,knee,ankle:-.853*(lift+knee)-.29*strike.lift+.743*strike.snap}
      },
      visibility(driving,soaring){
        for(const [index,model] of gear?.models.entries()??[])model.visible=!driving&&!swim&&!soaring&&index===weapon
      },
      hands({tool,tip,body,head,gripL,gripR,pitch,crouch,breath,stride,cycle,step,fast,run,lowReady,freeHands}){
        if(freeHands&&armed){
          const cycling=weapon===1?1-attack:Math.min(1,(1-attack)*1.23)
          const kick=attack>0?(.88+.12*smooth(cycling,0,.079))*(1-smooth(cycling,.063,.64))-.095*Math.sin(pi*smooth(cycling,.56,.99)):0
          const recoil=rifle?stock*(heavyRound?.088:.041+.009*(state.hot||0)):kick*(weapon===1?.19:.071+.016*(state.hot||0)), idle=1-ads,twistGun=(state.gunSide||0)*recoil
          tool.position.set(.168+.083*idle+.092*twistGun,.465-.212*idle+.111*loading+.126*recoil,-.407+.063*idle+recoil*.59)
          tool.position.y+=crouch*(.087+.046*ads)
          tool.rotation.set(clamp((pitch-body.rotation.x)*ads,-1.17,1.17)-.311*idle+recoil+.772*loading,.621*idle+twistGun*.124,-.112*idle-.738*loading+twistGun*.36,'YXZ')
          if(mount>0){
            // Anchor the pad against the shoulder and pivot the receiver
            // about it. A pure rotation around the trigger drives the pad
            // through the visor at inclined aim and unseats it on slopes.
            const height=(heavyRound?.544:.554)+.004*breath+.005*crouch
            foottip.set(0,-.083,-.318).applyQuaternion(tool.quaternion)
            foottip.x+=.119;foottip.y+=height;foottip.z+=-.093+(heavyRound?.029:.014)*stock
            tool.position.lerp(foottip,mount)
            const incline=clamp(pitch-body.rotation.x,-.81,.81)
            const lift=sin(incline)
            head.position.x+=mount*(.084-.009*absorb)
            head.position.y+=mount*(-.064-.017*lift-.039*lift*lift+.009*absorb)
            head.position.z+=mount*(-.079+.092*lift+.03*absorb)
            head.rotation.x+=mount*(.286*incline-.033-.037*absorb)
            head.rotation.z-=mount*(.137-.022*absorb)
            head.rotation.y+=mount*.013
            // Solve the right eye against the ocular in receiver space,
            // including the visor's clearance at steep elevations. Fire
            // briefly releases this contact rather than locking the neck.
            const weld=mount*smooth(ads,.55,.991)*(1-.594*absorb)
            if(weld>0){
              foottip.set(0,heavyRound?.257:.247,.258-.019*lift).applyQuaternion(tool.quaternion).add(tool.position)
              foottip.sub(axis.set(.033,.012,-.067).applyQuaternion(head.quaternion))
              head.position.lerp(foottip,weld)
            }
          }
          // A lowered carbine is carried close. At full pace the supporting
          // elbow and shoulder absorb the landing before the weapon settles.
          if(hero&&!active){
            const carry=idle*(1-loading)*stride*(1-.83*crouch)
            tool.position.y+=carry*(.012*sin(2*cycle-.34)+.031*fast)
            tool.position.z-=carry*(.014*step+.012*fast)
            tool.rotation.x+=carry*(.046*cos(2*cycle-.73)+.071*fast)
            tool.rotation.y+=carry*(.133*run+.086*step)
          }
          const rest=hero&&weapon===0&&!active?idle*(1-loading)*lowReady*(1-crouch):0
          if(rest>0){
            tool.position.lerp(foottip.set(.34,.014,-.127),rest)
            tool.rotation.x-=.67*rest
            tool.rotation.y-=.581*rest
            tool.rotation.z-=.219*rest
          }
          tip.set(0,.118,weapon===1?-.977:-.551)
          gripR.copy(tool.position)
          gripL.set(-.058+.011*mount,.011+.025*mount,weapon===1?-.273+.042*mount:-.264+.028*mount).applyQuaternion(tool.quaternion).add(tool.position)
          if(rest>0)gripL.lerp(foottip.set(-.342,-.091-.012*breath,-.019+.022*breath),rest)
          const feed=gear?.parts?.[weapon]
          if(feed){
           feed.magazine.position.set(0,-.021,-.145)
           feed.magazine.rotation.set(.19,0,0)
           feed.bolt.position.z=attack>0?(weapon===1?.128*smooth(cycling,.42,.72)*(1-smooth(cycling,.77,1)):.088*kick):0
          }
          if(loading>0){
           // Reach the magazine, lower the support hand, return under the well
           // and rack along the receiver before finding the foregrip again.
           const u=1-reload/(weapon===1?1.65:1.22)
           const grab=smooth(u,0,.145)*(1-smooth(u,.79,1))
           const stow=smooth(u,.21,.39)*(1-smooth(u,.48,.653))
           const bolt=smooth(u,.67,.733)*(1-smooth(u,.806,.886))
           gripL.lerp(foottip.set(-.032-.09*bolt,-.103+.196*bolt,-.132+.13*bolt).applyQuaternion(tool.quaternion).add(tool.position),grab)
           gripL.lerp(foottip.set(-.28,-.057,-.19),stow)
           if(feed){
             // Convert the supporting hand back into receiver space. Separation
             // and seating use the same IK target, even when aiming up a slope.
             feed.bolt.position.z=.124*bolt
             const withdrawn=smooth(u,.169,.285)*(1-smooth(u,.564,.677))
             foottip.copy(gripL).sub(tool.position).applyQuaternion(tool.quaternion.clone().invert())
             foottip.add(v(.032,.072,-.003))
             feed.magazine.position.lerp(foottip,withdrawn)
             feed.magazine.rotation.x+=.51*stow
             feed.magazine.rotation.z=-.79*stow
           }
          }
        } else if(freeHands&&blade){
          const {brace,arc=0,drive,cut=0,carry}=strike||atRest
          const high=finish?brace*(1-cut):0
          const tilt=finish?1.66-2.232*cut+.378*carry:combo===1?.28-.631*arc:.255-.518*arc
          tool.position.set(.36-.212*arc-.105*drive,.238+.216*brace-.126*arc+.389*high-.083*carry,-.228-.178*brace-.229*drive+.218*high+.085*carry)
          tool.rotation.set(.447+(tilt-.447)*brace,
            -.335*(1-brace)+arc*(finish?.27:1.18),
            -.41*(1-brace)-cross*(finish?.172:1.126)*brace,'YXZ')
          tip.set(0,0,-.994)
          gripR.copy(tool.position)
          gripL.set(-.344-.128*brace,.31+.124*step+.178*brace-.174*carry,-.273+step*.126+.221*arc)
        } else if(freeHands&&fist){
          gripL.set(-.224,.595+step*.077,-.359)
          gripR.set(.214,.574-step*.077,-.299)
          if(boxing){
            const {back,load,snap,brace,carry,drive,lift,coil,rebound}=strike
            if(kicking){
              gripL.set(-.224-.136*lift,.595+.075*brace,-.359+.101*lift)
              gripR.set(.214+.311*lift,.574-.376*lift,-.299*(1-lift)+.085*snap)
            }else{
              const hand=back?gripL:gripR,other=back?gripR:gripL
              other.set(-cross*(.215+.073*drive),.582+.088*brace,-.331+.07*drive)
              hand.x+=cross*((back?.197:.064)*load+.049*coil-.036*rebound)
              hand.y+=.034*load-.04*coil-.046*rebound
              hand.z+=.114*load+.066*coil-.08*rebound
              other.y+=.047*coil+.035*rebound
              other.x+=cross*.054*coil
              handSpace.copy(body.quaternion).invert()
              // Aim in the actor frame so the chest can rotate through the
              // strike without swinging a straight punch off the target.
              const swing=back?-.423*(1-smooth(progress,.324,.452))+.177*carry:.067-.058*carry
              foottip.set(swing,back?.584:.633,back?-.762:-.93).applyQuaternion(handSpace)
              hand.lerp(foottip,snap)
            }
          }
          tool.rotation.set(0,0,0)
          tool.position.copy(cross<0?gripL:gripR)
          tip.set(0,0,-.11)
        }
        if(hero&&state.block>0&&!rolling&&!seat){
          const pose=braceGuard,snap=guardImpact
          body.rotation.y-=.33*pose+.22*snap
          body.rotation.x-=.116*pose-.21*snap
          head.rotation.y+=.21*pose
          head.rotation.x-=.085*pose+.072*snap
          body.rotation.z-=.052*pose-.061*snap
          handSpace.copy(body.quaternion).invert()
          gripR.lerp(foottip.set(.194,.439-.047*snap,-.408+.045*snap).applyQuaternion(handSpace),pose)
          gripL.lerp(foottip.set(-.161,.671-.034*snap,blade?-.299:-.47+.04*snap).applyQuaternion(handSpace),pose)
          if(blade){
           tool.position.copy(gripR)
           barrel.setFromEuler(footDir.set(.78+.126*snap,1.373,-.06,'YXZ')).premultiply(handSpace)
           tool.quaternion.slerp(barrel,pose)
          }
        }
        return freeHands&&(armed||blade||fist)
      },
      roll({tool,body,gripL,gripR,tuck}){
        // Cradle the held tool across the roll axis.
        if(fist)return
        const across=smooth(tuck,0,.73)
        tool.position.copy(gripR)
        barrel.setFromEuler(footDir.set(0,blade?-pi/2:pi/2,-.13,'YXZ')).premultiply(handSpace.copy(body.quaternion).invert())
        tool.quaternion.slerp(barrel,across)
        if(armed)gripL.lerp(foottip.set(-.038,.003,-.36).applyQuaternion(tool.quaternion).add(tool.position),across)
      },
      settleHands({gripL,gripR,tool,crossing}){
        if(changing)changing.grips(gripL,gripR)
        pick=crossing==null||weapon!==0?0:1-smooth(crossing,.045,.221)
        if(pick){
          tool.position.set(.34,.014+.078*(1-pick),-.127+.239*(1-pick))
          tool.rotation.set(-.981-.861*(1-pick),.04,-.331,'YXZ')
          if(gear?.models[0])gear.models[0].visible=pick>.071
        }
      },
      arm({arm,hand,toTorso,tool,breath,overridden}){
        const {side}=arm
        if(pick)hand.lerp(side>0?tool.position:foottip.set(-.342,-.091-.012*breath,-.019+.022*breath),pick)
        const check=side===cross&&!finish?state.intercept?.weight||0:0
        const punch=boxing&&!kicking&&side===cross?strike.snap:check
        const struck=response&&!overridden?(.52+.48*side*response.side)*response.shock:0
        arm.shoulder.position.y=.511+.037*punch+.044*struck
        arm.shoulder.position.z=-.058*punch+.061*struck
        if(mount){
          arm.shoulder.position.y+=(side>0?.026:.015+.057*sin(tool.rotation.x))*mount
          arm.shoulder.position.z+=(side>0?.008+.026*absorb:-.079)*mount
        }
        if(response&&fist&&!strike&&!overridden){
          hand.x+=side*(.178*response.arms+.04*struck)
          hand.y+=.076*struck-.202*response.arms
          hand.z+=.093*response.arms
        }
        if(check)hand.lerp(toTorso(state.intercept.point,foottip),check)
        return {
          flare:punch*(combo===1?.99:.253), pad:.088*check,
          relax:changing?()=>changing.relax(arm,side>0?1:0):undefined,
          correction:check&&state.intercept.blade?{offset:v(-.077,-.010,.047).multiplyScalar(check),flare:punch*.253}:undefined,
          fixedShoulder:!!(strike||armed)
        }
      },
      effect(frame){
        gear?.trail?.update(cutting,progress,finish,frame)
      }
    }
  }
  return {
    frame,
    get current(){return last},
    raise(avatar){
      if(ads>=.94)return
      ads=1
      avatar.repose({...last,aim:true})
    }
  }
}
