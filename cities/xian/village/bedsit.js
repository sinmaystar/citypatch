import {p} from './palette.js'
import {contact} from './contact.js'
import {back,shaft} from './dwelling.js'
import {rack,solar,compressor} from './domestic.js'

function bed(g,{u,v,w,d,y}){
  g.box(u,y,v,w-.082,.368,d-.057,p.walnut)
  g.box(u,y+.368,v,w,.119,d,p.sheet)
  g.box(u,y+.326,v-d*.5,.01+w,.527,.058,p.wood)
  g.box(u,y+.483,v-.705,.776,.148,.414,p.linen)
  g.box(u,y+.486,v+.341,w+.043,.109,1.436,p.quilt)
  g.box(u,y+.555,v-.295,w+.056,.091,.259,p.sheet)
  for(let i=0;i<10;i++){
    const x=u-w*.5+i*w*.1
    const bottom=j=>[x+w*.1*j,y+.226+.041*Math.sin((i+j)*2.367),v+d*.5+.036+.022*Math.cos((i+j)*2.15)]
    g.quad(p.quilt,bottom(0),bottom(1),[x+w*.1,y+.568,v+1.058],[x,y+.568,v+1.058])
  }
}

function desk(g,{u,v,w,d,y,h}){
  g.box(u,y+h-.062,v,w,.062,d,p.wood)
  for(const i of [-1,1])g.box(u+i*(w/2-.05),y,v,.054,h-.061,d-.06,p.walnut)
  const base=y+h
  g.box(u,base,v,.416,.027,.286,p.lead)
  g.box(u,base+.027,v,.38,.005,.191,p.black)
  g.box(u,base+.025,v+.117,.418,.283,.024,p.black)
  g.box(u,base+.042,v+.102,.391,.24,.008,p.screen)
  for(let i=0;i<6;i++){
    g.box(u+.071,base+.227-.025*i,v+.095,.175+.054*Math.cos(i),.009,.004,p.paper)
  }
  for(let i=0;i<5;i++){
    g.box(u-.466,base+i*.029,v,.208+.042*Math.sin(i),.029,.282,i%2?p.paper:p.jade)
  }
  g.rod([u+.541,base,v],[u+.541,base+.14,v],.053,p.tile,8,.062)
  g.rod([u+.541,base+.141,v],[u+.541,base+.142,v],.051,p.walnut,8)
  g.box(u-.459,base,v+.221,.197,.024,.112,p.chrome)
  g.rod([u-.46,base+.016,v+.221],[u-.492,base+.397,v-.027],.018,p.frame,5)
  g.rod([u-.492,base+.397,v-.027],[u-.46,base+.29,v-.046],.063,p.jade,8,.121)
  g.rod([u-.46,base+.291,v-.046],[u-.46,base+.287,v-.046],.095,p.strip,8)
}

function hob(g,{u,v,w,d,h,y}){
  g.box(u,y,v,w,h,d,p.tea)
  g.box(u,y+h,v,w+.028,.044,d,p.plaster)
  const base=y+h+.044
  g.box(u,base,v-.31,.563,.089,.658,p.black)
  g.rod([u,base+.089,v-.31],[u,base+.263,v-.31],.155,p.chrome,9,.228)
  g.rod([u,base+.262,v-.31],[u,base+.298,v-.31],.241,p.frame,9,.111)
  g.box(u,base+.297,v-.31,.128,.031,.057,p.black)
  g.rod([u,base,v+.486],[u,base+.218,v+.486],.17,p.white,9,.212)
  g.rod([u,base+.209,v+.486],[u,base+.264,v+.486],.214,p.red,9,.147)
  g.box(u-.144,y+1.834,v-.314,.582,.122,.745,p.lead)
  g.box(u-.178,y+1.948,v-.314,.214,.946,.298,p.frame)
  g.box(u-.244,y+1.663,v+.481,.39,.534,.731,p.jade)
}

function furnish(g,item){
  const {u,v,w,d,y,h,kind}=item
  if(kind!=='line'&&kind!=='solar')contact(g,p.floor,u,v,w,d,y,.13)
  if(kind==='bed')bed(g,item)
  else if(kind==='desk')desk(g,item)
  else if(kind==='hob')hob(g,item)
  else if(kind==='line')rack(g,u,y,v,w-.247,5)
  else if(kind==='solar')solar(g,u,y,v)
  else if(kind==='wardrobe'){
    g.box(u,y,v,w,h,d,p.wood)
    for(const side of [-1,1]){
      g.box(u-w/2,y+.11,v+side*d*.247,.037,h-.21,d*.481,p.apron)
      g.box(u-w/2-.046,y+.771,v+side*.084,.059,.33,.024,p.lead)
    }
    g.box(u,y+h,v,.632,.377,1.004,p.walnut)
    g.box(u,y+h+.271,v,.641,.113,1.022,p.wood)
  }else if(kind==='wash'){
    g.box(u,y,v,w,h-.124,d,p.tile)
    for(const side of [-1,1]){
      g.box(u+side*(w*.5-.056),y+h-.128,v,.114,.169,d,p.stone)
      g.box(u,y+h-.128,v+side*(d*.5-.057),w-.224,.169,.114,p.stone)
    }
    g.box(u,y+h-.119,v,w-.214,.016,d-.214,p.lead)
    g.rod([u,y+h-.104,v],[u,y+h-.099,v],.042,p.chrome,8)
    g.box(u,y+h,v-.233,.037,.269,.048,p.chrome)
    g.box(u,y+h+.232,v-.138,.037,.037,.195,p.chrome)
  }else{
    g.box(u,y+h-.091,v,w,.091,d,p.teal)
    for(const i of [-1,1])g.box(u+i*w*.339,y,v,.069,h-.09,d-.103,p.walnut)
  }
}

function window(g,floor){
  const y=floor+.938
  for(const x of [.318,1.633,2.917])g.box(x,y,-.087,.053,1.516,.148,p.frame)
  for(const v of [y,y+1.111,y+1.459])g.box(1.624,v,-.087,2.697,.056,.148,p.frame)
  g.box(1.624,y-.067,-.059,2.84,.087,.424,p.tile)
  for(let i=0;i<12;i++)g.box(.427+.216*i,y+.036,.075,.018,1.439,.018,p.lead)
  for(const v of [y+.271,y+.876])g.box(1.623,v,.075,2.674,.019,.024,p.lead)
  for(const base of [y-.009,y+1.46])g.box(1.625,base,.048,2.728,.054,.189,p.lead)
  g.box(1.623,y+1.625,-.304,3.154,.047,.074,p.wood)
  for(const side of [-1,1]){
    g.box(1.623+side*1.492,y+1.616,-.172,.043,.046,.347,p.steel)
    for(let i=0;i<10;i++){
      const x=1.623+side*(.981+.066*i)
      const end=x+side*.066
      const v=-.288-.076*(i%2),z=-.364+.076*(i%2)
      g.quad(p.linen,[x,y-.27,v],[end,y-.27,z],[end,y+1.634,-.306],[x,y+1.634,-.306])
    }
  }
  compressor(g,1.788,floor+.256,0)
}

function picture(g,x,y,z){
  g.box(x-.026,y,z,.063,.872,1.374,p.walnut)
  g.box(x-.062,y+.041,z,.014,.794,1.291,p.paper)
  const a=z-.588,b=z+.588,h=y+.121
  const ridge=(u,v,r,t)=>[x-.071-.002*t,h+v,a+u*r]
  for(let i=0;i<3;i++){
    const r=(b-a)/13
    const ink=[p.frame,p.teal,p.ink][i]
    const peak=j=>.514-.177*i+.061*Math.sin(j*1.314+i*3)+.035*Math.cos(j*2.735)
    for(let j=0;j<13;j++){
      const point=(u,v)=>ridge(u,v,r,i)
      g.quad(ink,point(j,0),point(j+1,0),point(j+1,peak(j+1)),point(j,peak(j)))
    }
  }
  g.box(x-.076,h+.036,z+.467,.009,.066,.061,p.red)
}

export function bedsit(g,r){
  const a=r.w/2,y=r.levels[1],h=r.levels[2]-.144
  g.floor(shaft,back,a,0,y,p.floor)
  g.floor(shaft,back,a,0,h,p.plaster)
  g.box(1.586,h-.121,-3.658,.086,.124,1.26,p.frame)
  g.box(1.586,h-.149,-3.658,.052,.029,1.164,p.strip)
  g.wall(.191,y+.111,3.011,h-.124,back+.21,p.tile)
  g.box(a-.352,y+2.287,-2.518,.298,.344,.984,p.white)
  g.box(a-.509,y+2.304,-2.518,.031,.071,.82,p.lead)
  g.box(a-.233,y+2.443,-1.007,.053,.062,2.011,p.plaster)
  g.box(a-.234,y+.037,-3.493,.067,.132,6.569,p.apron)
  g.box(shaft+.133,y+.037,-4.193,.072,.132,4.921,p.apron)
  g.box(.378,y+.007,-1.056,.742,.011,1.29,p.carpet)
  picture(g,a-.214,y+1.125,-4.116)
  window(g,y)
  for(const item of r.items)furnish(g,item)
}
