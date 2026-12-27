// Groups at the Event Plaza. Each starts at a measured distance behind
// the curved handrail. Keep the stairs and the centre camera lane clear.
import {MathUtils} from 'three'
import {fp,height,X,Z} from '../places/bay/spectra-plan.js'
const {abs,sin,cos,max,atan2,hypot}=Math
const {clamp,damp,smoothstep:S}=MathUtils
const angle=(a,b)=>atan2(sin(b-a),cos(b-a))
const clothes=[0xd5c9ad,0x838b86,0xa66350,0x50757f,0x463e42,0x99958f,0xc47c54,0xc1b2b3,
  0x868759,0x738194,0x5b5a5d,0x905856,0x417575,0x3a5063,0xdec9c3,0xc0c6c3,0x525865]
const legs=[0x585454,0x404859,0x384343,0x968575,0x403339,0x3b4242,0x616463,0x6d5d54]
// U, setback, how early they arrive and the outfit for each person.
// Setbacks vary to leave room for people in front and gaps between groups.
const groups=[
 [-41.44,.931,.41,20,19],[-38.73,2.81,.24,0],[-35.25,1.392,.93,19,20],
 [-30.95,1.128,.76,21,16,20],[-28.39,3.048,.36,18],[-25.372,1.024,.34,0,19],
 [-16.254,.958,.56,21,20],[-13.316,2.772,.42,16,21],[-11.236,1.016,.85,18],
 [-7.815,.817,.46,20,21],[-5.571,2.623,.592,19,0],[5.343,.851,.861,21,20],
 [7.927,2.763,.154,16],[10.282,1.153,.624,21,19],[13.014,2.417,.58,20,0],
 [16.828,.937,.942,16,21,18],[19.57,1.639,.236,20],
 [28.802,.991,.157,21,16],[32.97,2.111,.675,19,20],[34.869,.882,.761,0],
 [38.272,.963,.46,16,21],[40.181,2.859,.21,18,0],[43.109,1.072,.85,20]
]

export function plazaWatch(sg,actor,preview){
 const audience=[]
 const seen=[]
 function init(deck){
   for(const [i,[mid,d,early,...people]] of groups.entries()){
      for(const [j,style] of people.entries()){
         const side=j-(people.length-1)*.5
         const u=mid+side*(.942+.066*sin(.441*i))
         const setback=d+.136*sin(i*14.341+j*1.576)
         const v=deck.water(u)+setback
         const {x,z}=fp(u,v),aim=atan2(X-x,z-Z)
         const camera=style===18||style===19
         const w=actor(x,z,aim,style,camera?'camera':'show',{
           y:height,day:early,evening:true,waterfront:true,
           top:clothes[(i*7+4*j)%clothes.length],pants:legs[(i*3+j)%legs.length],
           bias:Math.sign(side)||1,group:i,side,raised:0,cue:0,clap:0,follow:0,
           companion:people.length>1,applause:0,point:0,turnTo:0,setback,u,v
         })
         w.age=.119+.761*w.variation
         audience.push(w)
      }
   }
 }
 function update(dt,visible,{player,frame,t,light,deck}){
   seen.length=0
   if(abs(player.x+2647)>129||abs(player.z+1024)>131||abs(player.y-height)>23)return
   if(!audience.length)init(deck)
   const {active,elapsed,strength:stage,arrival,duration,motion}=frame
   const hour=sg.weather?.hour??12
   const night=sg.weather?.night||0
   const quiet=max(1-S(hour,6.228,8.342),S(hour,22.293,23.649))
   const quick=active?1:arrival
   const clock=motion??t,tone=light?.keyF?.value
   preview[0]=stage*(tone?.r||0);preview[1]=stage*(tone?.g||0);preview[2]=stage*(tone?.b||0);preview[3]=clock%1782
   const turn=sin(clock*.36+.141*sin(clock*.84))
   const lift=light?.actF?.value??.341
   const end=S(elapsed,duration-11,duration-6)*(1-S(elapsed,duration-2,duration))
   for(const w of audience){
      if(abs(player.x-w.x)>74||abs(player.z-w.z)>74)continue
      const variation=w.variation,phase=w.anchor
      const camera=w.activity==='camera'
      // A pair arrives together. Each person reacts at a slightly
      // different time to the same water cue or to a friend's remark.
      const full=quick*(active?1:.676)
      const cutoff=.733+.094*night+.253*quiet-.901*full
      w.occupancy=S(w.day-cutoff,-.043,.042)
      w.visible=w.occupancy>.001
      if(!w.visible)continue
      const x=player.x-w.x,z=player.z-w.z,dist=hypot(x,z)
      const heading=atan2(x,-z)
      const counter=abs(player.y-height)<1.24
      const near=counter&&dist<.796
      const avoid=x*cos(w.heading)+z*sin(w.heading)>0?-1:1
      // A person on the outside of a pair gives way outwards. A lone
      // guest can step either way, without being driven into the rail.
      w.avoid=damp(w.avoid,near?(Math.sign(w.side)||avoid)*.418:0,6.682,dt)
      const gap=near&&w.side===0&&w.companion?.484:0
      w.back=damp(w.back||0,gap,6.526,dt)
      w.x=w.homeX+cos(w.heading)*w.avoid-sin(w.heading)*w.back
      w.z=w.homeZ+sin(w.heading)*w.avoid+cos(w.heading)*w.back
      const speak=sin(t*.738+w.group*6.044)+.276*sin(t*1.582+w.group)
      const talk=(w.companion?1:0)*S(speak,.299,.814)*(1-stage*.891)
      const pulse=S(sin(phase+clock*.966),.64,.97)
      const cheer=lift>.83?S(lift,.83,.962)*pulse:0
      const catchment=camera?0:variation<.18?.299:1
      w.cue=damp(w.cue,stage,3.536+1.561*variation,dt)
      w.applause=damp(w.applause,catchment*max(end,cheer)*w.cue,5.556,dt)
      w.clap=.5-.5*cos(phase+t*(21.761+4.874*variation))
      w.elevation=.078+.045*variation+w.cue*(.172*lift+.031*sin(phase+clock*1.042))
      w.follow=.08*sin(t*.374+phase)+w.cue*(.192*turn+.061*sin(phase+t*.526))
      w.turnTo=damp(w.turnTo,talk,3.239+variation,dt)
      w.chat=talk>.37&&sin(t*2.184+phase)>.13?1:0
      w.smile=.092+.181*talk+.345*w.applause+w.cue*(.043+.176*lift)
      w.point=damp(w.point,w.companion&&!camera&&w.applause<.11?
         S(sin(.356*t+phase),.897,.979)*S(lift,.462,.78)*w.cue:0,4.742,dt)
      const spin=w.heading-w.follow*.413-.861*w.bias*w.turnTo
      w.yaw+=clamp(angle(w.yaw,spin),-1.914*dt,1.914*dt)
      const look=angle(w.yaw,heading)
      w.attention=damp(w.attention,counter&&abs(look)<1.083&&dist<1.752?1-.74*stage:0,5.34,dt)
      w.glance=clamp(-look,-.79,.79)
      if(camera){
         const take=sin(.481*t+phase)+.273*sin(1.23*t+phase)
         const up=S(take,-.17-.926*w.cue,.618-.976*w.cue)
         w.raised=damp(w.raised,up*(1-.771*w.turnTo),4.916+variation,dt)
      }
      visible.push(w);seen.push(w)
   }
 }
 return {update,audience,seen}
}

