// A continuous blue landscape wraps three times around the bowl.
export function landscape(c,rng){
  c.fillStyle='#f7f4ee'
  c.fillRect(0,0,256,256)
  const ink=alpha=>'rgba(26,55,136,'+alpha+')'
  function draw(path,alpha,weight){
    const shape=new Path2D(path)
    if(weight){
      c.strokeStyle=ink(alpha)
      c.lineWidth=weight
      c.stroke(shape)
    }else{
      c.fillStyle=ink(alpha)
      c.fill(shape)
    }
  }
  function haze(path){
    draw(path,.18)
    for(let i=0;i<7;i++){
      c.save()
      c.translate(rng()*6-3,rng()*6-3)
      draw(path,.069,2)
      c.restore()
    }
  }
  c.lineCap='round'
  for(const [a,w] of [[4,8],[27,2],[234,2],[249,5]])draw('M0 '+a+' h256',.74,w)
  for(let i=0;i<16;i++){
    c.save()
    c.translate(i*16,0)
    draw('M0 6 Q8 10 8 22 Q8 10 16 6 M1 8 Q1 17 8 22 Q15 17 15 8',.93,1.6)
    draw('M0 244 Q8 232 16 244',.83,1.7)
    c.restore()
  }
  haze('M0 86 Q10 74 21 82 L44 47 L72 74 L98 64 L123 97 L155 93 L187 41 L200 68 L212 59 L232 84 L256 86 V101 Q137 118 0 101 Z')
  haze('M0 119 Q13 100 42 97 L71 81 L94 111 L134 122 L168 89 L198 114 L223 112 L248 93 L256 119 Z')
  for(let i=0;i<148;i++){
    const x=6+rng()*243
    const y=92-.75*Math.max(0,38-Math.abs(x-48),49-Math.abs(x-187))+16*rng()
    draw('M'+x+' '+y+'l-7 11',.21+rng()*.41,1.3+rng()*1.28)
  }
  for(let i=0;i<74;i++){
    const x=rng()*236,y=111+rng()*116
    draw('M'+x+' '+y+' h'+(3+rng()*16),.17+rng()*.19,.61+rng()*1.46)
  }
  haze('M18 207 L45 182 L52 142 L81 125 L114 126 L135 173 L162 189 L213 204 L146 211 Z')
  draw('M27 202 L53 184 L63 149 L85 136 L77 152 L104 144 L98 167 L119 182 L142 186 L148 205 Z',.38)
  draw('M115 141 Q175 120 201 156 L196 163 Q177 141 120 154 Z',.67)
  for(let i=0;i<4;i++)draw('M'+(129+i*19)+' 145 v23',.72,2.41)
  draw('M77 123 V96 H117 V123 Z',.26)
  draw('M58 99 Q76 104 91 81 Q108 91 127 88 L115 99 L79 105 Z',.87)
  for(let i=0;i<6;i++)draw('M'+(81+i*7)+' 100 v22',.68,2.71)
  function willow(x,y,s){
    c.save()
    c.translate(x,y)
    c.scale(s,s)
    draw('M-3 0 C20 -37 -22 -61 14 -88 C-9 -58 26 -31 4 0 Z',.9)
    draw('M5 -39 Q-13 -68 -24 -60 M3 -49 Q7 -62 28 -63',.94,2.17)
    for(const [u,v] of [[-23,-60],[14,-85],[26,-64],[1,-72]]){
      for(let i=0;i<26;i++){
        c.beginPath()
        const w=1+rng()*3
        c.ellipse(u+(rng()-.5)*31,v+(rng()-.5)*17,w,w*1.71,.79,0,Math.PI*2)
        c.fillStyle=ink(.32+rng()*.58)
        c.fill()
      }
    }
    c.restore()
  }
  function tower(x,y,k){
    c.save()
    c.translate(x,y)
    c.scale(k,k)
    draw('M-1 0L0 -75L4 0Z',.88)
    for(let j=0;j<4;j++){
      c.translate(0,-15)
      draw('M-11 14L-10 0L11 0L14 14Z',.46)
      draw('M-21 -1Q-10 2 0 -9Q10 -1 21 -4L14 2L-15 4Z',.92)
      draw('M-4 13L-2 7L3 6L4 13Z',.89)
      c.scale(.8,1)
    }
    c.restore()
  }
  tower(151,122,.73)
  willow(55,166,.97)
  willow(29,133,.6)
  willow(189,165,.66)
  willow(219,157,.74)
  draw('M162 164 Q182 154 203 159 L220 151 L241 167 Z',.8)
  draw('M39 179L74 157L82 168L111 142L134 187L106 185L66 206Z',.37)
  draw('M124 118L133 112L136 117L151 105L172 116L169 121L147 126Z',.64)
  for(let i=0;i<72;i++){
    const x=38+rng()*105,y=162+rng()*39
    draw('M'+x+' '+y+' l-4 6',.31+rng()*.27,1+rng()*1.81)
  }
}
