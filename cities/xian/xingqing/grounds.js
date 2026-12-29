import {P} from './finish.js'

const {ceil,PI,min,max,sin,cos}=Math

export function court(batch,s){
  const g=batch.facade(s),{x,z,w,d,y,height,finish}=s
  const nx=ceil(w/7),nz=ceil(d/7)
  const point=(i,j)=>{
    const a=w*(i/nx-.5),b=d*(j/nz-.5)
    return [a,height(x+a,z+b)-y,b]
  }
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1)
    g.quad(P[finish],d,c,b,a)
    const skirt=(a,b)=>g.quad(P.plinth,b,a,[a[0],a[1]-4.2,a[2]],[b[0],b[1]-4.2,b[2]])
    if(!i)skirt(a,d)
    if(!j)skirt(b,a)
    if(i===nx-1)skirt(c,b)
    if(j===nz-1)skirt(d,c)
  }
}

export function porch(batch,s){
  batch.facade(s).box(0,-3,0,s.w,3,s.d,P.granite)
}

export function terrace(batch,s){
  batch.facade(s).box(0,-4,0,s.w,4,s.d,P.flags)
}

function handrail(g,x,y,z,u,v){
  g.rod([x,y+.91,z],[x,u+.91,v],.041,P.silver,5)
  g.rod([x,y+.49,z],[x,u+.49,v],.022,P.steel,4)
  const n=ceil((v-z)/1.5)
  for(let i=0;i<=n;i++){
    const t=i/n,h=y+t*(u-y),a=z+t*(v-z)
    g.rod([x,h-.17,a],[x,h+.91,a],.039,P.steel,5,.035,false)
  }
}

export function step(batch,s){
  const {w,d,count,rise,style}=s,g=batch.facade(s),cascade=style==='cascade'
  const r=w*.5
  const steps=g.level<0?1:count
  const run=d/steps,h=count*rise/steps
  for(let i=0;i<steps;i++){
    const v=(i-steps*.5)*run,y=-h*i
    g.floor(-r,v,r,v+run,y,cascade?P.brick:P.granite)
    g.wall(-r,y-h,r,y,v+run,cascade?P.brick:P.plinth)
    if(g.level>0)g.wall(-r,y-.045,r,y,v+run+.006,cascade?P.rose:P.limestone)
    if(g.level>0)g.floor(-r,v+run-.048,r,v+run,y+.004,P.ivory)
    if(cascade){
      const m=2.04
      g.floor(-m,v,m,v+run,y+.08,P.basalt)
      g.wall(-m,y+.08-h,m,y+.08,v+run+.011,i%3?P.iron:P.basalt)
      if(i%3===0)g.wall(-m,y+.052,m,y+.08,v+run+.018,P.steel)
    }
  }
  for(const sign of [-1,1]){
    const x=r*sign
    g.quad(P.plinth,[x,0,-d/2],[x,-h*steps,d/2],[x,-h*steps-1,d/2],[x,-h*steps-1,-d/2])
    if(cascade)for(const {w,v,d,top} of s.cheeks){
      const u=x-sign*w*.5
      g.box(u,-7,v,w,top+6.87,d,P.ivory)
      g.box(u,top-.13,v,w+.053,.13,d+.068,P.limestone)
      if(g.level>0)g.box(u,top-.219,v,w+.025,.056,d+.028,P.frame)
    }
    if(g.level===2){
      handrail(g,cascade?sign*9.29:x*.981,.04,-d/2,-rise*count+.07,d/2)
      if(cascade){
        handrail(g,sign*2.21,.04,-d/2,-rise*count+.07,d/2)
        handrail(g,sign*6.61,.04,-d/2,-rise*count+.07,d/2)
      }
    }
  }
}

export function deck(batch,s){
  const g=batch.facade(s),{w,d,z}=s
  g.box(0,-.89,0,w,.89,d,P.granite)
  if(z>=1600)return
  for(const sign of [-1,1]){
    const x=sign*(w/2-.17)
    g.box(x,0,0,.34,1,d,P.limestone)
    g.box(x,.96,0,.41,.11,d,P.ivory)
    for(const u of [-1,1]){
      const v=z<1570?(u<0?-12.27:5.57):u*14.16
      g.box(sign*8.31,-7.38,v,1.51,6.53,1.51,P.plaster)
      g.box(sign*8.31,-1.27,v,2.23,.41,2.23,P.plinth)
    }
    if(g.level>0){
      g.box(sign*3.5,-.956,0,.22,.077,d-.26,P.fluorescent)
      for(let i=0;i<4;i++){
        const v=(i/4-.375)*d
        g.box(x,1.07,v,.26,.67,.26,P.amber)
        g.box(x,1.74,v,.36,.057,.36,P.bronze)
      }
    }
  }
}

export function hedge(batch,s){
  const g=batch.facade(s),{w,d,h}=s
  const long=w>d
  const b=long?batch.facade(s,1):g
  const depth=max(w,d),width=min(w,d)
  g.box(0,-.65,0,w,.9,d,P.granite)
  g.box(0,.21,0,w+.075,.073,d+.075,P.ivory)
  g.box(0,.28,0,w-.24,.017,d-.24,P.lawn)
  const n=g.level<2?1:ceil(depth/3.24)
  for(let j=0;j<n;j++){
    const t=(j/n-.5)*depth+.16,u=(j/n+1/n-.5)*depth-.16,v=(u+t)/2
    const hi=h+.094*sin(s.z+j*4)
    b.box(0,.29,v,width-.35,hi-.29,u-t+.21,P.leaf)
    b.box(0,hi-.25,v,width-.52,.32,u-t+.08,P.hedge)
    if(g.level===2){
      for(let k=0;k<10;k++){
        const a=(k/10-.45)*(width-.48),w=.31+.045*sin(k)
        b.quad(k%2?P.leaf:P.hedge,[a,.4,t],[a,.4,u],[a+w,hi+.21,u],[a-w,hi+.13,t])
      }
    }
  }
}

export function lamp(batch,s){
  const g=batch.facade(s)
  if(g.level<2){
    g.box(0,-.22,0,.096,4.38,.096,P.iron)
    g.box(0,3.87,0,1.64,.17,.34,P.fluorescent)
    return
  }
  g.rod([0,-.22,0],[0,3.88,0],.071,P.iron,7,.049)
  g.rod([0,-.18,0],[0,.63,0],.125,P.iron,7,.088)
  for(const sign of [-1,1]){
    g.rod([0,3.67,0],[.49*sign,4.16,0],.037,P.iron,5)
    g.rod([.49*sign,4.16,0],[sign*.91,4.16,0],.031,P.iron,5)
    g.rod([.82*sign,3.88,0],[.82*sign,4.15,0],.243,P.iron,8,.067)
    g.rod([.82*sign,3.797,0],[.82*sign,3.875,0],.116,P.fluorescent,8,.225)
  }
}

const colours=[P.black,P.yellow,P.poster,P.iron,P.teal,P.black,P.clay]

export function bikes(batch,s){
  const {x,z,n}=s
  for(let i=0;i<n;i++){
    const u=(i-(n-1)*.5)*.76,v=sin(i*31.4+x)*.17
    const a=x+cos(s.angle)*u-sin(s.angle)*v,b=z+sin(s.angle)*u+cos(s.angle)*v
    const g=batch.facade({x:a,y:batch.data.surface(a,b),z:b,angle:s.angle+PI/2+sin(i*31.7+z)*.18})
    const colour=colours[(i+Math.round(x))%colours.length]
    for(const m of [-.518,.518]){
      const rim=(i,r)=>[m+cos(i*PI/6)*r,.337+sin(i*PI/6)*r,0]
      for(let j=0;j<12;j++){
        g.quad(P.black,rim(j,.339),rim(j+1,.339),rim(j+1,.286),rim(j,.286))
        if(j%2===0)g.quad(P.steel,rim(j,.29),rim(j+.13,.29),rim(j+6,.29),rim(j+6.13,.29))
      }
    }
    g.beam(-.518,.33,-.121,.816,0,.035,.036,colour)
    g.beam(-.518,.33,.009,.297,0,.032,.036,colour)
    g.beam(.492,.33,.317,.978,0,.044,.047,P.steel)
    g.beam(.362,.692,.009,.297,0,.051,.048,colour)
    g.beam(.317,.738,-.119,.731,0,.041,.043,colour)
    g.beam(.009,.297,-.119,.842,0,.044,.034,colour)
    g.box(-.145,.824,0,.241,.065,.146,P.black)
    g.box(.294,.952,0,.051,.042,.573,P.iron)
    if(i%3){
      g.box(.516,.706,0,.266,.037,.303,P.iron)
      g.box(.638,.741,0,.023,.151,.303,P.iron)
      for(const side of [-1,1])g.box(.506,.878,.136*side,.28,.038,.029,P.black)
    }
    g.box(.02,.262,0,.106,.085,.33,P.iron)
  }
}
