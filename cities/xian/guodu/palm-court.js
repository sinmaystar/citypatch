import {offset} from './campus.js'

const {PI,sin,cos}=Math
const sides=[-1,1]

// The east doorway is the origin. The return walk upstairs encloses
// an open well from the two palms to the head of the central stair.
function gallery(q,s){
  const floor=s.y+4.32
  const rail=(x,z,w,angle=0)=>{
    const p=q.place('bleacherRail',{...offset(s,x,z,angle),y:floor},w,.097)
    q.block({...p,y:s.y},0,0,w,.097,5.399,4.32)
  }
  const balcony=(x,z,w,d)=>{
    q.solid(s,x,4.009,z,w,.311,d,'lime',true).platform=true
    q.plot(offset(s,x,z),w,d,()=>floor)
  }
  q.deck(offset(s,0,-25.465),21.6,8.23,floor,'marble')
  balcony(0,-1.732,14.96,3.464)
  rail(0,-3.41,14.96)
  for(const sign of sides){
    balcony(sign*9.14,-10.675,3.32,21.35)
    rail(sign*7.541,-12.408,17.884,PI/2)
    rail(sign*4.68,-21.41,5.72)
  }
  const steps=q.flight(offset(s,0,-16.325),3.48,10.05,floor,2,14,1.724,()=>s.y)
  steps.finish='porphyry'
  for(const side of sides){
    const f=q.block(s,side*1.867,-16.325,.117,10.05,5.487)
    f.roofY=(x,z)=>floor+1.167-((z-s.z)*cos(s.angle)-(x-s.x)*sin(s.angle)+21.35)*4.32/10.05
  }
}

function threshold(q,s){
  q.solid(s,0,3.368,-.073,7.482,.641,.264,'chalkBrick')
  q.solid(s,0,3.711,1.41,7.48,1.407,2.82,'ivory',true)
  for(const u of [.991,1.483])q.solid(s,u,3.431,5.45,.338,.183,10.9,'steel',true)
  q.block(s,0,.118,5.878,.161,3.39,2.4)
  for(const side of sides){
    q.solid(s,side*3.331,0,-.053,.821,3.37,.369,'lime')
    q.block(s,side*2.048,.118,1.759,.161,2.409)
    q.block(s,side*1.215,-.577,.136,1.152,2.45)
  }
}

// The classroom doors stay closed. Visitors can approach the two
// notice boards downstairs or the two pairs of benches upstairs.
export function palmCourt(q,door){
  const {x,y,z,angle}=door
  const s=q.place('palmCourt',{x,y,z,angle},21.6,29.58)
  q.deck(offset(s,0,-14.79),21.6,29.58,y,'marble')
  q.solid(s,0,10.712,-14.79,21.6,.391,29.58,'lime',true)
  q.solid(s,0,0,-29.5,21.6,10.712,.163,'cream')
  q.solid(s,0,4.32,-.107,21.6,6.392,.216,'lime')
  threshold(q,s)
  gallery(q,s)
  q.path(q.point(s,0,1.047),q.point(s,0,-5.461),7.56,true).height=()=>y
  for(const side of sides){
    q.solid(s,side*10.693,0,-14.79,.217,10.712,29.58,'lime')
    q.solid(s,side*7.256,0,-.124,7.032,4.009,.238,'lime')
    q.solid(s,side*9.14,9.314,-14.79,3.32,1.398,29.58,'ivory',true)
    for(const v of [-3.462,-12.41,-21.34]){
      q.solid(s,side*7.825,0,v,.582,10.712,.566,'cream')
    }
    q.block(s,side*3.31,-8.904,1.821,1.821,1.145)
    q.block(s,side*3.31,-8.904,.517,.517,6.663)
    for(const v of [-8.819,-15.953]){
      const b=q.place('bench',{...offset(s,side*9.873,v,side*PI/2),y:y+4.32},2.48,.71)
      q.block({...b,y},0,0,b.w,b.d,5.3,4.32)
    }
    q.solid(s,side*5.231,.674,-21.214,4.163,2.043,.252,'beech')
    q.path(q.point(s,side*5.574,-5.461),q.point(s,side*5.574,-19.313),12.41,true)
  }
}
