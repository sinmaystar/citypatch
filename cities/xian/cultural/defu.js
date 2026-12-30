import words from './words.json' with {type:'json'}

const {hypot,atan2}=Math
// The straight stretch of OSM way 59868433 runs south from the north bend.
// Across is positive east. The driving surface stays clear between both kerbs.
const slope=-3.87/84.18
const angle=atan2(1,slope)
const centre=z=>-336.75+(z-543.15)*slope
const kerb=3.254,walk=.187

function sidewalk(q,side,from,to,w){
  const z=(from+to)*.5,x=centre(z)+side*(kerb+w)
  const lane=q.paving(x,z,(to-from)*.5*hypot(slope,1),w,angle,'cafe',walk)
  lane.inward=side
}

function blades(q,shops){
  for(const s of shops){
    s.defu=true
    if(!['bar','cafe','tea','records'].includes(s.stock))continue
    const id=words.cafes[s.name][3]
    const wide=id==='5528000328'
    const tall=id==='5527986533'
    if(s.shut||!wide&&!tall&&!id&&s.seed%3===0)continue
    const w=wide?1.113:tall?.359:.373
    const d=.248+w
    const y=wide?3.251:tall?2.416:2.571+.157*(s.seed%4)
    const h=wide?1.851:tall?2.137:1.634
    const x=(s.w-.624)*(wide||tall||s.seed%2?1:-1)
    const kind=wide?'gable':tall?'sail':s.stock
    s.blade={x,d,w,y,h,kind}
    q.solid(s,x,s.d+d,.117,w,y+h,y)
  }
}

export function defu(q,east,west){
  const z=(543.15+627.33)*.5
  const surface=q.paving(centre(z),z,hypot(3.87,84.18)*.5,kerb,angle,'alley',.116)
  surface.drains=[553.9,573.37,589.36,606.33,617.07].map(u=>(u-z)*hypot(1,slope))
  sidewalk(q,-1,547.71,621.92,1.292)
  sidewalk(q,1,544.95,601.61,1.024)
  blades(q,east)
  blades(q,west)
  for(const [a,lengths] of [[-1,[558,575.315,583.91,597.88,610.43]],[1,[553.04,566.39,574.667,588.18,599.15]]]){
    for(const v of lengths){
      const x=centre(v)+a*(kerb+.437)
      q.tree(x,v,9.44,'ginkgo',walk)
      q.site('pit',x,v,.375,.386,angle,.109)
      const s=q.site('stringLights',x,v,.262,.262,angle,walk)
      s.cool=a>0
      q.solid(s,0,0,.234,.237,2.142)
    }
  }
  function fixture(kind,side,d,v,w,depth,h){
    const s=q.site(kind,centre(v)+side*(kerb+d),v,w,depth,angle,walk)
    q.solid(s,0,0,w,depth,h)
    s.side=side
    return s
  }
  for(const [side,v] of [[1,554.82],[1,568.413],[-1,554.43],[-1,601.127]]){
    fixture('parasol',side,.723,v,.307,.311,2.383)
  }
  for(const [side,v] of [[1,572.024],[-1,592.279],[-1,611.833]]){
    fixture('railPlanter',side,.471,v,.83,.248,.773)
  }
  for(const [side,v] of [[-1,583.014],[1,560.06],[-1,599.643]]){
    fixture('pail',side,.37,v,.263,.247,.564)
  }
  for(const [side,v] of [[1,548.38],[1,573.571],[1,582.46],[-1,586.27],[-1,577.014],[-1,589.241],[-1,613.414]]){
    fixture('kerbPost',side,.162,v,.09,.09,.576)
  }
  for(const [side,v] of [[1,567.223],[-1,570.371],[-1,599.028]]){
    fixture('sconce',side,.273,v,.103,.103,5.073)
  }
  q.path([centre(600)+2.312,600],[centre(550)+2.312,550],'market',11.87,12,24)
  q.path([centre(555)-2.387,555],[centre(607)-2.387,607],'market',12.38,18,23.5)
}
