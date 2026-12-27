// Thermoplastic paint shares the asphalt relief, street lighting, ground
// breakup, tree occlusion and exact triangle cuts of its source road.
export const crossingPaint=`
    if(mode==18.){
      float kind=floor(fract(path.w)*10.);
      if(kind==1.){
        float interval=2.*w/max(4.,floor(2.*w/.926+.5));
        white=ribbon(mod(u+w,interval)-interval*.5,interval*.242,eps)*ribbon(s,1.5,dy);
      }else if(kind==2.||kind==3.){
        float ticks=kind==3.?1.:ribbon(mod(u+w-.138,1.)-.5,.261,eps);
        white=ticks*ribbon(abs(s)-1.594,.089,dy);
      }
      if(ends.x>.5)white=max(white,ribbon(s+ends.x,.152,dy)*(1.-smoothstep(ends.y-eps,ends.y+eps,u)));
      white*=smoothstep(.221-eps,.221+eps,edge);
      if(white<.012)discard;
    }else if(mode==19.){
      int code=int(floor(ends.x+.5));
      float straight=float((code&1)!=0);
      float mask=0.;
      // SG RMS4 has a narrow straight stem and a long tapered head.
      if(straight>.5){
        float width=.457*clamp((2.432-s)*.594,0.,1.);
        mask=max(ribbon(u,.093,eps)*ribbon(s+.72,1.703,dy),
                 ribbon(u,width,eps)*ribbon(s-1.59,.842,dy));
      }
      for(int j=0;j<2;j++){
        if((code&(j==0?42:84))==0)continue;
        float d=j==0?-u:u;
        float v=s+.357*straight-.749*(1.-straight);
        float aa=max(eps,dy*.43);
        float endpoint=mix(.879,-.918,straight);
        mask=max(mask,ribbon(u,.09,eps)*ribbon(s+.5*(2.41-endpoint),.5*(2.41+endpoint),dy));
        float branch=ribbon(v-(d-.107)*1.54,.174,dy+eps*.81);
        branch*=ribbon(d-.392,.432,aa);
        float wedge=ribbon(v-.931,.652*clamp((1.197-d)*1.637,0.,1.),dy)*ribbon(d-.885,.316,eps);
        mask=max(mask,max(branch,wedge));
      }
      if((code&128)!=0){
        float d=u-.36;
        mask=max(mask,ribbon(u,.091,eps)*ribbon(s+1.195,1.241,dy));
        mask=max(mask,ribbon(length(vec2(d,s*.52))-.36,.094,max(eps,dy*.52))*smoothstep(-dy,dy,s));
        mask=max(mask,ribbon(u-.72,.091,eps)*ribbon(s+.327,.341,dy));
        mask=max(mask,ribbon(u-.72,.341*clamp((s+1.327)/.87,0.,1.),eps)*ribbon(s+.893,.435,dy));
      }
      white=mask;
      if(white<.012)discard;
    }
`
export function roadPrint(bed,sg,q,active){
 const rect=(a,w,lo,hi,code,before,after,bias)=>{
   const p=(d,s)=>[a.x+a.ux*d+a.uz*s,a.z+a.uz*d-a.ux*s,d,s]
   bed.bias=bias;bed.before=before;bed.after=after
   bed.stamp(sg,a.f,[p(-w,lo),p(w,lo),p(w,hi),p(-w,hi)],w,code)
 }
 if(!active||!q.handPaint){
   const kind=active&&!q.paint?0:q.mark
   const end=active?q.stopLine:0
   const cap=active?q.partition:0
   if(kind!==4||active)rect(q,q.width,active?-end-.214:-1.79,active&&!q.paint?-end+.214:1.79,18.035+kind*.1,end,cap,.0193)
 }
 if(active&&q.arrows)for(const a of q.arrows)rect(a,1.242,-2.52,2.52,19.23,a.code,0,.0167)
}

