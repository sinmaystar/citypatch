const steel=0xb3bbbe,ivory=0xe5e5df,seal=0x202930,blue=0x2c6478
const stripe=0x579aab,amber=0xf0b24e,stone=0x808888
const signs=[-1,1]

export function body({box,bar}){
  box(-.105,.66,0,6.956,.531,2.075,0x424c51,.112)
  box(-.078,.954,0,7.032,.13,2.072,stone,.047)
  box(-.088,3.188,0,6.96,.136,2.079,ivory,.062)
  for(const s of signs){
    const z=s*1.013
    for(const [start,end] of [[-3.619,-1.356],[.196,3.106]]){
      const w=end-start,x=(start+end)*.5
      box(x,.971,z,w,1.175,.112,ivory,.036)
      box(x,1.588,z,w,.117,.111,blue,.014)
      box(x,1.712,z,w,.149,.105,seal,.018)
      box(x,2.987,z,w,.133,.118,seal,.013)
      box(x,2.351,z,w,1.184,.016,0x3e7085,0,'window')
      for(const k of [start+.04,x,end-.04]){
        box(k,2.345,z,.079,1.189,.092,seal,.019)
        box(k,2.339,z-s*.057,.041,1.241,.057,steel,.014,'metal')
      }
      box(x,1.776,z-s*.056,w,.036,.102,steel,.01,'metal')
      box(x,1.853,z-s*.065,w,.144,.029,0xc7d1cf,.005)
      box(x,1.924,z-s*.084,w,.015,.009,blue)
      box(x,1.154,z-s*.108,w,.23,.041,0xa4acac,.009)
    }
    box(-.175,3.073,s*.955,6.964,.138,.197,ivory,.048)
    box(-.116,3.037,s*.62,6.19,.135,.317,0xc4ccc8,.028)
    box(-.113,2.962,s*.629,6.151,.025,.176,0xf6f8fd,.009,'lamp')
    box(-.113,2.948,s*.518,6.152,.012,.028,steel)
    for(let j=0;j<6;j++)box(-.147,3.107,s*(.159+.041*j),6.16,.029,.017,0x495353)
    for(let j=0;j<8;j++){
      const x=-3.034+j*.843
      box(x,3.111,0,.018,.041,.858,0x787e7e)
      box(x,2.949,s*.62,.012,.015,.204,0x8f9898)
    }
    bar([-3.326,2.901,s*.476],[3.022,2.901,s*.476],.019,steel)
    for(const x of [-3.224,-1.454,.313,2.691]){
      bar([x,2.891,s*.476],[x,3.123,s*.429],.016,steel)
      box(x,2.898,s*.476,.086,.051,.053,blue,.017)
    }
    for(const x of [-2.766,-2.224,-1.682,.638,1.211,1.784,2.357]){
      box(x,2.836,s*.476,.034,.138,.017,seal,.005)
      box(x,2.791,s*.476,.057,.053,.039,amber,.013)
      bar([x,2.773,s*.476],[x-.068,2.685,s*.476],.011,0xdb9128,'paint')
      bar([x,2.773,s*.476],[x+.068,2.685,s*.476],.011,0xdb9128,'paint')
      box(x,2.682,s*.476,.163,.029,.029,amber,.012)
    }
  }
}

export function seats({box,tube}){
  for(const side of signs)for(const [mid,n] of [[-2.467,4],[1.637,5]]){
    const width=n*.462,z=side*.773
    box(mid,1.238,z,width,.396,.363,0x98a3a5,.043)
    box(mid,1.096,z-side*.159,width-.08,.098,.048,seal,.008)
    box(mid,1.414,z,width+.06,.06,.502,steel,.021,'metal')
    for(let j=0;j<n;j++){
      const x=mid+(j-(n-1)/2)*.462
      const priority=side<0&&n===4&&j>=2
      const colour=priority?0xc88145:(j%2?0x3b798e:0x508b9b)
      box(x,1.461,z-side*.057,.448,.084,.428,colour,.034,'paint',0,side*.031)
      box(x,1.691,z+side*.109,.451,.488,.084,colour,.039,'paint',0,side*.139)
      for(const u of [-.184,.184])box(x+u,1.699,z+side*.064,.027,.362,.031,colour,.013,'paint',0,side*.139)
      box(x,1.928,z+side*.139,.414,.036,.086,0xc4d1d0,.015)
    }
    for(const s of signs){
      const x=mid+s*(width*.5+.034)
      tube(steel,.018,[[x,1.32,side*.61],[x,1.515,side*.54],[x,1.823,side*.513],
        [x,2.186,side*.511],[x,2.703,side*.511],[x,2.901,side*.474]])
      tube(steel,.014,[[x,1.72,side*.94],[x,1.706,side*.647],[x,1.683,side*.542],[x,1.508,side*.542]])
      box(x,2.036,side*.511,.044,.069,.047,blue,.014)
    }
  }
}

export function doorway({box},s){
  const z=s*1.024
  box(-.58,1.006,z,1.579,.037,.228,0x7b8587)
  box(-.58,1.028,s*.946,1.545,.009,.055,amber)
  box(-.58,1.027,s*.862,1.516,.007,.033,0x494745)
  for(const k of signs){
    const x=-.58+.795*k
    box(x,2.008,z,.091,1.994,.084,seal,.009)
    box(x,2.016,z-s*.087,.116,1.965,.141,0xcad0cd,.026)
    box(x,2.659,z-s*.164,.081,.224,.015,0xb84b2f)
    box(x,2.098,z-s*.166,.094,.015,.019,amber)
  }
  box(-.58,3.006,z-s*.058,1.796,.179,.181,ivory,.019)
  box(-.58,2.911,z-s*.1,.143,.028,.059,0xfec169,.011,'lamp')
}

export function leaf({box},side,k){
  const z=.953*side,x=-.58+k*.38
  box(x,1.421,z,.755,.79,.054,ivory,.021)
  box(x,1.584,z+side*.028,.755,.117,.013,blue)
  box(x,1.739,z,.724,.115,.069,0xa7b2b0,.017)
  box(x,2.931,z,.757,.137,.058,ivory,.015)
  for(const pos of signs){
    box(x+pos*.327,2.317,z,.104,1.152,.058,ivory,.009)
    box(x+pos*.276,2.326,z,.026,1.096,.061,seal,.009)
    box(x,2.33+pos*.539,z,.599,.036,.065,seal,.008)
  }
  box(x,2.327,z,.551,1.04,.022,0x648391,0,'window')
  box(x,2.048,z-side*.016,.553,.024,.013,stripe)
  box(x,2.029,z-side*.016,.553,.008,.013,0xe3d8b9)
  box(x-k*.37,1.961,z,.021,1.882,.061,seal)
  box(x,1.11,z-side*.025,.716,.09,.023,steel,0,'metal')
}
