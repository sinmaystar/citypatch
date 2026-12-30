// The fittings visible just below the camera at the Bell Tower Hotel
// have four upswept steel arms above a pair of lit pendants.
const {PI,cos,sin}=Math
const coal=0x292a2b,soot=0x222429,brass=0xb88743,red=0xd31e26

function crown(k,p,h,close){
  for(let i=0;i<4;i++){
    const a=i*PI/2,c=cos(a),s=sin(a)
    const tip=(u,v,w)=>p(c*u+s*w,h+v,s*u-c*w)
    const n=close?8:3
    // The upper edge turns up more abruptly than the lower fold.
    function section(t){
      const r=.12+1.368*t,y=-.641+.053*t+.259*t**5
      const width=.176-.055*t
      return [tip(r,y,width),tip(r,y,-width),tip(r,y-.243-.161*t**6,-width),tip(r,y-.243-.161*t**6,width)]
    }
    let prev=section(0)
    for(let j=1;j<=n;j++){
      const next=section(j/n)
      for(let side=0;side<4;side++){
        const end=(side+1)%4
        k.objects.face(side===0?0x393b3d:soot,prev[side],prev[end],next[end],next[side])
      }
      prev=next
    }
    k.objects.face(coal,...prev)
    const panel=(v,w)=>tip(.343,v,w)
    k.bright.face(0xbb813f,panel(-1.256,.25),panel(-1.256,-.25),panel(-.88,-.25),panel(-.88,.25))
    if(close){
      for(const w of [-.276,.276]){
        k.objects.rod(coal,tip(.343,-1.295,w),tip(.343,-.853,w),.041,.048,4)
      }
      k.objects.rod(coal,tip(.342,-1.26,-.28),tip(.342,-1.26,.28),.04,.04,4)
    }
  }
}

function pendant(k,arm,close){
  k.objects.rod(brass,arm(0,.95),arm(0,.46),.025)
  const r=.562
  k.bright.face(red,arm(-r,0),arm(0,r),arm(r,0),arm(0,-r))
  for(const face of [-1,1]){
    const pt=(u,v)=>arm(u,v,.058*face)
    k.bright.face(0xff6245,pt(-.246,0),pt(0,.247),pt(.246,0),pt(0,-.247))
    if(!close)continue
    for(let j=0;j<4;j++){
      const a=PI*j/2
      const q=(u,v)=>pt(u*cos(a)-v*sin(a),u*sin(a)+v*cos(a))
      for(const d of [.16,.315,.47]){
        k.bright.rod(0xff5344,q(d,0),q(0,d),.027,.027,4)
        k.bright.rod(0x991321,q(d+.066,0),q(0,d+.066),.028,.028,4)
      }
      if(face===1){
        const loop=t=>arm(.531*cos(a)+.096*cos(t),.531*sin(a)+.096*sin(t))
        for(let i=0;i<8;i++)k.bright.rod(red,loop(i*PI/4),loop((i+1)*PI/4),.023,.023,4)
      }
    }
  }
  k.bright.rod(0xde2b21,arm(0,-.521),arm(0,-.832),.071,.089)
  k.objects.rod(brass,arm(0,-.72),arm(0,-.815),.112)
  k.bright.rod(red,arm(0,-.816),arm(.021,-2.128),.092,.125,close?10:5)
  if(close)for(let j=0;j<12;j++){
    const a=PI*j/6
    k.bright.rod(0xac1117,arm(.09*sin(a),-.815,.09*cos(a)),
      arm(.021+.126*sin(a),-2.15+.047*cos(3*a),.126*cos(a)),.009,.012,3)
  }
  k.lights.halo(0xff3525,arm(0,0),1.92)
  k.lights.halo(0xeb2821,arm(0,-1.512),1.29)
}

export function knotLamp(k,{p,box,rod},h,close){
  box(coal,0,h*.5-.101,0,.318,h+.202,.318)
  box(soot,0,.267,0,.478,.643,.478)
  box(soot,0,h-.106,0,.348,.217,.348)
  rod(coal,0,h-1.27,h-.87,0,.34,.35,8)
  if(close){
    box(brass,0,.612,0,.428,.047,.428)
    box(soot,0,.997,0,.376,.754,.376)
    box(brass,0,1.372,0,.381,.041,.381)
    box(soot,0,h-1.317,0,.442,.105,.442)
  }
  crown(k,p,h,close)
  box(0x66584c,0,h-1.94,0,.075,.064,2.628)
  for(const s of [-1,1]){
    const arm=(u,v,w=0)=>p(w,h-2.82+v,s*(1.116+u))
    k.objects.rod(0x66584c,p(0,h-2.31),arm(-.334,.875),.028)
    pendant(k,arm,close)
  }
  const glow=p(0,h-1.12)
  k.lights.halo(0xffba6a,glow,1.69)
  return glow
}
