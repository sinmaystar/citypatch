export const cladding=`
        }else if(id==29.||id==30.){
          bool cloud=id==29.;
          float groove=joint(panel.y*1.27,.036);
          float seam=max(joint(panel.x*.417,.009),groove);
          tint*=.978+.057*hashStone(floor(panel*vec2(.417,1.27)))-.44*seam+.032*grain.b;
          if(cloud){
            float slot=1.-smoothstep(.064,.087,abs(fract(panel.y/5.38)-.407));
            tint=mix(tint,vec3(.137,.201,.238),slot*.91);
            vec3 silver=mix(vec3(.24,.6,1.),vec3(1.,.56,.26),smoothstep(.1,.9,cos(site.z*.021+sgTime*.046)));
            lamp=mix(silver,vec3(1.,.87,.56),slot);
            light*=.36+1.4*slot+.78*groove;
          }else{
            float warmer=.5+.5*sin(site.z*.0419+.018*sgTime+.067*site.y);
            lamp=mix(vec3(.424,.518,1.),vec3(1.,.551,.246),warmer);
            light*=.57+.43*smoothstep(8.,18.,panel.y);
          }
        }else if(id==31.){
          float cell=hashStone(floor(panel));
          float uprights=joint(panel.x,.024);
          float rails=joint(panel.y,.013);
          float apron=1.-smoothstep(.021,.078,abs(fract(panel.y+.5)-.5));
          float mullion=max(uprights,rails);
          float shade=.63+.34*cell-.41*apron;
          tint=mix(tint*shade,vec3(.356,.381,.384),mullion);
          float office=hashStone(floor(panel*vec2(.19,1.)));
          float room=smoothstep(.22,.32,office);
          light*=.18+1.58*room*(1.-.87*apron)*(1.-.98*mullion);
          lamp=mix(vec3(.87,.95,1.),vec3(1.,.67,.35),step(.41,office));
`
