import {t as msg} from './messages.js'
const clamp=x=>Math.max(0,Math.min(x,1))
const smooth=x=>x*x*(3-2*x)
export function draw(c,w,h,trip,time){
  const t=time-trip.start,alpha=smooth(clamp(Math.min(t/.32,(2.04-t)/.36)))
  const x=w/2,y=h/2
  c.save();c.globalAlpha=alpha
  const grad=c.createLinearGradient(x-201,0,x+198,0)
  for(const [s,color] of [[0,'#0e1618'],[.37,'#182126'],[.498,'#202728'],[.501,'#0c1617'],[.731,'#1b262a'],[1,'#0f191c']])grad.addColorStop(s,color)
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  const {from,to}=trip,up=to.y>from.y,progress=smooth(clamp((t-.24)/1.24))
  const a=Math.round(from.level+(to.level-from.level)*progress)
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='#cdbb8b';c.font='500 11px "Avenir Next",sans-serif'
  c.fillText(trip.venue,x,y-63)
  c.fillStyle='#fdf4d8';c.font='300 52px "Avenir Next",sans-serif'
  c.fillText(msg.number(a),x,y-2)
  c.strokeStyle='#dbbd7f';c.lineWidth=1.75
  const v=(up?-1:1)*(4+3*Math.sin(t*10))
  c.beginPath();c.moveTo(x+44,y-v);c.lineTo(x+50,y+v);c.lineTo(x+56,y-v);c.stroke()
  c.fillStyle='#b5bcb2';c.font='500 14px "PingFang SC",sans-serif'
  c.fillText(msg('hud.destination',{bank:to.short,name:to.name}),x,y+57,w-32);c.restore()
}
