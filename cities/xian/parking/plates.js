// Fictional registrations. Shaanxi A and U serve the Xi’an area.
// Small new-energy vehicles carry a six-character serial on a gradient.
const region=/* on sign */'陕'
const series=['A·D79653','A·D95Q72','A·D64920','A·D76V42','A·D28137',
  'A·CZ307','A·7W93T','A·V62X5','U·K28P1','A·59S3V','U·Q28N6']

export const registrations={
  number:(spec,serial)=>spec.ev?serial%5:5+serial%6,
  print(c,i,y){
    const electric=i<5
    let tint='#144eac'
    if(electric){
      tint=c.createLinearGradient(0,y,0,y+64)
      tint.addColorStop(0,'#eef3ec')
      tint.addColorStop(1,'#48c877')
    }
    c.fillStyle=tint
    c.fillRect(0,y,384,64)
    const ink=electric?'#112820':'#f6f5ed'
    c.fillStyle=c.strokeStyle=ink
    c.lineWidth=1.8
    c.strokeRect(4,y+3,376,58)
    c.font='bold 53px "Noto Sans CJK SC",sans-serif'
    const code=region+series[i]
    const pitch=348/code.length
    for(let j=0;j<code.length;j++)c.fillText(code[j],18+pitch*(j+.5),y+32,pitch)
  }
}
