const doors=({pulse,click})=>{
  click(.218,.68)
  pulse('sine',108,37,.239,.26,.11)
  pulse('noise',1750,226,.211,.425,.11)
  click(.17,.6,.13)
}
const deckRamp=({pulse,click})=>{
  pulse('triangle',280,95,.18,.134)
  pulse('noise',2800,524,.43,.36,.094)
  click(.21,.78,.126)
}
const selection=({pulse})=>pulse('sine',500,830,.14,.12)

// Common physical sounds belong here. Activity-specific envelopes live in their packages.
export const foley={
  panel({pulse,click}){
    pulse('triangle',485,146,.145,.19)
    pulse('noise',4100,248,.134,.38)
    click(.085,1.46,.036)
  },
  puncture({pulse}){
    pulse('sine',205,57,.122,.41)
    pulse('noise',7600,610,.59,.39,.036)
  },
  strain({pulse}){
    pulse('noise',1380,460,.42,.18)
    pulse('triangle',172,91,.58,.135,.04)
    pulse('triangle',183,109,.39,.072,.14)
    pulse('noise',1900,337,.41,.24,.37)
  },
  fracture({pulse,click}){
    pulse('noise',6210,920,.159,.39)
    pulse('triangle',116,39,.34,.28,.03)
    pulse('noise',1770,140,.67,.39,.06)
    click(.15,.41,.13)
  },
  gravel({pulse,click}){
    pulse('noise',3700,290,.44,.24)
    for(let i=0;i<4;i++)click(.099,.67+i*.12,.06+i*i*.018)
  },
  landslide({pulse}){
    pulse('noise',2440,106,1.64,.58)
    pulse('sine',81,26,1.12,.45)
    pulse('noise',782,69,1.8,.53,.24)
    pulse('triangle',64,23,.87,.27,.35)
    pulse('noise',3150,470,1.14,.26,.54)
  },
  shatter({pulse,click}){
    pulse('noise',8800,3100,.173,.47)
    for(let i=0;i<7;i++){
      pulse('triangle',3690+i*503,3150+i*211,.102,.072,i*.031)
      click(.045,1.85+i*.083,.083+i*.037)
    }
  },
  hit({pulse,click}){
    pulse('noise',2270,63,.246,.44)
    pulse('sine',176,46,.22,.47)
    click(.12,.47,.023)
  },
  boom({pulse}){
    pulse('noise',3990,78,.99,.58)
    pulse('triangle',94,23,.82,.53)
    pulse('noise',1170,92,1.13,.36,.135)
  },
  deck({pulse}){
    pulse('triangle',251,97,.14,.099)
    pulse('noise',2180,670,.14,.18)
  },
  step({pulse}){
    pulse('noise',1540,205,.153,.199)
    pulse('sine',131,59,.121,.073)
  },
  wade({pulse}){
    pulse('noise',2750,580,.26,.21)
    pulse('noise',1500,240,.19,.12,.04)
  },
  jump({pulse}){
    pulse('noise',990,4600,.247,.27)
    pulse('triangle',171,95,.111,.086)
  },
  land({pulse}){
    pulse('noise',2480,104,.32,.341)
    pulse('sine',141,55,.23,.28)
    pulse('noise',3830,370,.185,.143,.048)
  },
  door:doors,exit:doors,
  liftClose({pulse,rush}){
    rush(.42,637,.06,.15,.024,1.38)
    pulse('sine',83,52,1.46,.09)
    rush(.09,263,.05,.3,.31,1.7)
  },
  liftBell({pulse,rush}){
    pulse('sine',833,831,.49,.064)
    pulse('sine',1666,1665,.29,.014)
    pulse('sine',661,658,.58,.052,.163)
    rush(.39,472,.05,.24,.164,1.2)
  },
  board:deckRamp,disembark:deckRamp,
  surface({pulse,rush}){
    rush(.42,3360,.025,.384)
    pulse('noise',4300,345,.151,.28)
  },
  splash({rush}){
    rush(.28,3620,.057,.68)
    rush(.78,5800,.09,.743,.08,9.39)
  },
  unseat({pulse,click}){
    click(.27,.72)
    pulse('noise',2800,1233,.16,.16,.028)
  },
  seat({pulse,click}){
    click(.46,1.1)
    pulse('triangle',242,81,.107,.21)
  },
  rack({pulse,click}){
    click(.28,1.25)
    click(.28,.83,.077)
    pulse('noise',3933,1677,.11,.22)
  },
  wood({pulse}){
    pulse('triangle',288,91,.14,.31)
    pulse('noise',4200,633,.169,.26)
    pulse('noise',7800,300,.12,.16,.05)
  },
  coin({pulse}){
    pulse('sine',880,1200,.21,.169)
    pulse('sine',1350,1780,.37,.141,.065)
  },
  snap({click}){
    click(.39,1.26)
    click(.21,.99,.124)
  },
  click:selection,select:selection
}

function footstep({pulse},_,foot){
  const rate=1+Math.random()*.079
  const strength=foot||1
  pulse('noise',rate*760,130,.113,.24*strength)
  pulse('sine',151*rate,67,.105,.061*strength)
}
const buckle=({pulse})=>{
  pulse('noise',1140,262,.19,.27)
  pulse('sine',530,317,.14,.04,.026)
}
const compactSelection=({pulse})=>{
  pulse('noise',2630,346,.07,.36)
  pulse('triangle',802,421,.044,.122,.026)
}

// Keep the street mix for its existing shared cues. Newly available effects
// use the same envelopes and spatial renderer as the survey mixer.
export const compactFoley={
  step:footstep,
  deck(voice,data,foot){
    footstep(voice,data,foot)
    voice.pulse('sine',280,215,.092,.026)
  },
  seat:buckle,unseat:buckle,
  door({pulse}){
    pulse('noise',1930,116,.105,.21)
    pulse('sine',175,49,.228,.176,.027)
  },
  hit({pulse}){
    pulse('noise',1013,217,.166,.383)
    pulse('sine',218,62,.198,.182)
  },
  splash({pulse}){
    pulse('noise',3100,218,.32,.18)
    pulse('noise',1210,323,.187,.075,.069)
  },
  snap({pulse}){
    pulse('noise',4040,980,.043,.2)
    pulse('noise',3020,689,.063,.15,.068)
  },
  coin({pulse}){
    pulse('noise',1604,93,.096,.262)
    pulse('sine',1976,1883,.325,.068)
  },
  click:compactSelection,select:compactSelection
}
