"""Kestrel / Manta shared flight station. Rebuild in Blender 5:
blender -b --factory-startup --disable-autoexec -P test/sg-people-jet.py

Centreline coordinates in metres, right / up / aft. Origin at sill
height, vertical above pilot hips. Hand controls, display lenses and
canopy seals attach in the renderer and move separately.
"""
from pathlib import Path
exec(Path(__file__).with_name('sg-people-bake.py').read_text())
sides=(-1,1)
grey=0x344047;gasket=0x12191d;ink=0x1d262a;dash=0x242d32;tin=0x626967
pad=0x4a5149;ply=0x323933;leather=0x373931;charcoal=0x383e3d
glossy=(grey,tin)
select('Cradle')
# The walls are open above the knee and roll into the forward coaming.
box('Recess liner',ink,0,-.192,-.009,.692,.162,1.319,.035,2)
for s in sides:
    section=[(-.689,-.153),(-.661,.148),(-.518,.117),(-.434,.073),(.179,.053),(.253,.103),(.397,.099),(.542,.037),(.55,-.163)]
    profile('Raised side console',grey,s*.204,s*.365,section,.015,3)
    profile('Control deck',gasket,s*.213,s*.352,[(-.477,.065),(-.428,.079),(.176,.061),(.204,.048),(.211,.028),(-.47,.038)],.006,2)
    # Narrow return along the enclosure. The exposed flange below the
    # canopy is in the upper shell so the seat can be shared by both jets.
    profile('Aft sill',ink,s*.341,s*.392,[(-.481,-.061),(-.42,.04),(.453,.042),(.564,.008),(.532,-.058)],.009,2)
    profile('Ejection rail',grey,s*.163,s*.193,[(.211,-.103),(.295,.615),(.337,.649),(.358,.626),(.264,-.119)],.008,2)
    profile('Recline arm',ink,s*.18,s*.221,[(.171,-.116),(.206,.289),(.252,.368),(.282,.368),(.246,-.096)],.01,2)
    profile('Seat bucket bolster',ply,s*.147,s*.179,[(-.237,-.106),(-.165,-.046),(.173,.122),(.217,.118),(.198,-.192),(-.136,-.196)],.01,2)
box('Headbox spine',ink,0,.277,.241,.352,.749,.111,.019,3,.132)
box('Bucket sling',leather,0,-.138,-.053,.327,.09,.417,.035,3,.053)
# Shaped lumbar wings and quilted seat back with a shallow centre channel.
stacked('Back cushion',ply,[
    (-.083,.171,.151,.058),(.048,.165,.173,.066),(.17,.191,.174,.074),(.316,.209,.18,.068),
    (.401,.232,.182,.07),(.463,.241,.162,.067),(.494,.253,.113,.047)],.384,16)
for i,(y,w,z) in enumerate([(.091,.277,.106),(.17,.294,.115),(.249,.298,.128),(.329,.304,.138),(.408,.303,.156)]):
    box('Padded lumbar band',pad,0,y,z,w,.084,.047,.016,2,.129)
for s in sides:
    profile('Shoulder welt',charcoal,s*.148,s*.172,[(.108,.165),(.108,.329),(.133,.409),(.179,.449),(.223,.415),(.161,.137)],.008,2)
    box('Belt feed',gasket,s*.106,.448,.16,.082,.041,.026,.01,2,.125)
    box('Belt guide',tin,s*.106,.442,.146,.069,.017,.014,.004,2,.125)
# A tapered headrest allows the pilot to turn without the shell clipping.
stacked('Head box',grey,[(.415,.257,.122,.054),(.449,.263,.151,.075),(.511,.279,.162,.079),
   (.629,.299,.161,.082),(.706,.312,.123,.079),(.722,.317,.112,.072)],.328,16)
box('Headrest piping',gasket,0,.58,.209,.245,.218,.081,.027,3,.107)
box('Headrest',pad,0,.575,.191,.228,.197,.076,.031,3,.107)
for s in sides:
    box('Head guide',leather,.119*s,.571,.21,.037,.189,.097,.017,3,.107)
    box('Guide plate',tin,.158*s,.557,.281,.015,.146,.096,.007,2,.11)
    box('Inspection recess',gasket,.166*s,.557,.281,.009,.106,.069,.003,2,.11)
# Padded coaming tapers under the canopy arch. Bottom stays open to
# accommodate pilot knees when the rudder pedals move.
profile('Glare shield',ink,-.288,.288,[(-.816,.061),(-.788,.172),(-.684,.271),(-.527,.272),(-.491,.23),(-.533,.205),(-.577,.052)],.012,3)
profile('Glare shield lip',charcoal,-.281,.281,[(-.567,.265),(-.509,.261),(-.482,.236),(-.484,.219),(-.526,.22),(-.566,.244)],.006,3)
box('Instrument fascia',dash,0,.132,-.551,.546,.246,.073,.017,2,-.202)
for s in sides:
    box('Station bezel',gasket,s*.177,.144,-.512,.161,.168,.034,.014,3,-.202)
    box('Inner flange',grey,s*.177,.144,-.499,.142,.144,.021,.008,2,-.202)
box('Centre stack',ink,0,.154,-.507,.166,.211,.044,.011,2,-.202)
# Folding glass combiner. The tinted lens is authored in the renderer.
box('Combiner foot',dash,0,.28,-.624,.211,.028,.128,.009,2)
for s in sides:
    profile('Combiner bracket',grey,s*.087,s*.103,[(-.678,.281),(-.641,.367),(-.594,.411),(-.583,.408),(-.602,.282)],.004,2)
out=Path('plugins/flight/models')
export('sg-people-jet',2.13,.223,.0011)
