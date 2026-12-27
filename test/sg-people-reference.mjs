// Measure phase relationships in CMU 82_08, 38_03 and 111_24. The clips are
// optional reference material, deliberately kept out of the game build.
// See design/SG-PEOPLE.md for the source, acknowledgments and terms.
import {readFileSync as read,readdirSync} from 'node:fs'
import {BVHLoader} from 'three/addons/loaders/BVHLoader.js'
import {AnimationMixer,Vector3,LoopOnce} from 'three'
const dir=process.argv[2]||'test/output/sg-people/reference'
const flat=a=>a.clone().setY(0)
const m=(a,b)=>a.clone().lerp(b,.5)
const v=()=>new Vector3()
const rad=180/Math.PI
const angle=(vec,axis=front)=>Math.atan2(vec.dot(axis),-vec.y)*rad
const unit=x=>Math.round(x*100)/100
const front=v(),side=v()
for(const file of readdirSync(dir).filter(f=>f.endsWith('.bvh'))){
  const {clip,skeleton}=new BVHLoader().parse(read(dir+'/'+file,'utf8'))
  const root=skeleton.bones[0]
  const get=n=>skeleton.getBoneByName(n).getWorldPosition(v())
  const mixer=new AnimationMixer(root)
  const action=mixer.clipAction(clip);action.setLoop(LoopOnce,1);action.clampWhenFinished=true;action.play()
  const scale=.814/(get('lfemur').distanceTo(get('ltibia'))+get('ltibia').distanceTo(get('lfoot')))
  const rows=[]
  for(let step=0;step<Math.floor(clip.duration*120);step++){
    mixer.setTime(step/120);root.updateMatrixWorld(true)
    const pts=Object.fromEntries(skeleton.bones.filter(b=>b.name!=='ENDSITE').map(b=>[b.name,b.getWorldPosition(v()).multiplyScalar(scale)]))
    const center=m(pts.lfemur,pts.rfemur)
    const shoulders=m(pts.lhumerus,pts.rhumerus)
    rows.push({...pts,step,center,shoulders})
  }
  for(const [i,p] of rows.entries()){
    const next=rows[Math.min(rows.length-1,i+15)],prev=rows[Math.max(0,i-15)]
    const before=rows[Math.max(0,i-3)],after=rows[Math.min(rows.length-1,i+3)]
    front.subVectors(next.center,prev.center).setY(0)
    p.speed=front.length()*120/(next.step-prev.step)
    front.normalize();side.set(front.z,0,-front.x)
    const ankle=p.ltoes.clone().sub(p.lfoot)
    const sh=p.lhumerus.clone().sub(p.rhumerus)
    const hips=p.lfemur.clone().sub(p.rfemur)
    const shin=p.lfoot.clone().sub(p.ltibia)
    const thigh=p.ltibia.clone().sub(p.lfemur)
    const elbow=p.lradius.clone().sub(p.lhumerus)
    const wrist=p.lwrist.clone().sub(p.lradius)
    const ankleV=flat(after.lfoot).sub(flat(before.lfoot)).length()*120/6
    const toeV=flat(after.ltoes).sub(flat(before.ltoes)).length()*120/6
    const hipV=p.center.clone().sub(p.shoulders)
    p.info={ankle:p.lfoot.clone().sub(p.center).dot(front),y:p.lfoot.y,v:Math.min(ankleV,toeV),toe:Math.asin(ankle.normalize().y)*rad,
       knee:angle(thigh),shin:angle(shin),hipY:p.center.y,hipTwist:Math.atan2(hips.dot(front),hips.dot(side))*rad,sway:hipV.dot(side),body:-angle(hipV),
       shoulders:Math.atan2(sh.dot(front),sh.dot(side))*rad,elbow:angle(elbow),bend:angle(wrist)-angle(elbow)}
  }
  const landed=[]
  for(let i=13;i<rows.length-13;i++){
    if(rows[i].speed<.72)continue
    const info=rows[i].info
    if(info.v<.51&&rows[i-1].info.v>=.51&&rows[i+2].info.v<.51&&i-(landed.at(-1)??0)>48)landed.push(i)
  }
  console.log(file,'left foot contact',landed)
  const cycles=[]
  for(let j=1;j<landed.length;j++){
    const a=landed[j-1],b=landed[j],n=b-a,part=rows.slice(a,b)
    const speeds=part.map(r=>r.speed)
    const avg=speeds.reduce((x,y)=>x+y)/n,straight=flat(part[0].center).distanceTo(flat(rows[b].center))/(avg*n/120)
    const ground=part.filter(p=>p.info.v<.51).length/n
    const l=part.map(p=>p.info.hipY)
    if(file.startsWith("38_03")&&avg<2.2 || file.startsWith("111_24")&&n>120)continue
    if(n>=54&&n<=160&&straight>.955&&Math.max(...speeds)-Math.min(...speeds)<.994){
       cycles.push({a,n,speed:unit(avg),straight:unit(straight),ground:unit(ground),rise:unit(Math.max(...l)-Math.min(...l))})
    }
  }
  console.table(cycles)
  if(!cycles.length)continue
  const mean=[]
  for(let j=0;j<16;j++){
    const t=j/16
    const mix={phase:Math.round(t*100)}
    for(const {a,n} of cycles){
       for(const [k,u] of Object.entries(rows[a+Math.round(n*t)].info))mix[k]=(mix[k]||0)+u/cycles.length
    }
    for(const k in mix)mix[k]=unit(mix[k])
    mean.push(mix)
  }
  console.table(mean)
}
