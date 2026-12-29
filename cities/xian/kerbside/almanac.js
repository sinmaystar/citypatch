import text from './inscriptions.json' with {type:'json'}

function bell(c){
  const mid=239
  c.fillStyle='#223641'
  c.fillRect(0,245,412,75)
  c.fillRect(mid-57,202,114,45)
  for(let k=0;k<3;k++){
    const half=62-6*k,feet=201-23*k,ridge=feet-(k===2?36:17)
    c.fillRect(mid-half*.63,feet-5,half*1.26,22)
    c.beginPath()
    c.moveTo(mid,feet+9)
    for(const side of [-1,1]){
      c.lineTo(mid+side*half,feet)
      c.lineTo(mid+side*half*1.05,feet-7)
      c.quadraticCurveTo(mid+side*half*.68,feet+4,mid,ridge)
    }
    c.fill()
    for(let j=-2;j<=2;j++){
      c.fillStyle='#e8b173';c.fillRect(mid+j*half*.228-3,feet+9,6,6)
    }
    c.fillStyle='#223641'
  }
  c.fillRect(mid-1,103,2,23)
}

function pagoda(c){
  const x=268
  c.fillStyle='#65443e'
  c.fillRect(x-1,67,2,34)
  c.fillRect(x-4,75,8,7)
  for(let i=0;i<7;i++){
    const w=17+i*3,y=89+i*19
    c.fillRect(x-w,y,w*2,22)
    c.fillRect(x-w-5,y,2*w+10,4)
    c.fillStyle='#eec893'
    c.fillRect(x-3,y+7,6,9)
    c.fillStyle='#65443e'
  }
  c.fillRect(x-45,222,90,18)
  c.fillRect(0,238,412,34)
}

function crossing(c){
  c.fillStyle='#263f4c'
  c.fillRect(0,239,412,21)
  for(let i=0;i<=11;i++)c.fillRect(38*i,232,4,9)
  c.fillRect(0,232,412,2)
  for(let i=0;i<6;i++){
    const x=i*79-29
    c.beginPath()
    c.moveTo(x,245);c.lineTo(x,278);c.lineTo(x+9,278)
    c.bezierCurveTo(x+9,241,x+69,241,x+69,278)
    c.lineTo(x+79,278);c.lineTo(x+79,245);c.fill()
  }
}

function skyline(c,phase){
  c.fillStyle='#49767d'
  for(let i=0;i<16;i++){
    const h=22+34*(1+Math.cos(i*8+phase))
    c.fillRect(i*27,246-h,24,h)
  }
  for(const [x,y] of [[157,90],[233,55]]){
    c.fillStyle='#14536b'
    c.fillRect(x,y,51,257-y)
    c.fillStyle='#274553'
    c.beginPath()
    c.moveTo(x+51,y);c.lineTo(x+74,y+17)
    c.lineTo(x+74,261);c.lineTo(x+51,261);c.fill()
    c.fillStyle='#91b8ab'
    for(let k=1;k<8;k++)c.fillRect(x+6.4*k,y+7,1,244-y)
    c.fillStyle='#ffdb8d'
    for(let k=0;k<8;k++)c.fillRect(x+1,y+7+21*k,48,1)
  }
  c.fillStyle='#142f43'
  c.fillRect(0,240,412,80)
  for(const [y,w,color] of [[227,23,'#c0774b'],[227,14,'#203951'],[234,3,'#e8c79e']]){
    c.strokeStyle=color
    c.lineWidth=w
    c.beginPath()
    c.moveTo(-22,y+38)
    c.bezierCurveTo(138,y-90,263,y+121,450,y-46)
    c.stroke()
  }
}

export function poster(c,p){
  const hill=p.z>9320,west=p.west&&p.z>620&&!hill
  const river=p.x>6190&&!hill,lake=p.z>3200&&!west&&!hill&&!river
  const name=hill?text.wild:west?text.technology:river?text.sky:lake?text.lake:text.city
  c.save()
  c.translate(420,0)
  c.beginPath();c.rect(0,0,412,320);c.clip()
  const base=hill?'#dee4db':west?'#cfe2d5':river?'#e5dfb7':lake?'#ebcdc4':'#ebd5b2'
  c.fillStyle=base;c.fillRect(0,0,412,320)
  c.fillStyle=river?'#d0783a':west?'#d79864':'#c15034'
  c.beginPath();c.arc(west||lake?188:286,76,west?58:35,0,2*Math.PI);c.fill()
  const phase=p.index%14
  for(let i=0;i<3;i++){
    c.fillStyle=(lake?['#c69586','#98665b','#734f4c']:['#99adad','#62858d','#305561'])[i]
    c.beginPath()
    c.moveTo(0,320)
    for(let x=0;x<=412;x+=4){
      const y=(hill?102:west||lake?172:140)+i*37+(hill?1.31:river?.43:.72)*(17*Math.sin(x*.043+i+phase)
        +10*Math.sin(x*.085-3*i)+19*Math.sin(x*.017+phase)+3*Math.cos(x*.25+phase*2))
      c.lineTo(x,y)
    }
    c.lineTo(412,320);c.fill()
  }
  if(west)skyline(c,phase)
  else if(lake)pagoda(c)
  else if(river)crossing(c)
  else if(!hill)bell(c)
  if(lake||river){
    for(let y=268;y<320;y+=4){
      const start=228+43*Math.cos(y*14)
      c.fillStyle=lake?'#dfaea3':'#b2bfab'
      c.fillRect(start,y,47+27*Math.sin(y),1)
      c.fillRect(40+33*Math.sin(y),y,49+22*Math.cos(y),1)
    }
  }
  c.fillStyle='#283238'
  c.font='600 32px serif'
  for(let i=0;i<name.length;i++)c.fillText(name[i],54,37+i*35,33)
  c.fillStyle='#b52923'
  c.fillRect(46,48+name.length*35,16,15)
  c.restore()
}
