"""Editable, original coastal vehicles. Run with Blender 5 in background:
blender -b --factory-startup --disable-autoexec -P test/sg-people-motors.py

Keep the base control cages in the .blend file. Only the evaluated surface,
split normals and local AO are exported to the game. Coordinates in this
script are right/up/aft in metres, with the waterline at Y=0.
"""
from pathlib import Path
exec(Path(__file__).with_name('sg-people-bake.py').read_text())
# Each coating maps to the same shader response as the runtime hardware.
enamel=0x748475
dark=0x323937
vinyl=0x282d30
rubber=0x171b20
grain=0x34393a
leather=0x795446
insert=0x5b4037
black=0x101215
gasket=0x23262a
alloy=0x849899
gelcoat=0xe7e6de
blue=0x224456
pipe=0xc1d6d3
boot=0x1a2227
wood=0xb9926c
white=0xcac8bf
seat=0xd2cdc1
oyster=0xb5b4aa
navy=0x243641
sides=(-1,1)
glossy=(enamel,gelcoat,blue)
select('Strait',-1.7)
# The underframe and wheel wells leave 86 mm of free compression above the
# tread. Axles and wheels are attached to the unsprung frame at runtime.
box('Tub',dark,0,.315,0,1.412,.112,3.435,.038)
box('Floor',rubber,0,.352,.002,1.729,.066,1.715,.022)
box('Torque tunnel',vinyl,0,.497,-.006,.294,.274,1.454,.043)
box('Scuttle',enamel,0,.913,-.594,1.776,.545,.243,.037)
box('Engine bay',dark,0,.762,-1.155,1.222,.744,1.45,.069)
box('Radiator surround',enamel,0,.847,-1.849,1.711,.557,.156,.048,5)
box('Front reveal',black,0,.884,-1.918,1.608,.398,.062,.028,5)
box('Sump guard',dark,0,.393,-1.77,1.242,.152,.186,.029,3,-.387)
# The bonnet is crowned in both directions and has a raised centre stamping.
rows=[]
for z,w,h in [(-1.924,.739,1.105),(-1.899,.755,1.119),(-1.835,.768,1.132),(-1.62,.782,1.143),(-1.19,.796,1.157),(-.625,.812,1.173),(-.593,.809,1.17)]:
    row=[(0,1.065,z),(-w+.036,1.065,z),(-w,1.076,z),(-w,h-.014,z),(-w+.024,h,z)]
    for x,dy in [(-.499,.007),(-.411,.009),(-.367,.018),(-.318,.036),(0,.046),(.318,.036),(.367,.018),(.411,.009),(.499,.007)]:
        row.append((x,h+dy*(z+2.22)/1.627,z))
    row +=[(w-.024,h,z),(w,h-.014,z),(w,1.076,z),(w-.036,1.065,z)]
    rows.append(row)
loft('Stamped bonnet',rows,enamel,.004,2,True)
box('Bonnet shadow',rubber,0,1.057,-1.225,1.541,.029,1.328,.011)
box('Rear cargo pan',enamel,0,.727,1.194,1.296,.569,1.211,.046)
box('Tailgate',enamel,0,.865,1.745,1.778,.624,.16,.028)
box('Rear sill',gasket,0,1.18,1.753,1.805,.045,.173,.015)
box('Bed liner',gasket,0,1.027,1.16,1.528,.046,.987,.014)
for side in sides:
    profile('Rocker',dark,side*.702,side*.921,[(-.68,.375),(.707,.375),(.652,.587),(-.682,.587)],.035)
    box('Tread step',rubber,side*.974,.407,-.034,.181,.08,1.238,.024)
    profile('Front wing',enamel,.65*side,.888*side,
     [(-1.885,.676),(-1.755,.682),(-1.664,.865),(-1.457,.943),(-1.105,.943),(-.876,.85),(-.796,.707),(-.725,.515),(-.478,.515),(-.478,1.167),(-.679,1.143),(-.91,1.066),(-1.781,1.064),(-1.885,1.043)],.016)
    profile('Rear shoulder',enamel,.666*side,.913*side,
     [(.624,.488),(.702,.514),(.763,.737),(.956,.899),(1.245,.952),(1.553,.91),(1.711,.681),(1.791,.647),(1.803,1.167),(.634,1.169)],.021)
    profile('Rear shoulder pad',gasket,.737*side,.918*side,[(.658,1.155),(1.794,1.155),(1.794,1.19),(.658,1.19)],.009)
    # A pair of frame-free doors leaves both helmets and the steering
    # clearly readable from a chase or sightseeing camera.
    outline=[(-.501,.513),(.617,.513),(.617,1.138),(.543,1.146),(-.296,1.136),(-.495,1.165)]
    profile('Door gap',rubber,.778*side,.869*side,outline,.016)
    profile('Door pressing',enamel,.821*side,.902*side,[(-.479,.534),(.601,.534),(.601,1.122),(.517,1.129),(-.296,1.119),(-.472,1.148)],.023,4)
    profile('Door card',vinyl,.755*side,.83*side,[(-.457,.43),(.586,.43),(.586,1.124),(-.457,1.13)],.021,3)
    box('Door pull',grain,side*.747,.861,.066,.128,.098,.55,.027)
    box('Door cap',gasket,side*.826,1.13,.076,.15,.047,1.028,.016)
    box('Door crease',enamel,side*.899,.981,.071,.016,.081,1.035,.007)
    box('Lower moulding',dark,side*.903,.614,.062,.047,.108,1.049,.012)
    # Two bent returns follow the wheel openings. The inner shade wraps
    # under each flare, avoiding flat exposed block edges at low angles.
    for axle in [-1.281,1.213]:
        outer=[(-.61,.502),(-.592,.661),(-.492,.868),(-.364,1.005),(-.283,1.032),(.261,1.032),(.358,1.016),(.511,.86),(.591,.637),(.614,.5)]
        inner=[(-.514,.477),(-.491,.621),(-.412,.801),(-.312,.907),(-.231,.939),(.225,.94),(.302,.92),(.427,.796),(.498,.607),(.516,.466)]
        contour=[(axle+z,y) for z,y in outer+inner[::-1]]
        profile('Flared arch',grain,.843*side,1.074*side,contour,.019)
        profile('Wheel arch welting',rubber,.668*side,.976*side,[(axle+z,y-.008) for z,y in outer+inner[::-1]],.009,2)
        profile('Wheel arch lip',gasket,1.064*side,1.08*side,[(axle+z*.974,y-.014) for z,y in outer]+[(axle+z*1.078,y+.034) for z,y in inner[::-1]],.003,2)
    box('Bumper corner',dark,.81*side,.542,-1.902,.391,.21,.241,.036,4)
    box('Rear bumper corner',dark,.806*side,.541,1.823,.365,.233,.278,.042)
    box('Seat rails',rubber,.432*side,.538,.275,.473,.313,.512,.031)
    box('Cushion base',vinyl,.432*side,.707,.236,.593,.164,.546,.044)
    box('Seat squab',insert,.432*side,.779,.223,.496,.146,.491,.053)
    box('Seat shell',vinyl,.432*side,1.097,.491,.574,.692,.154,.063,5,.145)
    box('Lumbar pad',insert,.432*side,1.105,.406,.443,.665,.137,.051,5,.145)
    box('Headrest',leather,.432*side,1.561,.521,.342,.203,.164,.065,5,.144)
    for edge in sides:
        box('Bolster',leather,.432*side+.235*edge,.818,.228,.127,.143,.505,.049,5,-.08)
        box('Side support',leather,.432*side+.213*edge,1.123,.385,.122,.549,.209,.058,5,.202)
box('Front bumper',grain,0,.528,-1.956,1.663,.213,.194,.054,4)
box('Rear bumper',grain,0,.521,1.889,1.807,.213,.197,.045,4)
box('Dash fascia',vinyl,0,1.044,-.478,1.574,.263,.354,.054,5)
box('Dash pad',grain,0,1.165,-.453,1.615,.091,.369,.04,4)
box('Radio binnacle',black,.019,1.029,-.303,.368,.281,.122,.022,3,.154)
box('Front armrest',leather,0,.817,.287,.231,.218,.452,.039)
box('Gear housing',vinyl,0,.688,-.128,.23,.281,.371,.042)
box('Rollover hoop cap',dark,0,1.866,.727,1.728,.105,.133,.044)
box('Windshield header',enamel,0,1.806,-.291,1.716,.091,.099,.035)
for s in sides:
    box('Windscreen pillar',enamel,s*.812,1.484,-.387,.092,.662,.119,.024,4,.317)
    box('Roll bar',dark,s*.801,1.476,.687,.139,.837,.152,.04,4,.131)
box('Front cowl',enamel,0,1.211,-.495,1.717,.067,.194,.023)

# Fine bow entry, lifting strakes and pronounced reverse chine. The top rail
# tapers down to the transom, while the cockpit sole stays sixteen cm above
# the waterline. Its visual scale is deliberately limited by the berth.
select('Reef',1.7)
stations=curve([
 (-2.851,.009,.897,.681),(-2.671,.318,.875,.388),(-2.396,.591,.848,.041),
 (-2.064,.803,.807,-.181),(-1.618,.974,.781,-.274),(-1.092,1.104,.763,-.336),
 (-.514,1.159,.744,-.372),(.041,1.175,.721,-.426),(.708,1.169,.697,-.431),
 (1.43,1.135,.669,-.401),(1.974,1.103,.655,-.391),(2.213,1.071,.65,-.384)
],4)
rows=[]
for z,w,lip,base in stations:
    # The inside is part of the same shell, including the visible returns
    # around the bow and the drain channels at the floor.
    lift=lip-base
    q=min(1,.518+w*.514)
    rail=min(.019,w*.16)
    edge=lip-.106*q
    wale=base+lift*.359
    deck=max(.117,lip-lift*.596)
    half=[(.39*w,base+.112*lift),(.444*w,base+.121*lift),(.467*w,base+.132*lift),(.489*w,base+.149*lift),
      (.768*w,base+.248*lift),(.828*w,base+.249*lift),(.851*w,base+.274*lift),(.886*w,wale),
      (.89*w,wale+.017*q),(.888*w,wale+.029*q),(.938*w,edge-.176*q),(.966*w,edge-.052*q),(.974*w,edge-.038*q),
      (.981*w,edge-.035*q),(.99*w,edge-.026*q),(.998*w,edge+.011*q),(w,lip-.045*q),
      (w+rail,lip-.042*q),(w+rail,lip-.015*q),(w+.68*rail,lip-.002*q),(.994*w,lip+.005*q),(.925*w,lip+.005*q),
      (.868*w,lip+.004*q),(.854*w,lip-.016*q),(.848*w,lip-.073*q),(.823*w,deck+.028*q),(.798*w,deck)]
    rows.append([(x,y,z) for x,y in [(0,base)]+half+ [(-x,y) for x,y in half[::-1]]])
bands=[boot]*7+[blue,pipe,blue,blue,blue,blue,gelcoat,gelcoat,gelcoat,gelcoat,black,vinyl,gasket,gelcoat,gelcoat,gelcoat,gelcoat,gelcoat,white,white]
loft('Ocean V and inwale',rows,[blue]+(bands+[white]+bands[::-1])*(len(rows)-1)+[gelcoat],soft=True)
# Foredeck seating platform with rounded locker lid and non-slip reveal.
def deckrow(s):
    z,w,y,k=s
    w*=.865
    a=min(.09,w*.28)
    return [(-w+a,y-.14,z),(-w,y-.134,z),(-w,y-.014,z),(-w+a,y-.01,z),(0,y-.009,z),(w-a,y-.01,z),(w,y-.014,z),(w,y-.134,z),(w-a,y-.14,z)]
loft('Foredeck', [deckrow(s) for s in stations[:20]],gelcoat,.003,2)
box('Forward bulkhead',white,0,.442,-1.241,1.789,.596,.209,.051)
box('Forward step',gelcoat,0,.293,-1.069,1.631,.259,.271,.041)
box('Open sole',gelcoat,0,.14,.58,1.818,.057,3.15,.017)
box('Caulk',grain,0,.17,.566,1.738,.011,3.131,.004)
# Central column suspended clear of the deck on a tapered plinth.
stacked('Console moulding',gelcoat,[
 (.172,-.718,.431,.316),(.194,-.718,.463,.323),(.24,-.718,.468,.324),(.493,-.722,.441,.288),
 (.613,-.713,.449,.295),(.672,-.655,.474,.359),(.729,-.635,.481,.393),(.817,-.655,.489,.372),
 (1.052,-.688,.461,.277),(1.087,-.691,.443,.261),(1.092,-.691,.431,.251)])
stacked('Console lip',white,[(1.078,-.69,.444,.276),(1.093,-.69,.481,.291),(1.12,-.69,.486,.293),(1.141,-.69,.468,.272)])
box('Helm inset',vinyl,0,.919,-.327,.818,.336,.065,.025,3,-.491)
box('Transom',gelcoat,0,.371,2.135,1.961,.459,.159,.039)
box('Swim platform',white,0,.213,2.24,2.041,.096,.316,.023)
box('Rod locker',gelcoat,0,.35,.526,1.081,.331,.476,.049)
box('Helm bench',navy,0,.503,.338,1.206,.139,.564,.059,5)
box('Helm cushion',seat,0,.548,.334,1.164,.127,.534,.049,5)
box('Bolster',navy,0,.824,.631,1.218,.29,.139,.069,5,.092)
box('Backrest',seat,0,.826,.577,1.189,.261,.131,.061,5,.092)
for s in sides:
    box('Lazarette',gelcoat,.665*s,.378,1.803,.483,.437,.593,.056,4)
    box('Aft pad',navy,.66*s,.598,1.805,.493,.093,.602,.042,4)
    box('Aft cushion',seat,.66*s,.649,1.802,.459,.105,.556,.044,6)
    box('Quarter bolster',seat,.656*s,.747,2.032,.47,.197,.145,.063,5,.141)
    box('Drain channel',oyster,.861*s,.208,.633,.026,.048,2.62,.011)
box('Forward hatch gasket',oyster,0,.775,-1.791,1.121,.043,.77,.016,4,.071)
box('Bow cushion',seat,0,.824,-1.794,1.097,.139,.742,.057,5,.071)
box('Anchor hatch',gelcoat,0,.852,-2.332,.711,.041,.241,.019,4,.127)
# One outboard cowling, rigged twice at the transom. Retain clean mould
# lines around the air intake rather than painting strips on a flat plane.
select('Outboard',3.525)
stacked('Skeg',navy,[(-.597,.163,.008,.039),(-.497,.136,.015,.112),(-.371,.136,.059,.147),(-.251,.12,.072,.197),(-.123,.098,.063,.163),(.142,.101,.096,.142),(.303,.112,.14,.186),(.381,.093,.176,.19)],.673,22)
stacked('Drive case',boot,[(.218,.056,.139,.152),(.242,.056,.173,.198),(.323,.058,.233,.289),(.374,.068,.259,.309),(.413,.079,.261,.304),(.444,.084,.263,.301)],.476)
stacked('Damping seam',gasket,[(.42,.077,.263,.307),(.463,.075,.266,.309)],.476)
stacked('Power head',0x26313a,[(.455,.07,.264,.307),(.491,.077,.276,.317),(.654,.083,.275,.319),(.792,.093,.269,.307),(.887,.098,.253,.271),(.935,.096,.235,.254),(.973,.11,.204,.215),(.993,.124,.102,.148),(.994,.12,.024,.055)],.486)
box('Exhaust plate',boot,0,-.037,.121,.294,.026,.393,.011)

export('sg-people-motors')

# Keep runtime hull and outboard geometry in the boating package.
mesh = out / 'sg-people-motors.js'
header, strait, reef, outboard = mesh.read_text().splitlines(keepends=True)
Path('plugins/boating/models/hull-mesh.js').write_text(header + reef + outboard)
mesh.write_text(header + strait)
