const xi=[
  'M14 33 Q44 35 93 29 L169 18 Q186 16 201 29 Q205 35 193 35 Q87 40 35 53 Q21 53 14 33',
  'M22 81 Q46 83 49 92 L46 171 Q51 191 41 205 Q28 202 28 180 Q28 108 22 81',
  'M32 87 Q74 76 141 69 Q170 64 185 57 Q209 68 206 78 Q200 85 197 99 L185 173 Q182 196 165 202 L157 182 Q173 141 177 82 Q116 84 46 103',
  'M76 42 Q103 48 103 57 L93 94 Q85 133 54 151 L48 148 Q79 107 76 42',
  'M119 33 Q141 37 143 46 L133 103 Q130 119 141 117 L156 107 L159 103 L165 121 Q164 134 138 134 Q109 133 112 109 Q122 61 119 33',
  'M33 171 Q60 173 141 160 Q160 155 175 174 L169 178 Q86 181 43 191 L33 187'
]
const an=[
  'M96 7 Q133 16 136 30 Q135 49 120 48 Q113 45 96 7',
  'M44 45 Q50 57 47 74 Q42 99 24 98 Q11 87 25 72 Q37 61 44 45',
  'M40 61 Q123 48 177 39 Q197 28 214 60 L181 74 L160 88 Q166 74 175 57 Q114 61 49 79',
  'M91 71 Q116 72 119 83 L82 143 Q147 151 172 177 Q193 197 184 210 Q177 215 168 205 Q129 165 61 155 L56 142 Q89 97 91 71',
  'M143 95 Q166 106 160 116 Q134 199 16 209 L11 205 Q115 176 143 95',
  'M9 118 Q64 115 145 103 L187 95 Q206 90 217 109 Q219 114 207 114 L151 116 Q72 124 28 137 Q13 133 9 118'
]

// Stroke outlines are in a 220 unit square. The two older brush
// characters lean slightly left, matching the original sign atlas.
const block={
  xi:[
    'M9 20 L184 20 L197 7 L215 23 L212 30 L11 30',
    'M20 59 L45 69 L171 69 L184 56 L205 73 L197 81 L197 207 L174 212 L174 79 L43 79 L43 207 L20 212',
    'M76 26 L98 26 L98 88 Q99 135 49 162 L45 156 Q79 123 76 87',
    'M123 26 L145 26 L145 126 L156 126 L162 99 L168 99 L169 125 Q183 146 148 147 Q123 147 123 131',
    'M36 185 L184 185 L184 195 L36 195'
  ],
  an:[
    'M85 6 Q138 13 123 34 Q110 48 104 28 L83 11',
    'M26 31 L31 31 L36 41 L178 41 L190 29 L214 49 L202 54 L174 76 L169 73 L178 51 L36 51 Q36 81 17 82 Q-3 75 16 61 Q27 49 26 31',
    'M9 96 L182 96 L195 83 L214 100 L211 106 L11 106',
    'M91 54 L118 64 L109 69 L72 135 L55 152 L44 141 Q65 113 91 54',
    'M135 104 L163 104 Q139 197 9 213 L7 205 Q121 177 135 104',
    'M62 130 Q182 152 201 186 Q211 216 188 206 Q149 167 60 138'
  ],
  bei:[
    'M63 17 L96 21 L87 31 L87 204 L63 212 L63 155 L23 181 L19 192 L4 163 L63 145 L63 83 L9 83 L6 72 L63 72',
    'M119 13 L153 19 L144 28 L144 103 Q177 71 186 44 L214 64 L202 66 Q182 91 144 114 L144 176 Q144 184 152 184 L178 184 Q189 183 194 130 L201 130 L202 174 Q225 201 190 205 L143 205 Q119 205 119 182'
  ],
  zhan:[
    'M32 10 Q83 16 65 41 Q56 53 48 36 L30 16',
    'M6 57 L76 57 L88 45 L103 61 L100 67 L9 67',
    'M16 75 L22 72 Q61 125 43 150 Q30 164 29 140 Q31 106 16 75',
    'M70 71 L97 80 L89 86 Q75 139 58 162 L101 152 L103 161 L22 191 L17 199 L5 174 L48 165 Q61 124 70 71',
    'M138 8 L168 13 L161 21 L161 63 L186 63 L199 48 L216 66 L212 73 L161 73 L161 119 L138 119',
    'M106 109 L131 119 L184 119 L195 107 L215 123 L207 131 L207 207 L184 211 L184 129 L129 129 L129 205 L106 211',
    'M119 186 L196 186 L196 196 L119 196'
  ]
}

export const faces={...block,xiBrush:xi,anBrush:an}

function contour(path,shear){
  const words=path.match(/[MLQ]|-?[0-9.]+/g)
  let i=0
  const point=()=>{
    const u=+words[i++],v=+words[i++]
    return [(u-shear*v-(shear?101:110))/250,(110-v)/252]
  }
  const loop=[]
  while(i<words.length){
    const cmd=words[i++]
    if(cmd!=='Q')loop.push(point())
    else{
      const a=loop.at(-1),b=point(),c=point()
      for(let j=1;j<=5;j++){
        const t=j/5,h=1-t
        loop.push(a.map((v,k)=>v*h*h+2*b[k]*t*h+c[k]*t*t))
      }
    }
  }
  return loop
}

const dies=new Map()

export function roofLetter(m,name,x,z,w,y,h,dir,color){
  m.type(name,x,z,w,y,h,dir,color)
  if(!m.detail)return
  const brush=name.endsWith('Brush')
  const depth=h<3?.102:.264
  const edge=brush?0xbba489:0x80211f
  // Fold the stroke returns back to the metal frame. The two painted
  // faces use the same paths as the sides, including the brush shear.
  m.type(name,x,z-dir*depth,w,y,h,dir,0x625e54)
  if(!dies.has(name))dies.set(name,faces[name].map(path=>contour(path,brush?.073:0)))
  const at=([u,v],d)=>[x+u*w*dir,y+v*h,z-dir*d]
  for(const loop of dies.get(name)){
    let a=loop.at(-1)
    for(const b of loop){
      if(a[0]!==b[0]||a[1]!==b[1])m.face(at(a,0),at(b,0),at(b,depth),at(a,depth),0,edge)
      a=b
    }
  }
}
