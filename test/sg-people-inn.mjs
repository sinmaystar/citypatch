// Replay the desk and kitchen interactions in the physical coordinates
// of the counter. This checks skin vertices, not the IK wrist targets.
import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {pose,swatches} from '../cities/singapore/people/people-pose.js'
import {walkMesh} from '../src/models/people/model.js'
import {lobbyVisitors,innKeys} from '../cities/singapore/people/people-inn.js'
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function citizen(style,r){
 const h=.946+r()*.085-(style===1||style===3?.036:0)
 return {style,height:h,width:h*(.91+r()*.161),phase:r(),rhythm:r()*Math.PI*2,pace:r(),speed:0,panic:0,
    attention:0,check:0,glance:0,palette:swatches(style,r),slopeX:0,slopeZ:0,chat:0}
}
const airport={actors:[]}
lobbyVisitors(airport,citizen,rng,(style,seed)=>citizen(style,rng(seed)))
const row=new Float32Array(260),m=new Matrix4(),hand=new Matrix4()
const q=new Vector3(),prev=new Vector3(),centre=new Vector3()
const strict=process.argv.includes('--strict')
for(const actor of airport.actors){
 if(!actor.kitchen&&actor.role!=='desk')continue
 const kitchen=actor.kitchen
 const attr=walkMesh(actor.style,false,kitchen?'kitchen':'desk').attributes
 const {position:p,jointID:j,swatch:s,comb}=attr
 for(const i of [0,1]){
   const idx=[]
   for(let k=0;k<p.count;k++)if(s.getX(k)===1&&j.getX(k)===12+i)idx.push(k)
   const depth=.5*(actor.width+actor.height),width=actor.width,height=actor.height
   const key=innKeys.keyboard-innKeys.feet
   if(idx.length<100){if(strict)assert.fail('No fingers '+actor.style+' #'+i);continue}
   let low=2,high=0,dist=0,stretch=0,spread=0,pressed=0,point=[0,0,0],first=0
   let atMouse=0,serving=0,plate=0,side=0
   for(let frame=0;frame<1080;frame++){
      actor.attention=frame>880?.96:0
      pose(row,0,actor,frame/60)
      hand.fromArray(row,(12+i)*16)
      const coord=(M,out)=>out.set(0,-.229,0).applyMatrix4(M)
      const wrist=coord(hand,centre)
      stretch=Math.max(stretch,wrist.distanceTo(coord(m.fromArray(row,(10+i)*16),q)))
      if(frame&&frame!==881)dist=Math.max(dist,wrist.distanceTo(prev))
      prev.copy(wrist)
      let y=9,x=0,z=0
      for(const index of idx){
         q.fromBufferAttribute(p,index)
         if(!kitchen&&comb.getX(index)>=4&&comb.getX(index)<7.5){
           const pulse=.5+.5*Math.sin(actor.palette[27]+comb.getX(index)*1.794+(i+12)*2.63)
           q.x+=(i?1:-1)*.00591*comb.getY(index)*pulse*pulse
         }
         q.applyMatrix4(hand)
         if(q.y*height<y){x=q.x*width;y=q.y*height;z=q.z*depth}
      }
      if(y<low){point=[x,y,z];first=frame}
      low=Math.min(low,y);high=Math.max(high,y)
      if(Math.abs(x)<.23&&Math.abs(z-key)<.0855&&y<=innKeys.level+.007)pressed++
      if(Math.abs(x-.316)<.056&&Math.abs(z-key)<.0855&&y<innKeys.level+.036)atMouse++
      spread=Math.max(spread,Math.abs(z-key))
      if(kitchen){
         if(!i&&Math.abs(Math.hypot(x,z+.47)-.156)<.035&&Math.abs(y-1.154)<.012)plate++
         const top=1.154+(actor.style===7?.064:.048)
         if(i&&Math.hypot(x-.318,z+.47)<.096&&y<top+.024)side++
         if(i&&Math.hypot(x,z+.47)<.093&&y<top+.024)serving++
      }
   }
   const short=o=>JSON.stringify(o,(_,v)=>typeof v==='number'?Math.round(10000*v)/10000:v)
   console.log(actor.style,i,short({low,high,point,first,dist,stretch,spread,pressed,atMouse,plate,side,serving}))
   if(strict){
      assert.ok(stretch<.0002&&dist<.014,'wrist follows the elbow, with no cuts')
      if(kitchen){
         assert.ok(i?side>12&&serving>14:plate>450)
         assert.ok(low>(i?1.146:1.143))
      }else{
         assert.ok(pressed>96&&low>=innKeys.level-.001&&low<innKeys.level+.006)
         if(i)assert.ok(atMouse>20)
      }
   }
 }
}
