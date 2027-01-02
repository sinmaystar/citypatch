// One repeatable layer for each local building type. Wrap the 2 × 2 bays
// independently, so the GPU can progressively filter even the thinnest
// mullions down to 1 px without importing colour from a neighbouring wall.
import * as T from 'three'
import {roomLight} from '../../world/room.js'
import {occupation} from '../../render/night.js'
import {units} from './atlas-rooms.js'
import {blockVertex,blockWorld,blockFragment,blockUniforms} from './glass.js'

export const WALL={concrete:0,terra:1,tin:2,straits:3,shutters:4,residence:5,flat:6,corridor:7,terrace:8,
  curtain:9,stone:10,bronze:11,school:12,shed:13,render:14,lobby:15,shop:16,void:17,service:18,
  office:19,garden:20,tiles:21,boards:22,unit:23,entry:24,hardware:25,blockNo:26,officeMark:27}
const side=256,size=2*side
const panes={
  [WALL.residence]:[55,38,188,146],
  [WALL.flat]:[55,33,188,126],
  [WALL.school]:[55,33,188,126],
  [WALL.corridor]:[9,8,153,184],
  [WALL.terrace]:[9,8,238,184],
  [WALL.shed]:[14,62,226,81],
  [WALL.lobby]:[14,39,228,185],
  [WALL.shop]:[14,77,228,110],
  [WALL.unit]:[21,39,218,149]
}
// Match the atlas's top-down pixel bounds to the wall's bottom-up UVs.
export function glazing(k,u,reverse){
  const x=(reverse?1-u:u)*side
  let pane=panes[k]
  if(k===WALL.straits||k===WALL.shutters){
    const bay=Math.floor((x-24)/72)
    if(bay<0||bay>=3)return
    pane=[29+72*bay,k===WALL.shutters?49:70,54,106]
  }else if(k>=WALL.curtain&&k<=WALL.bronze||k===WALL.office||k===WALL.garden){
    const w=side/(k===WALL.stone?2:3),rim=k===WALL.stone?22:4
    pane=[Math.floor(x/w)*w+rim,23,w-rim,178]
  }
  if(!pane)return
  const [a,b,w,h]=pane
  const left=reverse?side-a-w:a
  return [left/side,(left+w)/side,1-(b+h)/side,1-b/side]
}
const labels=[['东兴','TONG HENG'],['小南洋','KOPI • TOAST'],['福记','FOOK KEE'],['拾光','STUDIO'],['南洋茶庄','NANYANG TEA'],['文华','BOOKS'],['天明','HERBS'],['开记','ROAST DUCK'],['黎明','BAKERY'],['栖霞','INN'],['新发','TAILORS'],['好味','NOODLE HOUSE'],['合泰','MEDICAL HALL'],['三和','JEWELLERS'],['锦绣','TEXTILES'],['陶然','KITCHEN']]
const ink=['#622c24','#203f40','#406156','#802e22','#37302a','#693341','#264963','#282a2d']
function gallery(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const g=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  let seed=613761
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function ramp(x,y,w,h,a,b,across=false){
    const t=g.createLinearGradient(x,y,across?x+w:x,across?y:y+h)
    t.addColorStop(0,a);t.addColorStop(1,b);rect(x,y,w,h,t)
  }
  function edge(x,y,w,h,c,l=1){g.strokeStyle=c;g.lineWidth=l;g.strokeRect(x+l/2,y+l/2,w-l,h-l)}
  function ellipse(x,y,w,h,c){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=c;g.fill()}
  function groove(y,h,c='#dedcd3'){
    ramp(0,y,256,h+8,'#160c0288','#160c0200')
    rect(0,y,256,h,c);rect(0,y,256,1,'#fff7')
    rect(0,y+h-2,256,2,'#23170955')
  }
  function glass(x,y,w,h,n=3,l=2,shade=false){
    rect(x-2,y-2,w+4,h+4,'#20232a')
    const step=w/n
    for(let i=0;i<n;i++){
      let u=x+i*step
      const tone=rand()
      ramp(u,y,step+.6,h,shade?'#172129':tone>.4?'#3c515a':'#485457',shade?'#345157':tone>.28?'#17303d':'#293a3f')
      if(tone>.7){
        const j=h*(rand()*.75+.13)
        rect(u,y,step,j,'#d9d8c15c')
        for(let r=0;r<j;r+=3.2)rect(u,y+r,step,1,'#25363759')
      }
      if(tone<.24){
        for(let j=0;j<12;j++){
          let u0=u+(j/12)*step
          ramp(u0,y,step/12+1,h,'#dedbd168','#aeaa9844')
          rect(u0,y,1.2,h,'#23201c2a')
        }
      }
      rect(u,y,l*1.35,h,'#273033')
      rect(u+l*1.35,y,Math.max(1,l*.4),h,'#b3b6b1')
      rect(u+step-l,y,l,h,'#202d30')
      ramp(u,y,step,h*.22,'#12222b8a','#12222b00')
    }
    edge(x,y,w,h,'#c0c3bd',l)
    rect(x,y+h*.22,w,l+1,'#293537')
    rect(x,y+h*.22,w,1,'#bdc9cc')
  }
  function screen(x,y,w,h,c){
    rect(x,y,w,h,c);edge(x,y,w,h,'#0006',1.8)
    for(let i=3;i<h-3;i+=5){
      rect(x+4,y+i,w-8,2,'#06120d7f')
      rect(x+4,y+i+2,w-8,1,'#f3eddb3d')
    }
    rect(x+1,y+h*.52,w-2,5,c);rect(x+1,y+h*.52+5,w-2,2,'#0005')
  }
  function ac(x,y){
    ramp(x-2,y+3,62,48,'#090c10b0','#65757500')
    rect(x,y,57,37,'#c5c6b9');edge(x,y,57,37,'#92958b',1.6)
    ellipse(x+21,y+19,15,15,'#435253')
    for(let i=0;i<13;i++)rect(x+4,y+4+i*2.3,34,.85,'#a9b1ac')
    rect(x+40,y+6,13,4,'#4c7975')
    rect(x+5,y+37,7,4,'#444849')
    rect(x+42,y+37,7,4,'#444849')
  }
  function draw(k,bay){
    const {concrete,terra,tin,straits,shutters,residence,flat,corridor,terrace,curtain,stone,bronze,school,shed,render,lobby,shop,void:deck,service,office,garden,tiles,boards}=WALL
    const plain='#d6d4c8',cream='#eee9d9',glaze='#1e373d'
    rect(0,0,256,256,plain)
    if(k===WALL.officeMark){
      const names=['MBFC   I','MBFC   II','MBFC   III','ONE RAFFLES QUAY','SINGAPORE LAND','OCEAN FINANCIAL','MARINA BAY','CAPITAGREEN']
      for(let i=0;i<4;i++){
        const word=names[4*(bay%2)+i]
        const y=i*64
        ramp(0,y,256,64,'#2e4b59','#192e3a')
        rect(6,y+9,2.4,46,'#a2bbbb')
        g.textAlign='center';g.fillStyle='#e6e9e5'
        g.font=word.length>11?'500 22px Arial, sans-serif':'bold 29px Arial, sans-serif'
        g.fillText(word,131,y+43,222)
      }
    }else if(k>=WALL.unit)units(g,k,bay,WALL,{rect,ramp,edge,ellipse,rand})
    else if(k===terra||k===tin){
      for(let i=0;i<256;i+=16){
        const clay=k===terra
        ramp(i,0,11,256,clay?'#844934':'#788180',clay?'#b86e4f':'#b1b4b0',true)
        ramp(i+11,0,5,256,clay?'#bb7654':'#b1b4b0',clay?'#633f35':'#515856',true)
        for(let j=0;j<256;j+=clay?32:128){
          ramp(i,j,16,12,clay?'#150c07a6':'#150c0733','#150c0700')
          rect(i,j,16,32,'rgba(255,235,213,'+rand()*.12+')')
          if(!clay)rect(i+8,j,2,3,'#424740')
        }
      }
    }else if(k===concrete||k===render||k===tiles){
      rect(0,0,256,256,k===concrete?'#a9aba3':k===tiles?'#776c5d':'#e5e1d8')
      const step=k===concrete?128:k===tiles?32:64
      for(let i=0;i<256;i+=step)for(let j=0;j<256;j+=step){
        rect(i,j,step,step,'rgba(34,22,9,'+rand()*.078+')')
        rect(i,j,step,1.25,'#130f092c');rect(i,j,1.2,step,'#22170328')
        rect(i+1,j+1,step,1,'#fffbf844')
      }
      if(k===concrete)for(let j=0;j<16;j++)ellipse(rand()*256,rand()*256,5+rand()*30,7+rand()*31,'#120a0210')
    }else if(k===shutters||k===straits){
      const modern=k===shutters
      rect(0,0,256,256,plain)
      const timber=modern?'#354437':'#445b59'
      for(let i=0;i<3;i++){
        let x=24+72*i
        if(!modern){
          ellipse(x+32,66,33,33,cream)
          ellipse(x+32,66,26,26,'#425351')
          for(let j=0;j<=6;j++){g.save();g.translate(x+32,66);g.rotate(-Math.PI*j/6);rect(0,-1,27,2.2,cream);g.restore()}
        }
        rect(x-3,modern?39:63,70,150,cream)
        rect(x+2,modern?44:68,60,133,glaze)
        glass(x+5,modern?49:70,54,106,2,1.5)
        if(bay!==i&&rand()>.15)for(let u of [x+2,x+33])screen(u,modern?46:68,29,modern?128:106,timber)
        rect(x-2,174,68,5,cream);rect(x,176,64,4,'#36393470')
        for(let j=0;j<6;j++){
          const a=x+7+j*9.6
          rect(a,180,4,21,modern?'#4c3a30':cream)
          ellipse(a+2,192,3.6,5,modern?'#4c3a30':cream)
        }
        rect(x,216,65,24,cream);rect(x+4,219,57,18,'#918673')
        edge(x+6,221,53,14,'#e1daca',2)
        if(!modern)for(const dx of [17,33,49])ellipse(x+dx,228,4,5,cream)
      }
      for(const i of [0,241]){
        ramp(i,0,15,256,'#b2a798',cream,true)
        rect(i,33,15,3,'#958674')
      }
      groove(0,11,cream);groove(16,4,cream);groove(200,9,cream);groove(246,10,cream)
    }else if(k===flat||k===residence||k===school){
      const low=k===residence
      const schoolroom=k===school
      rect(0,0,256,256,low?plain:cream)
      rect(0,0,36,256,'#b8b4a8')
      rect(34,0,7,256,'#b5b3aa')
      ramp(41,0,9,256,'#2224','#2220',true)
      groove(0,17)
      const y=low?38:33
      glass(...panes[k],schoolroom?6:4,3.3)
      rect(51,y-4,196,6,'#cec9b9')
      for(let x=56;x<245;x+=23.1)rect(x,y+103,1.6,53,'#272a278e')
      groove(low?188:164,7)
      if(!low){rect(42,173,214,79,'#c4c2ba');rect(42,180,214,8,'#a8aeaf')}
      if(!schoolroom&&bay!==2)ac(bay%2?51:168,193)
      rect(8,0,5,256,'#9d9e98')
      rect(8,0,2,256,'#e7e4d4')
    }else if(k===corridor||k===terrace){
      rect(0,0,256,256,'#b2aa97')
      glass(...panes[k],k===corridor?3:4,3.8,true)
      if(k===corridor){rect(173,19,70,181,'#383837');rect(178,25,58,174,'#685445');rect(183,44,47,106,'#554639')}
      ramp(0,0,256,134,'#0d1822b3','#0d182200')
      if(k===corridor&&bay!==1){
        rect(11,110,198,2,'#182928')
        for(let i=0;i<4;i++)rect(12+44*i+rand()*9,111,40,34+rand()*36,['#bfbeae','#a89787','#5c7378','#949d99','#a47667'][(i+bay)%5])
      }
      for(let i=0;i<12;i++)rect(7+i*21,141,3,63,'#303731')
      rect(0,139,256,5,'#394545')
      rect(0,139,256,1.5,'#f9f7e5')
      rect(0,202,256,49,'#e8e3d8')
      rect(0,218,256,7,'#b8b1a7')
      rect(0,0,17,256,'#d2cec4')
      rect(0,0,5,256,'#ede9de')
      groove(249,7,plain);groove(198,6,cream)
    }else if(k===curtain||k===stone||k===bronze||k===office||k===garden){
      const black=k===bronze
      const stripe=k===stone
      const dark=black?'#394852':stripe?'#364750':'#375669'
      const border=stripe?'#cecabb':black?'#3d4a4b':'#819298'
      rect(0,0,256,256,dark)
      const n=stripe?2:3,s=256/n
      for(let i=0;i<n;i++){
        let x=s*i
        ramp(x,23,s,182,'#23394a','#425e6a')
        if(rand()>.68){
          const len=rand()*124
          rect(x,25,s,len,'#9aa69c4d')
          for(let y=25;y<len+20;y+=3.2)rect(x,y,s,1,'#2934383d')
        }
        rect(x,0,s,21,black?'#28353c':stripe?'#a3a49d':'#374d56')
        rect(x,201,s,39,black?'#26313a':stripe?'#9c9c93':'#394b55')
        ramp(x,15,s,24,'#030b124d','#030b1200')
        rect(x,21,s,4,'#29393a')
        rect(x,201,s,2,border)
        rect(x,0,stripe?22:4,256,border)
        rect(x,0,stripe?4:1.45,256,'#c6ced1')
        rect(x+(stripe?22:4),0,2,256,'#121b1a')
        ramp(x+(stripe?24:5),0,stripe?18:4,256,'#152d355d','#152d3500',true)
      }
      if(k===office)groove(224,26,'#acb3b2')
      else if(k===garden)for(let i=0;i<20;i++)rect(i*13,0,3.2,256,'#ab4e3d')
      else groove(238,stripe?18:8,border)
    }else if(k===shed||k===service){
      rect(0,0,256,256,'#adaea8')
      for(let i=0;i<256;i+=8)ramp(i,0,8,256,'#51565555','#edf1e859',true)
      if(k===shed)glass(...panes[k],7,2)
      else {rect(12,42,232,214,'#555753');screen(18,45,220,211,'#888c88');for(let x of [11,238])for(let i=0;i<5;i++)rect(x,210+i*10,8,10,i%2?'#33312c':'#e2aa4a')}
      groove(0,10)
    }else if(k===shop||k===lobby||k===deck){
      const market=k===shop
      rect(0,0,256,256,'#b0a699')
      if(market){
        rect(0,38,256,209,'#493832');rect(0,79,256,148,'#302b29')
        for(let i=0;i<5;i++){
          rect(17+i*52,79,4,140,'#181716')
          rect(54*i+6,80,33,2.6,'#fbc487')
        }
        for(let x of [12,168]){
          rect(x,115,76,113,'#292927')
          for(let j=0;j<4;j++){
            for(let i=0;i<8;i++){
              let y=117+22*j+14
              rect(x+3+8.6*i,y-12*rand(),6.8,12,['#80664b','#d5ae71','#9f6c51','#97865b','#593f36','#756152','#777363'][Math.floor(rand()*7)])
            }
            rect(x,134+22*j,76,4,'#594f40')
          }
        }
        for(let x of [10,89,163,242])rect(x,77,5,161,'#655347')
        rect(0,225,256,23,'#6f5f4c')
        for(let x of [0,165])rect(x,187,91,52,'#6f4a37')
        rect(0,35,256,5,'#fff1c399')
      }else if(k===deck){
        ramp(0,0,256,256,'#21292a','#9b9687')
        rect(51,46,23,188,'#929184');rect(72,46,8,188,'#59574f')
        rect(0,37,256,16,'#5e5c54')
        rect(0,207,256,49,'#7b7c72')
        rect(178,89,70,118,'#373e3d')
        rect(168,61,29,12,'#d0cdc1')
      }else{
        glass(0,39,256,190,4,4,true)
        rect(0,197,256,8,'#758087')
        rect(0,143,256,3,'#b5bcb6')
        rect(0,224,256,26,'#777975')
        for(let x of [117,134])rect(x,128,4,41,'#c3c8be')
      }
      ramp(0,32,256,96,'#0c0d119c','#0c0d1100')
      for(let x of [0,242]){
        ramp(x,0,14,256,plain,'#9b958b',true);rect(x,187,14,70,'#625e56')
      }
      groove(0,24,'#9e9c90');groove(242,14,'#aeaa9f')
    }else if(k===boards){
      for(let i=0;i<4;i++){
        const id=i+bay*4
        const [local,english]=labels[id]
        rect(0,i*64,256,64,ink[(i+bay*3)%8]);edge(3,i*64+3,250,58,'#d1b588',1.2)
        g.fillStyle=id%3?'#eee0c5':'#e6c68a';g.textAlign='center'
        g.font='bold 29px "Songti SC", Georgia, serif';g.fillText(local,128,i*64+33)
        g.font='bold 15px Georgia, serif';g.fillText(english,128,i*64+52)
      }
    }
    if(k!==boards&&k!==WALL.blockNo){
      // Run-off from the parapet and staining around exposed corners.
      for(let i=0;i<15;i++)ramp(rand()*256,0,1+rand()*7,12+rand()*145,'#29231209','#16151000')
      ramp(0,0,256,34,'#19170925','#19170900')
    }
  }
  const count=Object.keys(WALL).length,bytes=new Uint8Array(count*size*size*4)
  for(let k=0;k<count;k++){
    for(let j=0;j<4;j++){
      g.save();g.translate((j%2)*side,(1-(j>>1))*side);g.beginPath();g.rect(0,0,side,side);g.clip();draw(k,j);g.restore()
    }
    const pix=g.getImageData(0,0,size,size).data
    const o=k*size*size*4
    for(let y=0;y<size;y++){
      let i=(size-y-1)*size*4,end=i+size*4,p=o+y*size*4
      for(;i<end;i+=4,p+=4){
        const r=pix[i],b=pix[i+2],noise=(rand()-.5)*(k<=2?18:k===WALL.boards?4:8)
        bytes[p]=Math.min(255,Math.max(0,r+noise))
        bytes[p+1]=Math.min(255,Math.max(0,pix[i+1]+noise))
        bytes[p+2]=Math.min(255,Math.max(0,b+noise))
        bytes[p+3]=k===WALL.boards||k>=WALL.hardware||k<=2?0:Math.min(255,Math.max(0,(b-r-6)*11))
      }
    }
  }
  const t=new T.DataArrayTexture(bytes,size,size,count)
  t.name='Singapore • façades and finishes'
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping
  t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true
  return t
}


let surface
export function districtFinish(sg){
  if(surface)return surface
  surface=new T.MeshPhongMaterial({side:T.DoubleSide,shininess:21,specular:0x111111})
  surface.name='Singapore • sun shades and glazing'
  if(typeof document==='undefined')return surface
  const atlas=gallery()
  surface.customProgramCacheKey=()=> 'singapore.facades.2'
  surface.onBeforeCompile=s=>{
    s.uniforms.bays={value:atlas}
    blockUniforms(s,sg)
    s.vertexShader=blockVertex+'attribute vec4 trade; varying vec2 bay; varying vec4 frontage;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      bay=uv;frontage=trade;
      ${blockWorld}
    `)
    s.fragmentShader=blockFragment+occupation+roomLight+`
      varying vec2 bay; varying vec4 frontage;
      uniform highp sampler2DArray bays;
    `+s.fragmentShader.replace('#include <color_fragment>',`
      vec4 coat=texture(bays,vec3(bay*.5,frontage.w));
      float pane=coat.a;
      vec3 tint=frontage.rgb/255.;
      float nearBay=1.-smoothstep(.24,.82,length(fwidth(bay)));
      float bias=lot(floor(bay)+floor(frontage.rb*.49));
      bool facade=(frontage.w>8.85&&frontage.w<12.)||frontage.w==19.;
      float plateBias=lot(floor(bay*vec2(3.,1.))+.63*frontage.gb);
      float filtered=clamp(1.-smoothstep(.097,.49,length(fwidth(bay))),0.,1.);
      vec3 normalWS=inverseTransformDirection(normalize(vNormal),viewMatrix);
      float fleck=surfaceFleck(worldBlock,normalWS);
      diffuseColor.rgb=coat.rgb*mix(tint,vec3(.89,.945,1.),pane*.66)*(1.+(bias-.5)*.108*nearBay);
      if(frontage.w>8.5 && frontage.w<12.)diffuseColor.rgb*=tint*1.09;
      diffuseColor.rgb*=mix(fleck,1.,pane*.9);
    `).replace('#include <opaque_fragment>',`
      vec3 eye=normalize(vViewPosition);
      vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      float edge=1.-abs(dot(eye,normal));
      float d=length(vViewPosition);
      outgoingLight*=exposureAbove(worldBlock);
      if(pane>.04){
        ray.y+=(bias-.5)*.011*nearBay;
        if(facade){
          vec3 tangent=vec3(-normalWS.z,0.,normalWS.x);
          ray=normalize(ray+filtered*.013*(plateBias-.5)*tangent);
        }
        bool commercial=frontage.w==15.;
        if((facade||commercial)&&d<136.&&abs(normalWS.y)<.34){
          vec3 eyeWS=inverseTransformDirection(eye,viewMatrix);
          vec2 size=vec2(4.551,commercial?4.611:3.112);
          vec2 local=vec2(fract(bay.x),clamp((fract(bay.y)-.205)*1.379,.002,.998));
          vec2 id=floor(bay)+frontage.rb*.361;
          float aa=clamp(d*.00104,.006,.42);
          vec3 interior=bayInterior(local,size,-eyeWS,normalWS,id,1.,commercial?1.:.0,aa);
          float recede=1.-smoothstep(69.,136.,d);
          outgoingLight=mix(outgoingLight,interior,recede*.69*pane);
        }
        vec3 sky=reflectedGlazing(ray,worldBlock,d,bias);
        float fresnel=.344+.34*edge*edge*edge;
        if(facade){
          float cloud=smoothstep(-.21,.29,ray.y);
          fresnel*=.91+.14*cloud+.156*filtered*(plateBias-.5);
          vec3 sun=sgSolar;
          sky+=sgSunTint*sgDirect*.554*pow(max(0.,dot(ray,sun)),144.);
          sky*=.926+.127*plateBias*filtered;
        }
        outgoingLight=mix(outgoingLight,sky*tint,pane*fresnel*(.91+.25*(bias-.5)*nearBay));
      }
      if(sgNight>.002){
        float opt=frontage.w;
        float windows=smoothstep(.171,.82,pane);
        bool street=opt>14.9&&opt<17.1||opt==24.;
        float business=facade?1.:street?.546:.0;
        if(windows>.003){
         vec2 uvRoom=bay;
         vec2 key=floor(frontage.rb)+vec2(.71,1.31)*opt;
         float activeRoom=sgNight*(street?1.161:.982);
         vec3 energy=occupied(uvRoom,key,activeRoom,business,1.02,length(fwidth(uvRoom)));
         float a=smoothstep(1.,6.,worldBlock.y);
         float base=street?.126+.191*(1.-a):.0;
         outgoingLight+=(energy+vec3(1.05,.632,.311)*base*sgNight)*windows;
        }
        if(opt==22.||opt==26.||opt==27.){
         outgoingLight+=sgNight*diffuseColor.rgb*(opt==26.?.246:1.682);
        }else if(street){
         outgoingLight+=sgNight*diffuseColor.rgb*vec3(.318,.177,.066);
        }
      }
      #include <opaque_fragment>
    `)
  }
  return surface
}
