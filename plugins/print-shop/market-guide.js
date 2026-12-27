// The order slip, type on the postcards and cartons all use the same
// three families of colours, with words as well as colour cues.
const count=b=>(b&1)+((b>>1)&1)+((b>>2)&1)
const {min,max,round,PI}=Math
export function legend(v,t){
 const {id,stage:s}=v,b=v.buttons
 b.KeyE=t(id==='seat'?'leaveSeat':'leave')
 b.Space=b.KeyF=null
 b.KeyR=id!=='seat'&&s!=='pick'?t('reset'):null
 if(s==='done'){b.Space=t(v.savePending?'saveRetry':v.score>=82?'next':'retry');return}
 if(s==='pick'){
    b.KeyF=t(id==='press'?'design':'swapOrder')
    b.Space=t(id==='press'?'align':id==='gift'?'acceptOrder':'brew')
 }else if(id==='gift'){
    if(s==='choose'){b.KeyF=t('chooseTea');b.Space=t('pack')}
    if(s==='trim'){b.KeyF=t('ribbon');b.Space=t('tie')}
 }else if(id==='press'){
    if(s==='slide')b.Space=t('setX')
    if(s==='roll')b.Space=t('print')
 }else if(id==='bar'){
    if(s==='brew'||s==='mix')b.Space=t('shutValve')
    if(s==='second')b.Space=t(v.index===2?'water':'milk')
 }else if(s==='linger'){
    b.Space=t('sip');b.KeyF=t(v.album?count(v.album)>1?'nextPrint':'viewPrint':'view')
 }
}
export function narrative(v,touch,t){
 const {id,index,stage:s,tea,order,score}=v
 const title=t((id==='press'||id==='seat'?'print':id)+'.'+index)
 const wish=t('want',{first:t('leaf.'+order[0]),second:t('leaf.'+order[1]),ribbon:t('ribbon.'+order[2])})
 if(s==='done'){
    const ok=score>=82
    const detail=id==='press'?t('printDone'):id==='gift'?t(ok?'giftDone':'giftMismatch',{order:wish}):
      t(ok?'brewPerfect':'brewDone',{brew:round(v.ratio*500),volume:round(v.volume*500)})
    return [t('score',{name:title,score}),v.savePending?t('saveFailed'):detail,
      v.savePending?'':v.prize?t('prize',{count:v.prize}):t(ok?'done':'tryAgain')]
 }
 if(s==='pick')return [id==='gift'?t('giftName',{name:title}):title,
   id==='gift'?wish:t('intro.'+id),v.best?t('best',{score:v.best}):t(id==='press'?'newDesign':'newOrder')]
 if(id==='bar'){
    const second=['second','mix','serve'].includes(s)
    const target=round((second?.914:v.recipe)*500)
    const action=t(second?(index===2?'barWater':'barMilk'):'brew')
    const sub=t(s==='settle'?'settle':s==='serve'?'serve':
       s==='second'?(index===2?'waterGoal':'milkGoal'):'valveGoal',{target})
    return [t('barStage',{name:title,action}),sub,t('volume',{volume:round(v.volume*500)})]
 }
 if(id==='gift'){
    const label=['trim','wrap'].includes(s)?t('tieRibbon',{ribbon:t('ribbon.'+v.band)}):
      t(tea[0]<0?'firstTin':'secondTin',{leaf:t('leaf.'+v.choice)})
    return [s==='pack'?t('packTin'):s==='wrap'?t('wrapGift'):label,t('order',{order:wish}),'']
 }
 if(id==='press'){
    const detail=s==='stamp'?t('liftPress'):t('alignmentCue',{button:touch?v.buttons.Space:t('space')})
    const steps=s==='roll'||s==='slide'?t('progress',{current:s==='roll'?2:1,total:2}):''
    return [t(s==='stamp'?'stamp':s==='roll'?'alignY':'alignX',{name:title}),detail,steps]
 }
 if(s==='sip')return [t('house'),t('sipSlowly'),'']
 return v.album?[t('collection',{name:title}),t('seePrint',{control:v.buttons.KeyF}),t('progress',{current:count(v.album),total:3})]:
   [t('teaSeat'),t(touch?'teaSeatTouch':'teaSeatKeyboard'),'']
}
export function workshopHUD(c,w,h,v,touch,t){
 const {id,index,stage:s}=v
 const [title,msg,side]=narrative(v,touch,t)
 const narrow=w<760,portrait=w<h,x=narrow?24:41,y=portrait?53:narrow?20:29
 const cream='#fff8e8',gold='#f3cf89',jade='#abebcb',wine='#aa422b',shade='#122d28'
 const serif='Georgia,"Songti SC","Noto Serif CJK SC",serif',sans='"Avenir Next","PingFang SC","Microsoft YaHei",sans-serif'
 const put=(str,a,b,r=16,col=cream,font=sans,wt=500,align='left',limit=w-x*2)=>{
    c.textAlign=align;c.textBaseline='middle'
    c.fillStyle=col;c.font=wt+' '+r+'px '+font
    c.fillText(str,a,b,limit)
 }
 const line=(a,b,u,d,col,t=1)=>{
    c.lineWidth=t;c.strokeStyle=col
    c.beginPath();c.moveTo(a,b);c.lineTo(u,d);c.stroke()
 }
 const box=(a,b,u,d,col,r=0)=>{
    c.beginPath();c.roundRect(a,b,u,d,r);c.fillStyle=col;c.fill()
 }
 const spot=(a,b,r,col)=>{
    c.beginPath();c.arc(a,b,r,0,PI*2);c.fillStyle=col;c.fill()
 }
 c.save()
 const fade=c.createLinearGradient(0,0,0,y+154)
 fade.addColorStop(0,'rgba(10,23,22,.93)');fade.addColorStop(.55,'rgba(10,23,22,.674)');fade.addColorStop(1,'rgba(10,23,22,0)')
 c.fillStyle=fade;c.fillRect(0,0,w,y+154)
 box(x,y,40,40,wine,3)
 line(x+4,y+4,x+36,y+4,gold,1)
 line(x+4,y+36,x+36,y+36,gold,1)
 put(t('station.'+id),x+20,y+21,16,cream,serif,700,'center',34)
 put(t('house'),x+53,y+5,11,gold,sans,600)
 put(title,x+52,y+31,narrow?24:27,cream,serif,600,'left',w-x*2-(side?143:52))
 put(msg,x,y+67,narrow?17:16,'#fff2d5',sans,500)
 if(side)put(side,w-x,y+34,narrow?17:19,v.prize?jade:gold,sans,600,'right',84)
 if(id!=='seat')for(let i=0;i<3;i++){
    const u=w-x-6-(2-i)*21
    const done=v.book[id][i]>=82
    spot(u,y+6,5.83,done?jade:'#fff9e89a')
    if(!done)spot(u,y+6,4.45,'#1a2d27')
    if(index===i)line(u-6,y+15,u+6,y+15,gold,1.74)
 }
 const mix=id==='bar'&&s!=='done'&&s!=='serve'
 const print=id==='press'&&(s==='slide'||s==='roll')
 if(mix||print){
    const length=min(w-x*2-4,portrait?492:399)
    const left=portrait?(w-length)/2:x
    const b=portrait?y+111:h-(touch?114:96)
    const u=mix?(['second','mix'].includes(s)?.914:v.recipe):.5
    const half=mix?.038:.109
    const k=left+u*length
    const t=left+(mix?v.volume:v.meter*.5+.5)*length
    box(left-11,b-17,length+22,34,'rgba(7,23,20,.77)',5)
    box(left,b-2,length,4,'#bec9b488')
    if(mix){
       box(left,b-3,v.volume*length,6,'#f9e2b5')
       box(left,b-3,v.water*length,6,'#d77e36')
    }
    box(k-half*length,b-8,half*2*length,16,'#ffd37495',2)
    line(k,b-11,k,b+11,gold,1.36)
    spot(t,b,6.4,'#192d24')
    spot(t,b,5.17,cream)
 }
 if(!touch){
    const items=[['F',v.buttons.KeyF],['Space',v.buttons.Space],['R',v.buttons.KeyR],['E',v.buttons.KeyE]].filter(q=>q[1])
    c.font='600 15px '+sans
    const widths=items.map(([key,label])=>c.measureText((key==='Space'?t('space'):key)+label).width+48)
    const width=widths.reduce((a,b)=>a+b,0)-9
    const a=(w-width)*.5,b=h-40
    box(a-12,b-22,width+24,44,'rgba(8,27,24,.847)',22)
    let cursor=a
    for(const [i,[key,label]] of items.entries()){
       const q=key==='Space'?59:27
       box(cursor,b-13,q,26,key==='Space'?gold:'#d0ddcf',5)
       put(key==='Space'?t('space'):key,cursor+q/2,b+1,14,shade,sans,700,'center',q-4)
       put(label,cursor+q+8,b+1,15)
       cursor+=widths[i]
    }
 }else if(s==='pick'&&portrait){
    const top=y+(mix?139:92)
    const width=min(w-2*x,312)
    box(x,top,width,32,'rgba(8,27,24,.8)',16)
    put(t('touchGuide',{change:v.buttons.KeyF,start:v.buttons.Space}),x+width*.5,top+16,15,cream,sans,600,'center',width-22)
 }
 c.restore()
}
