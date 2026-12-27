"""Build Jewel and the passenger concourses in Blender.
Run survey.mjs once if the OSM snapshot changes. Pass --preview or --final
to render an editable native scene without rewriting the game packets.
"""
from pathlib import Path
import sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from jewel_common import *
from jewel_dome import cap,portico
from jewel_decks import decksAndTrails
from jewel_vortex import vortex
cap();portico()
decksAndTrails()
vortex()
if '--quick' not in sys.argv:
    for module in ('jewel_market','jewel_forest','jewel_park','jewel_steps','jewel_arcade','jewel_gateway','jewel_rail','jewel_apm','jewel_terminals','jewel_forecourt','jewel_crowne'):
        if (folder/(module+'.py')).exists():__import__(module).build()
if 'jewel_forest' in sys.modules:sys.modules['jewel_forest'].infill()
shots=[('rainVortex',(0,5.962,27.76),(0,16.781,0),69),
       ('jadeCounter',(8.504,-4.571,-31.642),(5.50,-4.187,-27.54),64),
       ('coffeeCase',(6.487,-4.671,-28.224),(4.826,-4.976,-26.661),59),
       ('porcelain',(5.626,-4.741,-26.284),(4.844,-4.987,-26.537),54),
       ('kayaSide',(3.321,-4.588,-33.008),(3.553,-4.337,-29.672),63),
       ('foodRepublic',(9.397,-4.541,-32.353),(11.98,-3.915,-26.721),62),
       ('bambooMarket',(9.519,.633,-17.374),(14.251,.846,-21.113),61),
       ('arrivalsGarden',(-1.46,5.835,-45.422),(-.06,11.736,-17.437),60),
       ('southDoors',(4.24,5.731,86.67),(-3.741,16.282,41.847),63),
       ('southPlan',(54.841,39.83,138.041),(-7.678,9.316,45.712),46),
       ('center',(-2.04,5.881,31.295),(0,16.441,0),62),
       ('sprayClose',(6.771,5.939,10.971),(.3,6.632,.91),55),
       ('trail',(12.631,5.951,.131),(22.22,9.28,.11),66),
       ('canopyEast',(42.46,28.81,1.31),(-.05,20.79,-.29),54),
       ('canopyLong',(51.27,32.81,2.187),(-.05,18.20,.175),46.5),
       ('canopySouth',(6.69,28.83,42.08),(-.33,20.87,.29),54),
       ('canopyRim',(38.87,34.116,-.79),(-.05,21.48,-.147),59),
       ('forestLanding',(-28.291,11.733,1.37),(.115,17.26,-.122),74),
       ('l2Arcade',(-78.937,11.748,19.567),(-51.132,12.621,19.015),62),
       ('skyWalk',(3.131,28.853,-40.414),(.023,17.611,.231),56),
       ('atriumFalls',(-18.871,12.011,17.526),(.03,15.472,0),74),
       ('weir',(-10.946,5.863,5.822),(0,31.1,.41),77),
       ('gateway',(1.958,5.851,-63.141),(-1.8,13.197,-4),42),
       ('domeShell',(146.,67.,152.),(0.,20.98,-8.424),34),
       ('jewelPlan',(34.764,234.7,14.97),(.02,9.762,-13.812),47),
       ('glassRiver',(13.473,28.891,-40.291),(-3.414,18.681,-7.133),69),
       ('canopyView',(8.442,29.009,-39.181),(-1.383,17.008,-2.976),62),
       ('canopyDeck',(-15.841,28.812,-39.432),(2.842,20.642,-3.181),57),
       ('jewelBridge',(-31.371,28.892,-41.483),(.73,28.212,-39.591),64),
       ('sublevel',(-7.53,-4.546,9.23),(-.613,-1.884,-1.774),67),
       ('jewelL1',(.938,5.868,75.771),(.247,11.11,58.38),69),
       ('jewelTrain',(-12.442,23.047,-38.215),(1.21,17.591,-12.391),56),
       ('peopleMover',(0,18.748,-13.631),(.922,15.473,.3),72),
       ('trainCab',(1.544,18.779,-14.214),(4.881,18.481,-13.89),77),
       ('dining',(4.361,-4.81,-7.125),(-2.31,-4.112,-18.12),62),
       ('boutique',(12.721,5.91,-33.45),(27.2,6.024,-36.13),64),
       ('b2stairs',(12.814,5.715,33.5),(13.719,6.47,26.13),54),
       ('northSteps',(6.103,5.868,-36.166),(6.871,4.481,-27.13),62),
       ('escalator',(7.27,5.629,-29.897),(6.774,1.193,-20.138),65),
       ('lowerLanding',(8.897,.706,-12.382),(8.584,.77,-22.48),63),
       ('upperLanding',(7.231,1.762,-22.801),(5.742,5.647,-29.818),63),
       ('diningSteps',(10.861,-4.507,-33.489),(10.72,-1.198,-22.013),71),
       ('t2hall',(90.867,5.91,343.91),(105.257,8.914,343.541),73),
       ('t3hall',(-80.114,5.94,344.211),(-95.11,7.679,343.253),61),
       ('t2link',(121.412,11.76,64.418),(80.425,11.826,131.911),64),
       ('t3link',(-145.794,11.746,101.786),(-145.902,11.831,47.389),69),
       ('transfers',(82.344,81.217,440.75),(0,13.647,168.357),57),
       ('concourse',(.844,5.88,-112.523),(.591,6.148,-81.354),59),
       ('arrivals',(-.395,5.91,-141.355),(.061,6.128,-174.43),73),
       ('gardenHall',(2.493,5.783,-165.681),(-.166,6.416,-133.356),68),
       ('arrivalsGate',(34.807,5.768,-125.637),(35.281,6.421,-145.61),68),
       ('skytrainT2',(132.46,11.72,310.23),(137.244,12.4,310.2),72),
       ('skytrainT3',(-138,11.74,313.3),(-143.39,12.6,313.4),66),
       ('departures',(125.493,11.86,338.433),(124.47,12.671,301.594),64),
       ('terminalOne',(102.68,159.46,38.4),(6.4,13.7,-203.5),56),
       ('terminalTwo',(24.1,68.2,292.9),(146.95,16.361,513.4),57),
       ('terminalThree',(69.744,170.8,681.6),(-150.3,26.3,524.1),38),
       ('changiHotel',(-43.74,12.98,307.816),(-99.124,24.21,236.231),43.),
       ('batik',(-77.851,23.212,207.931),(-91.551,25.526,195.294),58.),
       ('hotelRoad',(-70.932,11.479,238.112),(-93.765,23.493,192.84),64.),
       ('hotelWings',(-46.437,12.083,56.512),(-115.,23.887,142.226),48.),
       ('hotelPool',(-111.213,28.233,250.021),(-113.598,14.157,210.827),57.),
       ('hotelJewel',(-67.761,57.733,166.296),(-110.862,23.284,89.134),55.),
       ('hotelAerial',(-21.887,122.516,324.198),(-140.671,23.334,179.144),46.),
       ('hotelBlade',(-80.822,9.728,143.341),(-104.316,23.422,116.081),54.),
       ('hotelLobby',(-119.952,5.798,284.443),(-121.217,7.887,273.972),69.),
       ('hotelDesk',(-121.456,5.92,271.901),(-121.351,5.985,259.901),69.),
       ('hotelSeat',(-125.915,5.718,270.881),(-130.347,5.864,265.541),68.),
       ('hotelAir',(-93.761,8.964,192.013),(-107.399,7.578,166.721),72.),
       ('hotelGate',(-127.629,5.953,301.983),(-127.77,6.227,286.548),69.),
       ('hotelGallery',(-127.86,11.787,273.581),(-128.419,11.571,265.217),68.),
       ('hotelT3',(-127.717,11.75,283.2),(-128.031,11.932,292.564),65.),
       ('hotelStair',(-134.142,5.912,259.484),(-133.889,8.953,265.911),67.),
       ('terminalFour',(-25.37,134.1,2487.),(317.8,15.52,2513.),51),
       ('eavesT4',(209.231,9.533,2389.614),(245.3,17.431,2436.526),54),
       ('facadeT3',(-16.962,9.219,447.21),(-53.7,19.367,536.765),48),
       ('glazingT2',(40.631,13.411,625.714),(69.19,19.784,573.782),54),
       ('apronT1',(21.417,11.861,-128.781),(51.823,12.734,-129.842),68),
       ('shuttleT2',(54.817,5.823,410.641),(56.229,6.134,417.431),63),
       ('shuttleT4',(243.578,5.811,2428.213),(240.931,6.276,2437.423),58),
       ('loungeT4',(239.262,11.977,2494.316),(240.813,12.647,2521.8),70),
       ('forecourtT3',(-66.472,11.926,432.816),(-65.877,12.841,391.357),68),
       ('changiExterior',(-416.3,215.4,209.1),(18.7,8.32,284.2),66)]
if 'jewel_park' in sys.modules:shots+=sys.modules['jewel_park'].views()
if '--final' in sys.argv or '--preview' in sys.argv:
    from render import photography,camera,planting
    from jewel_photography import complete_scene
    for kit in batches:kit.finish()
    planting(jewel=True)
    if 'jewel_apm' in sys.modules:sys.modules['jewel_apm'].pose()
    if 'jewel_steps' in sys.modules:sys.modules['jewel_steps'].freeze()
    for c,opacity in [(glass,.313),(clear,.148),(acrylic,.087)]:
        shader=materials[c].node_tree.nodes['Principled BSDF']
        shader.inputs['Alpha'].default_value=opacity
    for c,glowPower in [(led,3.16),(glow,2.34)]:
        shader=materials[c].node_tree.nodes['Principled BSDF']
        shader.inputs['Emission Color'].default_value=(*color(0xFFDFC3 if c==glow else 0xFFF8E9),1)
        shader.inputs['Emission Strength'].default_value=glowPower
    photography()
    # Keep a small CPU budget even while other district exports run.
    scene.render.threads=next((int(s.partition('=')[2]) for s in sys.argv if s.startswith('--threads=')),4)
    scene.cycles.samples=32 if '--final' in sys.argv else 8
    scene.cycles.adaptive_threshold=.048
    scene.cycles.seed=0
    complete_scene()
    cams=[(name,camera(name,a,b,f)) for name,a,b,f in shots]
    scene.camera=cams[0][1]
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Jewel Changi Airport.blend'),compress=True)
    names=next((s.split('=')[1].split(',') for s in sys.argv if s.startswith('--views=')),[p[0] for p in shots])
    for label,cam in cams:
        if label not in names:continue
        # Occluded by shop floors and the black return trough.
        x,y,z=from_blender(cam.location)
        plume=bpy.data.objects.get('Rain / return mist')
        if plume is not None:plume.hide_render=y>=4.401 or hypot(x,z)>27.44
        for index in range(1,5):
            plume=bpy.data.objects.get('Rain / fog bowl '+str(index))
            if plume is not None:
                # The 25 metre field occupies a single balcony bay.
                field=sys.modules['jewel_park'].fog['center']
                plume.hide_render=y<24.1 or hypot(x-field[0],z-field[1])>38.
        prefix='draft-' if '--draft' in sys.argv else 'cycles-'
        scene.camera=cam;scene.render.filepath=str(out/(prefix+label+'.png'))
        bpy.ops.render.render(write_still=True)
else:
    extras={k:v for k,v in layout.items() if k not in ('sites','surroundings')}
    if 'jewel_crowne' in sys.modules:
        extras['hotelKeys']=[59815,59821]
    extras['slabs']=[{k:v for k,v in p.items() if k!='triangles'} for p in extras['slabs']]
    from jewel_bounce import bake
    export('jewel',shading=bake,extra={'site':extras,'photos':shots})
    from jewel_editions import split
    split(folder/'jewel.js')

